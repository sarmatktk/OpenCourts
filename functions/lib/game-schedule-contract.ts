import {AuthError} from './auth';
import {MAX_SCHEDULE_OCCURRENCES, MAX_SCHEDULE_WEEKS, SCHEDULE_PREVIEW_PAGE_SIZE,
  type GameSchedulePlan, type ScheduledOccurrence} from './game-schedule';

/** Do not pass true until the migration, create/reconcile paths and preview
 * authorization are ready. This module adds no routes and enables nothing.
 */
export function gameSchedulingCapabilities(ready = false) {
  return {version: 1 as const, weekly: {enabled: ready, scheduleVersions: ready ? [1] : [],
    maxWeeks: MAX_SCHEDULE_WEEKS, maxOccurrences: MAX_SCHEDULE_OCCURRENCES,
    weekdayNumbering: 'iso-8601' as const, horizon: 'rolling-court-local-weeks' as const},
    extension: {enabled: ready}, weekdayStop: {enabled: ready},
    preview: {enabled: ready, pageSize: SCHEDULE_PREVIEW_PAGE_SIZE}};
}

function occurrenceDto(occurrence: ScheduledOccurrence, timeZone: string) {
  return {ordinal: occurrence.ordinal, week: occurrence.week, originalWeekday: occurrence.originalWeekday,
    startLocal: occurrence.startLocal, startsAt: new Date(occurrence.startsAt).toISOString(),
    endsAt: new Date(occurrence.endsAt).toISOString(), timeZone};
}

/** Pure response projection, not a public endpoint or authorization/confirmation.
 * afterOrdinal is a position in the SAME plan, not a bearer token. The future
 * route must bind pagination to the actor and exact normalized preview inputs.
 */
export function gameSchedulePreviewPage(plan: GameSchedulePlan, afterOrdinal: unknown = 0) {
  if (typeof afterOrdinal !== 'number' || !Number.isInteger(afterOrdinal) || afterOrdinal < 0 || afterOrdinal >= plan.totalOccurrences) {
    throw new AuthError(400, 'Choose a valid position in this schedule preview.');
  }
  const slice = plan.occurrences.slice(afterOrdinal, afterOrdinal + SCHEDULE_PREVIEW_PAGE_SIZE);
  const lastOrdinal = slice[slice.length - 1].ordinal;
  return {version: 1 as const, mode: plan.mode, rule: plan.rule,
    startLocal: plan.startLocal, timeZone: plan.timeZone, durationMinutes: plan.durationMinutes,
    weeks: plan.weeks, weekdays: plan.weekdays, totalOccurrences: plan.totalOccurrences, isSeries: plan.isSeries,
    horizonLocal: plan.horizonLocal, coverageEndLocalDate: plan.coverageEndLocalDate,
    first: occurrenceDto(plan.occurrences[0], plan.timeZone),
    last: occurrenceDto(plan.occurrences[plan.totalOccurrences - 1], plan.timeZone),
    occurrences: slice.map(row => occurrenceDto(row, plan.timeZone)),
    nextAfterOrdinal: lastOrdinal < plan.totalOccurrences ? lastOrdinal : null};
}

/** New series use additive occurrence metadata; never label 52 dates as weeks.
 * The persisted seriesId and participant IDs are assigned by the future writer.
 */
export function legacySchedulePosition(plan: GameSchedulePlan, ordinal: number) {
  if (!Number.isInteger(ordinal) || ordinal < 1 || ordinal > plan.totalOccurrences) {
    throw new AuthError(400, 'Choose a valid occurrence in this schedule.');
  }
  return plan.mode === 'legacy-weekly' ? {seriesWeek: ordinal, seriesWeeks: plan.weeks} :
    {seriesWeek: null, seriesWeeks: null};
}
