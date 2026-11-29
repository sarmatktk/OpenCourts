import {AuthError} from './auth';
import {onRequestGet as geocode, cityStateQuery} from '../api/geocode';
import {normalizeLocationQuery} from '../../src/zip-query';
import {resolveGeneralLocation} from './location-coordinates';

export async function playerSearchLocation(query: string, origin: string) {
  const q = query.trim();
  const normalized = normalizeLocationQuery(q);
  if (normalized.error) throw new AuthError(400, normalized.error);

  // Suggestion labels may include a ZIP plus its county/state/country. Prefer
  // the exact ZIP center whenever one is present so choosing that suggestion
  // searches the same radius as entering the ZIP by itself.
  if (!normalized.zip) {
    const cityState = cityStateQuery(q);
    const area = await resolveGeneralLocation(q, origin);
    return {
      terms: Array.from(new Set([q, ...(cityState ? [cityState.city, cityState.city.replace(/\s+(county|borough|parish|municipality)$/i, '')] : [])])),
      resolvedLocation: null as string | null,
      latitude: area.latitude,
      longitude: area.longitude,
    };
  }

  const zip = normalized.zip!;
  const response = await geocode({
    request: new Request(`${origin}/api/geocode?q=${encodeURIComponent(zip)}`),
    waitUntil: (promise: Promise<unknown>) => { void promise.catch(() => {}); },
  } as Parameters<typeof geocode>[0]);
  if (!response.ok) throw new AuthError(response.status === 429 ? 429 : 503, 'ZIP lookup is unavailable right now. Try searching by city.');

  const data = await response.json() as {result?: {display_name?: string; general_label?: string; postcode?: string; country_code?: string; lat?: string | number; lon?: string | number} | null};
  const result = data.result;
  if (!result?.display_name || result.postcode !== zip || result.country_code !== 'us') {
    throw new AuthError(400, 'That ZIP code could not be resolved. Try a city and state.');
  }

  const latitude = Number(result.lat);
  const longitude = Number(result.lon);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) throw new AuthError(503, 'ZIP lookup is unavailable right now. Try searching by city.');

  // Use general locality/county names only; never geocode a player's private address.
  const parts = result.display_name.split(',').map(part => part.trim());
  const localityParts = parts.slice(0, -2).filter(part => part && !/^\d/.test(part));
  const names = localityParts.map(part => part.replace(/\s+(County|Borough|Parish|Municipality)$/i, '').trim()).filter(part => part.length >= 2).slice(0, 5);
  if (!names.length) throw new AuthError(400, 'This ZIP has no usable city/area label. Try searching by city.');

  return {
    terms: Array.from(new Set([zip, ...names])),
    resolvedLocation: `${zip} · ${localityParts.join(', ')}`,
    latitude,
    longitude,
  };
}
