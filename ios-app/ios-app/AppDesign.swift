import SwiftUI

nonisolated private struct CommunityDockHeightKey: EnvironmentKey {
    static let defaultValue: CGFloat = 0
}

nonisolated private struct CommunityChatOpenKey: EnvironmentKey {
    static let defaultValue: Binding<Bool> = .constant(false)
}

nonisolated private struct CommunityPlaceKey: EnvironmentKey {
    static let defaultValue: Place? = nil
}

extension EnvironmentValues {
    var communityPlace: Place? {
        get { self[CommunityPlaceKey.self] }
        set { self[CommunityPlaceKey.self] = newValue }
    }

    var communityDockHeight: CGFloat {
        get { self[CommunityDockHeightKey.self] }
        set { self[CommunityDockHeightKey.self] = newValue }
    }

    var communityChatOpen: Binding<Bool> {
        get { self[CommunityChatOpenKey.self] }
        set { self[CommunityChatOpenKey.self] = newValue }
    }
}

struct AppLocationLabel: View {
    let title: String

    var body: some View {
        Label(title, systemImage: "mappin")
            .labelStyle(.titleAndIcon)
            .symbolRenderingMode(.monochrome)
    }
}

struct AppFloatingBar<Content: View>: View {
    @ViewBuilder let content: Content

    var body: some View {
        HStack(spacing: 3) { content }
            .padding(6)
            .background(Color(uiColor: .secondarySystemBackground), in: Capsule())
            .overlay { Capsule().stroke(.separator.opacity(0.75), lineWidth: 0.8) }
            .shadow(color: .black.opacity(0.15), radius: 14, y: 6)
    }
}

/// Filled actions keep their icon and title legible inside List and Form.
struct AppPrimaryButtonStyle: ButtonStyle {
    @Environment(\.isEnabled) private var isEnabled

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.subheadline.weight(.semibold))
            .symbolRenderingMode(.monochrome)
            .foregroundStyle(.white)
            .tint(.white)
            .listItemTint(.white)
            .frame(maxWidth: .infinity, minHeight: 44)
            .padding(.horizontal, 16)
            .padding(.vertical, 2)
            .background(Brand.actionFill.opacity(isEnabled ? 1 : 0.4), in: RoundedRectangle(cornerRadius: 14))
            .opacity(configuration.isPressed ? 0.8 : 1)
    }
}

/// Consistent hit targets and symbol treatment for both app toolbars.
struct AppToolbarIcon: View {
    let title: String
    let icon: String

    var body: some View {
        Label(title, systemImage: icon)
            .labelStyle(.iconOnly)
            .symbolRenderingMode(.monochrome)
            .font(.body.weight(.medium))
            .frame(width: 44, height: 44)
    }
}

/// Shared visual treatment for the Courts and Play Together navigation.
struct AppTabLabel: View {
    let title: String
    let icon: String
    let isSelected: Bool

    var body: some View {
        VStack(spacing: 4) {
            Image(systemName: icon)
                .symbolVariant(isSelected ? .fill : .none)
                .symbolRenderingMode(.monochrome)
                .font(.system(.body, weight: .semibold))
                .frame(height: 22)
            Text(title)
                .font(.caption2.weight(.medium))
                .lineLimit(1)
                .minimumScaleFactor(0.85)
        }
        .foregroundStyle(isSelected ? Brand.accent : Color.secondary)
        .frame(maxWidth: .infinity)
        .frame(minHeight: 48)
        .padding(.horizontal, 2)
        .background(isSelected ? Brand.accent.opacity(0.12) : .clear, in: Capsule())
        .contentShape(Rectangle())
    }
}

/// Compact visible controls retain a full native touch target.
struct NativeDecisionButtonStyle: ButtonStyle {
    let approving: Bool
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.isEnabled) private var isEnabled

    private var tint: Color {
        approving ? NativeGroupCategoryPalette.color(for: "Active", colorScheme: colorScheme)
            : (colorScheme == .dark ? Color(red: 1, green: 0.58, blue: 0.55) : Color(red: 0.68, green: 0.10, blue: 0.09))
    }

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.caption.weight(.semibold))
            .foregroundStyle(tint)
            .padding(.horizontal, 11)
            .padding(.vertical, 7)
            .background(tint.opacity(colorScheme == .dark ? 0.16 : 0.09), in: RoundedRectangle(cornerRadius: 10))
            .overlay { RoundedRectangle(cornerRadius: 10).strokeBorder(tint.opacity(0.22)) }
            .frame(minWidth: 44, minHeight: 44)
            .contentShape(Rectangle())
            .opacity(!isEnabled ? 0.4 : configuration.isPressed ? 0.7 : 1)
    }
}

struct NativeDecisionRow<Detail: View>: View {
    let name: String
    let disabled: Bool
    let approve: () -> Void
    let decline: () -> Void
    @ViewBuilder let detail: Detail
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    var body: some View {
        let layout = dynamicTypeSize.isAccessibilitySize
            ? AnyLayout(VStackLayout(alignment: .leading, spacing: 4))
            : AnyLayout(HStackLayout(alignment: .center, spacing: 8))
        layout {
            VStack(alignment: .leading, spacing: 3) {
                Text(name).font(.subheadline.weight(.semibold))
                    .fixedSize(horizontal: false, vertical: true)
                detail
            }.frame(maxWidth: .infinity, alignment: .leading)
            HStack(spacing: 6) {
                Button("Approve", action: approve)
                    .buttonStyle(NativeDecisionButtonStyle(approving: true))
                    .accessibilityLabel("Approve request from \(name)")
                Button("Decline", role: .destructive, action: decline)
                    .buttonStyle(NativeDecisionButtonStyle(approving: false))
                    .accessibilityLabel("Decline request from \(name)")
            }
            .disabled(disabled)
            .frame(maxWidth: dynamicTypeSize.isAccessibilitySize ? .infinity : nil, alignment: .trailing)
        }
        .padding(.vertical, 2)
    }
}

struct NativeNumericBadge: View {
    let count: Int
    let accessibilityDescription: String

    private var displayedCount: String {
        count > 99 ? "99+" : count.formatted()
    }

    var body: some View {
        Text(displayedCount)
            .font(.caption.weight(.semibold).monospacedDigit())
            .padding(.horizontal, 8)
            .padding(.vertical, 4)
            .background(Brand.accent.opacity(0.1), in: Capsule())
            .fixedSize(horizontal: true, vertical: false)
            .accessibilityLabel(count > 99
                ? "More than 99 \(accessibilityDescription)"
                : "\(count.formatted()) \(accessibilityDescription)")
    }
}

struct NativeMemberCountBadge: View {
    let count: Int
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        HStack(spacing: 6) {
            Image(systemName: "person.2").accessibilityHidden(true)
            Text(count == 1 ? "1 member" : "\(count.formatted()) members")
        }
            .fixedSize(horizontal: true, vertical: false)
            .font(.caption.weight(.semibold))
            .foregroundStyle(NativeGroupCategoryPalette.color(for: "Attendance", colorScheme: colorScheme))
            .padding(.horizontal, 9)
            .padding(.vertical, 5)
            .background(NativeGroupCategoryPalette.color(for: "Attendance", colorScheme: colorScheme).opacity(0.1), in: Capsule())
    }
}

struct NativeGroupLocationAndCount: View {
    let location: String
    let memberCount: Int?

    var body: some View {
        if let memberCount {
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 12) {
                    AppLocationLabel(title: location).fixedSize()
                    Spacer(minLength: 0)
                    NativeMemberCountBadge(count: memberCount).fixedSize()
                }
                VStack(alignment: .leading, spacing: 6) {
                    AppLocationLabel(title: location)
                        .fixedSize(horizontal: false, vertical: true)
                    NativeMemberCountBadge(count: memberCount)
                        .frame(maxWidth: .infinity, alignment: .trailing)
                }
            }
        } else {
            AppLocationLabel(title: location)
        }
    }
}

struct NativeExpandableGroupDescription: View {
    let text: String
    @State private var expanded = false
    @State private var fullHeight: CGFloat = 0
    @State private var collapsedHeight: CGFloat = 0

    private var needsExpansion: Bool { fullHeight > collapsedHeight + 1 }

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(text)
                .lineLimit(expanded ? nil : 3)
                .fixedSize(horizontal: false, vertical: true)
                .background {
                    Text(text)
                        .lineLimit(3)
                        .fixedSize(horizontal: false, vertical: true)
                        .hidden()
                        .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { collapsedHeight = $0 }
                        .accessibilityHidden(true)
                }
                .background(alignment: .topLeading) {
                    Text(text)
                        .fixedSize(horizontal: false, vertical: true)
                        .hidden()
                        .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { fullHeight = $0 }
                        .accessibilityHidden(true)
                }
            if needsExpansion || expanded {
                Button(expanded ? "Show less" : "Show more") { expanded.toggle() }
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(.tint)
                    .buttonStyle(.borderless)
                    .frame(minHeight: 44, alignment: .leading)
                    .accessibilityHint(expanded ? "Collapses the group description" : "Expands the full group description")
            }
        }
        .font(.subheadline)
        .foregroundStyle(.secondary)
        .onChange(of: text) { _, _ in expanded = false }
    }
}
