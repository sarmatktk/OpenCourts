import {AuthError} from './auth';
import {GameLocalTimeError, gameStart, resolveGameLocalStart} from './game-time';

export const MAX_SCHEDULE_WEEKS = 26;
export const MAX_SCHEDULE_OCCURRENCES = 182;
export const SCHEDULE_PREVIEW_PAGE_SIZE = 20;
const DAY = 86_400_000;

export type ScheduleErrorCode = 'invalid_schedule' | 'invalid_weeks' | 'invalid_weekdays' |
  'invalid_start' | 'invalid_time_zone' | 'invalid_duration' | 'start_in_past' |
  'outside_schedule_window' | 'nonexistent_local_time' | 'ambiguous_local_time' |
  'invalid_series_state' | 'series_closed' | 'weekday_not_active';

export class GameScheduleError extends AuthError {
  constructor(public code: ScheduleErrorCode, message: string, public startLocal?: string, public timeZone?: string, public horizonLocal?: string) {
    super(400, message);
  }
}

export type WeeklyScheduleRule = Readonly<{
  version: 1;
  frequency: 'weekly';
  weeks: number;
  weekdays: readonly number[];
}>;

export type ScheduledOccurrence = Readonly<{
  ordinal: number;
  week: number;
  originalWeekday: number;
  startLocal: string;
  startsAt: number;
  endsAt: number;
}>;

export type GameSchedulePlan = Readonly<{
  mode: 'single' | 'legacy-weekly' | 'weekly-v1';
  startLocal: string;
  timeZone: string;
  durationMinutes: number;
  weeks: number;
  weekdays: readonly number[];
  rule: WeeklyScheduleRule | null;
  totalOccurrences: number;
  isSeries: boolean;
  horizonLocal: string | null;
  coverageEndLocalDate: string;
  occurrences: readonly ScheduledOccurrence[];
}>;

function localStamp(value: unknown): {local: string; naive: number} {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
    throw new GameScheduleError('invalid_start', 'Choose a valid local start date and time.');
  }
  const naive = Date.parse(value + ':00Z');
  if (!Number.isFinite(naive) || new Date(naive).toISOString().slice(0, 16) !== value) {
    throw new GameScheduleError('invalid_start', 'Choose a valid calendar date and time.');
  }
  return {local: value, naive};
}

function canonicalZone(value: unknown): string {
  if (typeof value !== 'string' || !value || value.length > 80 || /^[+-]/.test(value)) {
    throw new GameScheduleError('invalid_time_zone', 'Choose a valid IANA court time zone.');
  }
  try {
    return new Intl.DateTimeFormat('en-US', {timeZone: value}).resolvedOptions().timeZone;
  } catch {
    throw new GameScheduleError('invalid_time_zone', 'Choose a valid IANA court time zone.');
  }
}

function weeklyRule(value: unknown): WeeklyScheduleRule {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new GameScheduleError('invalid_schedule', 'Choose a supported weekly schedule.');
  }
  const rule = value as Record<string, unknown>;
  if (Object.keys(rule).some(key => !['version', 'frequency', 'weeks', 'weekdays'].includes(key)) ||
      rule.version !== 1 || rule.frequency !== 'weekly') {
    throw new GameScheduleError('invalid_schedule', 'Choose a supported weekly schedule.');
  }
  if (typeof rule.weeks !== 'number' || !Number.isInteger(rule.weeks) || rule.weeks < 1 || rule.weeks > MAX_SCHEDULE_WEEKS) {
    throw new GameScheduleError('invalid_weeks', 'Enter a whole number of weeks from 1 to 26.');
  }
  if (!Array.isArray(rule.weekdays) || rule.weekdays.length < 1 || rule.weekdays.length > 7 ||
      rule.weekdays.some(day => typeof day !== 'number' || !Number.isInteger(day) || day < 1 || day > 7) ||
      new Set(rule.weekdays).size !== rule.weekdays.length) {
    throw new GameScheduleError('invalid_weekdays', 'Select one to seven different weekdays, Monday (1) through Sunday (7).');
  }
  return Object.freeze({version: 1, frequency: 'weekly', weeks: rule.weeks,
    weekdays: Object.freeze([...rule.weekdays].sort((a, b) => a - b))});
}

function resolve(local: string, zone: string): number {
  try {
    return resolveGameLocalStart(local, zone).startsAt;
  } catch (error) {
    if (error instanceof GameLocalTimeError) {
      const reason = error.code === 'nonexistent_local_time' ? 'does not exist' : 'occurs twice';
      throw new GameScheduleError(error.code,
        `${local} ${reason} in ${zone} because the clocks change. Choose another start time.`, local, zone);
    }
    throw error;
  }
}

function todayInZone(now: number, zone: string): string {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(now).map(part => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

/** A civil cutoff, not a game instant: preserve local time across DST. A cutoff
 * in a gap/overlap remains a valid boundary; actual games resolve separately.
 */
export function gameScheduleWindow(now: number, timeZone: unknown) {
  if (!Number.isFinite(now) || !Number.isFinite(new Date(now).getTime())) {
    throw new Error('A valid captured request time is required.');
  }
  const zone = canonicalZone(timeZone);
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {timeZone: zone,
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
    second: '2-digit', hourCycle: 'h23'}).formatToParts(now).map(part => [part.type, part.value]));
  const civil = `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}.${String(new Date(now).getUTCMilliseconds()).padStart(3, '0')}`;
  const horizonLocal = new Date(Date.parse(civil + 'Z') + MAX_SCHEDULE_WEEKS * 7 * DAY).toISOString().slice(0, -1);
  return {timeZone: zone, horizonLocal};
}

/** Pure planning only. Pass the same captured request time through preview/create.
 * Accepts the scheduling fields of a game body; the route still validates all
 * other fields, actor/court permissions, request size and confirmation binding.
 * No dates, IDs, permissions or writes are trusted from a client-generated list.
 */
export function planGameSchedule(body: Record<string, unknown>, now: number): GameSchedulePlan {
  if (!Number.isFinite(now) || !Number.isFinite(new Date(now).getTime())) {
    throw new Error('A valid captured request time is required.');
  }
  const duration = body.durationMinutes;
  if (typeof duration !== 'number' || !Number.isInteger(duration) || duration < 30 || duration > 240 || duration % 15 !== 0) {
    throw new GameScheduleError('invalid_duration', 'Choose a duration from 30 to 240 minutes in 15-minute steps.');
  }
  const {local, naive} = localStamp(body.startLocal);
  const modern = Object.hasOwn(body, 'schedule');
  if (modern && Object.hasOwn(body, 'repeatWeeks')) {
    throw new GameScheduleError('invalid_schedule', 'Use schedule or repeatWeeks, not both.');
  }
  const rule = modern ? weeklyRule(body.schedule) : null;
  const legacyWeeks = body.repeatWeeks ?? 1;
  if (!modern && (typeof legacyWeeks !== 'number' || !Number.isInteger(legacyWeeks) || legacyWeeks < 1 || legacyWeeks > 12)) {
    throw new GameScheduleError('invalid_weeks', 'Choose one game or 2-12 weekly occurrences.');
  }
  // Legacy zone/time handling and date horizons are deliberately unchanged.
  const zone = rule ? canonicalZone(body.timeZone) : gameStart(local, body.timeZone, now).timeZone;
  const horizonLocal = rule ? gameScheduleWindow(now, zone).horizonLocal : null;
  const weeks = rule?.weeks ?? Number(legacyWeeks);
  const weekdays = rule?.weekdays ?? Object.freeze([new Date(naive).getUTCDay() || 7]);
  if (rule && local.slice(0, 10) < todayInZone(now, zone)) {
    throw new GameScheduleError('start_in_past', 'Choose a schedule start date on or after today at the court.', local, zone);
  }
  const occurrences: ScheduledOccurrence[] = [];
  for (let offset = 0; offset < weeks * 7; offset++) {
    const date = new Date(naive + offset * DAY);
    const weekday = date.getUTCDay() || 7;
    if (!weekdays.includes(weekday)) continue;
    const startLocal = date.toISOString().slice(0, 16);
    const startsAt = rule ? resolve(startLocal, zone) : gameStart(startLocal, zone, now).startsAt;
    if (rule && startsAt <= now) {
      throw new GameScheduleError('start_in_past', `${startLocal} must be in the future at the court.`, startLocal, zone);
    }
    if (horizonLocal && startLocal > horizonLocal) {
      throw new GameScheduleError('outside_schedule_window',
        `${startLocal} is beyond the 26-week limit (${horizonLocal} in ${zone}). Choose fewer weeks or extend later.`, startLocal, zone, horizonLocal);
    }
    occurrences.push(Object.freeze({ordinal: occurrences.length + 1, week: Math.floor(offset / 7) + 1,
      originalWeekday: weekday, startLocal, startsAt, endsAt: startsAt + duration * 60_000}));
  }
  // The validated rule bounds this before any caller can build a write batch.
  if (!occurrences.length || occurrences.length > MAX_SCHEDULE_OCCURRENCES) {
    throw new GameScheduleError('invalid_schedule', 'Choose a schedule with 1 to 182 games.');
  }
  return Object.freeze({mode: rule ? 'weekly-v1' : weeks === 1 ? 'single' : 'legacy-weekly',
    startLocal: local, timeZone: zone, durationMinutes: duration, weeks, weekdays, rule,
    totalOccurrences: occurrences.length, isSeries: occurrences.length > 1, horizonLocal,
    coverageEndLocalDate: new Date(naive + weeks * 7 * DAY).toISOString().slice(0, 10),
    occurrences: Object.freeze(occurrences)});
}
