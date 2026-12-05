import SwiftUI

struct NativeSeriesContinuationView: View {
    let gameID: String
    let adoption: Bool
    @Environment(NativeAccountStore.self) private var account
    @Environment(\.scenePhase) private var phase
    @State private var weeks = 4
    @State private var extensionLimit: NativeExtensionLimit?
    @State private var extensionSummary: NativeModernSchedulePage.Summary?
    @State private var limitError: String?
    @AccessibilityFocusState private var weeksFocused: Bool
    @State private var original = Date()
    @State private var supplyOriginal = false
    @State private var acknowledge = false
    @State private var zone = TimeZone.current.identifier
    @State private var preview: NativeSchedulePreview?
    @State private var dates: [NativeScheduleDate] = []
    @State private var next: Int?
    @State private var adoptionPlan: NativeScheduleAdoptionPlan?
    @State private var review: NativeScheduleReviewRequest?
    @State private var draft: Data?
    @State private var busy = false
    @State private var uncertain = false
    @State private var error: String?
    @State private var notice: String?
    @State private var needsAdoption = false
    @State private var generation = UUID()
    @AccessibilityFocusState private var reviewFocused: Bool

    private var extensionWeekRange: ClosedRange<Int> {
        1...max(1, extensionLimit?.weeks ?? 26)
    }

    private var extensionSelectionExceedsLimit: Bool {
        guard !adoption, let extensionLimit else { return false }
        return extensionLimit.weeks == 0 || weeks > extensionLimit.weeks
    }

    var body: some View {
        ScrollViewReader { proxy in
        List {
            if let preview {
                NativeScheduleDateReview(preview: preview, dates: dates, next: next, busy: busy,
                    uncertain: uncertain, more: { Task { await more() } },
                    edit: { clearReview() }, confirm: { Task { await apply() } })
            } else if let adoptionPlan {
                adoptionReview(adoptionPlan)
            } else if notice == nil {
                Section {
                    if adoption {
                        Text("A complete older series needs a separate original-schedule review before extension. Games, players and chat stay unchanged.")
                        Text("A single game cannot be converted here. Incomplete or expired series need a separate restart.")
                            .font(.footnote).foregroundStyle(.secondary)
                        Toggle("Supply the original first date and time", isOn: $supplyOriginal)
                        if supplyOriginal {
                            Picker("Court time zone", selection: $zone) {
                                ForEach(TimeZone.knownTimeZoneIdentifiers, id: \.self) { Text($0).tag($0) }
                            }
                            DatePicker("Original first date and time", selection: $original)
                                .environment(\.timeZone, TimeZone(identifier: zone) ?? .current)
                            Text("Use the series’ saved court time zone. The server reviews the original rule; this does not change the series’ time zone.")
                                .font(.footnote).foregroundStyle(.secondary)
                        }
                        Toggle("I will review original dates and use this game’s saved details for extension", isOn: $acknowledge)
                    } else {
                        Stepper("Additional weeks: \(weeks)", value: $weeks, in: extensionWeekRange)
                            .id("extension-weeks")
                            .accessibilityFocused($weeksFocused)
                            .disabled(extensionLimit?.weeks == 0)
                            .onChange(of: weeks) { _, _ in limitError = nil }
                        if let limitError { Text(limitError).foregroundStyle(.red) }
                        if let extensionLimit {
                            if extensionLimit.weeks == 0 {
                                Text("No additional weeks fit right now. You can extend later.").font(.footnote)
                            } else {
                                HStack(alignment: .top, spacing: 9) {
                                    Image(systemName: "calendar.badge.plus")
                                        .foregroundStyle(.orange)
                                        .accessibilityHidden(true)
                                    Text("You can add up to \(extensionLimit.weeks) more weeks.")
                                        .font(.subheadline.weight(.semibold))
                                        .foregroundStyle(.primary)
                                    Spacer(minLength: 0)
                                }
                                .padding(.horizontal, 12)
                                .padding(.vertical, 10)
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .background(.orange.opacity(0.12), in: RoundedRectangle(cornerRadius: 12))
                                .overlay {
                                    RoundedRectangle(cornerRadius: 12)
                                        .stroke(.orange.opacity(0.3), lineWidth: 0.8)
                                }
                                .accessibilityElement(children: .combine)
                                if let last = extensionLimit.lastDate { Text("Last available game date: \(friendlyDate(last))").font(.footnote).foregroundStyle(.secondary) }
                            }
                        }
                        Text("Adds dates to this same series within the current 26-week window. Existing games and chat stay unchanged. Stopped weekdays do not return.")
                            .font(.footnote).foregroundStyle(.secondary)
                    }
                    Button(adoption ? "Review original schedule" : "Review added dates") { Task { await prepare() } }
                        .buttonStyle(AppPrimaryButtonStyle())
                        .disabled(busy || adoption && !acknowledge || extensionSelectionExceedsLimit)
                }
                if needsAdoption {
                    NavigationLink("Review older series for extension") {
                        NativeSeriesContinuationView(gameID: gameID, adoption: true)
                    }
                }
            }
            if let error { Text(error).foregroundStyle(.red) }
            if let notice { Text(notice).accessibilityIdentifier("schedule-success") }
            if busy { ProgressView("Checking schedule…") }
        }
        .navigationTitle(adoption ? "Review older series" : "Extend series")
        .navigationBarTitleDisplayMode(.inline)
        .navigationBarBackButtonHidden(busy || uncertain)
        .interactiveDismissDisabled(busy || uncertain)
        .task(id: "\(account.player?.id ?? "")-\(phase)") {
            generation = UUID(); busy = false
            if review?.actor != account.player?.id { clearReview(); uncertain = false; error = nil }
            if !adoption, phase == .active, account.player != nil { await refreshLimit() }
        }
        .onDisappear { generation = UUID() }
        .onChange(of: limitError) { _, message in
            if message != nil { withAnimation { proxy.scrollTo("extension-weeks", anchor: .center) } }
        }
        }
    }

    @ViewBuilder private func adoptionReview(_ plan: NativeScheduleAdoptionPlan) -> some View {
        Section {
            Text("Review original schedule").font(.headline).accessibilityAddTraits(.isHeader)
                .accessibilityFocused($reviewFocused)
            Text(plan.source == "reviewer-supplied" ? "Original rule supplied by you. Verify every date." : "Original rule inferred from consistent saved weekly labels.")
            Text("\(plan.originLocalDate) at \(plan.startTime) · \(plan.timeZone) · \(plan.coveredWeeks) weeks")
            Text("Coverage ends \(plan.coverageEndLocalDate) (exclusive).")
            Text("Extension defaults: \(plan.defaults.title) at \(plan.defaults.court.name), \(plan.defaults.duration) minutes, \(plan.defaults.format), \(plan.defaults.courtCount) courts, \(plan.defaults.capacity) places.")
            Text("Skill: \(plan.defaults.skill). Notes: \(plan.defaults.notes.isEmpty ? "None" : plan.defaults.notes)")
        }
        Section("Original and current dates") {
            ForEach(plan.occurrences) { row in
                VStack(alignment: .leading, spacing: 4) {
                    Text("Week \(row.week) · \(row.status)").font(.headline)
                    Text("Originally: \(row.originalStartLocal)")
                    Text("Currently: \(row.currentStartLocal) · \(plan.timeZone)")
                    if row.exception { Text("Individually moved").font(.caption) }
                }.font(.subheadline)
            }
        }
        Section {
            if uncertain { Text("The outcome is unknown. Retry this same confirmation to reconcile it safely.") }
            Button(uncertain ? "Retry same original schedule" : "Confirm original schedule") { Task { await apply() } }
                .buttonStyle(AppPrimaryButtonStyle()).disabled(busy)
            Button("Edit original rule") { clearReview() }.disabled(busy || uncertain)
        }
    }

    private func clearReview() {
        preview = nil; dates = []; next = nil; adoptionPlan = nil; review = nil; draft = nil
    }

    private func current(_ token: UUID, actor: String) -> Bool {
        generation == token && account.player?.id == actor && phase == .active && !account.isSessionLocked && !Task.isCancelled
    }

    private func friendlyDate(_ value: String) -> String {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.timeZone = TimeZone(secondsFromGMT: 0)
        formatter.dateFormat = "yyyy-MM-dd"
        guard let date = formatter.date(from: value) else { return value }
        formatter.locale = .current
        formatter.dateStyle = .medium
        return formatter.string(from: date)
    }

    @MainActor private func refreshLimit() async {
        guard !busy, let actor = account.player?.id else { return }
        let token = generation
        busy = true
        defer { busy = false }
        do {
            let session = try await NativeCommunityAPI.shared.authenticatedReadSession()
            let page: NativeModernSchedulePage = try await NativeCommunityAPI.shared.request("games/\(gameID)/series/schedule",
                expectedSessionFingerprint: session.fingerprint, expectedAccountReadEpoch: session.epoch)
            let body = try JSONSerialization.data(withJSONObject: ["requestId": UUID().uuidString,
                "expectedVersion": page.version, "additionalWeeks": 1])
            var cutoff: String?
            do {
                let result: NativeSchedulePreview = try await NativeCommunityAPI.shared.request("games/\(gameID)/series/extend/preview", method: "POST", body: body,
                    expectedSessionFingerprint: session.fingerprint, expectedAccountReadEpoch: session.epoch)
                cutoff = result.horizonLocal
            } catch {
                cutoff = (error as NSError).userInfo["horizonLocal"] as? String
                if cutoff == nil { throw error }
            }
            guard current(token, actor: actor), let cutoff else { return }
            extensionSummary = page.summary
            let limit = NativeExtensionLimit.calculate(coverageEnd: page.summary.coverageEndLocalDate,
                startTime: page.summary.startTime, weekdays: page.summary.weekdays, cutoff: cutoff)
            extensionLimit = limit
            if let limit { weeks = min(weeks, max(1, limit.weeks)) }
            limitError = nil
        } catch { if current(token, actor: actor) { self.error = "Could not check the extension limit. Tap Review added dates to try again." } }
    }

    @MainActor private func prepare() async {
        guard !busy, phase == .active, let actor = account.player?.id else { return }
        if !adoption, let extensionLimit, weeks > extensionLimit.weeks {
            limitError = "You selected \(weeks) weeks. You can currently add up to \(extensionLimit.weeks) more weeks."
            weeksFocused = true
            return
        }
        busy = true; error = nil; limitError = nil
        let token = generation
        defer { busy = false }
        do {
            let session = try await NativeCommunityAPI.shared.authenticatedReadSession()
            var values: [String: Any] = ["requestId": UUID().uuidString]
            let route = "games/\(gameID)/series/\(adoption ? "adopt" : "extend")"
            if adoption {
                values["templateGameId"] = gameID; values["acknowledgeOriginalSchedule"] = true
                if supplyOriginal {
                    guard let wall = NativeSeriesDates.wall(original, zone: zone) else { throw NativeScheduleValidation.changedPreview }
                    values["originalStartLocal"] = wall
                }
                let body = try JSONSerialization.data(withJSONObject: values, options: .sortedKeys)
                let result: NativeScheduleAdoptionPlan = try await NativeCommunityAPI.shared.request(route + "/preview", method: "POST", body: body,
                    expectedSessionFingerprint: session.fingerprint, expectedAccountReadEpoch: session.epoch)
                guard current(token, actor: actor) else { return }
                adoptionPlan = result
                review = NativeScheduleReviewRequest(actor: actor, session: session, route: route + "/apply",
                    body: try NativeScheduleBody.adding(["planHash": result.planHash], to: body))
                reviewFocused = true
            } else {
                let page: NativeModernSchedulePage
                do {
                    page = try await NativeCommunityAPI.shared.request("games/\(gameID)/series/schedule", query: [URLQueryItem(name: "filter", value: "upcoming")],
                        expectedSessionFingerprint: session.fingerprint, expectedAccountReadEpoch: session.epoch)
                } catch {
                    if current(token, actor: actor), (error as NSError).code == 409 { needsAdoption = true }
                    throw error
                }
                guard current(token, actor: actor) else { return }
                extensionSummary = page.summary
                values["expectedVersion"] = page.version; values["additionalWeeks"] = weeks
                let body = try JSONSerialization.data(withJSONObject: values, options: .sortedKeys)
                let result: NativeSchedulePreview = try await NativeCommunityAPI.shared.request(route + "/preview", method: "POST", body: body,
                    expectedSessionFingerprint: session.fingerprint, expectedAccountReadEpoch: session.epoch)
                guard current(token, actor: actor) else { return }
                preview = result; dates = result.occurrences; next = result.nextAfterOrdinal; draft = body
                review = NativeScheduleReviewRequest(actor: actor, session: session, route: route + "/apply",
                    body: try NativeScheduleBody.adding(["planHash": result.planHash], to: body))
            }
        } catch {
            if current(token, actor: actor) {
                let failure = error as NSError
                if failure.userInfo["serverCode"] as? String == "outside_schedule_window" {
                    let requestedWeeks = weeks
                    if let cutoff = failure.userInfo["horizonLocal"] as? String, let summary = extensionSummary {
                        let limit = NativeExtensionLimit.calculate(coverageEnd: summary.coverageEndLocalDate,
                            startTime: summary.startTime, weekdays: summary.weekdays, cutoff: cutoff)
                        extensionLimit = limit
                        if let limit { weeks = min(weeks, max(1, limit.weeks)) }
                    }
                    limitError = extensionLimit.map { "You selected \(requestedWeeks) weeks. You can currently add up to \($0.weeks) more weeks." }
                        ?? "These dates exceed the current scheduling window. Choose fewer weeks or extend later."
                    weeksFocused = true
                } else { self.error = error.localizedDescription }
            }
        }
    }

    @MainActor private func more() async {
        guard !busy, !uncertain, let review, let draft, let preview, let next,
              review.actor == account.player?.id, phase == .active else { return }
        let token = generation
        busy = true; error = nil
        defer { busy = false }
        do {
            let body = try NativeScheduleBody.adding(["planHash": preview.planHash, "afterOrdinal": next], to: draft)
            let result: NativeSchedulePreview = try await NativeCommunityAPI.shared.request("games/\(gameID)/series/extend/preview", method: "POST", body: body,
                expectedSessionFingerprint: review.session.fingerprint, expectedAccountReadEpoch: review.session.epoch)
            guard current(token, actor: review.actor) else { return }
            try preview.validateNext(result, shown: dates, position: next, creation: false)
            dates += result.occurrences; self.next = result.nextAfterOrdinal
        } catch { if current(token, actor: review.actor) { self.error = error.localizedDescription } }
    }

    @MainActor private func apply() async {
        guard !busy, let review, review.actor == account.player?.id, phase == .active else { return }
        if let preview, (next != nil || dates.count != preview.totalOccurrences) { error = NativeScheduleValidation.incompletePreview.localizedDescription; return }
        let token = generation
        busy = true; error = nil; uncertain = true
        defer { busy = false }
        do {
            let result: NativeScheduleAcknowledgement = try await NativeCommunityAPI.shared.request(review.route, method: "POST", body: review.body,
                expectedSessionFingerprint: review.session.fingerprint, expectedAccountReadEpoch: review.session.epoch)
            guard current(token, actor: review.actor) else { return }
            guard result.ok else { throw CommunityError.invalidResponse }
            clearReview(); uncertain = false
            notice = adoption ? "Original schedule saved. Reload the schedule to manage or extend it. Games and chat are preserved."
                : "\(result.added ?? 0) games added to the same series. Reload its dates to see them."
        } catch {
            guard current(token, actor: review.actor) else { return }
            let failure = error as NSError
            if failure.domain == "OpenCourts", (400..<500).contains(failure.code), failure.code != 408 {
                clearReview(); uncertain = false
            } else { uncertain = true }
            self.error = error.localizedDescription
        }
    }
}
