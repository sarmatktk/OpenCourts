import Foundation
import Testing
@testable import CourtLoading

private enum FixtureError: Error { case unavailable }

private actor Fixture: CourtDataLoading {
    var holdSupplemental = false
    var failCourts = false
    var failSupplemental = false
    var emptyCourts = false
    var heldPlace: String?
    var continuations: [CheckedContinuation<Void, Never>] = []
    var alertCalls = 0
    var rainCalls = 0

    func configure(hold: Bool = false, failure: Bool = false, empty: Bool = false,
                   courtFailure: Bool = false, heldPlace: String? = nil) {
        holdSupplemental = hold
        failSupplemental = failure
        emptyCourts = empty
        failCourts = courtFailure
        self.heldPlace = heldPlace
    }

    func release() {
        holdSupplemental = false
        heldPlace = nil
        let pending = continuations
        continuations = []
        for continuation in pending { continuation.resume() }
    }

    private func pause() async {
        await withCheckedContinuation { continuations.append($0) }
    }

    func courts(near place: Place) async throws -> [Court] {
        if heldPlace == place.label { await pause() }
        if failCourts { throw FixtureError.unavailable }
        if emptyCourts { return [] }
        return [Court(id: place.label, name: "Synthetic court", lat: place.lat, lon: place.lon,
                      lighting: .yes, access: .publicAccess, surface: "Hard", courts: 2,
                      sheltered: false, address: nil, addressApprox: false, contextName: nil,
                      sourceURL: URL(fileURLWithPath: "/synthetic-court"))]
    }

    func weather(near place: Place) async throws -> WeatherData {
        if holdSupplemental { await pause() }
        if failSupplemental { throw FixtureError.unavailable }
        let formatter = ISO8601DateFormatter()
        let forecast = Forecast(time: formatter.string(from: Date().addingTimeInterval(-60)),
                                endTime: formatter.string(from: Date().addingTimeInterval(7 * 3600)),
                                temp: 70, wind: 2, precip: 10, humidity: nil, heatIndex: nil,
                                winterRisk: nil, winterCaution: nil, short: "Synthetic", icon: "")
        return WeatherData(periods: [forecast], outlook: [], timeZone: "UTC", source: "Fixture")
    }

    func alerts(near place: Place) async throws -> WeatherAlertData {
        alertCalls += 1
        if holdSupplemental { await pause() }
        if failSupplemental { throw FixtureError.unavailable }
        return WeatherAlertData(supported: true, alerts: [])
    }

    func rain(for courts: [Court]) async throws -> [RainAssessment] {
        rainCalls += 1
        if holdSupplemental { await pause() }
        if failSupplemental { throw FixtureError.unavailable }
        return []
    }
}

@Suite @MainActor
struct CourtLoadingTests {
    private func withStore(_ body: @MainActor (OpenCourtsStore, Fixture, UserDefaults) async throws -> Void) async throws {
        let suite = "opencourts.performance.fixture.\(UUID())"
        let defaults = try #require(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let fixture = Fixture()
        try await body(OpenCourtsStore(dataSource: fixture, defaults: defaults), fixture, defaults)
    }

    private func eventually(_ condition: @MainActor () -> Bool) async throws {
        let deadline = ContinuousClock.now.advanced(by: .seconds(3))
        while !condition(), ContinuousClock.now < deadline { await Task.yield() }
        #expect(condition())
    }

    @Test func courtsBecomeReadyBeforeSupplementalResponses() async throws {
        try await withStore { store, fixture, _ in
            await fixture.configure(hold: true)
            let load = Task { await store.load() }
            try await eventually { store.hasResolvedCourts && !store.isLoadingCourts }
            #expect(store.courts.count == 1)
            #expect(store.isLoading)
            #expect(store.isLoadingWeather)
            #expect(store.isLoadingRain)
            await fixture.release()
            await load.value
            #expect(!store.isLoading && !store.isLoadingRain && !store.isLoadingWeather)
        }
    }

    @Test func supplementalFailuresPreserveCourtsAndCache() async throws {
        try await withStore { store, fixture, defaults in
            await fixture.configure(failure: true)
            await store.load()
            #expect(store.courts.count == 1)
            #expect(store.errorMessage == nil)
            #expect(store.weatherErrorMessage != nil && store.alertsErrorMessage != nil && store.rainErrorMessage != nil)
            #expect(store.refreshErrorMessage != nil)
            #expect(!store.isShowingStaleData)
            let restored = OpenCourtsStore(dataSource: fixture, defaults: defaults)
            #expect(restored.hasResolvedCourts && restored.isShowingStaleData)
            #expect(restored.courts == store.courts)
        }
    }

    @Test func olderLocationCannotOverwriteNewerResults() async throws {
        try await withStore { store, fixture, _ in
            let old = Place(label: "Old", lat: 38, lon: -77, countryCode: "us")
            let new = Place(label: "New", lat: 39, lon: -76, countryCode: "us")
            await fixture.configure(heldPlace: old.label)
            let first = Task { await store.load(old) }
            try await eventually { store.place == old && store.isLoadingCourts }
            await store.load(new)
            #expect(store.courts.first?.id == new.label)
            await fixture.release()
            await first.value
            #expect(store.place == new && store.courts.first?.id == new.label)
            #expect(!store.isLoading)
        }
    }

    @Test func emptyAndFailedCourtResponsesRevealResultsOrRetry() async throws {
        try await withStore { store, fixture, _ in
            await fixture.configure(empty: true)
            await store.load()
            #expect(store.hasResolvedCourts && store.courts.isEmpty && store.errorMessage == nil)
            await fixture.configure(courtFailure: true)
            await store.load()
            #expect(store.hasResolvedCourts && store.errorMessage != nil)
            #expect(!store.isLoadingCourts && !store.isLoadingRain)
        }
    }

    @Test func cacheRejectsDifferentPlacesAndExpiredResults() async throws {
        try await withStore { store, fixture, defaults in
            await store.load()
            let originalPlace = store.place
            defaults.set(try JSONEncoder().encode(Place(label: "Different", lat: 40, lon: -75, countryCode: "us")),
                         forKey: "opencourts.place")
            let mismatched = OpenCourtsStore(dataSource: fixture, defaults: defaults)
            #expect(!mismatched.hasResolvedCourts && mismatched.courts.isEmpty)
            defaults.set(try JSONEncoder().encode(originalPlace), forKey: "opencourts.place")
            let data = try #require(defaults.data(forKey: "opencourts.cached-data.\(NativeSport.selected.rawValue)"))
            var payload = try #require(JSONSerialization.jsonObject(with: data) as? [String: Any])
            payload["updatedAt"] = Date().addingTimeInterval(-4 * 86400).timeIntervalSinceReferenceDate
            defaults.set(try JSONSerialization.data(withJSONObject: payload), forKey: "opencourts.cached-data.\(NativeSport.selected.rawValue)")
            let expired = OpenCourtsStore(dataSource: fixture, defaults: defaults)
            #expect(!expired.hasResolvedCourts && expired.courts.isEmpty)
        }
    }

    @Test func cancellationDoesNotPublishLateSupplementalResults() async throws {
        try await withStore { store, fixture, _ in
            await fixture.configure(hold: true)
            let load = Task { await store.load() }
            try await eventually { store.hasResolvedCourts }
            load.cancel()
            await fixture.release()
            await load.value
            #expect(store.forecasts.isEmpty && store.rain.isEmpty)
            #expect(store.weatherErrorMessage == nil && store.rainErrorMessage == nil)
            #expect(!store.isLoading && !store.isLoadingWeather && !store.isLoadingRain)
        }
    }

    @Test func internationalKeepsForecastRainWithoutUSRequests() async throws {
        try await withStore { store, fixture, _ in
            await store.load(Place(label: "London", lat: 51.5, lon: -0.1, countryCode: "gb"))
            #expect(store.courts.count == 1 && store.forecasts.count == 1)
            #expect(store.weatherSource == "Fixture")
            #expect(store.rain.first?.source == "forecast")
            #expect(await fixture.alertCalls == 0)
            #expect(await fixture.rainCalls == 0)
            #expect(!store.isLoadingRain)
        }
    }
}
