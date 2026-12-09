import Foundation
import Observation
import CoreLocation
import MapKit

protocol CourtDataLoading: Sendable {
    func courts(near place: Place) async throws -> [Court]
    func weather(near place: Place) async throws -> WeatherData
    func alerts(near place: Place) async throws -> WeatherAlertData
    func rain(for courts: [Court]) async throws -> [RainAssessment]
}

extension OpenCourtsAPI: CourtDataLoading {}

@MainActor
@Observable
final class OpenCourtsStore: NSObject, CLLocationManagerDelegate {
    var place: Place = .fairfax
    var query = ""
    var suggestions: [PlaceSuggestion] = []
    var suggestionError: String?
    var courts: [Court] = []
    var forecasts: [Forecast] = []
    var weatherTimeZone = "America/New_York"
    var weatherSource: String?
    var weatherAttributionURL: URL?
    var alerts: [WeatherAlert] = []
    var rain: [RainAssessment] = []
    var selectedCourt: Court?
    var isLoading = false
    private(set) var hasResolvedCourts = false
    private(set) var isLoadingCourts = false
    private(set) var isLoadingWeather = false
    private(set) var isLoadingAlerts = false
    private(set) var isLoadingRain = false
    private(set) var weatherErrorMessage: String?
    private(set) var alertsErrorMessage: String?
    private(set) var rainErrorMessage: String?
    var errorMessage: String?
    var locationAlertMessage: String?
    var refreshErrorMessage: String?
    var lastUpdated: Date?
    var isShowingStaleData = false
    var lightedOnly = false
    var publicOnly = false
    var radius: SearchRadius = .all
    var surface = "Any surface"
    var sort: CourtSort = .near
    private let dataSource: any CourtDataLoading
    private let defaults: UserDefaults
    private let locationManager = CLLocationManager()
    private var cacheKey: String { "opencourts.cached-data.\(NativeSport.selected.rawValue)" }
    private let courtCacheLifetime: TimeInterval = 3 * 24 * 60 * 60
    private let valueUsesKey = "opencourts.review-value-uses.v2"
    private let reviewPromptedVersionKey = "opencourts.review-prompted-version"
    private var suggestionRequestID = 0
    private var loadRequestID = 0
    private var isLocationRequestInProgress = false

    private struct CachedData: Codable {
        let place: Place
        let courts: [Court]
        let updatedAt: Date
    }

    override convenience init() {
        self.init(dataSource: OpenCourtsAPI.shared, defaults: .standard)
    }

    init(dataSource: any CourtDataLoading, defaults: UserDefaults) {
        self.dataSource = dataSource
        self.defaults = defaults
        super.init()
        locationManager.delegate = self
        #if DEBUG
        if ScreenshotMockContent.isEnabled {
            place = Self.screenshotPlace
            courts = Self.screenshotCourts
            lastUpdated = Date()
            hasResolvedCourts = true
            return
        }
        #endif
        if let data = defaults.data(forKey: "opencourts.place"),
           let saved = try? JSONDecoder().decode(Place.self, from: data) { place = saved }
        loadCachedData()
    }

    var shouldRequestReview: Bool {
        let uses = defaults.integer(forKey: valueUsesKey)
        let version = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "unknown"
        return uses >= 5 && defaults.string(forKey: reviewPromptedVersionKey) != version
    }

    func recordValueUse() {
        defaults.set(defaults.integer(forKey: valueUsesKey) + 1, forKey: valueUsesKey)
    }

    func markReviewPrompted() {
        let version = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "unknown"
        defaults.set(version, forKey: reviewPromptedVersionKey)
    }

    private func loadCachedData() {
        guard let data = defaults.data(forKey: cacheKey),
              let cached = try? JSONDecoder().decode(CachedData.self, from: data) else { return }
        guard Date().timeIntervalSince(cached.updatedAt) < courtCacheLifetime else {
            defaults.removeObject(forKey: cacheKey)
            return
        }
        guard cached.place == place else { return }

        courts = cached.courts
        hasResolvedCourts = true
        lastUpdated = cached.updatedAt
        isShowingStaleData = true
    }

    private func saveCachedData() {
        let cached = CachedData(
            place: place,
            courts: courts,
            updatedAt: lastUpdated ?? Date()
        )
        if let data = try? JSONEncoder().encode(cached) {
            defaults.set(data, forKey: cacheKey)
        }
    }

    var surfaces: [String] { ["Any surface"] + Array(Set(courts.compactMap(\.surface))).sorted() }
    var filteredCourts: [Court] {
        courts.filter { court in
            (!lightedOnly || court.lighting == .yes)
            && (!publicOnly || court.access == .publicAccess)
            && (radius.miles.map { court.distance(from: place) <= $0 } ?? true)
            && (surface == "Any surface" || court.surface == surface)
        }.sorted {
            if sort == .lighted, ($0.lighting == .yes) != ($1.lighting == .yes) { return $0.lighting == .yes }
            return $0.distance(from: place) < $1.distance(from: place)
        }
    }
    var rainRecommendations: [(Court, RainAssessment)] {
        Array(rain.compactMap { result in courts.first(where: { $0.id == result.courtId }).map { ($0, result) } }
            .filter { $0.1.confidence != "Low" }.sorted { $0.1.score > $1.1.score }.prefix(3))
    }

    func load(_ newPlace: Place? = nil) async {
        #if DEBUG
        if ScreenshotMockContent.isEnabled {
            place = Self.screenshotPlace
            courts = Self.screenshotCourts
            forecasts = []
            alerts = []
            rain = []
            errorMessage = nil
            refreshErrorMessage = nil
            lastUpdated = Date()
            hasResolvedCourts = true
            isLoading = false
            return
        }
        #endif
        // Reserve the generation before country lookup: an older lookup must not
        // replace a newer location or reset its loading flags.
        loadRequestID += 1
        let requestID = loadRequestID
        isLoading = true
        isLoadingCourts = true
        defer {
            if requestID == loadRequestID {
                isLoading = false
                isLoadingCourts = false
                isLoadingWeather = false
                isLoadingAlerts = false
                isLoadingRain = false
            }
        }
        let previousPlace = place
        let requestedPlace = newPlace ?? place
        let inferredCountry: String?
        if let countryCode = requestedPlace.countryCode {
            inferredCountry = countryCode
        } else {
            inferredCountry = await OpenCourtsAPI.shared.internationalCountryCode(for: requestedPlace.label)
        }
        guard isCurrentLoad(requestID) else { return }
        let resolvedPlace = Place(label: requestedPlace.label, lat: requestedPlace.lat, lon: requestedPlace.lon, countryCode: inferredCountry)
        place = resolvedPlace
        if resolvedPlace != previousPlace {
            courts = []
            forecasts = []
            alerts = []
            rain = []
            lastUpdated = nil
            hasResolvedCourts = false
            isShowingStaleData = false
        }
        if newPlace != nil || resolvedPlace != previousPlace {
            if let data = try? JSONEncoder().encode(resolvedPlace) { defaults.set(data, forKey: "opencourts.place") }
        }
        errorMessage = nil
        weatherErrorMessage = nil
        alertsErrorMessage = nil
        rainErrorMessage = nil
        refreshErrorMessage = isShowingStaleData ? "Refreshing saved courts." : nil
        selectedCourt = nil
        isLoadingWeather = true
        let isUS = resolvedPlace.countryCode?.lowercased() == "us"
        isLoadingAlerts = isUS
        isLoadingRain = true
        // Retain structured cancellation while publishing each section as soon
        // as it completes. Court readiness never waits for supplemental data.
        async let courtLoad: Void = loadCourts(near: resolvedPlace, requestID: requestID, isUS: isUS)
        async let weatherLoad: Void = loadWeather(near: resolvedPlace, requestID: requestID)
        async let alertLoad: Void = loadAlerts(near: resolvedPlace, requestID: requestID, isUS: isUS)
        _ = await (courtLoad, weatherLoad, alertLoad)
        guard isCurrentLoad(requestID) else { return }
        if !isUS {
            rain = internationalRainAssessments(for: courts, forecasts: forecasts, now: Date())
            isLoadingRain = false
        }
    }

    private func isCurrentLoad(_ requestID: Int) -> Bool {
        requestID == loadRequestID && !Task.isCancelled
    }

    private func loadCourts(near place: Place, requestID: Int, isUS: Bool) async {
        let requestedSport = NativeSport.selected
        let loadedCourts: [Court]
        do {
            loadedCourts = try await dataSource.courts(near: place)
            guard isCurrentLoad(requestID) else { return }
            guard NativeSport.selected == requestedSport else { return }
            courts = loadedCourts
            hasResolvedCourts = true // An empty successful result is ready too.
            isLoadingCourts = false
            lastUpdated = Date()
            isShowingStaleData = false
            updateRefreshMessage()
            saveCachedData()
        } catch {
            guard isCurrentLoad(requestID) else { return }
            hasResolvedCourts = true // Reveal error/retry UI instead of the splash.
            isLoadingCourts = false
            isLoadingRain = false
            errorMessage = error.localizedDescription
            isShowingStaleData = lastUpdated != nil
            updateRefreshMessage()
            return
        }
        guard isUS, isCurrentLoad(requestID) else { return }
        do {
            let nearbyCourts = Array(loadedCourts.sorted { $0.distance(from: place) < $1.distance(from: place) }.prefix(50))
            let assessments = try await dataSource.rain(for: nearbyCourts)
            guard isCurrentLoad(requestID) else { return }
            rain = assessments
        } catch {
            guard isCurrentLoad(requestID) else { return }
            rain = []
            rainErrorMessage = "Recent rainfall could not be refreshed."
            updateRefreshMessage()
        }
        if isCurrentLoad(requestID) { isLoadingRain = false }
    }

    private func loadWeather(near place: Place, requestID: Int) async {
        do {
            let weather = try await dataSource.weather(near: place)
            guard isCurrentLoad(requestID) else { return }
            forecasts = weather.periods
            weatherTimeZone = weather.timeZone
            weatherSource = weather.source
            weatherAttributionURL = weather.attributionURL
        } catch {
            guard isCurrentLoad(requestID) else { return }
            forecasts = []
            weatherErrorMessage = "Weather could not be refreshed."
            updateRefreshMessage()
        }
        if isCurrentLoad(requestID) { isLoadingWeather = false }
    }

    private func loadAlerts(near place: Place, requestID: Int, isUS: Bool) async {
        guard isUS else {
            if isCurrentLoad(requestID) { alerts = [] }
            return
        }
        do {
            let data = try await dataSource.alerts(near: place)
            guard isCurrentLoad(requestID) else { return }
            alerts = data.alerts
        } catch {
            guard isCurrentLoad(requestID) else { return }
            alerts = []
            alertsErrorMessage = "Weather alerts could not be refreshed."
            updateRefreshMessage()
        }
        if isCurrentLoad(requestID) { isLoadingAlerts = false }
    }

    private func updateRefreshMessage() {
        var messages = [weatherErrorMessage, alertsErrorMessage, rainErrorMessage].compactMap { $0 }
        if errorMessage != nil, isShowingStaleData {
            messages.insert("Couldn’t refresh courts. Showing your last successful court results.", at: 0)
        }
        refreshErrorMessage = messages.isEmpty ? nil : messages.joined(separator: " ")
    }

    #if DEBUG
    private static let screenshotPlace = Place(label: "Bethesda, MD", lat: 38.9847, lon: -77.0947, countryCode: "us")
    private static let screenshotCourts = [
        Court(id: "mock-maplewood-1", name: "Maplewood Tennis Center", lat: 38.9910, lon: -77.1010,
              lighting: .yes, access: .publicAccess, surface: "Hard", courts: 6, sheltered: false,
              address: "Bethesda, MD", addressApprox: true, contextName: nil, sourceURL: URL(string: "https://opencourts.us")!),
        Court(id: "mock-cedar-grove-1", name: "Cedar Grove Courts", lat: 38.9778, lon: -77.0810,
              lighting: .no, access: .publicAccess, surface: "Hard", courts: 4, sheltered: false,
              address: "Bethesda, MD", addressApprox: true, contextName: nil, sourceURL: URL(string: "https://opencourts.us")!),
        Court(id: "mock-river-park-1", name: "River Park Courts", lat: 38.9701, lon: -77.1093,
              lighting: .yes, access: .publicAccess, surface: "Clay", courts: 3, sheltered: false,
              address: "Bethesda, MD", addressApprox: true, contextName: nil, sourceURL: URL(string: "https://opencourts.us")!)
    ]
    #endif

    private func internationalRainAssessments(for courts: [Court], forecasts: [Forecast], now: Date) -> [RainAssessment] {
        let parser = ISO8601DateFormatter()
        parser.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        let fallbackParser = ISO8601DateFormatter()
        let start = now
        let finish = now.addingTimeInterval(6 * 60 * 60)
        let intervals = forecasts.compactMap { forecast -> (Forecast, Date, Date)? in
            guard forecast.precipKnown != false,
                  let intervalStart = parser.date(from: forecast.time) ?? fallbackParser.date(from: forecast.time),
                  let explicitEnd = forecast.endTime.flatMap({ parser.date(from: $0) ?? fallbackParser.date(from: $0) }) else { return nil }
            let intervalEnd = max(explicitEnd, intervalStart.addingTimeInterval(60 * 60))
            return (forecast, intervalStart, intervalEnd)
        }.sorted { $0.1 < $1.1 }

        var cursor = start
        var weightedChance = 0.0
        var coveredSeconds = 0.0
        while cursor < finish {
            guard let interval = intervals.first(where: { $0.1 <= cursor && $0.2 > cursor }),
                  interval.0.precip.isFinite,
                  interval.0.precip >= 0,
                  interval.0.precip <= 100 else { return [] }
            let end = min(interval.2, finish)
            let duration = end.timeIntervalSince(cursor)
            weightedChance += interval.0.precip * duration
            coveredSeconds += duration
            cursor = end
        }

        guard coveredSeconds >= finish.timeIntervalSince(start) - 1 else { return [] }
        let chance = Int((weightedChance / coveredSeconds).rounded())
        return courts.map {
            RainAssessment(
                courtId: $0.id,
                rain1h: nil,
                rain3h: nil,
                rain6h: nil,
                score: 100 - chance,
                confidence: "Moderate",
                summary: "(chance)% average hourly rain chance over the next 6 hours",
                source: "forecast",
                forecastRainChance: chance
            )
        }
    }

    func updateSuggestions() async {
        let search = query.trimmingCharacters(in: .whitespacesAndNewlines)
        suggestionError = nil
        guard search.count >= 3 else {
            suggestions = []
            return
        }

        suggestionRequestID += 1
        let requestID = suggestionRequestID
        do {
            let results = try await OpenCourtsAPI.shared.suggestions(for: search, preferredCountryCode: place.countryCode)
            guard requestID == suggestionRequestID,
                  query.trimmingCharacters(in: .whitespacesAndNewlines) == search else { return }
            suggestions = results
            if results.isEmpty { suggestionError = "No address suggestions found. Continue typing or search this area." }
        } catch {
            guard requestID == suggestionRequestID else { return }
            suggestions = []
            suggestionError = "Address suggestions are unavailable right now. Continue typing or search this area."
        }
    }
    func submitSearch() async {
        guard !query.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else { return }
        suggestionRequestID += 1
        suggestions = []
        suggestionError = nil
        do { await load(try await OpenCourtsAPI.shared.findPlace(query, preferredCountryCode: place.countryCode)) }
        catch { errorMessage = error.localizedDescription }
    }
    func select(_ suggestion: PlaceSuggestion) async {
        suggestionRequestID += 1
        query = ""
        suggestions = []
        suggestionError = nil
        await load(suggestion.place)
    }
    func requestLocation() {
        let authorizationStatus = locationManager.authorizationStatus
        guard authorizationStatus != .denied,
              authorizationStatus != .restricted else {
            locationAlertMessage = "Turn on Location Services for OpenCourts in Settings > Privacy & Security > Location Services, then try again."
            return
        }

        isLocationRequestInProgress = true
        locationAlertMessage = nil
        if authorizationStatus == .authorizedWhenInUse || authorizationStatus == .authorizedAlways {
            isLocationRequestInProgress = false
            locationManager.requestLocation()
        } else {
            locationManager.requestWhenInUseAuthorization()
        }
    }
    nonisolated func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        let status = manager.authorizationStatus
        Task { @MainActor in
            handleLocationAuthorization(status)
        }
    }

    private func handleLocationAuthorization(_ status: CLAuthorizationStatus) {
        guard isLocationRequestInProgress else { return }

        switch status {
        case .authorized, .authorizedWhenInUse, .authorizedAlways:
            isLocationRequestInProgress = false
            locationManager.requestLocation()
        case .denied, .restricted:
            isLocationRequestInProgress = false
            locationAlertMessage = "Turn on Location Services for OpenCourts in Settings > Privacy & Security > Location Services, then try again."
        case .notDetermined:
            break
        @unknown default:
            isLocationRequestInProgress = false
        }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let location = locations.last else { return }
        Task { @MainActor in
            let countryCode = await countryCode(for: location)
            await load(Place(label: "Your location", lat: location.coordinate.latitude, lon: location.coordinate.longitude, countryCode: countryCode))
        }
    }

    private func countryCode(for location: CLLocation) async -> String? {
        let geocoder = CLGeocoder()
        return await withCheckedContinuation { continuation in
            geocoder.reverseGeocodeLocation(location) { placemarks, _ in
                continuation.resume(returning: placemarks?.first?.isoCountryCode?.lowercased())
            }
        }
    }
    nonisolated func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        Task { @MainActor in
            if let locationError = error as? CLError, locationError.code == .denied {
                locationAlertMessage = "Turn on Location Services for OpenCourts in Settings > Privacy & Security > Location Services, then try again."
            } else {
                errorMessage = "Your location could not be determined."
            }
        }
    }
    func directions(to court: Court) {
        recordValueUse()
        let item: MKMapItem
        if #available(iOS 26.0, *) {
            item = MKMapItem(location: CLLocation(latitude: court.lat, longitude: court.lon), address: nil)
        } else {
            item = MKMapItem(placemark: MKPlacemark(coordinate: CLLocationCoordinate2D(latitude: court.lat, longitude: court.lon)))
        }
        item.name = court.name
        item.openInMaps(launchOptions: [MKLaunchOptionsDirectionsModeKey: MKLaunchOptionsDirectionsModeDriving])
    }
}
