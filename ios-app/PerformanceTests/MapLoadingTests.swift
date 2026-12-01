import Foundation
import Testing
@testable import AccountRefresh

private enum MapFixtureError: Error { case unavailable }

private func scheduled(_ id: String, request: String? = nil, waitlist: String? = nil) -> NativeScheduledGame {
    NativeScheduledGame(id: id, title: id, starts_at: 1_577_836_800_000,
        time_zone: "UTC", court_name: id, status: "open", request_status: request,
        isOrganizer: false, section: nil, left_game: nil, withdrew: nil,
        waitlistStatus: waitlist, offerExpiresAt: nil, position: nil)
}

private func mapGame(_ id: String) throws -> CommunityGame {
    let body: [String: Any] = [
        "id": id, "title": id,
        "court": ["id": id, "name": id, "lat": 38.8, "lon": -77.3, "access": "public"],
        "startsAt": "2020-01-01T12:00:00Z", "endsAt": "2020-01-01T13:00:00Z",
        "timeZone": "UTC", "format": "doubles", "capacity": 4, "playerCount": 2,
        "skillPreference": "any", "status": "open", "organizer": ["displayName": "Fixture"]
    ]
    return try JSONDecoder().decode(CommunityGame.self, from: JSONSerialization.data(withJSONObject: body))
}

private actor MapFixture {
    let pages: [String: NativeSchedulePage]
    let pageFailure: String?
    let detailFailure: String?
    let wrongID: String?
    let slow: Bool
    private(set) var cursors: [String] = []
    private(set) var ids: [String] = []
    private(set) var active = 0
    private(set) var peak = 0

    init(pages: [String: NativeSchedulePage], pageFailure: String? = nil,
         detailFailure: String? = nil, wrongID: String? = nil, slow: Bool = false) {
        self.pages = pages
        self.pageFailure = pageFailure
        self.detailFailure = detailFailure
        self.wrongID = wrongID
        self.slow = slow
    }

    func page(_ cursor: String?) throws -> NativeSchedulePage {
        let key = cursor ?? ""
        cursors.append(key)
        if key == pageFailure { throw MapFixtureError.unavailable }
        guard let page = pages[key] else { throw MapFixtureError.unavailable }
        return page
    }

    func detail(_ id: String) async throws -> CommunityGame {
        ids.append(id)
        active += 1
        peak = max(peak, active)
        defer { active -= 1 }
        if id == detailFailure { throw MapFixtureError.unavailable }
        if slow { try await Task.sleep(for: .seconds(60)) }
        else { try await Task.sleep(for: .milliseconds(id == "one" ? 40 : 10)) }
        return try mapGame(id == wrongID ? "wrong" : id)
    }
}

@Suite @MainActor
struct MapLoadingTests {
    @Test func projectedPagesNeedNoDetailReadsAndKeepScheduleOrder() async throws {
        let fixture = MapFixture(pages: [
            "": NativeSchedulePage(games: [scheduled("one"), scheduled("two")], nextCursor: "next",
                mapGames: [try mapGame("two"), try mapGame("one")]),
            "next": NativeSchedulePage(games: [scheduled("two"), scheduled("three")], nextCursor: nil,
                mapGames: [try mapGame("three"), try mapGame("two")])
        ])
        let result = try await load(fixture)
        #expect(result.games.map(\.id) == ["one", "two", "three"])
        #expect(await fixture.ids.isEmpty)
        #expect(await fixture.cursors == ["", "next"])
    }

    @Test func malformedProjectionDoesNotFallBackToDetailRequests() async throws {
        for ids in [["one", "one"], ["wrong"], [String]()] {
            let fixture = MapFixture(pages: ["": NativeSchedulePage(
                games: [scheduled("one")], nextCursor: nil, mapGames: try ids.map(mapGame))])
            await #expect(throws: CommunityError.self) { try await load(fixture) }
            #expect(await fixture.ids.isEmpty)
        }
    }

    private func load(_ fixture: MapFixture, view: String = "upcoming",
                      isCurrent: () -> Bool = { true }) async throws -> NativeGamesMapSnapshot {
        try await NativeGamesMapLoader.schedule(view: view,
            fetchPage: { try await fixture.page($0) },
            fetchDetail: { try await fixture.detail($0) }, isCurrent: isCurrent)
    }

    private func waitForTwoDetails(_ fixture: MapFixture) async throws {
        let deadline = ContinuousClock.now.advanced(by: .seconds(3))
        while await fixture.ids.count < 2, ContinuousClock.now < deadline { await Task.yield() }
        #expect(await fixture.ids.count == 2)
    }

    @Test func allPagesDeduplicateAndPreserveOrderWithAtMostTwoDetails() async throws {
        let fixture = MapFixture(pages: [
            "": .init(games: [scheduled("one"), scheduled("two"), scheduled("one")], nextCursor: "next"),
            "next": .init(games: [scheduled("two"), scheduled("three"), scheduled("four")], nextCursor: nil)
        ])
        let result = try await load(fixture)
        #expect(result.games.map(\.id) == ["one", "two", "three", "four"])
        #expect(Set(result.schedules.keys) == Set(result.games.map(\.id)))
        #expect(await fixture.cursors == ["", "next"])
        #expect(Set(await fixture.ids) == Set(result.games.map(\.id)))
        #expect(await fixture.ids.count == 4)
        #expect(await fixture.peak == 2)
        #expect(await fixture.active == 0)
    }

    @Test func laterPageFailureNeverReturnsPartialSnapshot() async throws {
        let fixture = MapFixture(pages: ["": .init(games: [scheduled("one")], nextCursor: "next")], pageFailure: "next")
        await #expect(throws: MapFixtureError.self) { try await load(fixture) }
        #expect(await fixture.cursors == ["", "next"])
        #expect(await fixture.ids == ["one"])
    }

    @Test func detailFailureCancelsOtherWorkAndStopsDispatch() async throws {
        let fixture = MapFixture(pages: ["": .init(games: [scheduled("one"), scheduled("two"), scheduled("three")], nextCursor: nil)], detailFailure: "one", slow: true)
        await #expect(throws: MapFixtureError.self) { try await load(fixture) }
        #expect(await fixture.ids.count <= 2)
        #expect(!(await fixture.ids).contains("three"))
        #expect(await fixture.active == 0)
    }

    @Test func repeatedCursorStopsWithoutFalseCompletion() async throws {
        let fixture = MapFixture(pages: [
            "": .init(games: [scheduled("one")], nextCursor: "loop"),
            "loop": .init(games: [scheduled("two")], nextCursor: "loop")
        ])
        await #expect(throws: CommunityError.self) { try await load(fixture) }
        #expect(await fixture.cursors == ["", "loop"])
    }

    @Test func cancellationStopsChildrenAndDoesNotFetchAnotherPage() async throws {
        let fixture = MapFixture(pages: ["": .init(games: [scheduled("one"), scheduled("two"), scheduled("three")], nextCursor: "next")], slow: true)
        let task = Task { try await load(fixture) }
        try await waitForTwoDetails(fixture)
        task.cancel()
        await #expect(throws: CancellationError.self) { try await task.value }
        #expect(await fixture.ids.count == 2)
        #expect(await fixture.cursors == [""])
        #expect(await fixture.active == 0)
    }

    @Test func changedViewGenerationStopsFurtherDetailsAndPages() async throws {
        let fixture = MapFixture(pages: ["": .init(games: [scheduled("one"), scheduled("two"), scheduled("three")], nextCursor: "next")])
        var current = true
        let task = Task { try await load(fixture, isCurrent: { current }) }
        try await waitForTwoDetails(fixture)
        current = false
        await #expect(throws: CancellationError.self) { try await task.value }
        #expect(await fixture.ids.count == 2)
        #expect(await fixture.cursors == [""])
        #expect(await fixture.active == 0)
    }

    @Test func mismatchedDetailIDFailsClosed() async throws {
        let fixture = MapFixture(pages: ["": .init(games: [scheduled("one")], nextCursor: nil)], wrongID: "one")
        await #expect(throws: CommunityError.self) { try await load(fixture) }
    }

    @Test func emptyPageStillFollowsCursorAndEmptyScheduleMakesNoDetails() async throws {
        let fixture = MapFixture(pages: [
            "": .init(games: [], nextCursor: "next"),
            "next": .init(games: [scheduled("one")], nextCursor: nil)
        ])
        #expect(try await load(fixture).games.map(\.id) == ["one"])
        let empty = MapFixture(pages: ["": .init(games: [], nextCursor: nil)])
        #expect(try await load(empty).games.isEmpty)
        #expect(await empty.ids.isEmpty)
    }

    @Test func scheduleScopesPreservePastGamesAndParticipationStatuses() async throws {
        for view in ["upcoming", "requests", "waitlisted"] {
            let row = scheduled("one", request: "pending", waitlist: "offered")
            let fixture = MapFixture(pages: ["": .init(games: [row], nextCursor: nil)])
            let result = try await load(fixture, view: view)
            #expect(result.games.count == 1)
            #expect(result.games.first?.startDate?.timeIntervalSince1970 == 1_577_880_000)
            #expect(result.schedules["one"]?.request_status == "pending")
            #expect(result.schedules["one"]?.waitlistStatus == "offered")
        }
    }

    @Test func unsupportedScopeIsRejectedBeforeRequests() async throws {
        let fixture = MapFixture(pages: [:])
        await #expect(throws: CommunityError.self) { try await load(fixture, view: "past") }
        #expect(await fixture.cursors.isEmpty)
        #expect(await fixture.ids.isEmpty)
    }
}
