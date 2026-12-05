import Foundation
import Testing
@testable import ScheduleValidation

private func date(_ ordinal: Int) -> NativeScheduleDate {
    NativeScheduleDate(ordinal: ordinal, startsAt: "2026-12-10T18:00:00Z", endsAt: "2026-12-10T19:00:00Z")
}
private func page(_ ordinals: [Int], total: Int = 4, cursor: Int? = nil, horizon: String = "2027-06-04", hash: String = "reviewed") -> NativeSchedulePreview {
    NativeSchedulePreview(planHash: hash, totalOccurrences: total, isSeries: true,
        timeZone: "America/New_York", horizonLocal: horizon, first: date(1),
        last: date(4), occurrences: ordinals.map(date), nextAfterOrdinal: cursor)
}

@Test func acceptsCompleteCreationPage() throws {
    try page([1, 2], cursor: 2).validateNext(page([3, 4]), shown: [date(1), date(2)], position: 2, creation: true)
}
@Test func acceptsExtensionLifetimeOrdinals() throws {
    try page([53, 55], cursor: 2).validateNext(page([57, 59]), shown: [date(53), date(55)], position: 2, creation: false)
}
@Test func rejectsPrematureTerminalPage() {
    #expect(throws: NativeScheduleValidation.self) {
        try page([1, 2], cursor: 2).validateNext(page([3]), shown: [date(1), date(2)], position: 2, creation: true)
    }
}
@Test func rejectsCreationOrdinalGap() {
    #expect(throws: NativeScheduleValidation.self) {
        try page([1, 2], cursor: 2).validateNext(page([3, 5]), shown: [date(1), date(2)], position: 2, creation: true)
    }
}
@Test func rejectsCursorAfterCompleteCount() {
    #expect(throws: NativeScheduleValidation.self) {
        try page([1, 2], cursor: 2).validateNext(page([3, 4], cursor: 4), shown: [date(1), date(2)], position: 2, creation: true)
    }
}
@Test func rejectsDuplicateAndReplayedDates() {
    for ordinals in [[3, 3], [2, 3]] {
        #expect(throws: NativeScheduleValidation.self) {
            try page([1, 2], cursor: 2).validateNext(page(ordinals), shown: [date(1), date(2)], position: 2, creation: false)
        }
    }
}
@Test func rejectsIncorrectPagePosition() {
    #expect(throws: NativeScheduleValidation.self) {
        try page([1, 2], cursor: 2).validateNext(page([3, 4]), shown: [date(1), date(2)], position: 1, creation: false)
    }
}
@Test func validatesRuleAndSortsWeekdays() throws {
    let rule = try NativeScheduleBody.rule(weeks: 26, weekdays: [7, 2])
    #expect(rule["weekdays"] as? [Int] == [2, 7])
    for weeks in [0, 27] {
        #expect(throws: NativeScheduleValidation.self) { try NativeScheduleBody.rule(weeks: weeks, weekdays: [2]) }
    }
    #expect(throws: NativeScheduleValidation.self) { try NativeScheduleBody.rule(weeks: 1, weekdays: []) }
}

@Test func acceptsAdvancingDisplayCutoff() throws {
    for creation in [true, false] {
        try page([1, 2], cursor: 2, horizon: "2027-06-04T18:47:56.094")
            .validateNext(page([3, 4], horizon: "2027-06-04T18:49:34.398"),
                shown: [date(1), date(2)], position: 2, creation: creation)
    }
}
@Test func rejectsChangedPlanWithAdvancingCutoff() {
    for creation in [true, false] {
        #expect(throws: NativeScheduleValidation.self) {
            try page([1, 2], cursor: 2, horizon: "2027-06-04T18:47:56.094")
                .validateNext(page([3, 4], horizon: "2027-06-04T18:49:34.398", hash: "changed"),
                    shown: [date(1), date(2)], position: 2, creation: creation)
        }
    }
}

@Test func extensionLimitUsesSavedPatternAndExactServerCutoff() throws {
    // Eight covered weeks, four games per week: remaining weeks are not 26 - 32 games.
    let limit = try #require(NativeExtensionLimit.calculate(coverageEnd: "2027-01-29",
        startTime: "19:56", weekdays: [1, 3, 5, 7], cutoff: "2027-06-02T19:03:11.959"))
    #expect(limit.weeks == 17)
    #expect(limit.lastDate == "2027-05-26")
    let later = try #require(NativeExtensionLimit.calculate(coverageEnd: "2027-01-29",
        startTime: "19:56", weekdays: [1, 3, 5, 7], cutoff: "2027-06-04T20:00:00.000"))
    #expect(later.weeks == 18)
    #expect(later.lastDate == "2027-06-02")
}
@Test func extensionLimitHandlesNoRoomAndStoppedWeekdays() throws {
    let limit = try #require(NativeExtensionLimit.calculate(coverageEnd: "2027-06-04",
        startTime: "19:56", weekdays: [5], cutoff: "2027-06-04T19:03:11.959"))
    #expect(limit.weeks == 0)
    #expect(limit.lastDate == nil)
    #expect(NativeExtensionLimit.calculate(coverageEnd: "2027-06-04", startTime: "19:56",
        weekdays: [], cutoff: "2027-06-04T19:03:11.959") == nil)
}
