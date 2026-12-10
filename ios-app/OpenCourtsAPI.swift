import Foundation
import CoreLocation

actor OpenCourtsAPI {
    static let shared = OpenCourtsAPI()
    private static let defaultBaseURL: URL = {
        #if DEBUG
        NativeCommunityAPI.origin
        #else
        URL(string: "https://opencourts.us")!
        #endif
    }()
    private let baseURL: URL
    private let session: URLSession
    private let decoder = JSONDecoder()

    init(baseURL: URL? = nil, session: URLSession = .shared) {
        self.baseURL = baseURL ?? Self.defaultBaseURL
        self.session = session
    }

    func internationalCountryCode(for query: String) -> String? {
        let lastPart = query.split(separator: ",").last?.trimmingCharacters(in: .whitespacesAndNewlines).lowercased() ?? ""
        let aliases: [String: String] = [
            "uk": "gb", "united kingdom": "gb", "england": "gb", "scotland": "gb", "wales": "gb", "northern ireland": "gb",
            "united states": "us", "usa": "us", "canada": "ca", "france": "fr", "spain": "es", "germany": "de",
            "italy": "it", "australia": "au", "new zealand": "nz", "japan": "jp", "ireland": "ie", "netherlands": "nl",
            "portugal": "pt", "mexico": "mx", "brazil": "br", "south africa": "za", "india": "in", "singapore": "sg",
            "switzerland": "ch", "sweden": "se", "norway": "no", "denmark": "dk", "belgium": "be", "austria": "at",
            "greece": "gr", "thailand": "th", "indonesia": "id", "philippines": "ph", "china": "cn", "south korea": "kr",
            "turkey": "tr", "poland": "pl", "czechia": "cz", "finland": "fi", "iceland": "is", "argentina": "ar",
            "chile": "cl", "colombia": "co"
        ]
        if let code = aliases[lastPart] { return code }
        let supportedCodes = Set("ae at au be br ca ch cl cn co cz de dk es fi fr gb gr id ie in is it jp kr mx nl no nz ph pl pt se sg th tr za".split(separator: " ").map(String.init))
        if supportedCodes.contains(lastPart) {
            return lastPart
        }
        let excludedRegions = Set(["US", "UM", "VI", "PR", "GU", "AS", "MP", "GE", "EU", "UN", "EZ"])
        return Locale.Region.isoRegions.map(\.identifier).first {
            !excludedRegions.contains($0.uppercased()) && Locale(identifier: "en_US").localizedString(forRegionCode: $0)?.lowercased() == lastPart
        }?.lowercased()
    }

    func suggestions(for query: String, preferredCountryCode: String? = nil) async throws -> [PlaceSuggestion] {
        guard query.trimmingCharacters(in: .whitespacesAndNewlines).count >= 3 else { return [] }
        let countryCode = internationalCountryCode(for: query)
        var queryItems: [(String, String)] = [("q", query), ("v", "10")]
        if let countryCode {
            queryItems.append(("country", countryCode))
        } else if let preferredCountryCode, preferredCountryCode.count == 2 {
            queryItems.append(("preferred_country", preferredCountryCode.lowercased()))
        }
        let suggestions: [PlaceSuggestion]
        do {
            let response: SuggestionsResponse = try await get(
                path: "/api/suggest",
                query: queryItems,
                cachePolicy: .reloadIgnoringLocalCacheData
            )
            suggestions = response.suggestions ?? []
        } catch {
            try Task.checkCancellation()
            if error is CancellationError || (error as? URLError)?.code == .cancelled { throw error }
            // Autocomplete can be temporarily unavailable while geocoding still
            // works. Keep native location entry usable through that outage.
            return [try await geocodedSuggestion(for: query, preferredCountryCode: preferredCountryCode)]
        }
        try Task.checkCancellation()
        guard suggestions.isEmpty else { return suggestions }

        // Autocomplete can omit a valid location even when geocoding resolves it.
        return [try await geocodedSuggestion(for: query, preferredCountryCode: preferredCountryCode)]
    }

    private func geocodedSuggestion(for query: String, preferredCountryCode: String?) async throws -> PlaceSuggestion {
        let place = try await findPlace(query, preferredCountryCode: preferredCountryCode)
        return PlaceSuggestion(
            title: place.label,
            detail: query.range(of: #"^\d{5}(?:-\d{4})?$"#, options: .regularExpression) != nil ? "ZIP code" : "Location match",
            label: place.label,
            lat: place.lat,
            lon: place.lon,
            generalLabel: place.generalLabel,
            countryCode: place.countryCode
        )
    }

    func findPlace(_ query: String, preferredCountryCode: String? = nil) async throws -> Place {
        let countryCode = internationalCountryCode(for: query) ?? preferredCountryCode
        var queryItems: [(String, String)] = [("q", query), ("v", "8")]
        if let countryCode {
            queryItems.append(("scope", "global"))
            queryItems.append(("country", countryCode))
        }
        let response: GeocodeResponse = try await get(path: "/api/geocode", query: queryItems)
        guard let result = response.result, let lat = Double(result.lat), let lon = Double(result.lon) else {
            let message = countryCode == nil
                ? "We couldn’t find that place. Try a U.S. city, state, or ZIP code."
                : "We couldn’t find that place. Try a city and country."
            throw APIError.message(message)
        }
        return Place(label: result.displayName, lat: lat, lon: lon,
                     countryCode: result.countryCode ?? countryCode, generalLabel: result.generalLabel)
    }

    func courts(near place: Place) async throws -> [Court] {
        let sport = NativeSport.selected
        var queryItems = [("lat", String(place.lat)), ("lon", String(place.lon))]
        if let countryCode = place.countryCode, countryCode.lowercased() != "us" {
            queryItems.append(("country", countryCode.lowercased()))
        }
        queryItems.append(("sport", sport.rawValue))
        let response: ElementsResponse = try await get(path: "/api/courts", query: queryItems)
        let publicCourts = response.elements.compactMap { normalizeCourt($0, sport: sport) }.filter { $0.access != .restricted }
        guard sport == .tennis else { return publicCourts }
        let shared = publicCourts.filter { ($0.sports?.count ?? 0) > 1 }
        return groupCourtsByVenue(publicCourts.filter { ($0.sports?.count ?? 0) <= 1 }) + shared
    }

    func weather(near place: Place) async throws -> WeatherData {
        var queryItems = [("lat", String(place.lat)), ("lon", String(place.lon))]
        if let countryCode = place.countryCode, countryCode.lowercased() != "us" {
            queryItems.append(("provider", "met"))
        }
        return try await get(path: "/api/weather", query: queryItems)
    }

    func alerts(near place: Place) async throws -> WeatherAlertData {
        try await get(path: "/api/weather-alerts", query: [("lat", String(place.lat)), ("lon", String(place.lon))])
    }

    func rain(for courts: [Court]) async throws -> [RainAssessment] {
        var all: [RainAssessment] = []
        for start in stride(from: 0, to: min(courts.count, 50), by: 12) {
            let batch = Array(courts[start..<min(start + 12, min(courts.count, 50))])
            var request = URLRequest(url: baseURL.appending(path: "/api/rain"))
            request.httpMethod = "POST"
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
            request.httpBody = try JSONEncoder().encode(RainRequest(courts: batch.map { .init(id: $0.id, lat: $0.lat, lon: $0.lon) }))
            let response: RainResponse = try await send(request)
            all.append(contentsOf: response.assessments)
        }
        return all
    }

    private func get<T: Decodable>(
        path: String,
        query: [(String, String)],
        cachePolicy: URLRequest.CachePolicy = .useProtocolCachePolicy
    ) async throws -> T {
        var components = URLComponents(url: baseURL.appending(path: path), resolvingAgainstBaseURL: false)!
        components.queryItems = query.map { URLQueryItem(name: $0.0, value: $0.1) }
        return try await send(URLRequest(url: components.url!, cachePolicy: cachePolicy))
    }

    private func send<T: Decodable>(_ request: URLRequest) async throws -> T {
        try Task.checkCancellation()
        let (receivedData, response) = try await session.data(for: request)
        try Task.checkCancellation()
        guard let http = response as? HTTPURLResponse, 200..<300 ~= http.statusCode else {
            throw APIError.message("OpenCourts data is temporarily unavailable. Please try again.")
        }
        #if DEBUG
        let data = ScreenshotMockContent.sanitized(receivedData)
        #else
        let data = receivedData
        #endif
        return try decoder.decode(T.self, from: data)
    }

    private func normalizeCourt(_ element: OSMElement, sport: NativeSport) -> Court? {
        let tags = element.tags ?? [:]
        guard ["pitch", "sports_centre"].contains(tags["leisure"] ?? ""),
              (tags["sport"] ?? "").split(separator: ";").map { $0.trimmingCharacters(in: .whitespaces) }.contains(sport.rawValue),
              let lat = element.lat ?? element.center?.lat,
              let lon = element.lon ?? element.center?.lon else { return nil }
        let access: Court.Access = ["private", "members", "customers", "fee", "no"].contains(tags["access"] ?? "") || tags["fee"] == "yes" ? .restricted : (["yes", "public", "permissive"].contains(tags["access"] ?? "") ? .publicAccess : .unknown)
        let lighting: Court.Lighting = tags["lit"] == "yes" || tags["lighting"] == "yes" ? .yes : (tags["lit"] == "no" || tags["lighting"] == "no" ? .no : .unknown)
        let name = tags["name"] ?? tags["name:en"] ?? "\(sport.title) courts"
        let addressLine = tags["addr:full"] ?? [tags["addr:housenumber"], tags["addr:street"]].compactMap { $0 }.joined(separator: " ")
        let nearbyPlace = tags["opencourts:nearby_place"]
        let nearbyStreet = tags["opencourts:nearby_street"]
        let address = !addressLine.isEmpty ? addressLine : nearbyPlace.map { "At \($0)" } ?? nearbyStreet.map { "Near \($0)" }
        return Court(id: "osm-\(element.type)-\(element.id)", name: name, lat: lat, lon: lon, lighting: lighting, access: access, surface: tags["surface"], courts: NativeCourtSportPolicy.count(tags, sport: sport), sheltered: tags["indoor"] == "yes" || tags["covered"] == "yes", address: address, addressApprox: addressLine.isEmpty && address != nil, contextName: nearbyPlace.map { "At \($0)" }, environment: NativeCourtSportPolicy.environment(tags), sports: (tags["sport"] ?? "").split(separator: ";").compactMap { NativeSport(rawValue: $0.trimmingCharacters(in: .whitespaces)) }, sourceURL: element.id.hasPrefix("geo-") ? URL(string: "https://opencourts.us")! : URL(string: "https://www.openstreetmap.org/\(element.type)/\(element.id)")!)
    }

    private func groupCourtsByVenue(_ courts: [Court]) -> [Court] {
        var groups: [[Court]] = []

        for court in courts {
            guard let venue = venueName(for: court) else {
                groups.append([court])
                continue
            }

            if let index = groups.firstIndex(where: { members in
                guard let first = members.first,
                      venueName(for: first)?.localizedCaseInsensitiveCompare(venue) == .orderedSame else {
                    return false
                }

                let centerLat = members.map(\.lat).reduce(0, +) / Double(members.count)
                let centerLon = members.map(\.lon).reduce(0, +) / Double(members.count)
                return distanceMiles(
                    from: CLLocationCoordinate2D(latitude: centerLat, longitude: centerLon),
                    to: CLLocationCoordinate2D(latitude: court.lat, longitude: court.lon)
                ) <= 0.15
            }) {
                groups[index].append(court)
            } else {
                groups.append([court])
            }
        }

        return groups.map(mergedVenue)
    }

    private func venueName(for court: Court) -> String? {
        if let contextName = court.contextName,
           contextName.lowercased().hasPrefix("at ") {
            return String(contextName.dropFirst(3)).trimmingCharacters(in: .whitespacesAndNewlines)
        }

        let normalizedName = court.name.trimmingCharacters(in: .whitespacesAndNewlines)
            .replacingOccurrences(of: #"\s+(?:tennis\s+)?courts?(?:\s*(?:#|no\.?\s*)?\d+)?(?:\s*[-–]\s*\d+)?\s*$"#, with: "", options: [.regularExpression, .caseInsensitive])
            .trimmingCharacters(in: .whitespacesAndNewlines)
        let lowercased = normalizedName.lowercased()
        let generic = lowercased == "tennis courts"
            || lowercased == "tennis court"
            || lowercased.range(of: #"^(?:tennis\s+)?court\s*#?\s*\d+$"#, options: .regularExpression) != nil
        return generic || normalizedName.isEmpty ? nil : normalizedName
    }

    private func mergedVenue(_ members: [Court]) -> Court {
        guard members.count > 1, let first = members.first else {
            return members[0]
        }

        let venue = venueName(for: first) ?? first.name
        let centerLat = members.map(\.lat).reduce(0, +) / Double(members.count)
        let centerLon = members.map(\.lon).reduce(0, +) / Double(members.count)
        let explicitCounts = members.compactMap(\.courts).filter { $0 > 1 }
        let courtCount = explicitCounts.isEmpty
            ? members.reduce(0) { $0 + ($1.courts ?? 1) }
            : max(members.count, explicitCounts.max() ?? members.count)
        let mostCommonAddress = Dictionary(grouping: members.compactMap(\.address), by: { $0 })
            .max { $0.value.count < $1.value.count }?.key

        return Court(
            id: "venue-\(first.id)",
            name: venue,
            lat: centerLat,
            lon: centerLon,
            lighting: members.allSatisfy { $0.lighting == first.lighting } ? first.lighting : .unknown,
            access: members.contains(where: { $0.access == .publicAccess }) ? .publicAccess : first.access,
            surface: members.allSatisfy { $0.surface?.lowercased() == first.surface?.lowercased() } ? first.surface : nil,
            courts: courtCount,
            sheltered: members.allSatisfy { $0.sheltered == first.sheltered } && first.sheltered,
            address: mostCommonAddress,
            addressApprox: members.contains { $0.address == mostCommonAddress && $0.addressApprox },
            contextName: nil,
            sourceURL: first.sourceURL
        )
    }

    private func distanceMiles(
        from first: CLLocationCoordinate2D,
        to second: CLLocationCoordinate2D
    ) -> Double {
        CLLocation(latitude: first.latitude, longitude: first.longitude)
            .distance(from: CLLocation(latitude: second.latitude, longitude: second.longitude)) / 1_609.344
    }
}

enum APIError: LocalizedError {
    case message(String)
    var errorDescription: String? { if case .message(let value) = self { value } else { nil } }
}

private nonisolated struct SuggestionsResponse: Decodable { let suggestions: [PlaceSuggestion]? }
private nonisolated struct GeocodeResponse: Decodable {
    nonisolated struct Result: Decodable {
        let displayName: String
        let generalLabel: String?
        let lat: String
        let lon: String
        let countryCode: String?
        enum CodingKeys: String, CodingKey {
            case displayName = "display_name"
            case generalLabel = "general_label"
            case lat, lon
            case countryCode = "country_code"
        }
    }
    let result: Result?
}
private nonisolated struct ElementsResponse: Decodable { let elements: [OSMElement] }
private nonisolated struct OSMElement: Decodable {
    nonisolated struct Center: Decodable { let lat: Double; let lon: Double }
    let type: String
    let id: String
    let lat: Double?
    let lon: Double?
    let center: Center?
    let tags: [String: String]?

    init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        type = try container.decode(String.self, forKey: .type)
        if let stringID = try? container.decode(String.self, forKey: .id) {
            id = stringID
        } else {
            id = String(try container.decode(Int.self, forKey: .id))
        }
        lat = try container.decodeIfPresent(Double.self, forKey: .lat)
        lon = try container.decodeIfPresent(Double.self, forKey: .lon)
        center = try container.decodeIfPresent(Center.self, forKey: .center)
        tags = try container.decodeIfPresent([String: String].self, forKey: .tags)
    }

    private enum CodingKeys: String, CodingKey {
        case type, id, lat, lon, center, tags
    }
}
private nonisolated struct RainRequest: Encodable {
    nonisolated struct Item: Encodable { let id: String; let lat: Double; let lon: Double }
    let courts: [Item]
}
private nonisolated struct RainResponse: Decodable { let assessments: [RainAssessment] }
