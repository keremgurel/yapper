import SwiftUI

/// The panels folded down to their icons, down the left edge of the editor.
///
/// Clicking an icon unfolds the panels on that tab. The order is the one the
/// tab strip was dragged into.
struct WorkbenchRail: View {
    @AppStorage(WorkbenchCollapse.storageKey) private var collapsed = false
    @AppStorage(WorkbenchCollapse.selectedTabKey) private var selectedTabRaw = WorkbenchTab.media.rawValue
    @AppStorage(WorkbenchCollapse.tabOrderKey) private var tabOrderRaw = ""

    static let width: CGFloat = 48

    var body: some View {
        VStack(spacing: 2) {
            railButton(title: "Show panels", glyph: .panelsCollapse, shortcut: "⌘\\", mirrored: true) {
                unfold()
            }
            Rectangle().fill(Color.studioLine).frame(width: 24, height: 1).padding(.vertical, 6)
            ForEach(tabs) { tab in
                railButton(title: tab.rawValue, glyph: tab.glyph) {
                    selectedTabRaw = tab.rawValue
                    unfold()
                }
            }
            Spacer(minLength: 0)
        }
        .padding(.top, 8)
        .frame(width: Self.width)
        .frame(maxHeight: .infinity)
        .background(Color.panelBackground)
        .zIndex(10)
    }

    private var tabs: [WorkbenchTab] {
        let stored = tabOrderRaw.split(separator: "|").compactMap { WorkbenchTab(rawValue: String($0)) }
        var seen = Set<WorkbenchTab>()
        let unique = stored.filter { seen.insert($0).inserted }
        return unique + WorkbenchTab.allCases.filter { !unique.contains($0) }
    }

    private func unfold() {
        withAnimation(.easeOut(duration: 0.18)) { collapsed = false }
    }

    private func railButton(
        title: String,
        glyph: StudioGlyphKind,
        shortcut: String? = nil,
        mirrored: Bool = false,
        action: @escaping () -> Void
    ) -> some View {
        RailIcon(glyph: glyph, mirrored: mirrored, action: action)
            .studioHoverTip(title, shortcut: shortcut, edge: .trailing)
            .accessibilityLabel(title)
    }
}

private struct RailIcon: View {
    let glyph: StudioGlyphKind
    let mirrored: Bool
    let action: () -> Void
    @State private var isHovering = false

    var body: some View {
        Button(action: action) {
            StudioGlyph(glyph, size: 18)
                .scaleEffect(x: mirrored ? -1 : 1, y: 1)
                .foregroundStyle(isHovering ? Color.primary : Color.studioTextMuted)
                .frame(width: 36, height: 32)
                .background(
                    isHovering ? Color.studioFaintFill : Color.clear,
                    in: RoundedRectangle(cornerRadius: StudioRadius.control, style: .continuous)
                )
                .contentShape(Rectangle())
        }
        .buttonStyle(.studioPlain)
        .onHover { isHovering = $0 }
    }
}
