#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { access, writeFile } from 'node:fs/promises';
import path from 'node:path';
import readline from 'node:readline';
import { parseGeoJSONFeature, supportedCourtSports } from './import-court-catalog.mjs';

export const REQUIRED_REGIONS = ['us-northeast', 'us-midwest', 'us-south', 'us-west', 'us-pacific'];
const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(name);
  return index < 0 ? fallback : args[index + 1];
};
const inputs = args.flatMap((arg, index) => arg === '--input' && args[index + 1] ? [args[index + 1]] : []);
const output = path.resolve(option('--output', 'court-refresh-manifest.json'));

if (inputs.length !== REQUIRED_REGIONS.length) throw new Error('Exactly one completed court export is required for every U.S. region.');
const seen = new Set();
const manifestInputs = [];
for (const input of inputs) {
  const separator = input.indexOf(':');
  if (separator < 1) throw new Error(`Expected --input <region>:<path>, received ${input}.`);
  const region = input.slice(0, separator);
  const file = input.slice(separator + 1);
  if (!REQUIRED_REGIONS.includes(region) || seen.has(region)) throw new Error(`Unexpected or duplicate region ${region}.`);
  if (path.basename(file) !== `courts-${region}.geojsonseq`) throw new Error(`Input path does not match region ${region}.`);
  await access(file);
  const hash = createHash('sha256');
  let bytes = 0;
  const regionSports = new Set();
  const inputStream = createReadStream(file);
  const lines = readline.createInterface({ input: inputStream, crlfDelay: Infinity });
  for await (const line of lines) {
    const normalized = line.replace(/^\u001e/, '').trim();
    if (!normalized) continue;
    for (const sport of supportedCourtSports(parseGeoJSONFeature(JSON.parse(normalized)).tags)) regionSports.add(sport);
  }
  lines.close();
  inputStream.close();
  for await (const chunk of createReadStream(file)) { bytes += chunk.length; hash.update(chunk); }
  if (!bytes) throw new Error(`Court export for ${region} is empty.`);
  if (!['tennis', 'pickleball'].every(sport => regionSports.has(sport))) throw new Error(`Court export for ${region} is missing tennis or pickleball records.`);
  seen.add(region);
  manifestInputs.push({ path: file, region, complete: true, sports: ['tennis', 'pickleball'], sha256: hash.digest('hex') });
}
if (REQUIRED_REGIONS.some(region => !seen.has(region))) throw new Error('One or more U.S. regions are missing.');

await writeFile(output, `${JSON.stringify({
  complete: true,
  regions: REQUIRED_REGIONS,
  requiredRegions: REQUIRED_REGIONS,
  sports: ['tennis', 'pickleball'],
  inputs: manifestInputs,
  maxCountChangeFraction: 0.25,
  maxDeletionFraction: 0.02,
}, null, 2)}\n`);
console.log(`Wrote complete tennis/pickleball source manifest for ${manifestInputs.length} U.S. regions to ${output}.`);
