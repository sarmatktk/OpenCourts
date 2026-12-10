import SwiftUI
import StoreKit
import MapKit
#if os(iOS) || os(tvOS) || os(visionOS)
import UIKit
#elseif os(macOS)
import AppKit
#endif

enum Brand {
    static let green = Color(red: 18/255, green: 61/255, blue: 50/255)
    static let lime = Color(red: 220/255, green: 233/255, blue: 175/255)
    // Adaptive foreground tint stays legible on system surfaces in both appearances.
    #if os(iOS) || os(tvOS) || os(visionOS)
    static let accent = Color(uiColor: UIColor { traits in
        traits.userInterfaceStyle == .dark
            ? UIColor(red: 168/255, green: 199/255, blue: 129/255, alpha: 1)
            : UIColor(red: 52/255, green: 104/255, blue: 66/255, alpha: 1)
    })
    #else
    static let accent = Color(red: 52/255, green: 104/255, blue: 66/255)
    #endif
    static let actionFill = green
    #if os(iOS) || os(tvOS) || os(visionOS)
    static let background = Color(uiColor: .secondarySystemGroupedBackground)
    static let surface = Color(uiColor: .systemGroupedBackground)
    #elseif os(macOS)
    static let background = Color(nsColor: .windowBackgroundColor)
    static let surface = Color(nsColor: .controlBackgroundColor)
    #endif
}

private enum AppDestination: String, CaseIterable, Identifiable {
    case map = "Map"
    case courts = "Courts"
    case dryCourts = "Dry Courts"
    case weather = "Weather"

    var id: Self { self }

    var systemImage: String {
        switch self {
        case .map: "map"
        case .courts: "list.bullet"
        case .dryCourts: "cloud.rain"
        case .weather: "cloud.sun"
        }
    }
}

struct ContentView: View {
    @AppStorage(NativeSport.storageKey) private var selectedSport = NativeSport.tennis.rawValue
    @State private var store = OpenCourtsStore()
    // Present community flows from the stable root, outside transient toolbar content.
    @State private var playTogetherPresented = false
    @State private var accountPresented = false
    @State private var account = NativeAccountStore()
    @State private var notificationSummary = NativeNotificationSummary()
    @State private var pushOpened = false
    @State private var pushPayload: NativePushPayload?
    @State private var destination: AppDestination = .map
    @State private var searchPresented = false
    @State private var duoSelectedCourt: Court?
    @State private var duoDetailsCourt: Court?
    @State private var phoneSearchPresented = false
    @State private var hasCompletedInitialLoad = false
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.requestReview) private var requestReview

    var body: some View {
        NavigationStack {
            appContent
                .navigationTitle(destination.rawValue)
                .navigationBarTitleDisplayMode(.inline)
                .toolbarBackground(Brand.surface, for: .navigationBar)
                .toolbarBackground(.visible, for: .navigationBar)
                .onChange(of: selectedSport) { _, _ in Task { await store.load() } }
                .toolbar {
                    ToolbarItem(placement: .principal) { NativeSportSelector() }
                    ToolbarItem(placement: .topBarLeading) {
                        Button {
                            playTogetherPresented = true
                        } label: {
                            ViewThatFits(in: .horizontal) {
                                HStack(spacing: 7) {
                                    Image(systemName: "person.2")
                                    Text("Play Together")
                                        .lineLimit(1)
                                        .fixedSize(horizontal: true, vertical: false)
                                }
                                .font(.subheadline.weight(.semibold))
                                .padding(.horizontal, 8)
                                .frame(minHeight: 44)

                                HStack(spacing: 4) {
                                    Image(systemName: "person.2")
                                    Text("Play Together")
                                        .font(.footnote.weight(.semibold))
                                        .lineLimit(1)
                                        .fixedSize(horizontal: true, vertical: false)
                                }
                                .padding(.horizontal, 4)
                                .frame(minHeight: 40)
                            }
                            .foregroundStyle(Brand.accent)
                        }
                        .buttonStyle(.plain)
                    }
                    ToolbarItem(placement: .topBarTrailing) {
                        HStack(spacing: 4) {
                            if account.player != nil {
                                NavigationLink {
                                    NativeNotificationsView()
                                } label: {
                                    NativeInboxToolbarLabel(
                                        count: notificationSummary.actorID == account.player?.id
                                            ? notificationSummary.unreadCount
                                            : nil
                                    )
                                }
                                .buttonStyle(.plain)
                            }
                            Button {
                                accountPresented = true
                            } label: {
                                NativeAccountToolbarAvatar(account: account)
                            }
                            .buttonStyle(.plain)
                            .accessibilityLabel("Account")
                        }
                    }
                }
        }
        .environment(store)
        .environment(account)
        .environment(notificationSummary)
        .tint(Brand.accent)
        .overlay { NativeSessionUnlockOverlay(account: account) }
        .toolbar(isCourtContentReady ? .visible : .hidden, for: .navigationBar)
        .overlay {
            if !isCourtContentReady {
                SplashView()
                    .transition(.opacity)
                    .zIndex(1)
            }
        }
        .animation(.easeOut(duration: 0.35), value: isCourtContentReady)
        .fullScreenCover(isPresented: $playTogetherPresented, onDismiss: presentPendingPush) {
            PlayTogetherView(place: store.place, account: account, onReturnToMap: returnToMap)
                .environment(store)
                .environment(notificationSummary)
                .tint(Brand.accent)
        }
        .sheet(isPresented: $accountPresented, onDismiss: {
            pushOpened = false
            pushPayload = nil
            presentPendingPush()
        }) {
            Group {
                if pushOpened {
                    NativePushOpenedView(payload: pushPayload, account: account)
                } else {
                    NavigationStack {
                        NativeAccountView(account: account)
                            .toolbar {
                                ToolbarItem(placement: .confirmationAction) {
                                    Button("Done") { accountPresented = false }
                                }
                            }
                    }
                }
            }
            .environment(store)
            .tint(Brand.accent)
            .overlay { NativeSessionUnlockOverlay(account: account) }
        }
        .task { await account.refresh(); presentPendingPush() }
        .task(id: "\(account.player?.id ?? "signed-out")-\(scenePhase)-\(playTogetherPresented)-\(notificationSummary.inboxIsVisible)-\(account.isSessionLocked)") {
            guard scenePhase == .active, !playTogetherPresented, !notificationSummary.inboxIsVisible,
                  !account.isSessionLocked, account.player != nil else {
                if scenePhase != .active || account.player == nil || account.isSessionLocked {
                    notificationSummary.clear(resetBadge: account.player == nil)
                }
                return
            }
            await notificationSummary.refresh(account: account)
            while !Task.isCancelled {
                do { try await Task.sleep(for: .seconds(30)) } catch { return }
                guard !notificationSummary.inboxIsVisible, !account.isSessionLocked else { return }
                await notificationSummary.refresh(account: account)
            }
        }
        .onChange(of: NativePushCoordinator.shared.tapID) { _, _ in presentPendingPush() }
        .onChange(of: scenePhase) { _, phase in
            if phase == .active {
                Task { await account.refresh() }
            } else if phase == .background {
                account.lockSession()
            }
            presentPendingPush()
        }
    }

    private var isCourtContentReady: Bool {
        hasCompletedInitialLoad || store.hasResolvedCourts
    }

    private func returnToMap() {
        destination = .map
        duoSelectedCourt = nil
        duoDetailsCourt = nil
        searchPresented = false
        phoneSearchPresented = false
    }

    private func presentPendingPush() {
        guard scenePhase == .active, !accountPresented, !playTogetherPresented,
              NativePushCoordinator.shared.tapID != nil else { return }
        pushPayload = NativePushCoordinator.shared.takeTap()
        pushOpened = true
        accountPresented = true
    }

    private var appContent: some View {
        GeometryReader { proxy in
            Group {
                if proxy.size.width >= 700 {
                    ExpandedDuoLayout(
                        store: store,
                        destination: $destination,
                        searchPresented: $searchPresented,
                        selectedCourt: $duoSelectedCourt,
                        detailsCourt: $duoDetailsCourt
                    )
                } else {
                    ZStack(alignment: .bottom) {
                        VStack(spacing: 0) {
                            if let message = store.refreshErrorMessage {
                                RefreshStatusBanner(message: message, lastUpdated: store.lastUpdated) {
                                    Task { await store.load() }
                                }
                            }
                            AppScreen(destination: destination, store: store)
                                .safeAreaPadding(.bottom, 72)
                                .refreshable {
                                    await store.load()
                                }
                        }
                        BottomNavigation(selection: $destination) {
                            phoneSearchPresented = true
                        }
                            .padding(.horizontal, 14)
                            .padding(.bottom, 8)
                    }
                }
            }
        }
        .background(Brand.background)
        .tint(Brand.accent)
        .task {
            guard !hasCompletedInitialLoad else { return }
            await store.load()
            hasCompletedInitialLoad = true
        }
        .onChange(of: scenePhase) { _, newPhase in
            guard newPhase == .active, hasCompletedInitialLoad, !store.isLoading else { return }
            Task {
                await store.load()
                await requestReviewIfAppropriate()
            }
        }
        .sheet(isPresented: $phoneSearchPresented) {
            SearchSheet(store: store)
        }
        .alert(
            "Location Services Are Off",
            isPresented: Binding(
                get: { store.locationAlertMessage != nil },
                set: { if !$0 { store.locationAlertMessage = nil } }
            )
        ) {
            #if os(iOS)
            Button("Open Settings") {
                guard let settingsURL = URL(string: UIApplication.openSettingsURLString) else { return }
                UIApplication.shared.open(settingsURL)
            }
            #endif
            Button("Not Now", role: .cancel) {
                store.locationAlertMessage = nil
            }
        } message: {
            Text(store.locationAlertMessage ?? "Enable Location Services for OpenCourts in Settings, then try again.")
        }
    }

    private func requestReviewIfAppropriate() async {
        guard store.shouldRequestReview else { return }
        try? await Task.sleep(for: .seconds(1.5))
        guard scenePhase == .active, !store.isLoading, store.shouldRequestReview else { return }
        store.markReviewPrompted()
        requestReview()
    }
}

private struct ExpandedDuoLayout: View {
    @Bindable var store: OpenCourtsStore
    @Binding var destination: AppDestination
    @Binding var searchPresented: Bool
    @Binding var selectedCourt: Court?
    @Binding var detailsCourt: Court?
    @State private var filtersPresented = false

    var body: some View {
        VStack(spacing: 0) {
            if let message = store.refreshErrorMessage {
                RefreshStatusBanner(message: message, lastUpdated: store.lastUpdated) {
                    Task { await store.load() }
                }
            }

            DuoNavigationBar(destination: $destination)

            if destination == .weather || destination == .dryCourts {
                HStack(spacing: 0) {
                    DuoWeatherPane(store: store, destination: $destination)
                        .frame(maxWidth: .infinity, maxHeight: .infinity)

                    Divider()

                    DuoDryCourtsPane(store: store, destination: $destination)
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                }
            } else {
                HStack(spacing: 0) {
                    DuoCourtsPane(
                        store: store,
                        destination: $destination,
                        searchPresented: $searchPresented,
                        selectedCourt: $selectedCourt,
                        detailsCourt: $detailsCourt
                    )
                    .frame(maxWidth: .infinity, maxHeight: .infinity)

                    Divider()

                    DuoMapPane(
                        store: store,
                        destination: $destination,
                        selectedCourt: $selectedCourt,
                        onOpenCourtDetails: { court in
                            detailsCourt = court
                        }
                    )
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                }
            }
        }
        .background(Brand.background)
    }
}

private struct DuoCourtsPane: View {
    @Bindable var store: OpenCourtsStore
    @Binding var destination: AppDestination
    @Binding var searchPresented: Bool
    @Binding var selectedCourt: Court?
    @Binding var detailsCourt: Court?
    @State private var filtersPresented = false

    var body: some View {
        VStack(spacing: 0) {
            DuoPaneHeader(
                title: "Courts",
                systemImage: "list.bullet",
                isSelected: destination == .map || destination == .courts || destination == .courts
            ) {
                destination = .courts
            } trailing: {
                Button("Search courts", systemImage: "magnifyingglass") {
                    withAnimation(.easeOut(duration: 0.2)) {
                        searchPresented.toggle()
                    }
                }
                .labelStyle(.iconOnly)
                .font(.title3.weight(.semibold))
                .accessibilityHint("Searches for courts on the left side")
            }

            if filtersPresented {
                DuoFilterPanel(store: store) {
                    filtersPresented = false
                }
                .transition(.move(edge: .top).combined(with: .opacity))
            } else if let detailsCourt {
                DuoCourtDetailsPanel(
                    court: detailsCourt,
                    place: store.place,
                    rain: store.rain.first { $0.courtId == detailsCourt.id },
                    directions: {
                        store.directions(to: detailsCourt)
                    }
                ) {
                    self.detailsCourt = nil
                }
                .transition(.move(edge: .top).combined(with: .opacity))
            } else {
                if searchPresented {
                    DuoSearchPanel(store: store, isPresented: $searchPresented)
                        .transition(.move(edge: .top).combined(with: .opacity))
                }

                ScrollView {
                    ExploreSection(
                        store: store,
                        mode: .list,
                        onCourtSelected: { court in
                            selectedCourt = court
                        },
                        onFiltersRequested: {
                            filtersPresented = true
                        }
                    )
                }
                .refreshable {
                    await store.load()
                }
            }
        }
        .background(Brand.surface)
    }
}

private struct DuoMapPane: View {
    @Bindable var store: OpenCourtsStore
    @Binding var destination: AppDestination
    @Binding var selectedCourt: Court?
    let onOpenCourtDetails: (Court) -> Void

    var body: some View {
        VStack(spacing: 0) {
            DuoPaneHeader(
                title: "Map",
                systemImage: "map.fill",
                isSelected: destination == .map
            ) {
                destination = .map
            }

            ScrollView {
                ExploreMapView(
                    store: store,
                    selectedCourt: $selectedCourt,
                    onOpenCourtDetails: onOpenCourtDetails
                )
                .padding(20)
            }
            .refreshable {
                await store.load()
            }
        }
        .background(Brand.background)
    }
}

private struct DuoSearchPanel: View {
    @Bindable var store: OpenCourtsStore
    @Binding var isPresented: Bool
    @FocusState private var searchFocused: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 10) {
                Image(systemName: "magnifyingglass")
                    .foregroundStyle(.secondary)

                TextField("City, ZIP code, or address", text: $store.query)
                    .textInputAutocapitalization(.words)
                    .submitLabel(.search)
                    .focused($searchFocused)
                    .onSubmit {
                        Task { await submit() }
                    }
                    .task(id: store.query) {
                        try? await Task.sleep(for: .milliseconds(500))
                        guard !Task.isCancelled else { return }
                        await store.updateSuggestions()
                    }

                if store.isLoading {
                    ProgressView()
                        .controlSize(.small)
                }

                Button("Close search", systemImage: "xmark") {
                    isPresented = false
                }
                .labelStyle(.iconOnly)
                .accessibilityLabel("Close search")
            }
            .padding(12)
            .background(Brand.background, in: RoundedRectangle(cornerRadius: 12))
            .overlay {
                RoundedRectangle(cornerRadius: 12)
                    .stroke(.separator)
            }

            if let error = store.errorMessage {
                Label(error, systemImage: "exclamationmark.triangle")
                    .font(.footnote)
                    .foregroundStyle(.red)
            }
            if let suggestionError = store.suggestionError {
                Text(suggestionError).font(.footnote).foregroundStyle(.secondary)
            }

            ScrollView {
                LazyVStack(spacing: 0) {
                    ForEach(store.suggestions) { suggestion in
                        Button {
                            isPresented = false
                            Task {
                                await store.select(suggestion)
                            }
                        } label: {
                            HStack(spacing: 10) {
                                Image(systemName: "mappin.circle.fill")
                                    .foregroundStyle(Brand.accent)
                                VStack(alignment: .leading, spacing: 3) {
                                    Text(suggestion.title)
                                        .fontWeight(.semibold)
                                    Text(suggestion.detail)
                                        .font(.caption)
                                        .foregroundStyle(.secondary)
                                }
                                Spacer(minLength: 4)
                                Image(systemName: "chevron.right")
                                    .font(.caption)
                                    .foregroundStyle(.tertiary)
                            }
                            .padding(.vertical, 9)
                            .contentShape(Rectangle())
                        }
                        .buttonStyle(.plain)

                        Divider()
                    }
                }
            }
            .frame(maxHeight: 220)

            VStack(alignment: .leading, spacing: 8) {
                Label(store.place.label, systemImage: "mappin.and.ellipse")
                    .font(.caption)
                    .foregroundStyle(.secondary)

                Button("Use my current location", systemImage: "location.fill") {
                    store.requestLocation()
                    isPresented = false
                }
                .buttonStyle(.borderedProminent)
            }
        }
        .padding(14)
        .background(Brand.background)
        .onAppear {
            // Defer focus until the panel has entered the Duo pane so UIKit can
            // attach the keyboard to the correct display.
            Task { @MainActor in
                await Task.yield()
                searchFocused = true
            }
        }
    }

    private func submit() async {
        await store.submitSearch()
        if store.errorMessage == nil {
            isPresented = false
        }
    }
}

private struct DuoFilterPanel: View {
    @Bindable var store: OpenCourtsStore
    let onClose: () -> Void

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                HStack {
                    Text("Court filters")
                        .font(.title3.weight(.bold))
                    Spacer()
                    Button("Done") {
                        onClose()
                    }
                    .fontWeight(.semibold)
                }

                VStack(alignment: .leading, spacing: 10) {
                    Text("AMENITIES")
                        .font(.caption2.weight(.bold))
                        .tracking(1.1)
                        .foregroundStyle(Brand.accent)

                    Toggle("Lights listed", isOn: $store.lightedOnly)
                    Toggle("Public access listed", isOn: $store.publicOnly)
                }
                .padding(14)
                .background(Brand.surface, in: RoundedRectangle(cornerRadius: 14))

                VStack(alignment: .leading, spacing: 10) {
                    Text("DISTANCE")
                        .font(.caption2.weight(.bold))
                        .tracking(1.1)
                        .foregroundStyle(Brand.accent)

                    Picker("Radius", selection: $store.radius) {
                        ForEach(SearchRadius.allCases) {
                            Text($0.rawValue).tag($0)
                        }
                    }
                    .pickerStyle(.menu)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 10)
                    .background(Brand.surface, in: RoundedRectangle(cornerRadius: 10))
                }

                VStack(alignment: .leading, spacing: 10) {
                    Text("SURFACE")
                        .font(.caption2.weight(.bold))
                        .tracking(1.1)
                        .foregroundStyle(Brand.accent)

                    Picker("Surface", selection: $store.surface) {
                        ForEach(store.surfaces, id: \.self) { surface in
                            Text(surface.replacingOccurrences(of: "_", with: " ")).tag(surface)
                        }
                    }
                    .pickerStyle(.menu)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 10)
                    .background(Brand.surface, in: RoundedRectangle(cornerRadius: 10))
                }

                Button("Reset filters") {
                    store.lightedOnly = false
                    store.publicOnly = false
                    store.radius = .all
                    store.surface = "Any surface"
                }
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(Brand.accent)
            }
            .padding(16)
        }
        .background(Brand.background)
    }
}

private struct DuoCourtDetailsPanel: View {
    let court: Court
    let place: Place
    let rain: RainAssessment?
    let directions: () -> Void
    let onClose: () -> Void

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                HStack(spacing: 12) {
                    NativeSportIcon(sport: NativeSport.selected, tint: Brand.green)
                        .font(.title2)
                        .frame(width: 48, height: 48)
                        .background(Brand.lime, in: Circle())

                    VStack(alignment: .leading, spacing: 3) {
                        Text(court.name)
                            .font(.headline)
                            .lineLimit(2)
                        AppLocationLabel(title: court.contextName ?? court.address ?? "Location details unavailable")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                            .lineLimit(2)
                    }

                    Spacer(minLength: 8)

                    Button("Close details", systemImage: "xmark") {
                        onClose()
                    }
                    .labelStyle(.iconOnly)
                    .accessibilityLabel("Close court details")
                }

                HStack(spacing: 10) {
                    DuoDetailBadge(
                        title: court.distance(from: place).formatted(.number.precision(.fractionLength(1))) + " mi",
                        systemImage: "location.fill"
                    )
                    DuoDetailBadge(
                        title: court.lighting == .yes ? "Lighted" : court.lighting == .no ? "Unlighted" : "Lights unknown",
                        systemImage: court.lighting == .yes ? "lightbulb.fill" : "lightbulb.slash"
                    )
                }

                HStack(spacing: 10) {
                    DuoDetailBadge(
                        title: court.courts.map(String.init) ?? "Court count unknown",
                        systemImage: "square.grid.2x2.fill"
                    )
                    DuoDetailBadge(
                        title: court.surface?.replacingOccurrences(of: "_", with: " ") ?? "Surface unknown",
                        systemImage: "square.fill"
                    )
                }

                if let rain {
                    HStack(spacing: 12) {
                        ZStack {
                            Circle()
                                .stroke(Brand.accent.opacity(0.18), lineWidth: 5)
                            Circle()
                                .trim(from: 0, to: Double(rain.score) / 100)
                                .stroke(Brand.accent, style: StrokeStyle(lineWidth: 5, lineCap: .round))
                                .rotationEffect(.degrees(-90))
                            Text("\(rain.score)")
                                .font(.caption.weight(.bold))
                        }
                        .frame(width: 50, height: 50)

                        VStack(alignment: .leading, spacing: 3) {
                            Text(rain.source == "forecast" ? "AREA RAIN FORECAST" : "RECENT PRECIPITATION")
                                .font(.caption2.weight(.bold))
                                .tracking(0.8)
                                .foregroundStyle(Brand.accent)
                            Text(rain.summary)
                                .font(.footnote)
                                .lineLimit(2)
                            Text("Score")
                                .font(.caption2)
                                .foregroundStyle(.secondary)
                        }

                        Spacer(minLength: 0)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }

                Button("Directions", systemImage: "arrow.triangle.turn.up.right.diamond.fill") {
                    directions()
                }
                .buttonStyle(.borderedProminent)
                .frame(maxWidth: .infinity, alignment: .leading)
            }
            .padding(16)
        }
        .frame(maxHeight: 290)
        .background(Brand.background)
        .overlay(alignment: .bottom) {
            Divider()
        }
    }
}

private struct DuoDetailBadge: View {
    let title: String
    let systemImage: String

    var body: some View {
        Label(title, systemImage: systemImage)
            .font(.caption.weight(.semibold))
            .lineLimit(1)
            .minimumScaleFactor(0.8)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.horizontal, 10)
            .padding(.vertical, 9)
            .background(Brand.surface, in: RoundedRectangle(cornerRadius: 10))
    }
}

private struct DuoNavigationBar: View {
    @Binding var destination: AppDestination

    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach([
                    AppDestination.courts,
                    .map,
                    .weather,
                    .dryCourts
                ]) { item in
                    Button {
                        withAnimation(.easeOut(duration: 0.18)) {
                            destination = item
                        }
                    } label: {
                        Label(item.rawValue, systemImage: item.systemImage)
                            .font(.subheadline.weight(.semibold))
                            .lineLimit(1)
                            .minimumScaleFactor(0.75)
                            .frame(minWidth: 150)
                            .padding(.vertical, 9)
                            .background(
                                isActive(item) ? Brand.accent.opacity(0.16) : .clear,
                                in: RoundedRectangle(cornerRadius: 10)
                            )
                    }
                    .buttonStyle(.plain)
                    .foregroundStyle(isActive(item) ? Brand.accent : .secondary)
                    .accessibilityAddTraits(destination == item ? .isSelected : [])
                }
            }
            .padding(.horizontal, 14)
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 8)
        .frame(maxWidth: .infinity)
        .background(Brand.surface)
    }

    private func isActive(_ item: AppDestination) -> Bool {
        switch item {
        case .map, .courts:
            destination == .map || destination == .courts
        case .dryCourts, .weather:
            destination == .dryCourts || destination == .weather
        }
    }
}

private struct DuoPaneHeader<TrailingContent: View>: View {
    let title: LocalizedStringKey
    let systemImage: String
    let isSelected: Bool
    let action: () -> Void
    @ViewBuilder let trailing: () -> TrailingContent

    init(
        title: LocalizedStringKey,
        systemImage: String,
        isSelected: Bool,
        action: @escaping () -> Void,
        @ViewBuilder trailing: @escaping () -> TrailingContent = { EmptyView() }
    ) {
        self.title = title
        self.systemImage = systemImage
        self.isSelected = isSelected
        self.action = action
        self.trailing = trailing
    }

    var body: some View {
        HStack(spacing: 10) {
            Button(action: action) {
                Label(title, systemImage: systemImage)
                    .font(.headline.weight(.semibold))
                    .foregroundStyle(isSelected ? Brand.accent : .primary)
            }
            .buttonStyle(.plain)

            Spacer()

            trailing()
        }
        .padding(.horizontal, 20)
        .padding(.vertical, 12)
        .background(Brand.background)
        .overlay(alignment: .bottom) {
            Rectangle()
                .fill(isSelected ? Brand.accent : .clear)
                .frame(height: 2)
        }
    }
}

private struct DuoWeatherPane: View {
    @Bindable var store: OpenCourtsStore
    @Binding var destination: AppDestination

    var body: some View {
        VStack(spacing: 0) {
            DuoPaneHeader(
                title: "Weather",
                systemImage: "cloud.sun.fill",
                isSelected: destination == .weather || destination == .dryCourts
            ) {
                destination = .weather
            }

            ScrollView {
                WeatherSection(store: store)
                AboutSection()
            }
        }
        .background(Brand.surface)
    }
}

private struct DuoDryCourtsPane: View {
    @Bindable var store: OpenCourtsStore
    @Binding var destination: AppDestination

    var body: some View {
        VStack(spacing: 0) {
            DuoPaneHeader(
                title: "Dry Courts",
                systemImage: "cloud.rain",
                isSelected: destination == .weather || destination == .dryCourts
            ) {
                destination = .dryCourts
            }

            ScrollView {
                RainPlannerSection(store: store)
            }
        }
        .background(Brand.surface)
    }
}

private struct SplashView: View {
    @State private var isVisible = false

    var body: some View {
        ZStack {
            Brand.green
                .ignoresSafeArea()

            Image("OpenCourtsLogo")
                .resizable()
                .scaledToFit()
                .frame(width: 120, height: 120)
                .scaleEffect(isVisible ? 1 : 0.82)
                .opacity(isVisible ? 1 : 0)
        }
        .task {
            withAnimation(.easeOut(duration: 0.7)) {
                isVisible = true
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .ignoresSafeArea()
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("OpenCourts")
    }
}

private struct RefreshStatusBanner: View {
    let message: String
    let lastUpdated: Date?
    let retry: () -> Void

    var body: some View {
        HStack(alignment: .top, spacing: 10) {
            Image(systemName: "arrow.clockwise.circle")
                .foregroundStyle(.orange)
            VStack(alignment: .leading, spacing: 3) {
                Text(message)
                    .font(.footnote.weight(.semibold))
                if let lastUpdated {
                    Text("Last updated \(lastUpdated, format: .dateTime.hour().minute())")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }
            Spacer(minLength: 4)
            Button("Retry", action: retry)
                .font(.footnote.weight(.bold))
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 10)
        .background(.orange.opacity(0.12), in: RoundedRectangle(cornerRadius: 14))
        .overlay {
            RoundedRectangle(cornerRadius: 14)
                .stroke(.orange.opacity(0.3), lineWidth: 0.8)
        }
        .padding(.horizontal, 20)
        .padding(.top, 8)
    }
}

private struct AppScreen: View {
    let destination: AppDestination
    let store: OpenCourtsStore

    var body: some View {
        switch destination {
        case .map:
            CourtsScreen(store: store, mode: .map)
        case .courts:
            CourtsScreen(store: store, mode: .list)
        case .dryCourts:
            ScrollView {
                RainPlannerSection(store: store)
            }
        case .weather:
            ScrollView {
                WeatherSection(store: store)
                AboutSection()
            }
        }
    }
}

private struct CourtsScreen: View {
    let store: OpenCourtsStore
    let mode: ExploreMode

    var body: some View {
        Group {
            if mode == .map {
                GeometryReader { proxy in
                    ExploreSection(store: store, mode: mode, availableMapHeight: proxy.size.height)
                        .frame(width: proxy.size.width, height: proxy.size.height)
                }
            } else {
                ScrollView {
                    LazyVStack(spacing: 0) {
                        if let error = store.errorMessage {
                            Label(error, systemImage: "exclamationmark.triangle")
                                .font(.footnote)
                                .foregroundStyle(.red)
                                .padding()
                        }
                        ExploreSection(store: store, mode: mode)
                    }
                }
            }
        }
    }
}

private struct BottomNavigation: View {
    @Binding var selection: AppDestination
    let searchAction: () -> Void

    var body: some View {
        AppFloatingBar {
            ForEach([AppDestination.map, .courts]) { destination in
                BottomDestinationButton(destination: destination, isSelected: selection == destination) {
                    select(destination)
                }
            }
            Button(action: searchAction) {
                AppTabLabel(title: "Search", icon: "magnifyingglass", isSelected: false)
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Search courts")
            ForEach([AppDestination.dryCourts, .weather]) { destination in
                BottomDestinationButton(destination: destination, isSelected: selection == destination) {
                    select(destination)
                }
            }
        }
    }

    private func select(_ destination: AppDestination) {
        withAnimation(.easeOut(duration: 0.18)) {
            selection = destination
        }
    }
}

private struct BottomDestinationButton: View {
    let destination: AppDestination
    let isSelected: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            AppTabLabel(title: destination.rawValue, icon: destination.systemImage, isSelected: isSelected)
        }
        .buttonStyle(.plain)
        .accessibilityAddTraits(isSelected ? .isSelected : [])
    }
}

private struct OpenCourtsLogo: View {
    var showsWordmark = true
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        HStack(spacing: 10) {
            ZStack {
                Circle()
                    .stroke(markBorderColor, lineWidth: 1)
                OpenCourtsTennisGlyph(color: markColor)
                    .frame(width: 20, height: 20)
            }
            .frame(width: 40, height: 40)

            if showsWordmark {
                HStack(spacing: 0) {
                    Text("open")
                        .fontWeight(.heavy)
                        .foregroundStyle(.primary)
                    Text("courts")
                        .fontWeight(.medium)
                        .foregroundStyle(mutedWordColor)
                }
                .font(.title3)
                .tracking(-0.8)
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("OpenCourts")
    }

    private var markColor: Color {
        colorScheme == .dark
            ? Color(red: 220/255, green: 233/255, blue: 175/255)
            : Color(red: 18/255, green: 61/255, blue: 50/255)
    }

    private var markBorderColor: Color {
        colorScheme == .dark
            ? Color(red: 52/255, green: 75/255, blue: 64/255)
            : Color(red: 220/255, green: 227/255, blue: 221/255)
    }

    private var mutedWordColor: Color {
        colorScheme == .dark
            ? Color(red: 165/255, green: 177/255, blue: 169/255)
            : Color(red: 116/255, green: 128/255, blue: 120/255)
    }
}

private struct OpenCourtsTennisGlyph: View {
    let color: Color

    var body: some View {
        Canvas { context, size in
            let scale = min(size.width, size.height) / 24
            let offsetX = (size.width - 24 * scale) / 2
            let offsetY = (size.height - 24 * scale) / 2

            func point(_ x: Double, _ y: Double) -> CGPoint {
                CGPoint(x: offsetX + x * scale, y: offsetY + y * scale)
            }

            let ballRect = CGRect(
                x: offsetX + 3 * scale,
                y: offsetY + 3 * scale,
                width: 18 * scale,
                height: 18 * scale
            )
            let ball = Path(ellipseIn: ballRect)
            context.stroke(ball, with: .color(color), lineWidth: 1.8 * scale)

            var leftSeam = Path()
            leftSeam.move(to: point(6, 4.9))
            leftSeam.addCurve(
                to: point(10, 12),
                control1: point(8.5, 7.1),
                control2: point(10, 9.5)
            )
            leftSeam.addCurve(
                to: point(6, 19.1),
                control1: point(10, 14.5),
                control2: point(8.5, 16.9)
            )
            context.stroke(leftSeam, with: .color(color), lineWidth: 1.5 * scale)

            var rightSeam = Path()
            rightSeam.move(to: point(18, 4.9))
            rightSeam.addCurve(
                to: point(14, 12),
                control1: point(15.5, 7.1),
                control2: point(14, 9.5)
            )
            rightSeam.addCurve(
                to: point(18, 19.1),
                control1: point(14, 14.5),
                control2: point(15.5, 16.9)
            )
            context.stroke(rightSeam, with: .color(color), lineWidth: 1.5 * scale)
        }
        .accessibilityHidden(true)
    }
}

private struct SearchSheet: View {
    @Bindable var store: OpenCourtsStore
    @Environment(\.dismiss) private var dismiss
    @FocusState private var searchFocused: Bool

    var body: some View {
        NavigationStack {
            VStack(spacing: 14) {
                HStack {
                    Image(systemName: "magnifyingglass")
                        .foregroundStyle(.secondary)
                    TextField("City, ZIP code, or address", text: $store.query)
                        .textInputAutocapitalization(.words)
                        .submitLabel(.search)
                        .focused($searchFocused)
                        .onSubmit { Task { await submit() } }
                        .task(id: store.query) {
                            try? await Task.sleep(for: .milliseconds(500))
                            guard !Task.isCancelled else { return }
                            await store.updateSuggestions()
                        }
                    if store.isLoading {
                        ProgressView().controlSize(.small)
                    }
                    Button("Search", systemImage: "arrow.right") {
                        Task { await submit() }
                    }
                    .labelStyle(.iconOnly)
                }
                .padding(13)
                .background(Brand.surface, in: RoundedRectangle(cornerRadius: 12))
                .overlay { RoundedRectangle(cornerRadius: 12).stroke(.separator) }

                if let error = store.errorMessage {
                    Label(error, systemImage: "exclamationmark.triangle")
                        .font(.footnote)
                        .foregroundStyle(.red)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
                if let suggestionError = store.suggestionError {
                    Text(suggestionError)
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }

                ScrollView {
                    LazyVStack(spacing: 0) {
                        ForEach(store.suggestions) { suggestion in
                            Button {
                                dismiss()
                                Task {
                                    await store.select(suggestion)
                                }
                            } label: {
                                HStack(spacing: 12) {
                                    Image(systemName: "mappin.circle.fill")
                                        .foregroundStyle(Brand.accent)
                                    VStack(alignment: .leading, spacing: 3) {
                                        Text(suggestion.title).fontWeight(.semibold)
                                        Text(suggestion.detail)
                                            .font(.caption)
                                            .foregroundStyle(.secondary)
                                    }
                                    Spacer()
                                    Image(systemName: "chevron.right")
                                        .font(.caption)
                                        .foregroundStyle(.tertiary)
                                }
                                .padding(.vertical, 11)
                                .contentShape(Rectangle())
                            }
                            .buttonStyle(.plain)
                            Divider()
                        }
                    }
                }

                VStack(alignment: .leading, spacing: 10) {
                    Label(store.place.label, systemImage: "mappin.and.ellipse")
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                    Button("Use my current location", systemImage: "location.fill") {
                        store.requestLocation()
                        dismiss()
                    }
                    .buttonStyle(.borderedProminent)
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
            }
            .padding(20)
            .navigationTitle("Find courts")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Close") { dismiss() }
                }
            }
            .task { searchFocused = true }
        }
        .presentationDetents([.medium, .large])
        .presentationDragIndicator(.visible)
    }

    private func submit() async {
        await store.submitSearch()
        if store.errorMessage == nil {
            dismiss()
        }
    }
}

private enum ExploreMode {
    case map
    case list
}

private struct ExploreSection: View {
    @Bindable var store: OpenCourtsStore
    let mode: ExploreMode
    let onCourtSelected: ((Court) -> Void)?
    let onFiltersRequested: (() -> Void)?
    let availableMapHeight: CGFloat?
    @State private var filtersPresented = false

    init(
        store: OpenCourtsStore,
        mode: ExploreMode,
        onCourtSelected: ((Court) -> Void)? = nil,
        onFiltersRequested: (() -> Void)? = nil,
        availableMapHeight: CGFloat? = nil
    ) {
        self.store = store
        self.mode = mode
        self.onCourtSelected = onCourtSelected
        self.onFiltersRequested = onFiltersRequested
        self.availableMapHeight = availableMapHeight
    }

    var body: some View {
        Group {
            if mode == .map {
                ExploreMapView(store: store, mapHeight: max((availableMapHeight ?? 544) - 24, 1))
                    .overlay(alignment: .top) {
                        mapHeader
                            .padding(12)
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .padding(12)
            } else {
                VStack(alignment: .leading, spacing: 16) {
                    HStack(spacing: 12) {
                        AppLocationLabel(title: "\(store.filteredCourts.count) courts · \(store.place.label)")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                            .lineLimit(2)
                            .frame(maxWidth: .infinity, alignment: .leading)
                        filterButton
                        Picker("Sort", selection: $store.sort) {
                            ForEach(CourtSort.allCases) { Text($0.rawValue).tag($0) }
                        }
                        .font(.subheadline.weight(.semibold))
                        .padding(.horizontal, 14)
                        .frame(minHeight: 44)
                        .background(Brand.background, in: Capsule())
                    }
                    if store.isLoadingCourts && store.courts.isEmpty {
                        ProgressView("Finding nearby courts…")
                            .frame(maxWidth: .infinity)
                            .padding()
                    } else {
                        CourtListView(store: store, onCourtSelected: onCourtSelected)
                    }
                }
                .padding(20)
            }
        }
        .background(Brand.surface)
        .sheet(isPresented: $filtersPresented) { FilterSheet(store: store) }
        .sheet(item: $store.selectedCourt) { court in
            CourtDetail(court: court, rain: store.rain.first { $0.courtId == court.id }, store: store)
        }
    }

    private var mapHeader: some View {
        VStack(spacing: 8) {
            HStack(spacing: 10) {
                Image(systemName: "mappin.and.ellipse")
                    .font(.body.weight(.semibold))
                    .foregroundStyle(Brand.accent)
                    .frame(width: 38, height: 38)
                    .background(Brand.accent.opacity(0.12), in: Circle())
                    .accessibilityHidden(true)
                VStack(alignment: .leading, spacing: 2) {
                    Text(store.place.label)
                        .font(.subheadline.weight(.semibold))
                        .lineLimit(1)
                    Text("\(store.filteredCourts.count) courts")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                Button {
                    Task { await store.load() }
                } label: {
                    Image(systemName: "arrow.clockwise")
                        .font(.body.weight(.medium))
                        .frame(width: 44, height: 44)
                        .background(Brand.surface, in: Circle())
                        .overlay { Circle().stroke(.separator.opacity(0.5), lineWidth: 0.7) }
                }
                .accessibilityLabel("Refresh courts")
                .disabled(store.isLoading)
                filterButton
            }
            if let error = store.errorMessage {
                Label(error, systemImage: "exclamationmark.triangle")
                    .font(.footnote)
                    .foregroundStyle(.red)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
        .padding(8)
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 18))
        .overlay { RoundedRectangle(cornerRadius: 18).stroke(.white.opacity(0.42), lineWidth: 0.8) }
        .shadow(color: .black.opacity(0.14), radius: 14, y: 5)
    }

    private var filterButton: some View {
        Button("Filters", systemImage: "slider.horizontal.3") {
            if let onFiltersRequested {
                onFiltersRequested()
            } else {
                filtersPresented = true
            }
        }
        .labelStyle(.iconOnly)
        .font(.body.weight(.medium))
        .frame(width: 44, height: 44)
        .background(Brand.surface, in: Circle())
        .overlay { Circle().stroke(.separator.opacity(0.5), lineWidth: 0.7) }
        .accessibilityLabel("Filters")
    }
}

private struct ExploreMapView: View {
    @AppStorage(NativeSport.storageKey) private var selectedSport = NativeSport.tennis.rawValue
    @Bindable var store: OpenCourtsStore
    @Binding private var externalSelectedCourt: Court?
    @State private var selectedID: String?
    @State private var cameraPosition: MapCameraPosition = .automatic
    @State private var previewCourt: Court?
    @State private var selectedAlert: WeatherAlert?
    let onOpenCourtDetails: ((Court) -> Void)?
    let mapHeight: CGFloat

    init(
        store: OpenCourtsStore,
        selectedCourt: Binding<Court?> = .constant(nil),
        onOpenCourtDetails: ((Court) -> Void)? = nil,
        mapHeight: CGFloat = 520
    ) {
        self.store = store
        self._externalSelectedCourt = selectedCourt
        self.onOpenCourtDetails = onOpenCourtDetails
        self.mapHeight = mapHeight
    }

    var body: some View {
        Map(
            position: $cameraPosition,
            selection: $selectedID
        ) {
            Marker("Search center", coordinate: .init(latitude: store.place.lat, longitude: store.place.lon))
                .tint(.orange)
            ForEach(store.filteredCourts) { court in
                if selectedSport == NativeSport.pickleball.rawValue {
                    Marker(court.name, image: "PickleballPaddle", coordinate: .init(latitude: court.lat, longitude: court.lon))
                        .tint(court.lighting == .yes ? Brand.accent : court.lighting == .no ? .gray : Color.gray.opacity(0.55))
                        .tag(court.id)
                } else {
                    Marker(court.name, systemImage: "tennisball.fill", coordinate: .init(latitude: court.lat, longitude: court.lon))
                        .tint(court.lighting == .yes ? Brand.accent : court.lighting == .no ? .gray : Color.gray.opacity(0.55))
                        .tag(court.id)
                }
            }
        }
        .mapControls { MapCompass(); MapScaleView() }
        .mapStyle(.standard(pointsOfInterest: .excludingAll))
        .id("\(store.place.lat),\(store.place.lon),\(selectedSport)")
        .frame(height: mapHeight)
        .clipShape(RoundedRectangle(cornerRadius: 18))
        .overlay(alignment: .topLeading) {
            VStack(alignment: .leading, spacing: 8) {
                MapLegend()
                if let alert = store.alerts.first {
                    MapAdvisoryBanner(alert: alert) {
                        selectedAlert = alert
                    }
                }
            }
            .padding(.top, 76)
            .padding(.horizontal, 10)
            .padding(.bottom, 10)
        }
        .overlay {
            if store.isLoadingCourts {
                ProgressView("Searching for courts…")
                    .padding(.horizontal, 18)
                    .padding(.vertical, 14)
                    .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 14))
                    .shadow(color: .black.opacity(0.18), radius: 10, y: 4)
            }
        }
        .overlay(alignment: .bottom) {
            if let previewCourt {
                MapCourtPreview(court: previewCourt, place: store.place) {
                    if let onOpenCourtDetails {
                        onOpenCourtDetails(previewCourt)
                    } else {
                        store.selectedCourt = previewCourt
                    }
                }
                .padding(12)
                // Keep the preview above the floating phone/Duo navigation controls.
                .padding(.bottom, 170)
                .transition(.move(edge: .bottom).combined(with: .opacity))
            }
        }
        .shadow(color: .black.opacity(0.10), radius: 12, y: 5)
        .onAppear {
            cameraPosition = .region(
                .init(
                    center: .init(latitude: store.place.lat, longitude: store.place.lon),
                    span: .init(latitudeDelta: 0.10, longitudeDelta: 0.10)
                )
            )
        }
        .onChange(of: externalSelectedCourt) { _, court in
            guard let court else { return }
            withAnimation(.easeInOut(duration: 0.65)) {
                selectedID = court.id
                cameraPosition = .region(
                    .init(
                        center: .init(latitude: court.lat, longitude: court.lon),
                        span: .init(latitudeDelta: 0.025, longitudeDelta: 0.025)
                    )
                )
            }
        }
        .onChange(of: selectedID) { _, value in
            withAnimation(.spring(response: 0.32, dampingFraction: 0.86)) {
                previewCourt = store.courts.first { $0.id == value }
            }
        }
        .onChange(of: store.place) {
            selectedID = nil
            previewCourt = nil
            cameraPosition = .region(
                .init(
                    center: .init(latitude: store.place.lat, longitude: store.place.lon),
                    span: .init(latitudeDelta: 0.10, longitudeDelta: 0.10)
                )
            )
        }
        .sheet(item: $selectedAlert) { alert in
            WeatherAdvisoryDetail(alert: alert)
        }
    }
}

private struct MapCourtPreview: View {
    let court: Court
    let place: Place
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 13) {
                NativeSportIcon(sport: NativeSport.selected, tint: Brand.green)
                    .font(.title2)
                    .frame(width: 46, height: 46)
                    .background(Brand.lime, in: Circle())

                VStack(alignment: .leading, spacing: 4) {
                    Text(court.name)
                        .font(.headline)
                        .foregroundStyle(.primary)
                        .lineLimit(1)
                    HStack(spacing: 8) {
                        Label(
                            "\(court.distance(from: place).formatted(.number.precision(.fractionLength(1)))) mi",
                            systemImage: "location.fill"
                        )
                        Label(
                            court.lighting == .yes ? "Lighted" : court.lighting == .no ? "Unlighted" : "Unknown",
                            systemImage: court.lighting == .yes ? "lightbulb.fill" : "lightbulb.slash"
                        )
                    }
                    .font(.caption)
                    .foregroundStyle(.secondary)
                }

                Spacer(minLength: 4)

                Image(systemName: "chevron.right")
                    .font(.subheadline.weight(.bold))
                    .foregroundStyle(Brand.accent)
                    .frame(width: 32, height: 32)
                    .background(Brand.accent.opacity(0.12), in: Circle())
            }
            .padding(12)
            .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 17))
            .overlay {
                RoundedRectangle(cornerRadius: 17)
                    .stroke(.white.opacity(0.55), lineWidth: 0.7)
            }
            .shadow(color: .black.opacity(0.16), radius: 10, y: 5)
        }
        .buttonStyle(.plain)
        .accessibilityHint("Opens full court details")
    }
}

private struct MapAdvisoryBanner: View {
    let alert: WeatherAlert
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 10) {
                Image(systemName: "exclamationmark.triangle.fill")
                    .font(.headline)
                    .foregroundStyle(.orange)
                    .frame(width: 34, height: 34)
                    .background(.orange.opacity(0.14), in: Circle())

                VStack(alignment: .leading, spacing: 2) {
                    Text(alert.event)
                        .font(.caption.weight(.bold))
                        .foregroundStyle(.primary)
                        .lineLimit(1)
                    Text(alert.severity)
                        .font(.caption2.weight(.semibold))
                        .foregroundStyle(.orange)
                }

                Spacer(minLength: 5)

                Image(systemName: "chevron.right")
                    .font(.caption.weight(.bold))
                    .foregroundStyle(.secondary)
            }
            .padding(9)
            .frame(maxWidth: 285)
            .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 13))
            .overlay {
                RoundedRectangle(cornerRadius: 13)
                    .stroke(.orange.opacity(0.32), lineWidth: 0.8)
            }
            .shadow(color: .black.opacity(0.12), radius: 7, y: 3)
        }
        .buttonStyle(.plain)
        .accessibilityHint("Opens weather advisory details")
    }
}

private struct WeatherAdvisoryDetail: View {
    let alert: WeatherAlert
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    HStack(spacing: 13) {
                        Image(systemName: "exclamationmark.triangle.fill")
                            .font(.title2)
                            .foregroundStyle(.orange)
                            .frame(width: 50, height: 50)
                            .background(.orange.opacity(0.14), in: Circle())

                        VStack(alignment: .leading, spacing: 4) {
                            Text(alert.severity)
                                .font(.caption.weight(.bold))
                                .foregroundStyle(.orange)
                            Text(alert.event)
                                .font(.title2.weight(.bold))
                        }
                    }

                    Text(alert.headline)
                        .font(.body)

                    VStack(alignment: .leading, spacing: 12) {
                        Label(alert.area, systemImage: "map.fill")
                        if let effective = alert.effective {
                            Label("Effective: \(effective)", systemImage: "clock.fill")
                        }
                        if let ends = alert.ends {
                            Label("Ends: \(ends)", systemImage: "clock.badge.checkmark.fill")
                        }
                    }
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .padding(16)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(Brand.surface, in: RoundedRectangle(cornerRadius: 16))

                    if let url = alert.url {
                        Link(destination: url) {
                            Label("View official advisory", systemImage: "arrow.up.right.square")
                                .font(.headline)
                                .foregroundStyle(.white)
                                .frame(maxWidth: .infinity, minHeight: 50)
                                .background(.orange, in: RoundedRectangle(cornerRadius: 14))
                        }
                    }

                    Label(
                        "Conditions can change quickly. Follow official guidance before traveling or playing.",
                        systemImage: "info.circle"
                    )
                    .font(.caption)
                    .foregroundStyle(.secondary)
                }
                .padding(20)
            }
            .navigationTitle("Weather advisory")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Done") { dismiss() }
                }
            }
        }
        .presentationDetents([.medium, .large])
        .presentationDragIndicator(.visible)
    }
}

private struct MapLegend: View {
    var body: some View {
        HStack(spacing: 9) {
            MapLegendRow(color: Brand.accent, label: "Lighted")
            MapLegendRow(color: .gray, label: "Unlighted")
            MapLegendRow(color: .gray.opacity(0.55), label: "Unknown")
            MapLegendRow(color: .orange, label: "Center", systemImage: "mappin.circle.fill")
        }
        .padding(.horizontal, 10)
        .padding(.vertical, 8)
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 10))
        .overlay {
            RoundedRectangle(cornerRadius: 10)
                .stroke(.separator.opacity(0.65), lineWidth: 0.5)
        }
        .shadow(color: .black.opacity(0.12), radius: 5, y: 2)
    }
}

private struct MapLegendRow: View {
    @AppStorage(NativeSport.storageKey) private var selectedSport = NativeSport.tennis.rawValue
    let color: Color
    let label: LocalizedStringKey
    var systemImage = "tennisball.fill"

    var body: some View {
        Label {
            Text(label)
                .font(.caption2.weight(.semibold))
                .lineLimit(1)
                .minimumScaleFactor(0.75)
        } icon: {
            Group {
                if systemImage == "tennisball.fill", selectedSport == NativeSport.pickleball.rawValue {
                    Image("PickleballPaddle").resizable().scaledToFit()
                } else {
                    Image(systemName: systemImage)
                }
            }
                .foregroundStyle(color)
                .frame(width: 16, height: 16)
        }
    }
}

private struct CourtListView: View {
    @Bindable var store: OpenCourtsStore
    let onCourtSelected: ((Court) -> Void)?

    init(store: OpenCourtsStore, onCourtSelected: ((Court) -> Void)? = nil) {
        self.store = store
        self.onCourtSelected = onCourtSelected
    }

    var body: some View {
        LazyVStack(spacing: 14) {
            ForEach(store.filteredCourts) { court in
                CourtRow(
                    court: court,
                    place: store.place,
                    rain: store.rain.first { $0.courtId == court.id }
                ) {
                    if let onCourtSelected {
                        onCourtSelected(court)
                    } else {
                        store.selectedCourt = court
                    }
                }
            }
        }
    }
}

private struct FilterSheet: View {
    @Bindable var store: OpenCourtsStore
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            Form {
                Section("Amenities") {
                    Toggle("Lights listed", isOn: $store.lightedOnly)
                    Toggle("Public access listed", isOn: $store.publicOnly)
                }
                Section("Distance") {
                    Picker("Radius", selection: $store.radius) {
                        ForEach(SearchRadius.allCases) { Text($0.rawValue).tag($0) }
                    }
                }
                Section("Surface") {
                    Picker("Surface", selection: $store.surface) {
                        ForEach(store.surfaces, id: \.self) { Text($0.replacingOccurrences(of: "_", with: " ")).tag($0) }
                    }
                }
                Button("Reset filters") {
                    store.lightedOnly = false; store.publicOnly = false; store.radius = .all; store.surface = "Any surface"
                }
            }
            .navigationTitle("Court filters")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Done") { dismiss() } } }
        }
        .presentationDetents([.large])
        .presentationDragIndicator(.visible)
    }
}

private struct CourtRow: View {
    let court: Court
    let place: Place
    let rain: RainAssessment?
    let action: () -> Void
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        Button(action: action) {
            VStack(alignment: .leading, spacing: 14) {
                HStack(alignment: .top, spacing: 12) {
                    NativeSportIcon(sport: NativeSport.selected, tint: Brand.green)
                        .font(.title2)
                        .frame(width: 46, height: 46)
                        .background(Brand.lime, in: Circle())

                    VStack(alignment: .leading, spacing: 4) {
                        Text(court.name)
                            .font(.headline)
                            .foregroundStyle(.primary)
                            .lineLimit(2)
                        AppLocationLabel(title: court.contextName ?? court.address ?? "Location details unavailable")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                            .lineLimit(1)
                    }

                    Spacer(minLength: 6)

                    VStack(alignment: .trailing, spacing: 3) {
                        Text(court.distance(from: place), format: .number.precision(.fractionLength(1)))
                            .font(.headline.weight(.bold))
                            .foregroundStyle(Brand.accent)
                        Text("mi")
                            .font(.caption2.weight(.medium))
                            .foregroundStyle(colorScheme == .dark ? .white.opacity(0.78) : .secondary)
                    }
                }

                HStack(spacing: 7) {
                    CourtBadge(
                        text: court.lighting == .yes ? "Lighted" : court.lighting == .no ? "Unlighted" : "Lights unknown",
                        systemImage: court.lighting == .yes ? "lightbulb.fill" : "lightbulb.slash"
                    )
                    CourtBadge(
                        text: court.courts.map { "\($0) courts" } ?? "Court",
                        systemImage: "square.grid.2x2"
                    )
                    if let rain {
                        CourtBadge(
                            text: rain.score >= 70 ? "Likely dry" : "Check surface",
                            systemImage: rain.score >= 70 ? "sun.max.fill" : "cloud.rain.fill",
                            emphasized: rain.score >= 70
                        )
                    }
                }

                HStack {
                    Label(
                        court.access == .publicAccess ? "Public access listed" : "Access not confirmed",
                        systemImage: "person.2.fill"
                    )
                    .font(.caption)
                    .foregroundStyle(.secondary)

                    Spacer()

                    Image(systemName: "arrow.up.right")
                        .font(.caption.weight(.bold))
                        .foregroundStyle(Brand.accent)
                }
            }
            .padding(16)
            .background(Brand.background, in: RoundedRectangle(cornerRadius: 18))
            .overlay {
                RoundedRectangle(cornerRadius: 18)
                    .stroke(.separator.opacity(0.5), lineWidth: 0.7)
            }
            .shadow(color: .black.opacity(0.06), radius: 10, y: 4)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }
}

private struct CourtBadge: View {
    let text: String
    let systemImage: String
    var emphasized = false
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        Label(text, systemImage: systemImage)
            .font(.caption2.weight(.semibold))
            .lineLimit(1)
            .padding(.horizontal, 8)
            .padding(.vertical, 6)
            .foregroundStyle(emphasized ? (colorScheme == .dark ? Brand.green : Brand.green) : .primary)
            .background(
                emphasized ? Brand.lime : Brand.surface,
                in: Capsule()
            )
    }
}

private struct CourtDetail: View {
    let court: Court
    let rain: RainAssessment?
    let store: OpenCourtsStore
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 18) {
                    CourtDetailHero(
                        name: court.name,
                        location: court.contextName ?? court.address ?? "Address not listed",
                        distance: court.distance(from: store.place),
                        lighting: court.lighting
                    )
                    CourtAmenityCard(court: court)
                    if let rain {
                        CourtRainCard(rain: rain)
                    }
                    CourtDetailActions(
                        sourceURL: court.sourceURL,
                        directionsAction: { store.directions(to: court) }
                    )
                }
                .padding(.horizontal, 18)
                .padding(.top, 8)
                .padding(.bottom, 28)
            }
            .background(Brand.surface)
            .navigationTitle("Court details")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Done") { dismiss() }
                        .fontWeight(.semibold)
                }
            }
        }
        .presentationDetents([.large])
        .presentationDragIndicator(.visible)
        .presentationCornerRadius(28)
    }
}

private struct CourtDetailHero: View {
    let name: String
    let location: String
    let distance: Double
    let lighting: Court.Lighting

    var body: some View {
        VStack(alignment: .leading, spacing: 18) {
            HStack(alignment: .top, spacing: 14) {
                NativeSportIcon(sport: NativeSport.selected, tint: Brand.green)
                    .font(.title.weight(.semibold))
                    .frame(width: 58, height: 58)
                    .background(Brand.lime, in: Circle())

                VStack(alignment: .leading, spacing: 5) {
                    Text(name)
                        .font(.title2.weight(.bold))
                        .foregroundStyle(.white)
                    AppLocationLabel(title: location)
                        .font(.subheadline)
                        .foregroundStyle(.white.opacity(0.72))
                }
            }

            HStack(spacing: 12) {
                Label {
                    Text(distance, format: .number.precision(.fractionLength(1)))
                    + Text(" mi away")
                } icon: {
                    Image(systemName: "location.fill")
                }
                Spacer()
                Label(
                    lighting == .yes ? "Lighted" : lighting == .no ? "Unlighted" : "Lights unknown",
                    systemImage: lighting == .yes ? "lightbulb.fill" : "lightbulb.slash.fill"
                )
            }
            .font(.caption.weight(.semibold))
            .foregroundStyle(.white.opacity(0.9))
        }
        .padding(20)
        .background(
            LinearGradient(
                colors: [Brand.green, Brand.green.opacity(0.84)],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            ),
            in: RoundedRectangle(cornerRadius: 22)
        )
        .shadow(color: Brand.green.opacity(0.22), radius: 16, y: 8)
    }
}

private struct CourtAmenityCard: View {
    let court: Court

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("COURT FEATURES")
                .font(.caption2.weight(.bold))
                .tracking(1.3)
                .foregroundStyle(Brand.accent)

            HStack(spacing: 10) {
                CourtFeature(
                    title: court.access == .publicAccess ? "Public" : "Access unknown",
                    systemImage: "person.2.fill"
                )
                CourtFeature(
                    title: court.courts.map { "\($0) courts" } ?? "Court count unknown",
                    systemImage: "square.grid.2x2.fill"
                )
            }

            HStack(spacing: 10) {
                CourtFeature(
                    title: court.surface?.replacingOccurrences(of: "_", with: " ") ?? "Surface unknown",
                    systemImage: "square.fill"
                )
                CourtFeature(
                    title: court.sheltered ? "Sheltered" : "Outdoor",
                    systemImage: court.sheltered ? "umbrella.fill" : "sun.max.fill"
                )
            }
        }
        .padding(18)
        .background(Brand.background, in: RoundedRectangle(cornerRadius: 18))
        .overlay {
            RoundedRectangle(cornerRadius: 18)
                .stroke(.separator.opacity(0.55), lineWidth: 0.7)
        }
    }
}

private struct CourtFeature: View {
    let title: String
    let systemImage: String

    var body: some View {
        Label(title, systemImage: systemImage)
            .font(.subheadline.weight(.medium))
            .foregroundStyle(.primary)
            .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
            .padding(.horizontal, 12)
            .background(Brand.surface, in: RoundedRectangle(cornerRadius: 12))
    }
}

private struct CourtRainCard: View {
    let rain: RainAssessment

    var body: some View {
        HStack(spacing: 16) {
            ZStack {
                Circle()
                    .stroke(Brand.accent.opacity(0.18), lineWidth: 7)
                Circle()
                    .trim(from: 0, to: Double(rain.score) / 100)
                    .stroke(Brand.accent, style: StrokeStyle(lineWidth: 7, lineCap: .round))
                    .rotationEffect(.degrees(-90))
                Text("\(rain.score)")
                    .font(.title3.weight(.bold))
            }
            .frame(width: 72, height: 72)

            VStack(alignment: .leading, spacing: 5) {
                Label(rain.source == "forecast" ? "AREA RAIN FORECAST" : "RECENT PRECIPITATION", systemImage: "cloud.rain.fill")
                    .font(.caption2.weight(.bold))
                    .tracking(1.1)
                    .foregroundStyle(Brand.accent)
                Text(rain.summary)
                    .font(.headline)
                Text(rain.source == "forecast" ? "Forecast estimate · Moderate confidence" : "Radar confidence: \(rain.confidence)")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
            Spacer(minLength: 0)
        }
        .padding(18)
        .background(Brand.background, in: RoundedRectangle(cornerRadius: 18))
        .overlay {
            RoundedRectangle(cornerRadius: 18)
                .stroke(.separator.opacity(0.55), lineWidth: 0.7)
        }
    }
}

private struct CourtDetailActions: View {
    let sourceURL: URL
    let directionsAction: () -> Void
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        VStack(spacing: 12) {
            Button("Get directions", systemImage: "arrow.triangle.turn.up.right.diamond.fill", action: directionsAction)
                .font(.headline)
                .foregroundStyle(.white)
                .frame(maxWidth: .infinity, minHeight: 52)
                .background(Brand.accent, in: RoundedRectangle(cornerRadius: 15))

            Link(destination: sourceURL) {
                Label(
                    sourceURL.host == "opencourts.us" ? "View source on OpenCourts" : "View source on OpenStreetMap",
                    systemImage: "arrow.up.right.square"
                )
                    .font(.subheadline.weight(.medium))
                    .foregroundStyle(.secondary)
            }
        }
    }
}

private struct RainPlannerSection: View {
    let store: OpenCourtsStore

    private var isInternational: Bool {
        store.place.countryCode?.lowercased() != nil && store.place.countryCode?.lowercased() != "us"
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text(isInternational ? "Nearby courts share the area forecast and are listed by distance." : "Radar estimates are compared across nearby public courts.")
                .font(.footnote)
                .foregroundStyle(.secondary)

            ForEach(Array(store.rainRecommendations.enumerated()), id: \.element.0.id) { index, item in
                DryCourtCard(
                    rank: index + 1,
                    court: item.0,
                    rain: item.1,
                    distance: item.0.distance(from: store.place),
                    directionsAction: { store.directions(to: item.0) }
                )
            }

            if store.rainRecommendations.isEmpty {
                WeatherEmptyCard(
                    isLoading: store.isLoadingRain,
                    loadingText: isInternational ? "Checking the area rain forecast…" : "Checking recent rainfall near public courts…",
                    emptyText: isInternational ? "A complete six-hour forecast is unavailable right now." : "No consistent radar readings are available right now."
                )
            }

            Label(
                isInternational
                    ? "Area forecast estimate only. Courts may still be wet after rain; check the surface."
                    : "Radar cannot confirm shade, drainage, or the court’s current surface. Check conditions before you go.",
                systemImage: "info.circle"
            )
            .font(.caption)
            .foregroundStyle(.secondary)
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 10)
    }
}

private struct DryCourtCard: View {
    let rank: Int
    let court: Court
    let rain: RainAssessment
    let distance: Double
    let directionsAction: () -> Void
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(alignment: .top, spacing: 10) {
                ZStack {
                    Circle()
                        .stroke(Brand.accent.opacity(0.17), lineWidth: 5)
                    Circle()
                        .trim(from: 0, to: Double(rain.score) / 100)
                        .stroke(Brand.accent, style: StrokeStyle(lineWidth: 5, lineCap: .round))
                        .rotationEffect(.degrees(-90))
                    Text("\(rain.score)")
                        .font(.headline.weight(.bold))
                        .foregroundStyle(colorScheme == .dark ? Brand.lime : Brand.green)
                }
                .frame(width: 54, height: 54)

                VStack(alignment: .leading, spacing: 3) {
                    HStack(spacing: 7) {
                        Label(
                            rank == 1 ? "BEST OPTION" : "TOP PICK \(rank)",
                            systemImage: rank == 1 ? "trophy.fill" : "medal.fill"
                        )
                        .font(.caption2.weight(.bold))
                        .foregroundStyle(rank == 1 ? (colorScheme == .dark ? Brand.lime : Brand.green) : Brand.accent)
                    }
                    Text(court.name)
                        .font(.headline)
                        .lineLimit(2)
                    Label(
                        "\(distance.formatted(.number.precision(.fractionLength(1)))) mi away",
                        systemImage: "location.fill"
                    )
                    .font(.caption)
                    .foregroundStyle(.secondary)
                }

                Spacer(minLength: 4)

                Image(systemName: rain.score >= 70 ? "sun.max.fill" : "cloud.sun.fill")
                    .font(.headline)
                    .foregroundStyle(rain.score >= 70 ? .orange : Brand.accent)
            }

            Text(rain.score >= 70 ? "Likely dry" : "Check the surface")
                .font(.subheadline.weight(.bold))
                .foregroundStyle(surfaceStatusColor)

            if rain.source != "forecast" {
                RainfallTimeline(rain: rain)
            } else {
                Text("Area forecast estimate. Courts may still be wet after rain; check the surface.")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }

            ViewThatFits(in: .horizontal) {
                HStack(spacing: 8) {
                    courtBadges
                    Spacer(minLength: 0)
                    directionsButton
                }

                VStack(alignment: .trailing, spacing: 10) {
                    HStack(spacing: 8) {
                        courtBadges
                        Spacer(minLength: 0)
                    }
                    directionsButton
                }
            }
        }
        .padding(12)
        .background(Brand.background, in: RoundedRectangle(cornerRadius: 20))
        .overlay {
            RoundedRectangle(cornerRadius: 20)
                .stroke(rank == 1 ? Brand.accent.opacity(0.55) : Color.secondary.opacity(0.18), lineWidth: rank == 1 ? 1.2 : 0.7)
        }
        .shadow(color: .black.opacity(rank == 1 ? 0.10 : 0.05), radius: 8, y: 3)
    }

    @ViewBuilder
    private var courtBadges: some View {
        CourtBadge(
            text: court.lighting == .yes ? "Lighted" : court.lighting == .no ? "Unlighted" : "Lights unknown",
            systemImage: court.lighting == .yes ? "lightbulb.fill" : "lightbulb.slash"
        )
        if let count = court.courts {
            CourtBadge(text: "\(count) courts", systemImage: "square.grid.2x2")
        }
    }

    private var directionsButton: some View {
        Button(action: directionsAction) {
            Label("Directions", systemImage: "arrow.triangle.turn.up.right.diamond.fill")
                .font(.caption.weight(.bold))
                .lineLimit(1)
                .minimumScaleFactor(0.85)
                .foregroundStyle(Brand.green)
                .padding(.horizontal, 9)
                .padding(.vertical, 6)
                .background(Brand.lime, in: Capsule())
        }
        .buttonStyle(.plain)
        .fixedSize(horizontal: true, vertical: false)
    }

    private var surfaceStatusColor: Color {
        if rain.score >= 70 {
            return colorScheme == .dark ? Brand.lime : Brand.green
        }

        return colorScheme == .dark
            ? Color(red: 1.0, green: 0.72, blue: 0.28)
            : Color(red: 0.70, green: 0.30, blue: 0.0)
    }
}

private struct RainfallTimeline: View {
    let rain: RainAssessment

    var body: some View {
        HStack(spacing: 6) {
            RainAmountPill(period: "1H", amount: rain.rain1h)
            RainAmountPill(period: "3H", amount: rain.rain3h)
            RainAmountPill(period: "6H", amount: rain.rain6h)
        }
    }
}

private struct RainAmountPill: View {
    let period: LocalizedStringKey
    let amount: Double?

    var body: some View {
        VStack(spacing: 2) {
            Label {
                Text(period)
            } icon: {
                Image(systemName: "drop.fill")
                    .foregroundStyle(.blue)
            }
            .font(.caption2.weight(.bold))
            Text(amount.map { "\($0.formatted(.number.precision(.fractionLength(3)))) in" } ?? "—")
                .font(.caption2.weight(.semibold))
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 5)
        .background(Brand.surface, in: RoundedRectangle(cornerRadius: 9))
    }
}

private struct WeatherSection: View {
    let store: OpenCourtsStore
    @State private var hourlyForecastExpanded = true

    private var isInternational: Bool {
        store.place.countryCode?.lowercased() != nil && store.place.countryCode?.lowercased() != "us"
    }

    private var daytime: [Forecast] {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(identifier: store.weatherTimeZone) ?? .current
        return WeatherWinterCaution.applying(to: store.forecasts).filter { forecast in
            guard let date = ISO8601DateFormatter().date(from: forecast.time) else { return false }
            if isInternational { return true }
            let hour = calendar.component(.hour, from: date)
            return hour >= 8 && hour <= 18
        }
    }

    private var dailyBest: [DailyBestForecast] {
        DailyForecastPlanner.bestByDay(from: daytime, timeZoneIdentifier: store.weatherTimeZone)
    }

    private var forecastWindows: [ForecastWindow] {
        ForecastWindowPlanner.windows(from: daytime, timeZoneIdentifier: store.weatherTimeZone)
    }

    private var forecastDayGroups: [ForecastDayGroup] {
        let grouped = Dictionary(grouping: forecastWindows) {
            ForecastDate.dayLabel(for: $0.representative.time)
        }
        return grouped.map { day, windows in
            ForecastDayGroup(
                day: day,
                windows: windows.sorted { $0.representative.time < $1.representative.time }
            )
        }.sorted {
            ($0.windows.first?.representative.time ?? "") < ($1.windows.first?.representative.time ?? "")
        }
    }

    private var bestForecast: Forecast? {
        dailyBest.max { $0.score < $1.score }?.forecast
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            AppLocationLabel(title: "\(store.place.label) · \(isInternational ? "available hourly forecast" : "daylight forecast windows")")
                .font(.subheadline)
                .foregroundStyle(.secondary)

            if isInternational, let source = store.weatherSource {
                Label("Forecast source: \(source)", systemImage: "cloud.sun")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }

            if let current = store.forecasts.first {
                CurrentWeatherHero(forecast: current, location: store.place.label)
            }

            if let bestForecast {
                BestPlayWindowCard(forecast: bestForecast)
            }

            ForEach(store.alerts.prefix(2)) { alert in
                WeatherAlertCard(alert: alert)
            }

            if !dailyBest.isEmpty {
                HStack {
                    Text("BEST TENNIS WINDOWS")
                        .font(.caption2.weight(.bold))
                        .tracking(1.2)
                        .foregroundStyle(Brand.accent)
                    Spacer()
                    Text("Best daylight hour each day")
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                }

                VStack(spacing: 10) {
                    ForEach(dailyBest) { item in
                        DailyBestForecastRow(
                            item: item,
                            isBestOverall: item.forecast.id == bestForecast?.id
                        )
                    }
                }

                Button {
                    withAnimation(.easeInOut(duration: 0.22)) {
                        hourlyForecastExpanded.toggle()
                    }
                } label: {
                    HStack(spacing: 12) {
                        Image(systemName: hourlyForecastExpanded ? "chevron.up" : "clock")
                            .font(.subheadline.weight(.bold))
                            .frame(width: 34, height: 34)
                            .background(.white.opacity(0.14), in: Circle())

                        VStack(alignment: .leading, spacing: 2) {
                            Text(hourlyForecastExpanded ? "Hide forecast windows" : "View forecast windows")
                                .font(.subheadline.weight(.bold))
                            Text(hourlyForecastExpanded ? "Return to the seven-day summary" : "See the full daylight breakdown")
                                .font(.caption)
                                .foregroundStyle(.white.opacity(0.72))
                        }

                        Spacer()
                    }
                    .foregroundStyle(.white)
                    .padding(12)
                    .background(Brand.green, in: RoundedRectangle(cornerRadius: 18))
                    .shadow(color: Brand.green.opacity(0.18), radius: 10, y: 5)
                }
                .buttonStyle(.plain)

                if hourlyForecastExpanded {
                    VStack(alignment: .leading, spacing: 12) {
                        HStack(alignment: .firstTextBaseline) {
                            Text("DAYLIGHT FORECAST WINDOWS")
                                .font(.caption2.weight(.bold))
                                .tracking(1.2)
                                .foregroundStyle(Brand.accent)
                            Spacer()
                            Text("Grouped by day")
                                .font(.caption2)
                                .foregroundStyle(.secondary)
                        }

                        VStack(spacing: 14) {
                            ForEach(forecastDayGroups) { group in
                                ForecastDaySection(group: group)
                            }
                        }
                    }
                    .transition(.opacity.combined(with: .move(edge: .top)))
                }
            } else {
                WeatherEmptyCard(
                    isLoading: store.isLoadingWeather,
                    loadingText: "Loading the local forecast…",
                    emptyText: "Forecast data is unavailable right now."
                )
            }

            Label(
                "Play scores combine temperature, wind, rain probability, and winter risk.",
                systemImage: "info.circle"
            )
            .font(.caption)
            .foregroundStyle(.secondary)
        }
        .padding(20)
        .background(Brand.surface)
    }
}

private struct CurrentWeatherHero: View {
    let forecast: Forecast
    let location: String

    var body: some View {
        HStack(spacing: 16) {
            Image(systemName: WeatherSymbol.name(for: forecast))
                .font(.system(.largeTitle, design: .rounded, weight: .semibold))
                .symbolRenderingMode(.multicolor)
                .frame(width: 64, height: 64)
                .background(.white.opacity(0.14), in: Circle())

            VStack(alignment: .leading, spacing: 4) {
                AppLocationLabel(title: location)
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(.white.opacity(0.72))
                    .lineLimit(1)
                Text("\(Int(forecast.temp.rounded()))°")
                    .font(.system(.largeTitle, design: .rounded, weight: .bold))
                    .foregroundStyle(.white)
                Text(forecast.short)
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(.white.opacity(0.9))
            }

            Spacer()

            VStack(alignment: .trailing, spacing: 10) {
                Label("\(Int(forecast.precip.rounded()))%", systemImage: "drop.fill")
                Label("\(Int(forecast.wind.rounded())) mph", systemImage: "wind")
                if let humidity = forecast.humidity {
                    Label("\(Int(humidity.rounded()))%", systemImage: "humidity.fill")
                }
            }
            .font(.caption.weight(.semibold))
            .foregroundStyle(.white.opacity(0.9))
        }
        .padding(20)
        .background(
            LinearGradient(
                colors: [Brand.green, Brand.accent],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            ),
            in: RoundedRectangle(cornerRadius: 22)
        )
        .shadow(color: Brand.green.opacity(0.20), radius: 16, y: 7)
    }
}

private struct BestPlayWindowCard: View {
    let forecast: Forecast

    var body: some View {
        HStack(spacing: 14) {
            Image(systemName: "figure.tennis")
                .font(.title2.weight(.semibold))
                .foregroundStyle(Brand.green)
                .frame(width: 50, height: 50)
                .background(Brand.lime, in: Circle())

            VStack(alignment: .leading, spacing: 4) {
                Text("BEST TIME TO PLAY")
                    .font(.caption2.weight(.bold))
                    .tracking(1.1)
                    .foregroundStyle(Brand.accent)
                Text(ForecastDate.label(for: forecast.time))
                    .font(.headline)
                Text("\(forecast.short) · \(Int(forecast.temp.rounded()))°F")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }

            Spacer()

            PlayScoreDisplay(score: WeatherPlayScore.value(for: forecast))
        }
        .padding(16)
        .background(Brand.background, in: RoundedRectangle(cornerRadius: 18))
        .overlay {
            RoundedRectangle(cornerRadius: 18)
                .stroke(Brand.accent.opacity(0.35), lineWidth: 0.8)
        }
    }
}

private struct DailyBestForecast: Identifiable {
    let day: Date
    let forecast: Forecast
    let score: Int

    var id: String { forecast.id }
}

private enum WeatherWinterCaution {
    private struct Lingering {
        let type: String
        var until: Date
        var warmHours: Double
    }

    static func applying(to forecasts: [Forecast]) -> [Forecast] {
        guard !forecasts.contains(where: { $0.winterCaution != nil }) else { return forecasts }

        var lingering: Lingering?
        var previousEnd = Date.distantPast
        let ordered = forecasts.sorted { $0.time < $1.time }
        return ordered.map { forecast in
            guard let start = ISO8601DateFormatter().date(from: forecast.time) else { return forecast }
            let end = forecast.endTime.flatMap { ISO8601DateFormatter().date(from: $0) }
                ?? start.addingTimeInterval(60 * 60)
            guard end > start else { return forecast }

            if let active = lingering,
               (start >= active.until || start.timeIntervalSince(previousEnd) > 90 * 60) {
                lingering = nil
            }
            previousEnd = end

            if let winterRisk = forecast.winterRisk {
                let type = winterRisk == "ice" || lingering?.type == "ice" ? "ice" : "snow"
                lingering = Lingering(
                    type: type,
                    until: max(lingering?.until ?? .distantPast, end.addingTimeInterval((type == "ice" ? 36 : 24) * 60 * 60)),
                    warmHours: 0
                )
                return forecast.withWinterCaution(type: type, lingering: false)
            }

            guard var active = lingering else { return forecast }
            let warmThreshold = active.type == "ice" ? 50.0 : 45.0
            let warm = forecast.temp.isFinite && forecast.temp >= warmThreshold
                && forecast.precip.isFinite && forecast.precip < 20
            let hours = min(2, max(0, end.timeIntervalSince(start) / 60 / 60))
            active.warmHours = warm ? active.warmHours + hours : 0
            if active.warmHours >= 6 {
                lingering = nil
                return forecast
            }
            lingering = active
            return forecast.withWinterCaution(type: active.type, lingering: true)
        }
    }
}

private extension Forecast {
    func withWinterCaution(type: String, lingering: Bool) -> Forecast {
        Forecast(
            time: time,
            endTime: endTime,
            temp: temp,
            wind: wind,
            precip: precip,
            humidity: humidity,
            heatIndex: heatIndex,
            winterRisk: winterRisk,
            winterCaution: WinterCaution(type: type, lingering: lingering),
            short: short,
            icon: icon
        )
    }
}

private enum DailyForecastPlanner {
    static func bestByDay(from forecasts: [Forecast], timeZoneIdentifier: String) -> [DailyBestForecast] {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(identifier: timeZoneIdentifier) ?? .current
        var bestForecasts: [Date: Forecast] = [:]

        for forecast in forecasts {
            guard let date = ISO8601DateFormatter().date(from: forecast.time) else { continue }
            let day = calendar.startOfDay(for: date)
            if let current = bestForecasts[day],
               WeatherPlayScore.value(for: current) >= WeatherPlayScore.value(for: forecast) {
                continue
            }
            bestForecasts[day] = forecast
        }

        return bestForecasts
            .map { day, forecast in
                DailyBestForecast(
                    day: day,
                    forecast: forecast,
                    score: WeatherPlayScore.value(for: forecast)
                )
            }
            .sorted { $0.day < $1.day }
    }
}

private struct DailyBestForecastRow: View {
    let item: DailyBestForecast
    let isBestOverall: Bool

    var body: some View {
        HStack(spacing: 13) {
            Image(systemName: WeatherSymbol.name(for: item.forecast))
                .font(.title2)
                .symbolRenderingMode(.multicolor)
                .frame(width: 46, height: 46)
                .background(Brand.surface, in: Circle())

            VStack(alignment: .leading, spacing: 4) {
                HStack(spacing: 7) {
                    Text(item.day, format: .dateTime.weekday(.wide).month(.abbreviated).day())
                        .font(.subheadline.weight(.bold))
                    if isBestOverall {
                        Text("BEST OVERALL")
                            .font(.system(size: 8, weight: .bold))
                            .foregroundStyle(Brand.green)
                            .padding(.horizontal, 6)
                            .padding(.vertical, 3)
                            .background(Brand.lime, in: Capsule())
                    }
                }

                Text("Best around \(ForecastDate.timeLabel(for: item.forecast.time)) · \(Int(item.forecast.temp.rounded()))°F")
                    .font(.caption)
                    .foregroundStyle(.secondary)

                HStack(spacing: 10) {
                    Label("\(Int(item.forecast.precip.rounded()))%", systemImage: "drop.fill")
                    Label("\(Int(item.forecast.wind.rounded())) mph", systemImage: "wind")
                }
                .font(.caption2)
                .foregroundStyle(.secondary)
            }

            Spacer(minLength: 4)

            PlayScoreDisplay(score: item.score)
        }
        .padding(14)
        .background(Brand.background, in: RoundedRectangle(cornerRadius: 17))
        .overlay {
            RoundedRectangle(cornerRadius: 17)
                .stroke(
                    isBestOverall ? Brand.accent.opacity(0.5) : Color.secondary.opacity(0.16),
                    lineWidth: isBestOverall ? 1.1 : 0.7
                )
        }
    }
}

private struct PlayScoreDisplay: View {
    let score: Int
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        VStack(spacing: 2) {
            Text("\(score)")
                .font(.title2.weight(.heavy))
                .foregroundStyle(scoreColor)
            Text("SCORE")
                .font(.system(size: 8, weight: .bold))
                .foregroundStyle(.primary.opacity(0.68))
        }
        .frame(width: 62, height: 58)
        .background(scoreColor.opacity(colorScheme == .dark ? 0.14 : 0.10), in: RoundedRectangle(cornerRadius: 13))
    }

    private var scoreColor: Color {
        if colorScheme == .dark {
            if score >= 80 {
                return Color(red: 213/255, green: 243/255, blue: 106/255)
            }
            if score >= 60 {
                return Color(red: 255/255, green: 190/255, blue: 82/255)
            }
            return Color(red: 255/255, green: 118/255, blue: 111/255)
        }

        if score >= 80 {
            return Color(red: 69/255, green: 103/255, blue: 38/255)
        }
        if score >= 60 {
            return Color(red: 151/255, green: 88/255, blue: 0)
        }
        return Color(red: 181/255, green: 55/255, blue: 50/255)
    }
}

private struct ForecastWindow: Identifiable {
    let forecasts: [Forecast]

    var id: String { forecasts[0].id }
    var representative: Forecast { forecasts[0] }
    var score: Int {
        guard let first = forecasts.first else { return 0 }
        guard forecasts.count > 1 else { return WeatherPlayScore.value(for: first) }

        let averageHumidity = forecasts.compactMap(\.humidity)
        let combined = Forecast(
            time: first.time,
            endTime: forecasts.last?.endTime,
            temp: forecasts.map(\.temp).reduce(0, +) / Double(forecasts.count),
            wind: forecasts.map(\.wind).reduce(0, +) / Double(forecasts.count),
            precip: forecasts.map(\.precip).reduce(0, +) / Double(forecasts.count),
            humidity: averageHumidity.count == forecasts.count
                ? averageHumidity.reduce(0, +) / Double(averageHumidity.count)
                : nil,
            heatIndex: nil,
            winterRisk: forecasts.first(where: { $0.winterRisk != nil })?.winterRisk,
            winterCaution: forecasts.first(where: { $0.winterCaution != nil })?.winterCaution,
            short: first.short,
            icon: first.icon
        )
        return WeatherPlayScore.value(for: combined)
    }
    var averageTemperature: Double {
        forecasts.map(\.temp).reduce(0, +) / Double(forecasts.count)
    }
    var maximumRainChance: Double { forecasts.map(\.precip).max() ?? 0 }
    var maximumWind: Double { forecasts.map(\.wind).max() ?? 0 }
}

private enum ForecastWindowPlanner {
    static func windows(from forecasts: [Forecast], timeZoneIdentifier: String) -> [ForecastWindow] {
        let sorted = forecasts.sorted { $0.time < $1.time }
        var groups: [[Forecast]] = []

        for forecast in sorted {
            if let lastGroup = groups.last,
               let previous = lastGroup.last,
               canMerge(previous, with: forecast, timeZoneIdentifier: timeZoneIdentifier) {
                groups[groups.count - 1].append(forecast)
            } else {
                groups.append([forecast])
            }
        }

        return groups.map { ForecastWindow(forecasts: $0) }
    }

    private static func canMerge(_ previous: Forecast, with next: Forecast, timeZoneIdentifier: String) -> Bool {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(identifier: timeZoneIdentifier) ?? .current
        guard
            let previousDate = ISO8601DateFormatter().date(from: previous.time),
            let nextDate = ISO8601DateFormatter().date(from: next.time),
            calendar.isDate(previousDate, inSameDayAs: nextDate)
        else {
            return false
        }

        let gap = nextDate.timeIntervalSince(previousDate)
        return gap > 0
            && gap <= 7_200
            && WeatherSymbol.name(for: previous) == WeatherSymbol.name(for: next)
            && abs(previous.temp - next.temp) <= 4
            && abs(previous.wind - next.wind) <= 5
            && abs(previous.precip - next.precip) <= 15
    }
}

private struct ForecastDayGroup: Identifiable {
    let day: String
    let windows: [ForecastWindow]

    var id: String { day }
}

private struct ForecastDaySection: View {
    let group: ForecastDayGroup

    var body: some View {
        VStack(alignment: .leading, spacing: 9) {
            HStack {
                Text(group.day)
                    .font(.headline.weight(.bold))
                Spacer()
                Text("\(group.windows.count) \(group.windows.count == 1 ? "window" : "windows")")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(.secondary)
            }

            VStack(spacing: 8) {
                ForEach(group.windows) { window in
                    ForecastWindowCard(window: window)
                }
            }
        }
        .padding(13)
        .background(Brand.background, in: RoundedRectangle(cornerRadius: 19))
        .overlay {
            RoundedRectangle(cornerRadius: 19)
                .stroke(.separator.opacity(0.45), lineWidth: 0.7)
        }
    }
}

private struct ForecastWindowCard: View {
    let window: ForecastWindow

    var body: some View {
        HStack(spacing: 11) {
            Image(systemName: WeatherSymbol.name(for: window.representative))
                .font(.title3)
                .symbolRenderingMode(.multicolor)
                .frame(width: 38, height: 38)
                .background(Brand.surface, in: Circle())

            VStack(alignment: .leading, spacing: 3) {
                Text(ForecastDate.windowLabel(for: window.forecasts))
                    .font(.subheadline.weight(.bold))
                HStack(spacing: 7) {
                    Text("\(Int(window.averageTemperature.rounded()))°")
                        .font(.subheadline.weight(.bold))
                    Text(window.representative.short)
                        .font(.caption)
                        .foregroundStyle(.secondary)
                        .lineLimit(1)
                }
                HStack(spacing: 10) {
                    Label("\(Int(window.maximumRainChance.rounded()))%", systemImage: "drop.fill")
                    Label("\(Int(window.maximumWind.rounded())) mph", systemImage: "wind")
                }
                .font(.caption2)
                .foregroundStyle(.secondary)
            }

            Spacer(minLength: 4)

            Text("\(window.score)")
                .font(.caption.weight(.bold))
                .foregroundStyle(window.score >= 70 ? Brand.green : .orange)
                .padding(.horizontal, 7)
                .padding(.vertical, 5)
                .background(
                    window.score >= 70 ? Brand.lime.opacity(0.75) : Color.orange.opacity(0.12),
                    in: Capsule()
                )
        }
        .font(.caption2)
        .padding(10)
        .background(Brand.surface, in: RoundedRectangle(cornerRadius: 14))
    }
}

private struct ForecastCard: View {
    let forecast: Forecast

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .top, spacing: 6) {
                Text(ForecastDate.label(for: forecast.time))
                    .font(.caption.weight(.bold))
                    .foregroundStyle(.secondary)
                    .lineLimit(2)
                Spacer(minLength: 2)
                Text("\(WeatherPlayScore.value(for: forecast))")
                    .font(.caption.weight(.bold))
                    .foregroundStyle(WeatherPlayScore.value(for: forecast) >= 70 ? Brand.green : .orange)
                    .padding(.horizontal, 6)
                    .padding(.vertical, 3)
                    .background(
                        WeatherPlayScore.value(for: forecast) >= 70 ? Brand.lime.opacity(0.75) : Color.orange.opacity(0.12),
                        in: Capsule()
                    )
            }

            Image(systemName: WeatherSymbol.name(for: forecast))
                .font(.title)
                .symbolRenderingMode(.multicolor)

            Text("\(Int(forecast.temp.rounded()))°")
                .font(.title2.weight(.bold))
            Text(forecast.short)
                .font(.caption.weight(.semibold))
                .lineLimit(2)

            Divider()

            Label("\(Int(forecast.precip.rounded()))% rain", systemImage: "drop.fill")
            Label("\(Int(forecast.wind.rounded())) mph", systemImage: "wind")
        }
        .font(.caption2)
        .frame(maxWidth: .infinity, minHeight: 190, alignment: .topLeading)
        .padding(14)
        .background(Brand.background, in: RoundedRectangle(cornerRadius: 17))
        .overlay {
            RoundedRectangle(cornerRadius: 17)
                .stroke(.separator.opacity(0.5), lineWidth: 0.7)
        }
        .shadow(color: .black.opacity(0.05), radius: 8, y: 3)
    }
}

private struct WeatherAlertCard: View {
    let alert: WeatherAlert

    var body: some View {
        Label {
            VStack(alignment: .leading, spacing: 4) {
                Text(alert.event)
                    .font(.headline)
                Text(alert.headline)
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .lineLimit(3)
            }
        } icon: {
            Image(systemName: "exclamationmark.triangle.fill")
                .font(.title2)
                .foregroundStyle(.orange)
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(.orange.opacity(0.10), in: RoundedRectangle(cornerRadius: 17))
        .overlay {
            RoundedRectangle(cornerRadius: 17)
                .stroke(.orange.opacity(0.25), lineWidth: 0.8)
        }
    }
}

private struct WeatherEmptyCard: View {
    let isLoading: Bool
    let loadingText: LocalizedStringKey
    let emptyText: LocalizedStringKey

    var body: some View {
        HStack(spacing: 12) {
            if isLoading {
                ProgressView()
            } else {
                Image(systemName: "cloud.slash.fill")
                    .foregroundStyle(.secondary)
            }
            Text(isLoading ? loadingText : emptyText)
                .font(.footnote)
                .foregroundStyle(.secondary)
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Brand.background, in: RoundedRectangle(cornerRadius: 16))
    }
}

private enum WeatherPlayScore {
    nonisolated private static let heatIndexDisplayThreshold = 90.0

    nonisolated static func value(for forecast: Forecast) -> Int {
        let temperaturePenalty: Double
        if forecast.temp < 60 {
            temperaturePenalty = (60 - forecast.temp) * 4.2
        } else {
            let apparent = forecast.humidity.map { heatIndex(forecast.temp, humidity: $0) } ?? forecast.temp
            temperaturePenalty = max(0, min(apparent, heatIndexDisplayThreshold) - 78) * 3.7
                + max(0, apparent - heatIndexDisplayThreshold) * 2.5
        }
        let windPenalty = NativeSport.selected == .tennis ? min(40, max(0, forecast.wind - 8) * 2.2) : min(65, max(0, forecast.wind - 5) * 4)
        let rainPenalty = 70 * pow(max(0, min(100, forecast.precip)) / 100, 1.5)
        let raw = Int(max(0, min(100, 100 - temperaturePenalty - windPenalty - rainPenalty)).rounded())
        return forecast.winterRisk == nil && forecast.winterCaution == nil ? raw : min(20, raw)
    }

    nonisolated private static func heatIndex(_ temperature: Double, humidity: Double) -> Double {
        guard temperature.isFinite, humidity.isFinite, (0...100).contains(humidity) else { return temperature }

        let simple = 0.5 * (temperature + 61 + (temperature - 68) * 1.2 + humidity * 0.094)
        let initial = (simple + temperature) / 2
        guard initial >= 80 else { return initial.rounded() }

        let t = temperature
        let rh = humidity
        var index = -42.379 + 2.04901523 * t + 10.14333127 * rh
            - 0.22475541 * t * rh - 0.00683783 * t * t
            - 0.05481717 * rh * rh + 0.00122874 * t * t * rh
            + 0.00085282 * t * rh * rh - 0.00000199 * t * t * rh * rh
        if rh < 13, (80...112).contains(t) {
            index -= ((13 - rh) / 4) * sqrt(max(0, (17 - abs(t - 95)) / 17))
        }
        if rh > 85, (80...87).contains(t) {
            index += ((rh - 85) / 10) * ((87 - t) / 5)
        }
        return index.rounded()
    }
}

private enum WeatherSymbol {
    static func name(for forecast: Forecast) -> String {
        let condition = forecast.short.lowercased()
        if condition.contains("thunder") { return "cloud.bolt.rain.fill" }
        if condition.contains("snow") || condition.contains("ice") { return "cloud.snow.fill" }
        if condition.contains("rain") || condition.contains("shower") { return "cloud.rain.fill" }
        if condition.contains("cloud") || condition.contains("overcast") { return "cloud.fill" }
        if condition.contains("partly") { return "cloud.sun.fill" }
        return "sun.max.fill"
    }
}

private enum ForecastDate {
    static func label(for value: String) -> String {
        guard let date = ISO8601DateFormatter().date(from: value) else { return value }
        return date.formatted(.dateTime.weekday(.abbreviated).month(.abbreviated).day().hour())
    }

    static func timeLabel(for value: String) -> String {
        guard let date = ISO8601DateFormatter().date(from: value) else { return value }
        return date.formatted(.dateTime.hour())
    }

    static func dayLabel(for value: String) -> String {
        guard let date = ISO8601DateFormatter().date(from: value) else { return value }
        return date.formatted(.dateTime.weekday(.abbreviated).month(.abbreviated).day())
    }

    static func windowLabel(for forecasts: [Forecast]) -> String {
        guard
            let first = forecasts.first,
            let last = forecasts.last,
            let start = ISO8601DateFormatter().date(from: first.time)
        else {
            return "Forecast window"
        }

        let parsedEnd = last.endTime.flatMap { ISO8601DateFormatter().date(from: $0) }
        let fallbackEnd = ISO8601DateFormatter().date(from: last.time).flatMap {
            Calendar.current.date(byAdding: .hour, value: 1, to: $0)
        }
        let end = parsedEnd ?? fallbackEnd ?? start
        let startLabel = start.formatted(.dateTime.hour())
        let endLabel = end.formatted(.dateTime.hour())
        return startLabel == endLabel ? startLabel : "\(startLabel)–\(endLabel)"
    }
}

private struct SectionHeading: View {
    let kicker: String
    let title: String
    let detail: String
    var body: some View {
        VStack(alignment: .leading, spacing: 7) {
            Text(kicker).font(.caption2.weight(.bold)).tracking(1.2).foregroundStyle(Brand.accent)
            Text(title).font(.title2.weight(.semibold))
            Text(detail).font(.footnote).foregroundStyle(.secondary)
        }
    }
}

private struct AboutSection: View {
    var body: some View {
        let currentYear = Calendar.current.component(.year, from: .now)

        VStack(alignment: .leading, spacing: 12) {
            SectionHeading(kicker: "ABOUT OPENCOURTS", title: "A local guide to tennis.", detail: "Court locations and amenities come from OpenStreetMap. Access and opening hours can change; check with the venue before visiting.")
            Link("Privacy", destination: URL(string: "https://opencourts.us/privacy")!)
            Link("Contact", destination: URL(string: "https://opencourts.us/contact")!)
            Link("© OpenStreetMap contributors", destination: URL(string: "https://www.openstreetmap.org/copyright")!)
            Text("Find Your Court. Play Your Game.  © \(currentYear) OpenCourts")
                .font(.caption)
                .foregroundStyle(.secondary)
                .padding(.top)
        }
        .padding(20)
    }
}

#Preview { ContentView() }
