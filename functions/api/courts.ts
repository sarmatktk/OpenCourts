import { sportCode } from '../lib/sport';

import { queryOverpass } from '../lib/overpass';
import { readEdgeCache, writeEdgeCache } from '../lib/edge-cache';
import { findCourtsInCatalog, type D1Database } from '../lib/court-catalog';
import { internationalCourts, type InternationalCourtsEnv } from '../lib/international-courts';

interface Env extends InternationalCourtsEnv { COURTS_DB?: D1Database }
function hasDiscoverableCatalogCourt(elements: Array<{ tags?: Record<string, string> }>, sport: 'tennis' | 'pickleball') {
  return elements.some(({ tags = {} }) => {
    const sports = String(tags.sport || '').split(';').map(value => value.trim());
    if (!sports.includes(sport) || !['pitch', 'sports_centre'].includes(tags.leisure || '')) return false;
    const access = String(tags.access || '').toLowerCase();
    const membership = String(tags.membership || '').toLowerCase();
    const restricted = ['private', 'members', 'member', 'customers', 'customer', 'permit', 'no', 'fee'].includes(access)
      || tags.fee === 'yes'
      || tags.private === 'yes'
      || Boolean(membership && !['no', 'none', 'open'].includes(membership))
      || /\b(tennis|racquet|country|athletic)\s+clubs?\b|\bclub\s+(tennis|courts?)\b/i.test(tags.name || '');
    return !restricted;
  });
}
const globalEndpoints = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];
export const onRequestGet: PagesFunction<Env> = async ({ request, waitUntil, env }) => {
  const url = new URL(request.url);
  let sport: 'tennis' | 'pickleball';
  try { sport = sportCode(url.searchParams.get('sport')??undefined); } catch { return Response.json({error:'Choose tennis or pickleball.'},{status:400}); }
  const rawLat = url.searchParams.get('lat'); const rawLon = url.searchParams.get('lon');
  if (rawLat === null || rawLon === null || !rawLat.trim() || !rawLon.trim()) return Response.json({ error: 'Valid latitude and longitude are required.' }, { status: 400 });
  const lat = Number(rawLat); const lon = Number(rawLon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return Response.json({ error: 'Valid latitude and longitude are required.' }, { status: 400 });
  const countryCode = url.searchParams.get('country')?.toLowerCase();
  const international = Boolean(countryCode && countryCode !== 'us');
  if (countryCode && !/^[a-z]{2}$/.test(countryCode)) return Response.json({ error: 'Valid country code required.' }, { status: 400 });
  if (international && sport === 'tennis') {
    try { return await internationalCourts({ lat, lon, country: countryCode!, origin: url.origin, env, waitUntil }); }
    catch (error) {
      // A cache binding or unexpected provider failure must never escape the
      // Pages handler as an unhandled exception. The client can keep its last
      // results visible and offer a retry for this bounded lookup.
      console.warn('[OpenCourts] International court lookup failed unexpectedly', error);
      return Response.json({ error: 'Court data is temporarily unavailable for this area. Please try again shortly.' }, {
        status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '30' },
      });
    }
  }
  // Keep regional requests bounded. This is a discovery radius, not a completeness guarantee.
  const dLat = 0.135; const dLon = dLat / Math.max(0.2, Math.cos(lat * Math.PI / 180));
  const south = Math.max(-90, lat - dLat); const north = Math.min(90, lat + dLat);
  const west = Math.max(-180, lon - dLon); const east = Math.min(180, lon + dLon);
  const bbox = `${south.toFixed(4)},${west.toFixed(4)},${north.toFixed(4)},${east.toFixed(4)}`;
  const cacheKey = new Request(`${url.origin}/api/courts?v=${international ? 9 : sport === 'pickleball' ? 7 : 6}&sport=${sport}&scope=${international ? countryCode : 'us'}&bbox=${bbox}`); const cache = typeof caches === 'undefined' ? undefined : caches.default;
  const cached = await readEdgeCache(cache, cacheKey); if (cached) return cached;
  // Keep the blocking query focused on the selected sport. Nearby roads and
  // parks are fetched separately after this response so they can't delay results.
  const query = `[out:json][timeout:16];(nwr["leisure"="pitch"]["sport"~"(^|;)${sport}(;|$)"](${bbox});nwr["leisure"="sports_centre"]["sport"~"(^|;)${sport}(;|$)"](${bbox}););out center tags;`;
  const isVirginia = lat >= 36.5 && lat <= 39.5 && lon >= -83.7 && lon <= -75.2;
  const endpoints = isVirginia ? ['https://overpass.maprva.org/api/interpreter', ...globalEndpoints] : globalEndpoints;
  try {
    if (env.COURTS_DB) {
      try {
        const data = await findCourtsInCatalog(env.COURTS_DB, { south, west, north, east }, sport);
        // A partial regional catalog can contain only private pickleball
        // venues. Those are intentionally hidden in public court discovery;
        // in that case use live OSM so nearby public courts are not masked by
        // a non-empty but unusable D1 result.
        if (data.length > 0 && (sport !== 'pickleball' || hasDiscoverableCatalogCourt(data, sport))) {
          const response = Response.json({ elements: data }, { headers: { 'Cache-Control': 'public, max-age=21600', 'Access-Control-Allow-Origin': '*' } });
          writeEdgeCache(cache, cacheKey, response, waitUntil);
          return response;
        }
        // An empty catalog result can mean the location is outside the imported
        // regions (for example, a search in the UK). Try live OpenStreetMap.
      } catch (error) {
        console.warn('[OpenCourts] D1 court catalog unavailable; trying Overpass', error);
      }
    }

    // Cache court listings for six hours; the source data changes slowly and
    // this avoids sending repeat queries to public Overpass instances.
    const data = await queryOverpass(endpoints, query, 20000);
    const response = Response.json(data, { headers: { 'Cache-Control': 'public, max-age=21600', 'Access-Control-Allow-Origin': '*' } });
    writeEdgeCache(cache, cacheKey, response, waitUntil); return response;
  } catch (error) {
    const failures = error instanceof Error && 'failures' in error && Array.isArray(error.failures) ? error.failures.join(' · ') : '';
    const upstreamStatus = error instanceof Error && 'status' in error ? error.status : undefined;
    console.warn('[OpenCourts] Court data providers failed', failures || error);
    return Response.json({ error: 'Court data is temporarily unavailable.', ...(upstreamStatus ? { upstreamStatus } : {}), ...(failures ? { diagnostic: failures } : {}) }, { status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '15' } });
  }
};
