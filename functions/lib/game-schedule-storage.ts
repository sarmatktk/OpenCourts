import type {AuthDatabase} from './auth';

/** Legacy installations may not have 0045. Never cache a negative schema result
 * across a migration, and never infer adoption solely from old week labels. */
export async function usesScheduleMetadata(db: AuthDatabase, seriesId: string|null, legacyWeek: number|null) {
  if (!seriesId) return false;
  if (legacyWeek === null) return true;
  if (!await db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='game_schedule_series'").first()) return false;
  return Boolean(await db.prepare('SELECT 1 FROM game_schedule_series WHERE series_id=?').bind(seriesId).first());
}
