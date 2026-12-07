import { AuthError } from './auth';
export type Sport = 'tennis' | 'pickleball';
/** Omission is the legacy tennis contract; explicit invalid values never coerce. */
export function sportCode(value: unknown): Sport {
  if (value === undefined) return 'tennis';
  if (value === 'tennis' || value === 'pickleball') return value;
  throw new AuthError(400, 'Choose tennis or pickleball.');
}
export function supportsBothSports(request: Request) {
  return (request.headers.get('X-OpenCourts-Sports') ?? '').split(',').map(s => s.trim()).includes('pickleball');
}
export function requireSportCapability(request: Request, sport: Sport) {
  if (sport === 'pickleball' && !supportsBothSports(request)) throw new AuthError(426, 'Update OpenCourts to access this pickleball activity.');
}

export async function sportSchemaReady(db:import('./auth').AuthDatabase) {
 const row=await db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='games'").first<{sql:string}>();
 return Boolean(row?.sql && /\bsport\s+TEXT/i.test(row.sql));
}
