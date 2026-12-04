import {describe, expect, it, vi} from 'vitest';
import {AuthError, readJson} from '../functions/lib/auth';
import {gameStart, GameLocalTimeError, resolveGameLocalStart} from '../functions/lib/game-time';
import {GameScheduleError, gameScheduleWindow, planGameSchedule, type ScheduleErrorCode} from '../functions/lib/game-schedule';
import {gameSchedulePreviewPage, gameSchedulingCapabilities, legacySchedulePosition} from '../functions/lib/game-schedule-contract';

const DAY = 86_400_000;
const now = Date.parse('2027-01-05T00:00:00Z');
function input(overrides: Record<string, unknown> = {}) {
  return {startLocal: '2027-01-05T18:00', timeZone: 'UTC', durationMinutes: 120,
    schedule: {version: 1, frequency: 'weekly', weeks: 26, weekdays: [2, 3]}, ...overrides};
}
function rule(overrides: Record<string, unknown> = {}) {
  return {version: 1, frequency: 'weekly', weeks: 26, weekdays: [2, 3], ...overrides};
}
function legacy(overrides: Record<string, unknown> = {}) {
  return {startLocal: '2027-01-05T18:00', timeZone: 'UTC', durationMinutes: 120, ...overrides};
}
function rejects(body: Record<string, unknown>, code: ScheduleErrorCode, at = now) {
  let caught: unknown;
  try { planGameSchedule(body, at); } catch (error) { caught = error; }
  expect(caught).toBeInstanceOf(GameScheduleError);
  expect(caught).toMatchObject({status: 400, code});
  return caught as GameScheduleError;
}

describe('weekly calendar generation', () => {
  it.each([1, 2, 12, 13, 26].flatMap(weeks => [[2], [2, 3], [1, 2, 3, 4, 5, 6, 7]].map(weekdays => ({weeks, weekdays}))))(
    '$weeks weeks on $weekdays generates exactly weeks × days, in stable order', ({weeks, weekdays}) => {
      const plan = planGameSchedule(input({schedule: rule({weeks, weekdays})}), now);
      expect(plan.totalOccurrences).toBe(weeks * weekdays.length);
      expect(plan.isSeries).toBe(plan.totalOccurrences > 1);
      expect(plan.mode).toBe('weekly-v1');
      expect(new Set(plan.occurrences.map(row => row.startsAt)).size).toBe(plan.totalOccurrences);
      for (const [index, row] of plan.occurrences.entries()) {
        expect(row.ordinal).toBe(index + 1);
        expect(row.originalWeekday).toBe(new Date(row.startsAt).getUTCDay() || 7);
        expect(weekdays).toContain(row.originalWeekday);
        expect(row.endsAt - row.startsAt).toBe(120 * 60_000);
        expect(row.startLocal.slice(11)).toBe('18:00');
        if (index) expect(row.startsAt).toBeGreaterThan(plan.occurrences[index - 1].startsAt);
      }
    });

  it('matches the 52-game and 182-game dated design examples', () => {
    const twice = planGameSchedule(input(), now);
    expect(twice.occurrences[0].startLocal).toBe('2027-01-05T18:00');
    expect(twice.occurrences.at(-1)?.startLocal).toBe('2027-06-30T18:00');
    expect(twice.occurrences.at(-1)?.week).toBe(26);
    const daily = planGameSchedule(input({schedule: rule({weekdays: [1, 2, 3, 4, 5, 6, 7]})}), now);
    expect(daily.totalOccurrences).toBe(182);
    expect(daily.occurrences.at(-1)?.startLocal).toBe('2027-07-05T18:00');
  });

  it.each([
    ['2027-01-07T18:00', '2027-01-12T18:00', '2027-01-13T18:00', [2, 3]],
    ['2027-01-06T18:00', '2027-01-06T18:00', '2027-01-12T18:00', [2, 3]],
    ['2026-12-30T18:00', '2026-12-30T18:00', '2027-01-05T18:00', [2, 3]],
    ['2027-01-31T18:00', '2027-01-31T18:00', '2027-02-01T18:00', [1, 7]]
  ] as const)('uses full rolling weeks beginning %s', (startLocal, first, last, weekdays) => {
    const plan = planGameSchedule(input({startLocal, schedule: rule({weeks: 1, weekdays})}), Math.min(now, Date.parse(startLocal + ':00Z') - DAY));
    expect(plan.totalOccurrences).toBe(2);
    expect(plan.occurrences[0].startLocal).toBe(first);
    expect(plan.occurrences.at(-1)?.startLocal).toBe(last);
    expect(plan.occurrences.every(row => row.week === 1)).toBe(true);
  });

  it('includes leap day', () => {
    const plan = planGameSchedule(input({startLocal: '2028-02-28T18:00', schedule: rule({weeks: 1, weekdays: [1, 2]})}), Date.parse('2028-01-01T00:00Z'));
    expect(plan.occurrences.map(row => row.startLocal)).toEqual(['2028-02-28T18:00', '2028-02-29T18:00']);
  });

  it('normalizes weekday order, copies caller data and is deterministic with an explicit clock', () => {
    const days = [3, 2], body = input({schedule: rule({weeks: 2, weekdays: days})});
    const clock = vi.spyOn(Date, 'now').mockImplementation(() => { throw new Error('Unexpected ambient clock'); });
    try {
      const first = planGameSchedule(body, now);
      expect(first).toEqual(planGameSchedule(input({schedule: rule({weeks: 2, weekdays: [2, 3]})}), now));
      expect(days).toEqual([3, 2]);
      days[0] = 7;
      expect(first.weekdays).toEqual([2, 3]);
      expect(Object.isFrozen(first)).toBe(true);
      expect(Object.isFrozen(first.occurrences[0])).toBe(true);
      expect(Object.isFrozen(first.rule?.weekdays)).toBe(true);
    } finally { clock.mockRestore(); }
  });
  it('keeps planned date identity stable while the display cutoff advances', () => {
    const preview = planGameSchedule(input(), now);
    const confirm = planGameSchedule(input(), now + 60_000);
    expect(confirm.occurrences).toEqual(preview.occurrences);
    expect(confirm.rule).toEqual(preview.rule);
    expect(confirm.coverageEndLocalDate).toBe(preview.coverageEndLocalDate);
    expect(confirm.horizonLocal).not.toBe(preview.horizonLocal);
  });
});

describe('strict schedule inputs', () => {
  it.each([0, 27, 52, 53, 364, 1000000, -1, 2.5, '4', null, undefined, true, NaN, Infinity])('rejects weeks %s', weeks => {
    rejects(input({schedule: rule({weeks})}), 'invalid_weeks');
  });
  it.each([[], [0], [8], [1.5], ['2'], [2, 2], [1, 2, 3, 4, 5, 6, 7, 1], null, 'Tuesday', 2, [true], [null]].map(weekdays => ({weekdays})))('rejects weekdays $weekdays', ({weekdays}) => {
    rejects(input({schedule: rule({weekdays})}), 'invalid_weekdays');
  });
  it.each([null, undefined, [], 'weekly', 1, {}, rule({version: 2}), rule({frequency: 'monthly'}), rule({weeks: 4, dates: []})].map(schedule => ({schedule})))('rejects unsupported schedule $schedule', ({schedule}) => {
    rejects(input({schedule}), 'invalid_schedule');
  });
  it.each([1, null, undefined])('rejects ambiguous old/new scheduling fields %s', repeatWeeks => {
    rejects(input({repeatWeeks}), 'invalid_schedule');
  });
  it.each(['2027-02-29T18:00', '2027-04-31T18:00', '2027-01-05T24:00', '2027-01-05T18:60', '2027-01-05', '2027-01-05T18:00Z', '2027-01-05T18:00:00', ' 2027-01-05T18:00', null, 100])('rejects invalid local date %s', startLocal => {
    rejects(input({startLocal}), 'invalid_start');
  });
  it.each(['Not/AZone', '+03:00', '-05:00', '', 'a'.repeat(81), null, 10])('rejects invalid named zone %s', timeZone => {
    rejects(input({timeZone}), 'invalid_time_zone');
  });
  it.each([0, 29, 31, 241, 120.5, '120', null, undefined, NaN])('rejects invalid duration %s', durationMinutes => {
    rejects(input({durationMinutes}), 'invalid_duration');
  });
  it.each([30, 45, 120, 240])('keeps existing valid duration %s', durationMinutes => {
    const plan = planGameSchedule(input({durationMinutes}), now);
    expect(plan.occurrences[0].endsAt - plan.occurrences[0].startsAt).toBe(durationMinutes * 60_000);
  });
  it('requires a valid captured clock', () => {
    for (const value of [NaN, Infinity, 9e20]) expect(() => planGameSchedule(input(), value)).toThrow('captured request time');
  });
});

describe('court-local time, DST and horizons', () => {
  it('preserves New York 6 PM across the spring and fall changes', () => {
    const spring = planGameSchedule(input({startLocal: '2027-03-02T18:00', timeZone: 'America/New_York', schedule: rule({weeks: 3, weekdays: [2]})}), Date.parse('2027-02-01T00:00Z'));
    expect(spring.occurrences.map(row => new Date(row.startsAt).toISOString())).toEqual([
      '2027-03-02T23:00:00.000Z', '2027-03-09T23:00:00.000Z', '2027-03-16T22:00:00.000Z'
    ]);
    const fall = planGameSchedule(input({startLocal: '2027-11-02T18:00', timeZone: 'America/New_York', schedule: rule({weeks: 2, weekdays: [2]})}), Date.parse('2027-10-01T00:00Z'));
    expect(fall.occurrences.map(row => new Date(row.startsAt).toISOString())).toEqual(['2027-11-02T22:00:00.000Z', '2027-11-09T23:00:00.000Z']);
  });
  it.each([
    ['2027-03-07T02:30', '2027-03-14T02:30', '2027-02-01', 'nonexistent_local_time'],
    ['2027-10-31T01:30', '2027-11-07T01:30', '2027-10-01', 'ambiguous_local_time']
  ] as const)('rejects the entire plan when a later selected date is invalid: %s', (startLocal, badDate, at, code) => {
    const error = rejects(input({startLocal, timeZone: 'America/New_York', schedule: rule({weeks: 2, weekdays: [7]})}), code, Date.parse(at));
    expect(error.startLocal).toBe(badDate);
    expect(error.timeZone).toBe('America/New_York');
    expect(error.message).toContain(badDate);
    expect(error.message).toContain('America/New_York');
  });
  it('does not resolve an unselected lower-bound day as an actual game', () => {
    const plan = planGameSchedule(input({startLocal: '2027-03-14T02:30', timeZone: 'America/New_York', schedule: rule({weeks: 1, weekdays: [2]})}), Date.parse('2027-02-01'));
    expect(plan.occurrences[0].startLocal).toBe('2027-03-16T02:30');
  });
  it('handles non-hour offsets and zones without DST', () => {
    const plan = planGameSchedule(input({timeZone: 'Asia/Kathmandu', schedule: rule({weeks: 26, weekdays: [2]})}), now);
    expect(new Date(plan.occurrences[0].startsAt).toISOString()).toBe('2027-01-05T12:15:00.000Z');
    expect(plan.occurrences.every(row => new Date(row.startsAt).toISOString().slice(11, 16) === '12:15')).toBe(true);
  });
  it('rejects half-hour DST gaps/overlaps', () => {
    rejects(input({startLocal: '2027-10-03T02:15', timeZone: 'Australia/Lord_Howe', schedule: rule({weeks: 1, weekdays: [7]})}), 'nonexistent_local_time', Date.parse('2027-09-01'));
    rejects(input({startLocal: '2027-04-04T01:45', timeZone: 'Australia/Lord_Howe', schedule: rule({weeks: 1, weekdays: [7]})}), 'ambiguous_local_time', Date.parse('2027-03-01'));
  });
  it('rejects a skipped local calendar day', () => {
    rejects(input({startLocal: '2011-12-29T12:00', timeZone: 'Pacific/Apia', schedule: rule({weeks: 1, weekdays: [5]})}), 'nonexistent_local_time', Date.parse('2011-12-01'));
  });
  it('retains elapsed-duration semantics across a clock change', () => {
    const plan = planGameSchedule(input({startLocal: '2027-03-14T01:30', timeZone: 'America/New_York', schedule: rule({weeks: 1, weekdays: [7]})}), Date.parse('2027-02-01'));
    expect(new Date(plan.occurrences[0].startsAt).toISOString()).toBe('2027-03-14T06:30:00.000Z');
    expect(new Date(plan.occurrences[0].endsAt).toISOString()).toBe('2027-03-14T08:30:00.000Z');
  });
  it('allows a start exactly at the 26-week civil cutoff and rejects a minute later', () => {
    const startLocal = '2027-07-06T00:00';
    expect(planGameSchedule(input({startLocal, schedule: rule({weeks: 1, weekdays: [2]})}), now).totalOccurrences).toBe(1);
    const error = rejects(input({startLocal: '2027-07-06T00:01', schedule: rule({weeks: 1, weekdays: [2]})}), 'outside_schedule_window');
    expect(error.horizonLocal).toBe('2027-07-06T00:00:00.000');
  });
  it('checks EVERY selected date and never truncates a later-starting schedule', () => {
    rejects(input({startLocal: '2027-01-19T18:00'}), 'outside_schedule_window');
    const shorter = planGameSchedule(input({startLocal: '2027-01-19T18:00', schedule: rule({weeks: 24})}), now);
    expect(shorter.totalOccurrences).toBe(48);
    expect(shorter.occurrences.at(-1)?.startLocal).toBe('2027-06-30T18:00');
  });
  it.each([
    ['2027-01-05T17:00:00Z', '2027-07-06T12:00', '2027-07-06T16:00:00Z', 4367, 2],
    ['2027-07-01T16:00:00Z', '2027-12-30T12:00', '2027-12-30T17:00:00Z', 4369, 4]
  ] as const)('uses calendar weeks across DST from %s', (at, cutoff, instant, elapsedHours, weekday) => {
    const captured = Date.parse(at);
    expect(gameScheduleWindow(captured, 'America/New_York').horizonLocal).toBe(cutoff + ':00.000');
    const plan = planGameSchedule(input({startLocal: cutoff, timeZone: 'America/New_York', schedule: rule({weeks: 1, weekdays: [weekday]})}), captured);
    expect(plan.occurrences[0].startsAt).toBe(Date.parse(instant));
    expect((plan.occurrences[0].startsAt - captured) / 3600000).toBe(elapsedHours);
  });
  it('preserves seconds and milliseconds in the cutoff', () => {
    const at = Date.parse('2027-01-05T12:34:56.789Z');
    expect(gameScheduleWindow(at, 'UTC').horizonLocal).toBe('2027-07-06T12:34:56.789');
    expect(planGameSchedule(input({startLocal: '2027-07-06T12:34', schedule: rule({weeks: 1, weekdays: [2]})}), at).totalOccurrences).toBe(1);
    rejects(input({startLocal: '2027-07-06T12:35', schedule: rule({weeks: 1, weekdays: [2]})}), 'outside_schedule_window', at);
  });
  it('treats a DST-gap cutoff as a civil boundary while resolving actual games', () => {
    const at = Date.parse('2026-09-13T06:30Z');
    expect(gameScheduleWindow(at, 'America/New_York').horizonLocal).toBe('2027-03-14T02:30:00.000');
    expect(planGameSchedule(input({startLocal: '2027-03-14T01:30', timeZone: 'America/New_York', schedule: rule({weeks: 1, weekdays: [7]})}), at).totalOccurrences).toBe(1);
    rejects(input({startLocal: '2027-03-14T02:30', timeZone: 'America/New_York', schedule: rule({weeks: 1, weekdays: [7]})}), 'nonexistent_local_time', at);
    rejects(input({startLocal: '2027-03-14T03:00', timeZone: 'America/New_York', schedule: rule({weeks: 1, weekdays: [7]})}), 'outside_schedule_window', at);
  });
  it('does not skip a same-day past selected time or permit past lower bounds', () => {
    rejects(input({startLocal: '2027-01-05T11:00', schedule: rule({weeks: 1, weekdays: [2]})}), 'start_in_past', Date.parse('2027-01-05T12:00Z'));
    rejects(input({startLocal: '2027-01-05T12:00', schedule: rule({weeks: 1, weekdays: [2]})}), 'start_in_past', Date.parse('2027-01-05T12:00Z'));
    rejects(input({startLocal: '2026-12-03T18:00', schedule: rule({weeks: 1, weekdays: [2]})}), 'start_in_past');
  });
  it('uses the court calendar day on either side of UTC midnight', () => {
    const at = Date.parse('2027-01-05T01:00Z');
    const west = planGameSchedule(input({startLocal: '2027-01-04T21:00', timeZone: 'America/New_York', schedule: rule({weeks: 1, weekdays: [1]})}), at);
    expect(new Date(west.occurrences[0].startsAt).toISOString()).toBe('2027-01-05T02:00:00.000Z');
    rejects(input({startLocal: '2027-01-04T18:00', timeZone: 'Pacific/Kiritimati', schedule: rule({weeks: 1, weekdays: [2]})}), 'start_in_past', at);
  });
});

describe('legacy and response contracts', () => {
  it('uses the existing byte-bounded JSON reader rather than widening request limits', async () => {
    const body = input({notes: 'Bring tennis balls.'});
    const request = (value: unknown) => new Request('http://localhost/api/games/schedule-preview', {
      method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(value)
    });
    expect(await readJson(request(body), 8192)).toEqual(body);
    await expect(readJson(request(input({notes: 'x'.repeat(8192)})), 8192)).rejects.toMatchObject({status: 413});
    await expect(readJson(request([body]), 8192)).rejects.toMatchObject({status: 400});
  });
  it.each([1, 2, 12])('retains %s legacy weekly games and their old week labels', repeatWeeks => {
    const plan = planGameSchedule(legacy({repeatWeeks}), now);
    expect(plan.totalOccurrences).toBe(repeatWeeks);
    expect(plan.rule).toBeNull();
    for (const [index, row] of plan.occurrences.entries()) {
      expect(row.startsAt).toBe(gameStart(row.startLocal, 'UTC', now).startsAt);
      expect(legacySchedulePosition(plan, index + 1)).toEqual(repeatWeeks === 1 ? {seriesWeek: null, seriesWeeks: null} : {seriesWeek: index + 1, seriesWeeks: repeatWeeks});
    }
  });
  it('retains omitted/null legacy defaults and the every-date 180-day guard', () => {
    expect(planGameSchedule(legacy(), now).mode).toBe('single');
    expect(planGameSchedule(legacy({repeatWeeks: null}), now).totalOccurrences).toBe(1);
    expect(() => planGameSchedule(legacy({startLocal: '2027-06-01T18:00', repeatWeeks: 12}), Date.parse('2027-01-01'))).toThrow('within the next 180 days');
    expect(() => planGameSchedule(legacy({repeatWeeks: 13}), now)).toThrow('2-12');
  });
  it('leaves misleading week labels null for new schedules, including one-date repeats', () => {
    const plan = planGameSchedule(input(), now);
    expect(legacySchedulePosition(plan, 52)).toEqual({seriesWeek: null, seriesWeeks: null});
    const single = planGameSchedule(input({schedule: rule({weeks: 1, weekdays: [2]})}), now);
    expect(single.isSeries).toBe(false);
    expect(legacySchedulePosition(single, 1)).toEqual({seriesWeek: null, seriesWeeks: null});
    expect(() => legacySchedulePosition(single, 2)).toThrow('valid occurrence');
  });
  it('pages every maximum-size date once with a compact serializable response', () => {
    const plan = planGameSchedule(input({schedule: rule({weekdays: [1, 2, 3, 4, 5, 6, 7]})}), now);
    let after: number | null = 0;
    const ordinals: number[] = [];
    while (after !== null) {
      const page = gameSchedulePreviewPage(plan, after);
      expect(page.occurrences.length).toBeLessThanOrEqual(20);
      expect(page.totalOccurrences).toBe(182);
      expect(page.first.ordinal).toBe(1);
      expect(page.last.ordinal).toBe(182);
      expect(page.last.startLocal).toBe('2027-07-05T18:00');
      expect(JSON.parse(JSON.stringify(page))).toEqual(page);
      expect(new TextEncoder().encode(JSON.stringify(page)).length).toBeLessThan(8192);
      ordinals.push(...page.occurrences.map(row => row.ordinal));
      if (page.nextAfterOrdinal !== null) expect(page.nextAfterOrdinal).toBeGreaterThan(after);
      after = page.nextAfterOrdinal;
    }
    expect(ordinals).toEqual(Array.from({length: 182}, (_, index) => index + 1));
  });
  it.each([-1, 1.5, '20', null, Infinity, NaN, 52, 104, 100000])('rejects invalid preview position %s', after => {
    expect(() => gameSchedulePreviewPage(planGameSchedule(input(), now), after)).toThrow(AuthError);
  });
  it('does not advertise new routes or capabilities by default', () => {
    expect(gameSchedulingCapabilities()).toMatchObject({weekly: {enabled: false, scheduleVersions: []},
      extension: {enabled: false}, weekdayStop: {enabled: false}, preview: {enabled: false}});
    expect(gameSchedulingCapabilities(false)).toEqual(gameSchedulingCapabilities());
    expect(gameSchedulingCapabilities(true)).toEqual({version: 1, weekly: {enabled: true, scheduleVersions: [1], maxWeeks: 26, maxOccurrences: 182, weekdayNumbering: 'iso-8601', horizon: 'rolling-court-local-weeks'}, extension: {enabled: true}, weekdayStop: {enabled: true}, preview: {enabled: true, pageSize: 20}});
  });
  it('retains legacy time error messages/status while exposing typed DST causes', () => {
    expect(() => gameStart('2027-03-14T02:30', 'America/New_York', Date.parse('2027-02-01'))).toThrow('This local time does not exist');
    expect(() => resolveGameLocalStart('2027-11-07T01:30', 'America/New_York')).toThrow(GameLocalTimeError);
    expect(() => gameStart('2027-12-01T18:00', 'UTC', now)).toThrow('within the next 180 days');
    expect(resolveGameLocalStart('2027-12-01T18:00', 'UTC').startsAt).toBe(Date.parse('2027-12-01T18:00Z'));
  });
});
