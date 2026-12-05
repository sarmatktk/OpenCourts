import SwiftUI

struct NativeScheduleDateReview: View {
    let preview: NativeSchedulePreview
    let dates: [NativeScheduleDate]
    let next: Int?
    let busy: Bool
    let uncertain: Bool
    let more: () -> Void
    let edit: () -> Void
    let confirm: () -> Void
    @AccessibilityFocusState private var focused: Bool

    var body: some View {
        Section {
            Text("Review schedule").font(.title2.bold()).accessibilityAddTraits(.isHeader)
                .accessibilityFocused($focused)
            Text("Nothing changes until you confirm.")
            Text("\(preview.totalOccurrences) games · \(preview.timeZone)").font(.headline)
            Text("First: \(label(preview.first))")
            Text("Last: \(label(preview.last))")
            Text("Scheduling cutoff: \(preview.horizonLocal)").font(.footnote).foregroundStyle(.secondary)
            Text("Each game keeps its own players and requests. This does not reserve courts.")
                .font(.footnote).foregroundStyle(.secondary)
            if preview.isSeries {
                Text("You can extend this series later within the current 26-week window.").font(.footnote)
            } else {
                Text("This creates one game. An extendable series needs at least two dates.").font(.footnote)
            }
        }
        Section("All scheduled dates") {
            ForEach(dates) { date in
                Text(label(date)).font(.subheadline).fixedSize(horizontal: false, vertical: true)
            }
            Text("\(dates.count) of \(preview.totalOccurrences) dates shown")
                .font(.footnote).accessibilityIdentifier("schedule-date-count")
            if next != nil {
                Button("Show next dates", action: more).disabled(busy || uncertain)
            }
        }
        Section {
            if uncertain {
                Text("The outcome is unknown. Retry the same confirmation to check it safely.")
            }
            Button(uncertain ? "Retry same confirmation" : "Confirm schedule", action: confirm)
                .buttonStyle(AppPrimaryButtonStyle())
                .disabled(busy || dates.count != preview.totalOccurrences || next != nil)
            Button("Edit schedule", action: edit).disabled(busy || uncertain)
            if busy { ProgressView("Checking schedule…") }
        }
        .onAppear { focused = true }
    }

    private func label(_ date: NativeScheduleDate) -> String {
        NativeSeriesDates.label(NativeSeriesDates.iso(date.startsAt), zone: preview.timeZone)
    }
}

nonisolated struct NativeScheduleReviewRequest: Sendable {
    let actor: String
    let session: NativeSessionReadKey
    let route: String
    let body: Data
}
