import SwiftUI
import MapKit

nonisolated struct NativeGamesMapSnapshot: Sendable {
    let games: [CommunityGame]
    let schedules: [String: NativeScheduledGame]
}

@MainActor
enum NativeGamesMapLoader {
    static func schedule(
        view: String,
        fetchPage: @Sendable (String?) async throws -> NativeSchedulePage,
        fetchDetail: @escaping @Sendable (String) async throws -> CommunityGame,
        isCurrent: () -> Bool
    ) async throws -> NativeGamesMapSnapshot {
        guard ["upcoming", "requests", "waitlisted"].contains(view) else {
            throw CommunityError.invalidResponse
        }
        var games: [CommunityGame] = []
        var schedules: [String: NativeScheduledGame] = [:]
        var cursor: String?
        var seenCursors = Set<String>()
        repeat {
            try Task.checkCancellation()
            guard isCurrent() else { throw CancellationError() }
            let page = try await fetchPage(cursor)
            try Task.checkCancellation()
            guard isCurrent() else { throw CancellationError() }
            var seenIDs = Set(schedules.keys)
            let pending = page.games.filter { seenIDs.insert($0.id).inserted }
            let details: [CommunityGame]
            if let projected = page.mapGames {
                var byID: [String: CommunityGame] = [:]
                for game in projected {
                    guard byID.updateValue(game, forKey: game.id) == nil else {
                        throw CommunityError.invalidResponse
                    }
                }
                guard Set(byID.keys) == Set(page.games.map(\.id)) else {
                    throw CommunityError.invalidResponse
                }
                details = try pending.map { scheduled in
                    guard let game = byID[scheduled.id] else { throw CommunityError.invalidResponse }
                    return game
                }
            } else {
                // Older API versions omit mapGames; retain bounded detail fallback.
                details = try await withThrowingTaskGroup(of: (Int, CommunityGame).self) { group in
                    var ordered = [CommunityGame?](repeating: nil, count: pending.count)
                    var next = 0
                    // Keep at most two independent details in flight. Pages stay serial.
                    for _ in 0..<min(2, pending.count) {
                        let index = next
                        let id = pending[index].id
                        guard group.addTaskUnlessCancelled(operation: {
                            try Task.checkCancellation()
                            let detail = try await fetchDetail(id)
                            guard detail.id == id else { throw CommunityError.invalidResponse }
                            return (index, detail)
                        }) else { throw CancellationError() }
                        next += 1
                    }
                    while let (index, detail) = try await group.next() {
                        try Task.checkCancellation()
                        guard isCurrent() else { throw CancellationError() }
                        ordered[index] = detail
                        if next < pending.count {
                            let index = next
                            let id = pending[index].id
                            guard group.addTaskUnlessCancelled(operation: {
                                try Task.checkCancellation()
                                let detail = try await fetchDetail(id)
                                guard detail.id == id else { throw CommunityError.invalidResponse }
                                return (index, detail)
                            }) else { throw CancellationError() }
                            next += 1
                        }
                    }
                    return try ordered.map { detail in
                        guard let detail else { throw CommunityError.invalidResponse }
                        return detail
                    }
                }
            }
            try Task.checkCancellation()
            guard isCurrent() else { throw CancellationError() }
            games += details
            for game in pending { schedules[game.id] = game }
            cursor = page.nextCursor
            if let cursor, !seenCursors.insert(cursor).inserted {
                throw CommunityError.invalidResponse
            }
        } while cursor != nil
        return NativeGamesMapSnapshot(games: games, schedules: schedules)
    }
}

/// One marker per location keeps games sharing a court individually reachable.
private struct GameMapLocation: Identifiable {
    let id: String
    let coordinate: CLLocationCoordinate2D
    let name: String
    var games: [CommunityGame]
}

enum GamesMapSource {
    case search(CommunityGameSearch)
    case feed(filter: String)
    case myGames(view: String)
}

struct NativeGamesMapView: View {
    let source: GamesMapSource
    let locationLabel: String
    let openGame: (String) -> Void
    @Environment(NativeAccountStore.self) private var account
    @Environment(\.dismiss) private var dismiss
    @Environment(\.scenePhase) private var scenePhase
    @State private var locations: [GameMapLocation] = []
    @State private var scheduledGames: [String: NativeScheduledGame] = [:]
    @State private var selection: String?
    @State private var camera: MapCameraPosition = .automatic
    @State private var loading = true
    @State private var error: String?
    @State private var gameCount = 0
    @State private var unmappedCount = 0
    @State private var reloadID = UUID()
    @State private var generation = UUID()

    // Automatic framing zooms too tightly around a single court or nearby courts.
    // Give those results neighborhood context while allowing normal manual zoom.
    private var fittedCamera: MapCameraPosition {
        guard let first = locations.first else { return .automatic }
        let latitudes = locations.map { $0.coordinate.latitude }
        let longitudes = locations.map { $0.coordinate.longitude }
        let minLat = latitudes.min() ?? first.coordinate.latitude
        let maxLat = latitudes.max() ?? first.coordinate.latitude
        let minLon = longitudes.min() ?? first.coordinate.longitude
        let maxLon = longitudes.max() ?? first.coordinate.longitude
        guard maxLat - minLat < 0.04, maxLon - minLon < 0.04 else { return .automatic }
        return .region(MKCoordinateRegion(
            center: CLLocationCoordinate2D(latitude: (minLat + maxLat) / 2,
                                           longitude: (minLon + maxLon) / 2),
            span: MKCoordinateSpan(latitudeDelta: 0.06, longitudeDelta: 0.06)
        ))
    }

    private var emptyMessage: String {
        switch source {
        case .search:
            return "Try another location or change your Find Games filters."
        case .feed:
            return "No upcoming games in this Feed filter. Try another Feed filter."
        case .myGames:
            return "No games in this My Games tab. Try another tab."
        }
    }

    var body: some View {
        NavigationStack {
            GeometryReader { geometry in
                Map(position: $camera, selection: $selection) {
                    ForEach(locations) { location in
                        Annotation(location.name, coordinate: location.coordinate, anchor: .bottom) {
                            Button {
                                selection = location.id
                            } label: {
                                GameMapMarkerView(location: location, isSelected: selection == location.id)
                            }
                            .buttonStyle(.plain)
                            .accessibilityHint("Shows games at this court.")
                        }
                        .tag(location.id)
                    }
                }
                .mapControls { MapCompass() }
                .safeAreaInset(edge: .top, spacing: 0) {
                    VStack(spacing: 4) {
                        Text(locationLabel).font(.subheadline.weight(.semibold))
                        if loading {
                            ProgressView("Loading all matching games…")
                        } else if error == nil {
                            Text(gameCount == 1
                                 ? "1 game · Tap a marker to view games"
                                 : "\(gameCount) games · Tap a marker to view games")
                                .font(.caption).foregroundStyle(.secondary)
                            if unmappedCount > 0 {
                                Text("\(unmappedCount) games have no valid map location.")
                                    .font(.caption).foregroundStyle(.secondary)
                            }
                        }
                    }
                    .padding(12)
                    .frame(maxWidth: .infinity)
                    .background(.regularMaterial)
                }
                .safeAreaInset(edge: .bottom, spacing: 0) {
                    if let location = locations.first(where: { $0.id == selection }) {
                        GameMapLocationCard(location: location, scheduledGames: scheduledGames, openGame: openGame)
                            .frame(maxHeight: geometry.size.height * 0.4)
                    }
                }
                .overlay {
                    if let error {
                        ContentUnavailableView {
                            Label("Couldn't load games", systemImage: "wifi.exclamationmark")
                        } description: {
                            Text(error)
                        } actions: {
                            Button("Try again") { reloadID = UUID() }
                                .buttonStyle(.borderedProminent)
                        }
                        .background(.regularMaterial)
                    } else if !loading && locations.isEmpty {
                        ContentUnavailableView(
                            "No games to show",
                            systemImage: "map",
                            description: Text(gameCount == 0
                                ? emptyMessage
                                : "These games don't have valid map locations.")
                        )
                        .background(.regularMaterial)
                    }
                }
            }
            .navigationTitle("Games map")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Done") { dismiss() }
                }
                ToolbarItem(placement: .topBarLeading) {
                    Button {
                        camera = fittedCamera
                    } label: {
                        Label("Show all games", systemImage: "arrow.up.left.and.arrow.down.right")
                    }
                    .disabled(locations.isEmpty)
                }
            }
        }
        .tint(Brand.accent)
        .presentationDetents([.large])
        .presentationDragIndicator(.visible)
        .task(id: "\(account.player?.id ?? "signed-out")-\(account.isSessionLocked)-\(scenePhase)-\(reloadID)") {
            await loadGames()
        }
        .onChange(of: scenePhase) { _, phase in
            if phase != .active { clear() }
        }
        .onChange(of: account.player?.id) { _, _ in clear() }
        .onChange(of: account.isSessionLocked) { _, locked in if locked { clear() } }
        .onDisappear { clear() }
    }

    private func clear() {
        generation = UUID()
        locations = []
        scheduledGames = [:]
        selection = nil
        gameCount = 0
        unmappedCount = 0
    }

    @MainActor private func loadGames() async {
        clear()
        error = nil
        loading = true
        guard scenePhase == .active, !account.isSessionLocked else { return }
        let token = generation
        let playerID = account.player?.id
        defer { if generation == token { loading = false } }
        do {
            var games: [CommunityGame] = []
            var schedules: [String: NativeScheduledGame] = [:]
            var cursor: String?
            var seenCursors = Set<String>()
            var seenIDs = Set<String>()
            repeat {
                try Task.checkCancellation()
                let page: CommunityGamePage
                switch source {
                case .search(let search):
                    page = try await CommunityAPI.shared.games(search: search, cursor: cursor)
                case .feed(let filter):
                    page = try await CommunityAPI.shared.feed(
                        filter: playerID == nil ? "all" : filter, cursor: cursor
                    )
                case .myGames(let view):
                    guard playerID != nil, ["upcoming", "requests", "waitlisted"].contains(view) else {
                        throw CommunityError.invalidResponse
                    }
                    let api = NativeCommunityAPI.shared
                    let session = try await api.authenticatedReadSession()
                    let snapshot = try await NativeGamesMapLoader.schedule(
                        view: view,
                        fetchPage: { cursor in
                            var query = [URLQueryItem(name: "view", value: view),
                                         URLQueryItem(name: "include", value: "map")]
                            if let cursor { query.append(URLQueryItem(name: "cursor", value: cursor)) }
                            return try await api.request("games/mine", query: query,
                                expectedSessionFingerprint: session.fingerprint,
                                expectedAccountReadEpoch: session.epoch)
                        },
                        fetchDetail: { id in
                            let detail: CommunityGameDetail = try await api.request("games/\(id)",
                                expectedSessionFingerprint: session.fingerprint,
                                expectedAccountReadEpoch: session.epoch)
                            return detail.game
                        },
                        isCurrent: {
                            generation == token && account.player?.id == playerID &&
                                scenePhase == .active && !account.isSessionLocked
                        })
                    schedules = snapshot.schedules
                    page = CommunityGamePage(games: snapshot.games, nextCursor: nil)
                }
                guard generation == token, scenePhase == .active, !account.isSessionLocked,
                      account.player?.id == playerID, !Task.isCancelled else { return }
                games += page.games.filter { seenIDs.insert($0.id).inserted }
                cursor = page.nextCursor
                // A repeated cursor must not loop forever or claim complete results.
                if let cursor, !seenCursors.insert(cursor).inserted {
                    throw CommunityError.invalidResponse
                }
            } while cursor != nil

            // Match Feed's upcoming-only list after fetching every cursor page.
            if case .feed = source {
                let now = Date()
                games = games.filter { $0.startDate.map { $0 > now } ?? false }
            }

            var grouped: [GameMapLocation] = []
            var indexes: [String: Int] = [:]
            var missing = 0
            for game in games {
                let coordinate = CLLocationCoordinate2D(latitude: game.court.lat, longitude: game.court.lon)
                guard CLLocationCoordinate2DIsValid(coordinate) else {
                    missing += 1
                    continue
                }
                let key = "\(game.court.lat),\(game.court.lon)"
                if let index = indexes[key] {
                    grouped[index].games.append(game)
                } else {
                    indexes[key] = grouped.count
                    grouped.append(GameMapLocation(id: key, coordinate: coordinate,
                                                   name: game.court.name, games: [game]))
                }
            }
            scheduledGames = schedules
            locations = grouped
            gameCount = games.count
            unmappedCount = missing
            camera = fittedCamera
        } catch {
            guard generation == token, scenePhase == .active, !account.isSessionLocked,
                  account.player?.id == playerID, !Task.isCancelled else { return }
            self.error = CommunityError.unavailable.localizedDescription
        }
    }
}

private struct GameMapMarkerView: View {
    let location: GameMapLocation
    let isSelected: Bool

    private var availability: Text {
        if location.games.count == 1, let game = location.games.first {
            if game.playerCount >= game.capacity {
                Text("Full")
            } else {
                Text("\(game.playerCount)/\(game.capacity) going")
            }
        } else {
            Text("\(location.games.count) games")
        }
    }

    var body: some View {
        VStack(spacing: 3) {
            availability
                .font(.caption.weight(.semibold))
                .foregroundStyle(.primary)
                .padding(.horizontal, 9)
                .padding(.vertical, 5)
                .background(.regularMaterial, in: Capsule())
                .overlay {
                    Capsule().stroke(isSelected ? Brand.accent : Color.secondary.opacity(0.3), lineWidth: 1)
                }
            NativeSportIcon(sport: location.games.first?.actualSport ?? .tennis, tint: .white)
                .font(.title3)
                .foregroundStyle(.white)
                .frame(width: 36, height: 36)
                .background(Color(red: 0.07, green: 0.25, blue: 0.20), in: Circle())
                .overlay { Circle().stroke(.white, lineWidth: 3) }
                .accessibilityHidden(true)
        }
        .fixedSize()
        .frame(minWidth: 44, minHeight: 44)
        .shadow(color: .black.opacity(0.15), radius: 3, y: 2)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text("\(location.name), \(availability)"))
    }
}

private struct GameMapLocationCard: View {
    let location: GameMapLocation
    let scheduledGames: [String: NativeScheduledGame]
    let openGame: (String) -> Void

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                Text(location.name).font(.headline)
                ForEach(location.games) { game in
                    Button {
                        openGame(game.id)
                    } label: {
                        HStack(spacing: 12) {
                            VStack(alignment: .leading, spacing: 4) {
                                if let scheduled = scheduledGames[game.id] {
                                    NativeScheduledGameStatus(game: scheduled)
                                } else {
                                    CommunityGameStatusBadge(game: game, loadsParticipation: true)
                                }
                                Text(game.title).font(.headline).foregroundStyle(.primary)
                                Text(game.dateLabel).font(.caption).foregroundStyle(.secondary)
                                Text("\(game.playerCount)/\(game.capacity) places · \(game.format.capitalized)")
                                    .font(.caption).foregroundStyle(.secondary)
                            }
                            Spacer(minLength: 0)
                            Image(systemName: "chevron.right").foregroundStyle(Brand.accent)
                        }
                        .frame(minHeight: 44)
                        .contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                    .accessibilityHint("Opens game details.")
                }
            }
            .padding(16)
        }
        .background(.regularMaterial)
    }
}
