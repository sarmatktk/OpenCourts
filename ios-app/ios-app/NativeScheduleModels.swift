import Foundation

nonisolated struct NativeScheduleCapabilities: Decodable, Sendable {
    struct Weekly: Decodable, Sendable {
        let enabled: Bool
        let scheduleVersions: [Int]
        let maxWeeks: Int
    }
    struct Feature: Decodable, Sendable { let enabled: Bool }
    let version: Int
    let weekly: Weekly
    let preview: Feature
    let `extension`: Feature
    let weekdayStop: Feature

    var canCreate: Bool {
        version == 1 && weekly.enabled && weekly.scheduleVersions.contains(1) &&
            weekly.maxWeeks == 26 && preview.enabled
    }
    // Existing series management is independent of whether the server currently
    // allows creating new recurring schedules or previewing a new schedule.
    var canManage: Bool { version == 1 && weekdayStop.enabled }
    var canExtend: Bool { version == 1 && self.extension.enabled }
}

nonisolated struct NativeScheduleDate: Decodable, Identifiable, Sendable {
    let ordinal: Int
    let startsAt: String
    let endsAt: String
    var id: Int { ordinal }
}

nonisolated struct NativeSchedulePreview: Decodable, Sendable {
    let planHash: String
    let totalOccurrences: Int
    let isSeries: Bool
    let timeZone: String
    let horizonLocal: String
    let first: NativeScheduleDate
    let last: NativeScheduleDate
    let occurrences: [NativeScheduleDate]
    let nextAfterOrdinal: Int?

    // The cutoff advances with server time between pages; the plan hash protects
    // the reviewed schedule. Extension cursors count positions, not lifetime ordinals.
    func validateNext(_ next: Self, shown: [NativeScheduleDate], position: Int, creation: Bool) throws {
        guard next.planHash == planHash, next.totalOccurrences == totalOccurrences,
              next.timeZone == timeZone, next.isSeries == isSeries,
              next.first.ordinal == first.ordinal, next.last.ordinal == last.ordinal,
              position == shown.count, !next.occurrences.isEmpty,
              Set(shown.map(\.ordinal)).isDisjoint(with: next.occurrences.map(\.ordinal)),
              zip(next.occurrences, next.occurrences.dropFirst()).allSatisfy({ $1.ordinal > $0.ordinal }),
              next.occurrences.first.map({ $0.ordinal > (shown.last?.ordinal ?? 0) }) == true,
              next.nextAfterOrdinal == nil || next.nextAfterOrdinal == position + next.occurrences.count,
              shown.count + next.occurrences.count <= totalOccurrences else {
            throw NativeScheduleValidation.changedPreview
        }
        // A terminal page must complete the reviewed count; never strand review
        // with missing dates and no cursor. Extension ordinals may have gaps.
        let combinedCount = shown.count + next.occurrences.count
        guard (next.nextAfterOrdinal == nil) == (combinedCount == totalOccurrences) else {
            throw NativeScheduleValidation.changedPreview
        }
        if creation && !next.occurrences.enumerated().allSatisfy({ $0.element.ordinal == shown.count + $0.offset + 1 }) {
            throw NativeScheduleValidation.changedPreview
        }
    }
}

nonisolated enum NativeScheduleValidation: LocalizedError {
    case changedPreview, invalidRule, incompletePreview
    var errorDescription: String? {
        switch self {
        case .changedPreview: String(localized: "The schedule changed. Reload and review it again.")
        case .invalidRule: String(localized: "Choose at least one weekday and 1–26 weeks.")
        case .incompletePreview: String(localized: "Load every scheduled date before confirming.")
        }
    }
}

nonisolated enum NativeScheduleBody {
    static func adding(_ values: [String: Any], to body: Data) throws -> Data {
        guard var object = try JSONSerialization.jsonObject(with: body) as? [String: Any] else {
            throw NativeScheduleValidation.changedPreview
        }
        object.merge(values) { _, new in new }
        return try JSONSerialization.data(withJSONObject: object, options: .sortedKeys)
    }
    static func rule(weeks: Int, weekdays: Set<Int>) throws -> [String: Any] {
        guard (1...26).contains(weeks), !weekdays.isEmpty, weekdays.allSatisfy({ (1...7).contains($0) }) else {
            throw NativeScheduleValidation.invalidRule
        }
        return ["version": 1, "frequency": "weekly", "weeks": weeks, "weekdays": weekdays.sorted()]
    }
}

nonisolated enum NativeScheduleWeekday {
    static func name(_ day: Int) -> String {
        let names = Calendar.current.weekdaySymbols
        guard (1...7).contains(day) else { return "" }
        return names[day % 7]
    }
}

nonisolated struct NativeModernSchedulePage: Decodable, Sendable {
    struct Summary: Decodable, Sendable {
        var sport: NativeSport? = nil
        var actualSport: NativeSport { sport ?? .tennis }
        let status: String
        let timeZone: String
        let startTime: String
        let weekdays: [Int]
        let coverageEndLocalDate: String
    }
    struct Row: Decodable, Identifiable, Sendable {
        struct Original: Decodable, Sendable {
            let ordinal: Int
            let week: Int
            let weekday: Int
            let localDate: String
        }
        let id: String
        let title: String
        let startsAt: String
        let startLocal: String
        let timeZone: String
        let status: String
        let exception: Bool
        let editable: Bool
        let original: Original
    }
    let version: Int
    let games: [Row]
    let nextCursor: String?
    let summary: Summary
}

nonisolated struct NativeModernSchedulePlan: Decodable, Sendable {
    struct Affected: Decodable, Identifiable, Sendable {
        let id: String
        let startsAt: String?
        let oldStart: Double?
        let newStart: Double?
        let timeZone: String
        let originalLocalDate: String
        let exception: Bool
    }
    struct Pattern: Decodable, Sendable {
        let weekdays: [Int]
        let status: String
        let startTime: String?
    }
    let planHash: String
    let affectedCount: Int
    let affected: [Affected]
    let skippedCounts: [String: Int]
    let pattern: Pattern?
    let repeatPattern: Pattern?
}

nonisolated struct NativeScheduleAcknowledgement: Decodable, Sendable {
    let ok: Bool
    let changed: Int?
    let added: Int?
}

nonisolated struct NativeScheduleAdoptionPlan: Decodable, Sendable {
    struct Defaults: Decodable, Sendable {
        struct Court: Decodable, Sendable { let name: String }
        let title: String
        let duration: Int
        let format: String
        let capacity: Int
        let courtCount: Int
        let skill: String
        let notes: String
        let court: Court
    }
    struct Occurrence: Decodable, Identifiable, Sendable {
        let gameId: String
        let week: Int
        let originalStartLocal: String
        let currentStartLocal: String
        let status: String
        let exception: Bool
        var id: String { gameId }
    }
    let planHash: String
    let source: String
    let originLocalDate: String
    let startTime: String
    let timeZone: String
    let coveredWeeks: Int
    let coverageEndLocalDate: String
    let defaults: Defaults
    let occurrences: [Occurrence]
}

// UTC is used only for civil calendar arithmetic; the server supplies the cutoff.
nonisolated struct NativeExtensionLimit: Sendable {
    let weeks: Int
    let lastDate: String?

    static func calculate(coverageEnd: String, startTime: String, weekdays: [Int], cutoff: String) -> Self? {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.timeZone = TimeZone(secondsFromGMT: 0)
        formatter.dateFormat = "yyyy-MM-dd'T'HH:mm"
        formatter.isLenient = false
        guard let origin = formatter.date(from: coverageEnd + "T" + startTime),
              cutoff.count >= 16, !weekdays.isEmpty, weekdays.allSatisfy({ (1...7).contains($0) }) else { return nil }
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = formatter.timeZone
        var last: String?
        for week in 0..<26 {
            var weekLast = last
            for offset in 0..<7 {
                let date = origin.addingTimeInterval(Double(week * 7 + offset) * 86400)
                let weekday = (calendar.component(.weekday, from: date) + 5) % 7 + 1
                if weekdays.contains(weekday) {
                    let local = formatter.string(from: date)
                    if local > cutoff { return Self(weeks: week, lastDate: last) }
                    weekLast = String(local.prefix(10))
                }
            }
            last = weekLast
        }
        return Self(weeks: 26, lastDate: last)
    }
}
