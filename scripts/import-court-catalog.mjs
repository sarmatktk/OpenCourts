#!/usr/bin/env node
import {createHash} from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createReadStream } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import readline from 'node:readline';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROWS_PER_FILE = 250;

export function supportedCourtSports(tags) {
  if (!['pitch','sports_centre'].includes(tags?.leisure)) return [];
  return [...new Set(String(tags?.sport??'').split(';').map(s=>s.trim().toLowerCase()).filter(s=>['tennis','pickleball'].includes(s)))];
}
export function isTennisCourt(tags) {
  const sports = String(tags?.sport ?? '').split(';').map(item => item.trim().toLowerCase());
  return ['pitch', 'sports_centre'].includes(tags?.leisure) && sports.includes('tennis');
}

function flattenCoordinates(value, output = []) {
  if (!Array.isArray(value)) return output;
  if (value.length >= 2 && typeof value[0] === 'number' && typeof value[1] === 'number') output.push(value);
  else for (const item of value) flattenCoordinates(item, output);
  return output;
}

function geoJSONCenter(geometry) {
  const points = flattenCoordinates(geometry?.coordinates);
  if (!points.length) return undefined;
  let minLon = Infinity; let maxLon = -Infinity; let minLat = Infinity; let maxLat = -Infinity;
  for (const point of points) {
    minLon = Math.min(minLon, point[0]); maxLon = Math.max(maxLon, point[0]);
    minLat = Math.min(minLat, point[1]); maxLat = Math.max(maxLat, point[1]);
  }
  return { lat: (minLat + maxLat) / 2, lon: (minLon + maxLon) / 2 };
}

export function parseGeoJSONFeature(feature) {
  const properties = feature.properties ?? {};
  const tags = properties.tags && typeof properties.tags === 'object'
    ? properties.tags
    : Object.fromEntries(Object.entries(properties).filter(([key]) => !key.startsWith('@')));
  const featureIdParts = String(feature.id ?? '').split('/');
  const rawType = properties['@type'] ?? properties.type ?? featureIdParts[0];
  const rawId = properties['@id'] ?? properties.id ?? featureIdParts[1] ?? featureIdParts[0];
  const center = geoJSONCenter(feature.geometry);
  return {
    type: String(rawType ?? '').replace(/^.*\//, ''),
    id: Number(String(rawId ?? '').replace(/^.*\//, '')),
    lat: Number(properties.lat ?? center?.lat),
    lon: Number(properties.lon ?? center?.lon),
    tags,
  };
}

export function parseOverpassResponse(raw) {
  if (!Array.isArray(raw.elements)) throw new Error('Input must be an Overpass JSON response with an `elements` array.');
  return raw.elements.map(element => ({
    type: element.type,
    id: Number(element.id),
    lat: Number(element.lat ?? element.center?.lat),
    lon: Number(element.lon ?? element.center?.lon),
    tags: element.tags ?? {},
  }));
}

export function normalizeCourtRecords(candidates) {
  const typeSet = new Set(['node', 'way', 'relation']);
  const valid = candidates.filter(item => typeSet.has(item.type)
    && Number.isSafeInteger(item.id) && item.id > 0
    && Number.isFinite(item.lat) && Math.abs(item.lat) <= 90
    && Number.isFinite(item.lon) && Math.abs(item.lon) <= 180
    && supportedCourtSports(item.tags).length>0)
    .map(item => ({ ...item, tags: Object.fromEntries(Object.entries(item.tags).filter(([key]) => !key.startsWith('@'))) }));
  const unique = new Map(valid.map(court => [`${court.type}/${court.id}`, court]));
  const records = [...unique.values()];
  if (!records.length) throw new Error('No valid tennis court features were found. Nothing was imported.');
  return records;
}

/** Deletion requires an auditable combined-region manifest and bounded change. */
export function validateReconciliation(records,existing,manifest) {
  const removed=diffCourtRecords(records,existing).removed.length;
  if(manifest.previousSourceObjectCount!==existing.length || !Number.isFinite(manifest.maxCountChangeFraction) || manifest.maxCountChangeFraction<0 || manifest.maxCountChangeFraction>0.25 || Math.abs(records.length-existing.length)/Math.max(1,existing.length)>manifest.maxCountChangeFraction) throw new Error('Reconciliation blocked by total count-change guard.');
  if(!Array.isArray(manifest.requiredRegions)||!manifest.requiredRegions.length||JSON.stringify([...manifest.requiredRegions].sort())!==JSON.stringify([...new Set(manifest.regions??[])].sort())||!Array.isArray(manifest.inputs)||manifest.inputs.length!==manifest.requiredRegions.length||!manifest.inputs.every(i=>manifest.requiredRegions.includes(i.region)&&i.complete===true&&i.sports?.includes('tennis')&&i.sports?.includes('pickleball')&&/^[a-f0-9]{64}$/.test(i.sha256??''))||new Set(manifest.inputs.map(i=>i.region)).size!==manifest.requiredRegions.length) throw new Error('Reconciliation blocked: exact complete-region source coverage is required.');
  if(manifest.complete!==true || !Array.isArray(manifest.regions) || !manifest.regions.length || !manifest.regions.every(r=>typeof r==='string'&&r.trim()) || !Array.isArray(manifest.sports) || !['tennis','pickleball'].every(s=>manifest.sports.includes(s)) || manifest.sourceObjectCount!==records.length) throw new Error('Deletion blocked: a complete combined tennis/pickleball region manifest is required.');
  if(!Number.isInteger(manifest.maxDeletions) || manifest.maxDeletions<removed || !Number.isFinite(manifest.maxDeletionFraction) || manifest.maxDeletionFraction<0 || manifest.maxDeletionFraction>0.1 || removed/Math.max(1,existing.length)>manifest.maxDeletionFraction) throw new Error('Deletion blocked by count-change guard.');
}
export function courtDataQuality(records) {
  const duplicateCandidates=[];
  // Coarse buckets bound work; candidates are reported, never destructively merged.
  const buckets=new Map();
  for(const r of records){const key=`${r.lat.toFixed(3)}:${r.lon.toFixed(3)}`;const peers=buckets.get(key)??[];for(const peer of peers.slice(0,20))duplicateCandidates.push([`${peer.type}/${peer.id}`,`${r.type}/${r.id}`]);peers.push(r);buckets.set(key,peers);}
  return {sourceObjects:records.length,dedicated:records.filter(r=>supportedCourtSports(r.tags).length===1).length,shared:records.filter(r=>supportedCourtSports(r.tags).length===2).length,venueCount:null,playingCourtCount:null,countNote:'Venue and playing-court counts are not inferred from OSM source objects or ambiguous shared totals.',duplicateCandidates,geographicCompleteness:'unverified'};
}
function sqlString(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
}

export function diffCourtRecords(records, existing) {
  const current = new Map(existing.map(row => [`${row.osm_type}/${row.osm_id}`, row]));
  const changed = [];
  for (const record of records) {
    const key = `${record.type}/${record.id}`;
    const old = current.get(key);
    const tags = JSON.stringify(record.tags);
    if (!old || Number(old.lat) !== record.lat || Number(old.lon) !== record.lon || old.tags_json !== tags) changed.push(record);
    current.delete(key);
  }
  return { changed, removed: [...current.values()] };
}

export async function writeCatalogFiles(records, outputDir, rowsPerFile = ROWS_PER_FILE, existing = [], reconciliation = {}) {
  const diff = diffCourtRecords(records, existing);
  if (existing.length) validateReconciliation(records,existing,reconciliation);
  await rm(outputDir, { recursive: true, force: true });
  await mkdir(outputDir, { recursive: true });
  const { changed, removed } = diffCourtRecords(records, existing);

  const columns = '(osm_type, osm_id, lat, lon, tags_json)';
  let part = 0;
  for (let start = 0; start < changed.length; start += rowsPerFile) {
    const batch = changed.slice(start, start + rowsPerFile);
    const inserts = batch.map(item => `(${sqlString(item.type)}, ${item.id}, ${item.lat}, ${item.lon}, ${sqlString(JSON.stringify(item.tags))})`);
    const statements = [];
    for (let offset = 0; offset < inserts.length; offset += 50) {
      statements.push(`INSERT INTO tennis_courts ${columns} VALUES\n${inserts.slice(offset, offset + 50).join(',\n')}\nON CONFLICT(osm_type, osm_id) DO UPDATE SET lat=excluded.lat, lon=excluded.lon, tags_json=excluded.tags_json;`);
    }
    for (const item of batch) {
      statements.push(`DELETE FROM court_sports WHERE osm_type=${sqlString(item.type)} AND osm_id=${item.id};`);
      for(const sport of supportedCourtSports(item.tags)) {
        const raw=item.tags[`courts:count:${sport}`]??item.tags[`courts:${sport}`]??item.tags[`count:${sport}`];
        const count=/^[1-9][0-9]*$/.test(String(raw??''))?Number(raw):null;
        statements.push(`INSERT INTO court_sports(osm_type,osm_id,sport,court_count) VALUES (${sqlString(item.type)},${item.id},${sqlString(sport)},${count??'NULL'});`);
      }
    }
    await writeFile(path.join(outputDir, `${String(++part).padStart(4, '0')}-courts.sql`), `${statements.join('\n')}\n`);
  }
  for (let start = 0; start < removed.length; start += rowsPerFile) {
    const batch = removed.slice(start, start + rowsPerFile);
    await writeFile(path.join(outputDir, `${String(++part).padStart(4, '0')}-courts.sql`), `${batch.map(row => `DELETE FROM tennis_courts WHERE osm_type=${sqlString(row.osm_type)} AND osm_id=${row.osm_id};`).join('\n')}\n`);
  }
  return { chunks: part, changed: changed.length, removed: removed.length };
}

async function cloudflareRequest(url, body) {
  const response = await fetch(url, { method: body ? 'POST' : 'GET', headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const data = await response.json();
  if (!response.ok || !data.success) throw new Error(`Cloudflare D1 request failed: ${JSON.stringify(data.errors ?? response.status)}`);
  return data;
}

export async function readRemoteCatalog(database) {
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  if (!account || !process.env.CLOUDFLARE_API_TOKEN) throw new Error('CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN are required for --execute.');
  const base = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(account)}/d1/database`;
  const list = await cloudflareRequest(`${base}?name=${encodeURIComponent(database)}`);
  const matches = list.result.filter(item => item.name === database);
  if (matches.length !== 1) throw new Error(`Expected exactly one D1 database named ${database}; found ${matches.length}.`);
  const url = `${base}/${matches[0].uuid}/query`;
  const rows = [];
  let lastType = '';
  let lastId = 0;
  const pageSize = 1000;
  while (true) {
    const response = await cloudflareRequest(url, { sql: 'SELECT osm_type, osm_id, lat, lon, tags_json FROM tennis_courts WHERE (osm_type, osm_id) > (?, ?) ORDER BY osm_type, osm_id LIMIT ?', params: [lastType, lastId, pageSize] });
    const result = response.result?.[0];
    if (!result?.success || !Array.isArray(result.results)) throw new Error('Invalid D1 catalog query response.');
    rows.push(...result.results);
    if (result.results.length < pageSize) break;
    const last = result.results.at(-1);
    if (last.osm_type < lastType || (last.osm_type === lastType && last.osm_id <= lastId)) throw new Error('D1 catalog pagination did not advance.');
    lastType = last.osm_type;
    lastId = last.osm_id;
  }
  return rows;
}

async function readCandidates(inputPaths) {
  const candidates = [];
  for (const inputPath of inputPaths) {
    if (inputPath.endsWith('.geojsonseq') || inputPath.endsWith('.geojsonl')) {
      const stream = readline.createInterface({ input: createReadStream(inputPath), crlfDelay: Infinity });
      for await (const line of stream) {
        const trimmed = line.replace(/^\u001e/, '').trim();
        if (trimmed) {
          const candidate = parseGeoJSONFeature(JSON.parse(trimmed));
          // Regional exports contain many kinds of pitches and centers. Keep
          // only mapped tennis/pickleball venues while streaming source data.
          if (supportedCourtSports(candidate.tags).length) candidates.push(candidate);
        }
      }
    } else {
      const raw = JSON.parse(await readFile(inputPath, 'utf8'));
      if (Array.isArray(raw.features)) candidates.push(...raw.features.map(parseGeoJSONFeature).filter(item => supportedCourtSports(item.tags).length));
      else candidates.push(...parseOverpassResponse(raw));
    }
  }
  return candidates;
}

function option(args, name, fallback) {
  const index = args.indexOf(name);
  return index < 0 ? fallback : args[index + 1];
}

function inputOptions(args) {
  return args.flatMap((arg, index) => arg === '--input' && args[index + 1] && !args[index + 1].startsWith('--') ? [args[index + 1]] : []);
}

function runWrangler(database, file) {
  const wrangler = path.join(root, 'node_modules', 'wrangler', 'bin', 'wrangler.js');
  const result = spawnSync(process.execPath, [wrangler, 'd1', 'execute', database, '--remote', '--file', file], { cwd: root, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Wrangler failed for ${path.basename(file)} (${result.status ?? 'unknown status'}).`);
}

export async function importCatalog(args = process.argv.slice(2)) {
  const inputPaths = inputOptions(args);
  if (!inputPaths.length) inputPaths.push('court-data.json');
  const outputDir = path.resolve(option(args, '--output-dir', '.court-catalog-import'));
  const database = option(args, '--database', 'opencourts-courts');
  const records = normalizeCourtRecords(await readCandidates(inputPaths));
  const existing = args.includes('--execute') ? await readRemoteCatalog(database) : [];
  const manifestPath=option(args,'--region-manifest',null);
  let reconciliation=manifestPath?JSON.parse(await readFile(manifestPath,'utf8')):{};
  if(existing.length){
    if(!Array.isArray(reconciliation.inputs)||reconciliation.inputs.length!==inputPaths.length)throw new Error('Reconciliation source identity missing.');
    for(const input of inputPaths){const expected=reconciliation.inputs.find(i=>i.path===input);if(!expected)throw new Error('Reconciliation source path mismatch.');const digest=createHash('sha256');for await(const chunk of createReadStream(input))digest.update(chunk);if(digest.digest('hex')!==expected.sha256)throw new Error('Reconciliation source digest mismatch.');}
    reconciliation={...reconciliation,previousSourceObjectCount:existing.length,sourceObjectCount:records.length,maxDeletions:Math.floor(existing.length*reconciliation.maxDeletionFraction)};
  }
  const generated = await writeCatalogFiles(records, outputDir, ROWS_PER_FILE, existing,reconciliation);
  await writeFile(path.join(outputDir,'DATA_QUALITY.json'),JSON.stringify(courtDataQuality(records),null,2));

  console.log(`Prepared ${records.length} unique tennis/pickleball court venue records in ${outputDir}.`);
  console.log(`${generated.changed} additions/updates and ${generated.removed} removals; unchanged courts require no writes.`);
  if (args.includes('--execute')) {
    for (let index = 1; index <= generated.chunks; index++) {
      runWrangler(database, path.join(outputDir, `${String(index).padStart(4, '0')}-courts.sql`));
    }
    console.log(`Published ${records.length} records to the remote D1 database “${database}”.`);
  } else {
    console.log(`To upload with the Wrangler login already configured, rerun with --execute --database ${database}.`);
  }
  return records.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  importCatalog().catch(error => { console.error(error instanceof Error ? error.message : error); process.exitCode = 1; });
}
