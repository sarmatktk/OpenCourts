import {onRequestGet as geocode} from '../api/geocode';
import {normalizeLocationQuery} from '../../src/zip-query';

export type GeneralLocationCoordinates = {latitude: number | null; longitude: number | null};
export type GeneralLocationResolution = GeneralLocationCoordinates & {label: string | null; postcode: string | null; countryCode: string | null};

/** Resolve only a general city/ZIP label. Never persist a street-address point. */
export async function resolveGeneralLocation(value: string, origin: string): Promise<GeneralLocationResolution> {
  const empty = {latitude: null, longitude: null, label: null, postcode: null, countryCode: null};
  const raw = value.trim();
  if (!raw) return empty;

  const normalized = normalizeLocationQuery(raw);
  if (normalized.error || (!normalized.zipOnly && /^\d{1,6}[A-Za-z]?\s+\S/.test(raw))) return empty;

  const query = normalized.zipOnly ? normalized.zip! : raw;
  const response = await geocode({
    request: new Request(`${origin}/api/geocode?q=${encodeURIComponent(query)}`),
    waitUntil: (promise: Promise<unknown>) => { void promise.catch(() => {}); },
  } as Parameters<typeof geocode>[0]);
  if (!response.ok) return empty;

  const data = await response.json() as {result?: {lat?: string | number; lon?: string | number; postcode?: string; country_code?: string; general_label?: string; category?: string; type?: string; addresstype?: string} | null};
  const result = data.result;
  const areaTypes = new Set(['city', 'town', 'village', 'municipality', 'suburb', 'postcode', 'county', 'state']);
  const latitude = Number(result?.lat);
  const longitude = Number(result?.lon);
  if (!result?.general_label || result.country_code !== 'us'
    || !(result.category === 'boundary' && result.type === 'administrative' || result.category === 'place' && areaTypes.has(result.type ?? '') || normalized.zipOnly && result.addresstype === 'postcode')
    || (normalized.zip && result.postcode !== normalized.zip)
    || !Number.isFinite(latitude) || latitude < -90 || latitude > 90
    || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) return empty;

  return {latitude, longitude, label: result.general_label, postcode: result.postcode ?? null, countryCode: result.country_code ?? null};
}

export async function generalLocationCoordinates(value: string, origin: string): Promise<GeneralLocationCoordinates> {
  const {latitude, longitude} = await resolveGeneralLocation(value, origin);
  return {latitude, longitude};
}
