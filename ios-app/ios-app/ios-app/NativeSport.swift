import Foundation
import SwiftUI

nonisolated enum NativeSport: String, Codable, CaseIterable, Sendable {
    case tennis, pickleball
    static let storageKey = "opencourts.selectedSport.v1"
    static var selected: Self {
        Self(rawValue: UserDefaults.standard.string(forKey: storageKey) ?? "") ?? .tennis
    }
    var title: String { self == .tennis ? "Tennis" : "Pickleball" }
    static func query(_ path: String, items: [URLQueryItem]) -> [URLQueryItem] {
        if path == "groups/mine", items.contains(where: { $0.name == "scope" && $0.value == "all" }) { return items }
        guard ["games", "games/feed", "games/courts", "groups", "groups/mine", "players"].contains(path),
              !items.contains(where: { $0.name == "sport" }) else { return items }
        return items + [URLQueryItem(name: "sport", value: selected.rawValue)]
    }
}

nonisolated struct NativeSportPreference: Codable, Sendable {
    var skillLevel = "unspecified"
    var discoverable = false
}
nonisolated struct NativeSportPreferences: Codable, Sendable {
    var tennis: NativeSportPreference
    var pickleball: NativeSportPreference
}

nonisolated enum NativeGeneralLocationPrivacy {
    static func isStreetAddress(_ value: String) -> Bool {
        let words = value.lowercased().split { !$0.isLetter && !$0.isNumber }
        let streetTypes: Set<String> = [
            "street", "st", "road", "rd", "avenue", "ave", "boulevard", "blvd", "drive", "dr",
            "lane", "ln", "terrace", "ter", "court", "ct", "circle", "cir", "way", "place", "pl",
            "parkway", "pkwy", "highway", "hwy", "crescent", "close", "square", "sq", "trail", "trl",
            "rue", "straße", "strasse", "str", "via", "calle", "avenida", "straat", "weg", "gasse"
        ]
        let hasLeadingStreetNumber = words.count >= 2 && words[0].count <= 6 && words[0].allSatisfy { $0.isNumber }
        let hasStreetType = words.contains { streetTypes.contains(String($0)) }
        let unitTerms: Set<String> = ["apartment", "apt", "suite", "unit", "floor", "fl", "room"]
        let hasUnit = words.contains { unitTerms.contains(String($0)) }
        return hasUnit || (hasLeadingStreetNumber && hasStreetType)
    }
}

struct NativeSportIcon: View {
    let sport: NativeSport
    var usesSportColor = true
    var tint: Color? = nil
    @Environment(\.colorScheme) private var colorScheme
    var body: some View {
        Group {
            if sport == .tennis {
                Image(systemName: "tennisball").resizable().scaledToFit()
            } else {
                Image("PickleballPaddle").resizable().scaledToFit()
            }
        }
        .frame(width: 22, height: 22)
        .foregroundColor(tint ?? (usesSportColor ? (sport == .tennis
            ? (colorScheme == .dark ? Color(red: 0.82, green: 0.92, blue: 0.48) : Color(red: 0.32, green: 0.40, blue: 0.08))
            : (colorScheme == .dark ? Color(red: 0.38, green: 0.85, blue: 0.79) : Color(red: 0, green: 0.40, blue: 0.36))) : nil))
        .accessibilityLabel(sport.title)
    }
}

struct NativeSportSelector: View {
    @AppStorage(NativeSport.storageKey) private var raw = NativeSport.tennis.rawValue
    private var selected: NativeSport { NativeSport(rawValue: raw) ?? .tennis }
    var body: some View {
        Menu {
            ForEach(NativeSport.allCases, id: \.rawValue) { sport in
                Button { raw = sport.rawValue } label: {
                    Label { Text(sport.title) } icon: {
                        if sport == .tennis { Image(systemName: "tennisball") }
                        else { Image("PickleballPaddle") }
                    }
                }
            }
        } label: {
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 7) {
                    NativeSportIcon(sport: selected)
                    Text(selected.title).font(.subheadline.weight(.semibold)).lineLimit(1)
                    Image(systemName: "chevron.down").font(.caption)
                }
                .padding(.horizontal, 10)
                .frame(minHeight: 44)

                HStack(spacing: 5) {
                    NativeSportIcon(sport: selected)
                    Text(selected.title)
                        .font(.footnote.weight(.semibold))
                        .lineLimit(1)
                        .minimumScaleFactor(0.85)
                        .allowsTightening(true)
                    Image(systemName: "chevron.down").font(.caption2)
                }
                .padding(.horizontal, 5)
                .frame(minHeight: 40)
            }
        }
        .accessibilityLabel("Sport, \(selected.title)")
    }
}

nonisolated enum NativeCourtSportPolicy {
    static func count(_ tags: [String: String], sport: NativeSport) -> Int? {
        let sports = (tags["sport"] ?? "").split(separator: ";").filter { ["tennis", "pickleball"].contains($0.trimmingCharacters(in: .whitespaces)) }
        let raw = tags["courts:count:\(sport.rawValue)"] ?? (sports.count == 1 ? (tags["count"] ?? tags["courts:count"]) : nil)
        guard let raw, let value = Int(raw), value > 0 else { return nil }
        return value
    }
    static func environment(_ tags: [String: String]) -> String {
        if tags["indoor"] == "yes" { return "indoor" }
        if tags["covered"] == "yes" { return "covered_outdoor" }
        return tags["indoor"] == "no" ? "outdoor" : "unknown"
    }
}
