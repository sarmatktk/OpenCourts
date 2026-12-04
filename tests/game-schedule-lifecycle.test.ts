import {describe, expect, it} from 'vitest';
import {planSeriesExtension, planSeriesWeekdayStop, type SeriesScheduleState} from '../functions/lib/game-schedule-lifecycle';

const now = Date.parse('2027-07-06T00:00Z');
function state(overrides: Partial<SeriesScheduleState> = {}): SeriesScheduleState {
  return {seriesId: '10000000-0000-4000-8000-000000000001', version: 7, status: 'active',
    originLocalDate: '2027-01-05', startTime: '18:00', timeZone: 'UTC', durationMinutes: 120,
    weekdays: [2, 3], coveredWeeks: 26, coverageEndLocalDate: '2027-07-06', lastOrdinal: 52, ...overrides};
}

describe('pure extension planning (no database writes)', () => {
  it.each([1, 13, 26])('adds %s periods to the same identity without rewriting existing dates', weeks => {
    const current = state();
    const plan = planSeriesExtension(current, weeks, now);
    expect(plan.seriesId).toBe(current.seriesId);
    expect(plan.expectedVersion).toBe(7);
    expect(plan.nextVersion).toBe(8);
    expect(plan.coveredWeeks).toBe(26 + weeks);
    expect(plan.batch.totalOccurrences).toBe(weeks * 2);
    expect(plan.occurrences[0]).toMatchObject({ordinal: 53, week: 27, startLocal: '2027-07-06T18:00'});
    expect(plan.lastOrdinal).toBe(52 + weeks * 2);
    expect(current).toEqual(state());
  });
  it('may exceed 26 lifetime weeks while limiting only new dates', () => {
    const plan = planSeriesExtension(state(), 26, now);
    expect(plan.coveredWeeks).toBe(52);
    expect(plan.occurrences.at(-1)?.startLocal).toBe('2027-12-29T18:00');
    expect(plan.batch.coverageEndLocalDate).toBe('2028-01-04');
  });
  it('does not impose a 182-record lifetime cap', () => {
    const plan = planSeriesExtension(state({coveredWeeks: 52, coverageEndLocalDate: '2028-01-04', lastOrdinal: 364,
      weekdays: [1, 2, 3, 4, 5, 6, 7]}), 26, Date.parse('2028-01-04T00:00Z'));
    expect(plan.batch.totalOccurrences).toBe(182);
    expect(plan.occurrences[0].ordinal).toBe(365);
    expect(plan.lastOrdinal).toBe(546);
    expect(plan.coveredWeeks).toBe(78);
  });
  it('uses stored coverage even when the last occurrence was cancelled', () => {
    const current = {...state(), lastActiveDate: '2027-06-22'};
    expect(planSeriesExtension(current, 1, now).occurrences[0].startLocal).toBe('2027-07-06T18:00');
  });
  it('reuses a snapshot deterministically, leaving actual race rejection to atomic apply', () => {
    const a = planSeriesExtension(state(), 13, now), b = planSeriesExtension(state(), 13, now);
    expect(a).toEqual(b);
    expect(a.expectedVersion).toBe(b.expectedVersion);
    expect(Object.isFrozen(a.occurrences)).toBe(true);
  });
  it('rejects later extension periods that do not fit the current horizon', () => {
    expect(() => planSeriesExtension(state(), 26, Date.parse('2027-06-01'))).toThrow('26-week limit');
    expect(planSeriesExtension(state(), 20, Date.parse('2027-06-01')).batch.totalOccurrences).toBe(40);
  });
  it('does not backfill or silently jump over expired coverage', () => {
    expect(() => planSeriesExtension(state(), 1, Date.parse('2027-07-20'))).toThrow('on or after today');
  });
  it.each([0, 27, 52, 1.5, '4', null])('rejects invalid extension weeks %s', weeks => {
    expect(() => planSeriesExtension(state(), weeks, now)).toThrow('1 to 26');
  });
  it.each([
    {status: 'closed'}, {weekdays: []}, {version: 0}, {version: 1.5}, {coveredWeeks: 0},
    {coverageEndLocalDate: '2027-07-07'}, {originLocalDate: '2027-02-30'}, {startTime: '24:00'},
    {weekdays: [2, 2]}, {lastOrdinal: 0}, {lastOrdinal: Number.MAX_SAFE_INTEGER}, {version: Number.MAX_SAFE_INTEGER}
  ] as Partial<SeriesScheduleState>[])('rejects invalid/closed snapshot %j', overrides => {
    expect(() => planSeriesExtension(state(overrides), 1, now)).toThrow();
  });
});

describe('weekday-stop pattern planning (not occurrence cancellation)', () => {
  it('stops original Tuesday and keeps Wednesday in all future extension previews', () => {
    const current = state();
    const stop = planSeriesWeekdayStop(current, {ordinal: 1, originalWeekday: 2});
    expect(stop).toMatchObject({expectedVersion: 7, nextVersion: 8, fromOrdinal: 1, originalWeekday: 2, weekdays: [3], status: 'active'});
    const next = {...current, version: stop.nextVersion, weekdays: stop.weekdays};
    const extension = planSeriesExtension(next, 26, now);
    expect(extension.batch.totalOccurrences).toBe(26);
    expect(extension.occurrences.every(row => row.originalWeekday === 3)).toBe(true);
    expect(extension.occurrences[0].startLocal).toBe('2027-07-07T18:00');
    expect(current.weekdays).toEqual([2, 3]);
  });
  it('uses original identity rather than a moved occurrence weekday', () => {
    const storedAnchor = {ordinal: 41, originalWeekday: 2, actualStart: '2027-05-28T18:00'};
    expect(planSeriesWeekdayStop(state(), storedAnchor).weekdays).toEqual([3]);
  });
  it('closes the pattern when stopping its last active weekday', () => {
    const current = state({weekdays: [2], lastOrdinal: 26});
    const stop = planSeriesWeekdayStop(current, {ordinal: 1, originalWeekday: 2});
    expect(stop.status).toBe('closed');
    expect(stop.weekdays).toEqual([]);
    expect(() => planSeriesExtension({...current, status: stop.status, weekdays: stop.weekdays, version: stop.nextVersion}, 1, now)).toThrow('has ended');
  });
  it('marks extension and weekday stop with the same revision so apply must arbitrate', () => {
    const current = state();
    expect(planSeriesExtension(current, 1, now).expectedVersion).toBe(planSeriesWeekdayStop(current, {ordinal: 1, originalWeekday: 2}).expectedVersion);
    expect(() => planSeriesWeekdayStop(state({weekdays: [3]}), {ordinal: 1, originalWeekday: 2})).toThrow('already stopped');
  });
  it.each([{ordinal: 0, originalWeekday: 2}, {ordinal: 53, originalWeekday: 2}, {ordinal: 1.5, originalWeekday: 2},
    {ordinal: 1, originalWeekday: 0}, {ordinal: 1, originalWeekday: 8}])('rejects invalid anchor %j', anchor => {
    expect(() => planSeriesWeekdayStop(state(), anchor)).toThrow('Refresh the current series');
  });
});
