import {expect, test} from 'vitest';
import {exceedsLegacyScheduleWindow} from '../src/schedule-limit';
import {gameStart} from '../functions/lib/game-time';

test('legacy create uses the same 180-day cutoff as the API in the court time zone', () => {
    const now = Date.parse('2027-01-02T12:00:00Z');
    for (const [zone, cutoff, tooLate] of [
        ['America/New_York', '2027-07-01T08:00', '2027-07-01T08:01'],
        ['Asia/Tokyo', '2027-07-01T21:00', '2027-07-01T21:01'],
    ]) {
        expect(exceedsLegacyScheduleWindow(cutoff, 1, zone, now)).toBe(false);
        expect(gameStart(cutoff, zone, now).startsAt).toBe(now + 180 * 86_400_000);
        expect(exceedsLegacyScheduleWindow(tooLate, 1, zone, now)).toBe(true);
        expect(() => gameStart(tooLate, zone, now)).toThrow(/within the next 180 days/);
    }
});

test('legacy weekly creation rejects a last occurrence beyond the cutoff', () => {
    const now = Date.parse('2027-01-02T12:00:00Z');
    const zone = 'America/New_York';
    expect(exceedsLegacyScheduleWindow('2027-06-24T08:00', 2, zone, now)).toBe(false);
    expect(exceedsLegacyScheduleWindow('2027-06-25T08:00', 2, zone, now)).toBe(true);
    expect(exceedsLegacyScheduleWindow('2027-06-25T08:00', 1, zone, now)).toBe(false);
    expect(exceedsLegacyScheduleWindow('', 1, zone, now)).toBe(false);
});
