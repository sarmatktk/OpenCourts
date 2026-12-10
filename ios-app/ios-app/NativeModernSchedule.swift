import SwiftUI

struct NativeSeriesManagementView: View {
    let gameID: String
    @Environment(NativeAccountStore.self) private var account
    @State private var capabilities: NativeScheduleCapabilities?
    @State private var loaded = false

    var body: some View {
        Group {
            if !loaded { ProgressView("Checking schedule…") }
            else if capabilities?.canManage == true {
                NativeModernScheduleView(gameID: gameID, canExtend: capabilities?.canExtend == true)
            } else { NativeLegacySeriesManagementView(gameID: gameID) }
        }
        .task(id: account.player?.id) {
            loaded = false; capabilities = nil
            let actor = account.player?.id
            let result: NativeScheduleCapabilities? = try? await NativeCommunityAPI.shared.request("games/scheduling-capabilities")
            guard actor == account.player?.id, !Task.isCancelled else { return }
            capabilities = result; loaded = true
        }
    }
}

struct NativeModernScheduleView: View {
    let gameID: String
    let canExtend: Bool
    @Environment(NativeAccountStore.self) private var account
    @Environment(\.scenePhase) private var phase
    @Environment(\.dismiss) private var dismiss
    @State private var page: NativeModernSchedulePage?
    @State private var rows: [NativeModernSchedulePage.Row] = []
    @State private var selected = ""
    @State private var filter = "upcoming"
    @State private var operation = "cancel"
    @State private var scope = "single"
    @State private var start = Date()
    @State private var preserve = true
    @State private var plan: NativeModernSchedulePlan?
    @State private var review: NativeScheduleReviewRequest?
    @State private var uncertain = false
    @State private var busy = false
    @State private var error: String?
    @State private var notice: String?
    @State private var completed = false
    @State private var legacy = false
    @State private var generation = UUID()
    @AccessibilityFocusState private var reviewFocused: Bool

    private var chosen: NativeModernSchedulePage.Row? { rows.first { $0.id == selected } }

    var body: some View {
        if legacy {
            NativeLegacySeriesManagementView(gameID: gameID)
        } else {
            NavigationStack {
                List {
                    if let plan {
                        reviewSections(plan)
                    } else {
                        dateSections
                        if let chosen, chosen.editable { editor(chosen) }
                        if canExtend {
                            NavigationLink("Extend this series") {
                                NativeSeriesContinuationView(gameID: gameID, adoption: false)
                            }.disabled(busy)
                        }
                    }
                    if let error { Text(error).foregroundStyle(.red).accessibilityIdentifier("schedule-error") }
                    if let notice { Text(notice).foregroundStyle(.secondary) }
                    if busy { ProgressView("Checking schedule…") }
                }
                .alert("Schedule changes complete", isPresented: $completed) { Button("OK", role: .cancel) {} } message: { Text(notice ?? "Schedule updated.") }
        .navigationTitle("Manage recurring schedule")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .confirmationAction) {
                        Button("Done") { dismiss() }.disabled(busy || uncertain)
                    }
                }
                .interactiveDismissDisabled(busy || uncertain)
                .task(id: "\(account.player?.id ?? "")-\(phase)") {
                    generation = UUID(); page = nil; rows = []; busy = false
                    if review?.actor != account.player?.id { plan = nil; review = nil; uncertain = false }
                    if phase == .active, account.player != nil, review == nil { await load() }
                }
                .onDisappear { generation = UUID(); rows = []; page = nil }
            }
        }
    }

    @ViewBuilder private var dateSections: some View {
        Section {
            Picker("Scheduled dates", selection: $filter) {
                Text("Upcoming").tag("upcoming")
                Text("All retained dates").tag("all")
            }.disabled(busy).onChange(of: filter) { _, _ in Task { await load() } }
            if let page {
                Text("\(page.summary.weekdays.map(NativeScheduleWeekday.name).formatted()) · \(page.summary.startTime) · \(page.summary.timeZone)")
                Text("Coverage ends \(page.summary.coverageEndLocalDate) (exclusive).")
                    .font(.footnote).foregroundStyle(.secondary)
                if page.summary.status == "closed" { Text("This series is closed to extension.") }
            }
            Text("Scopes follow the original order and weekday, including moved games. Each game keeps its own players and history.")
                .font(.footnote).foregroundStyle(.secondary)
        }
        Section("Scheduled dates") {
            ForEach(rows) { row in
                Button {
                    selected = row.id; start = NativeSeriesDates.iso(row.startsAt) ?? Date()
                } label: {
                    HStack {
                        VStack(alignment: .leading, spacing: 4) {
                            Text(NativeSeriesDates.label(NativeSeriesDates.iso(row.startsAt), zone: row.timeZone)).font(.headline)
                            Text("Original week \(row.original.week) · \(NativeScheduleWeekday.name(row.original.weekday)) · \(row.original.localDate)")
                                .font(.caption).foregroundStyle(.secondary)
                            Text(row.exception ? "\(row.status) · Individually moved" : row.status).font(.caption)
                        }
                        Spacer()
                        if selected == row.id { Image(systemName: "checkmark.circle.fill").accessibilityHidden(true) }
                    }
                }.buttonStyle(.plain).disabled(busy || !row.editable)
                    .accessibilityAddTraits(selected == row.id ? .isSelected : [])
            }
            Text("\(rows.count) retained dates shown").font(.footnote)
            if page?.nextCursor != nil {
                Button("Show more scheduled dates") { Task { await load(more: true) } }.disabled(busy)
            }
            Button("Reload dates") { Task { await load() } }.disabled(busy)
        }
    }

    private func editor(_ row: NativeModernSchedulePage.Row) -> some View {
        Section("Change selected schedule") {
            Text("Selected game: \(NativeSeriesDates.label(NativeSeriesDates.iso(row.startsAt), zone: row.timeZone))").font(.headline)
            Picker("Action", selection: $operation) {
                Text("Cancel games").tag("cancel")
                Text("Reschedule games").tag("reschedule")
            }
            Picker("Apply to", selection: $scope) {
                Text("This game only").tag("single")
                Text("\(NativeScheduleWeekday.name(row.original.weekday)) games from this date onward").tag("weekday")
                Text("This and all later games").tag("future")
            }
            if operation == "cancel" {
                if scope == "weekday" {
                    Text("Cancels \(NativeScheduleWeekday.name(row.original.weekday)) games from the selected date onward. Games on other days stay scheduled. This day will also be excluded from future extensions.")
                } else if scope == "future" {
                    Text("Cancels the selected game and every later game on all scheduled days. This closes the series to extension.")
                } else {
                    Text("Cancels only the selected game. All other dates stay scheduled.")
                }
                if row.exception && scope == "weekday" {
                    Text("This game was moved. The selection follows its original \(NativeScheduleWeekday.name(row.original.weekday)) schedule.").font(.footnote)
                }
            }
            if operation == "reschedule", let zone = TimeZone(identifier: row.timeZone) {
                DatePicker("New date and time", selection: $start, in: Date()...)
                    .environment(\.timeZone, zone)
                Text("Uses \(row.timeZone). Duration and extension defaults stay unchanged.")
                    .font(.footnote).foregroundStyle(.secondary)
                if scope != "single" { Toggle("Preserve individually moved dates", isOn: $preserve) }
            }
            Button("Review changes") { Task { await preview() } }
                .buttonStyle(AppPrimaryButtonStyle())
        }.disabled(busy)
    }

    private func skippedReason(_ key: String) -> LocalizedStringResource {
        switch key {
        case "alreadyCancelled": "Already cancelled"
        case "notManaged": "Outside your management permissions"
        case "pastOrStarted": "Past or already started"
        case "individualExceptionPreserved": "Individually moved dates kept"
        case "unchanged": "Already at the requested time"
        default: "Other unchanged games"
        }
    }

    @ViewBuilder private func reviewSections(_ plan: NativeModernSchedulePlan) -> some View {
        Section {
            Text("Review schedule changes").font(.headline).accessibilityAddTraits(.isHeader)
                .accessibilityFocused($reviewFocused)
            if plan.affectedCount == 1 {
                Text("1 game will change. Nothing changes until you confirm.")
            } else {
                Text("\(plan.affectedCount) games will change. Nothing changes until you confirm.")
            }
            ForEach(plan.affected) { row in
                VStack(alignment: .leading, spacing: 4) {
                    Text("Originally \(row.originalLocalDate)")
                    Text(NativeSeriesDates.label(row.startsAt.flatMap(NativeSeriesDates.iso) ?? row.oldStart.map { Date(timeIntervalSince1970: $0 / 1000) }, zone: row.timeZone))
                    if let next = row.newStart {
                        Text("New: \(NativeSeriesDates.label(Date(timeIntervalSince1970: next / 1000), zone: row.timeZone))")
                    }
                    if row.exception { Text("Individually moved").font(.caption) }
                }.font(.subheadline)
            }
        }
        Section("Unchanged dates and future pattern") {
            ForEach(plan.skippedCounts.keys.sorted(), id: \.self) { key in
                LabeledContent {
                    Text(plan.skippedCounts[key] ?? 0, format: .number)
                } label: {
                    Text(skippedReason(key))
                }
                .font(.footnote)
            }
            if let pattern = plan.pattern {
                Text("Future extension days: \(pattern.weekdays.map(NativeScheduleWeekday.name).formatted())")
                Text(pattern.status == "closed" ? "This closes the series to extension." : "Stopped weekdays will not return on extension.")
                Text("Cancellation includes individually moved dates in this scope.")
            }
            if let pattern = plan.repeatPattern {
                Text("Extension defaults stay at \(pattern.startTime ?? "") on \(pattern.weekdays.map(NativeScheduleWeekday.name).formatted()).")
            }
        }
        Section {
            if uncertain { Text("The outcome is unknown. Retry the same changes to reconcile safely.") }
            Button(uncertain ? "Retry same changes" : "Confirm changes", role: operation == "cancel" ? .destructive : nil) {
                Task { await apply() }
            }.frame(minHeight: 44).disabled(busy)
            Button("Edit changes") { self.plan = nil; review = nil }.disabled(busy || uncertain)
        }
    }

    private func current(_ token: UUID, actor: String) -> Bool {
        token == generation && account.player?.id == actor && phase == .active && !account.isSessionLocked && !Task.isCancelled
    }

    @MainActor private func load(more: Bool = false) async {
        guard !busy, let actor = account.player?.id else { return }
        if !more { generation = UUID(); rows = []; page = nil; error = nil }
        let token = generation
        busy = true
        defer { if generation == token { busy = false } }
        do {
            let session = try await NativeCommunityAPI.shared.authenticatedReadSession()
            var query = [URLQueryItem(name: "filter", value: filter)]
            if more, let cursor = page?.nextCursor { query.append(URLQueryItem(name: "cursor", value: cursor)) }
            let result: NativeModernSchedulePage = try await NativeCommunityAPI.shared.request("games/\(gameID)/series/schedule", query: query,
                expectedSessionFingerprint: session.fingerprint, expectedAccountReadEpoch: session.epoch)
            guard current(token, actor: actor) else { return }
            if more, result.version != page?.version { throw NativeScheduleValidation.changedPreview }
            let ids = Set(rows.map(\.id))
            if more && result.games.contains(where: { ids.contains($0.id) }) { throw NativeScheduleValidation.changedPreview }
            rows += result.games; page = result
            if !more, let first = result.games.first(where: { $0.id == gameID && $0.editable }) ?? result.games.first(where: \.editable) {
                selected = first.id; start = NativeSeriesDates.iso(first.startsAt) ?? Date()
            }
        } catch {
            guard current(token, actor: actor) else { return }
            rows = []; page = nil; self.error = error.localizedDescription
        }
    }

    @MainActor private func preview() async {
        guard !busy, let page, let chosen, chosen.editable, let actor = account.player?.id else { return }
        let token = generation
        busy = true; error = nil; notice = nil
        defer { busy = false }
        do {
            let session = try await NativeCommunityAPI.shared.authenticatedReadSession()
            var body: [String: Any] = ["scope": scope, "expectedVersion": page.version, "requestId": UUID().uuidString]
            if operation == "reschedule" {
                guard let wall = NativeSeriesDates.wall(start, zone: chosen.timeZone) else { throw NativeScheduleValidation.changedPreview }
                body["startLocal"] = wall; body["preserveExceptions"] = preserve
            }
            let draft = try JSONSerialization.data(withJSONObject: body, options: .sortedKeys)
            let route = "games/\(chosen.id)/series/\(operation)"
            let result: NativeModernSchedulePlan = try await NativeCommunityAPI.shared.request(route + "/preview", method: "POST", body: draft,
                expectedSessionFingerprint: session.fingerprint, expectedAccountReadEpoch: session.epoch)
            guard current(token, actor: actor) else { return }
            review = NativeScheduleReviewRequest(actor: actor, session: session, route: route + "/apply",
                body: try NativeScheduleBody.adding(["planHash": result.planHash], to: draft))
            plan = result; reviewFocused = true
        } catch { if current(token, actor: actor) { present(error) } }
    }

    @MainActor private func apply() async {
        guard !busy, let review, account.player?.id == review.actor, phase == .active else { return }
        let token = generation
        busy = true; error = nil; uncertain = true
        var succeeded = false
        do {
            let result: NativeScheduleAcknowledgement = try await NativeCommunityAPI.shared.request(review.route, method: "POST", body: review.body,
                expectedSessionFingerprint: review.session.fingerprint, expectedAccountReadEpoch: review.session.epoch)
            guard current(token, actor: review.actor) else { busy = false; return }
            guard result.ok else { throw CommunityError.invalidResponse }
            let count = plan?.affectedCount ?? 0
            self.review = nil; plan = nil; uncertain = false
            notice = operation == "cancel" ? "Cancellation complete. \(count) games cancelled." : "Schedule change complete. Players and history remain with each game."
            completed = true
            succeeded = true
        } catch {
            guard current(token, actor: review.actor) else { busy = false; return }
            let failure = error as NSError
            if failure.domain == "OpenCourts", (400..<500).contains(failure.code), failure.code != 408 {
                self.review = nil; plan = nil; uncertain = false
            } else { uncertain = true }
            present(error)
        }
        busy = false
        if succeeded { await load() }
    }

    private func present(_ failure: Error) {
        let details = failure as NSError
        if details.userInfo["serverCode"] as? String == "schedule_selection_too_large" {
            let limit = details.userInfo["selectionLimit"] as? Int ?? 512
            error = "No games changed. This selection exceeds \(limit) games. Reload dates and select a later starting game or smaller scope, then review again. Earlier games stay unchanged; weekday or future cancellation also changes extension days."
        } else { error = failure.localizedDescription }
    }
}
