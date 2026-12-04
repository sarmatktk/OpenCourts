import {GameScheduleError, planGameSchedule, type GameSchedulePlan} from './game-schedule';

/** Server-loaded snapshot only. No authorization, persistence or target selection
 * occurs here; future routes must bind this revision to their atomic writes.
 */
export type SeriesScheduleState = Readonly<{
  seriesId: string;
  version: number;
  status: 'active' | 'closed';
  originLocalDate: string;
  startTime: string;
  timeZone: string;
  durationMinutes: number;
  weekdays: readonly number[];
  coveredWeeks: number;
  coverageEndLocalDate: string;
  lastOrdinal: number;
}>;

function invalid(): never {
  throw new GameScheduleError('invalid_series_state', 'Refresh the current series before making changes.');
}

function localDay(value: string): number {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return invalid();
  const epoch = Date.parse(value + 'T00:00:00Z');
  if (!Number.isFinite(epoch) || new Date(epoch).toISOString().slice(0, 10) !== value) return invalid();
  return epoch;
}

function snapshot(state: SeriesScheduleState) {
  if (!state || typeof state.seriesId !== 'string' || !state.seriesId ||
      !Number.isSafeInteger(state.version) || state.version < 1 || state.version >= Number.MAX_SAFE_INTEGER ||
      !['active', 'closed'].includes(state.status) ||
      !Number.isSafeInteger(state.coveredWeeks) || state.coveredWeeks < 1 ||
      !Number.isSafeInteger(state.lastOrdinal) || state.lastOrdinal < 1 ||
      !Array.isArray(state.weekdays) || state.weekdays.length > 7 ||
      state.weekdays.some(day => !Number.isInteger(day) || day < 1 || day > 7) ||
      new Set(state.weekdays).size !== state.weekdays.length ||
      typeof state.startTime !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(state.startTime)) return invalid();
  const span = localDay(state.coverageEndLocalDate) - localDay(state.originLocalDate);
  if (span !== state.coveredWeeks * 7 * 86_400_000) return invalid();
  if (state.status === 'closed' || !state.weekdays.length) {
    throw new GameScheduleError('series_closed', 'This series has ended or has no active weekdays. It cannot be extended or restarted automatically.');
  }
}

export type SeriesExtensionPlan = Readonly<{
  seriesId: string;
  expectedVersion: number;
  nextVersion: number;
  batch: GameSchedulePlan;
  coveredWeeks: number;
  lastOrdinal: number;
  occurrences: GameSchedulePlan['occurrences'];
}>;

/** Starts at persisted coverage, NEVER the last non-cancelled game's date.
 * Expired coverage is rejected by the planner; no implicit catch-up/backfill.
 */
export function planSeriesExtension(state: SeriesScheduleState, additionalWeeks: unknown, now: number): SeriesExtensionPlan {
  snapshot(state);
  const batch = planGameSchedule({startLocal: `${state.coverageEndLocalDate}T${state.startTime}`,
    timeZone: state.timeZone, durationMinutes: state.durationMinutes,
    schedule: {version: 1, frequency: 'weekly', weeks: additionalWeeks, weekdays: state.weekdays}}, now);
  const coveredWeeks = state.coveredWeeks + batch.weeks;
  const lastOrdinal = state.lastOrdinal + batch.totalOccurrences;
  if (!Number.isSafeInteger(coveredWeeks) || !Number.isSafeInteger(lastOrdinal)) return invalid();
  const occurrences = batch.occurrences.map(row => Object.freeze({...row,
    ordinal: state.lastOrdinal + row.ordinal, week: state.coveredWeeks + row.week}));
  return Object.freeze({seriesId: state.seriesId, expectedVersion: state.version, nextVersion: state.version + 1,
    batch, coveredWeeks, lastOrdinal, occurrences: Object.freeze(occurrences)});
}

/** Pure pattern delta only, not occurrence cancellation. The anchor must come
 * from authorized stored original metadata, not the moved game's current day.
 * Apply this delta AND all selected cancellations in one version-checked batch.
 */
export function planSeriesWeekdayStop(state: SeriesScheduleState, anchor: {ordinal: number; originalWeekday: number}) {
  snapshot(state);
  if (!anchor || !Number.isSafeInteger(anchor.ordinal) || anchor.ordinal < 1 || anchor.ordinal > state.lastOrdinal ||
      !Number.isInteger(anchor.originalWeekday) || anchor.originalWeekday < 1 || anchor.originalWeekday > 7) return invalid();
  if (!state.weekdays.includes(anchor.originalWeekday)) {
    throw new GameScheduleError('weekday_not_active', 'This weekday is already stopped. Refresh the series.');
  }
  const weekdays = Object.freeze(state.weekdays.filter(day => day !== anchor.originalWeekday).sort((a, b) => a - b));
  return Object.freeze({seriesId: state.seriesId, expectedVersion: state.version, nextVersion: state.version + 1,
    fromOrdinal: anchor.ordinal, originalWeekday: anchor.originalWeekday, weekdays,
    status: weekdays.length ? 'active' as const : 'closed' as const});
}
