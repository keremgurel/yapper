import SwiftUI

/// One icon in the timeline bar. Its name and key come up on hover.
struct TimelineIconButton: View {
    let title: String
    let glyph: StudioGlyphKind
    var shortcut: String?
    /// A switch that is on draws a filled tile; an action leaves this nil.
    var isOn: Bool?
    var tipEdge: StudioHoverTip.Edge = .below
    let action: () -> Void

    @Environment(\.isEnabled) private var isEnabled
    @State private var isHovering = false

    static let size: CGFloat = 28

    var body: some View {
        Button(action: action) {
            StudioGlyph(glyph, size: 17)
                .foregroundStyle(isOn == false ? Color.studioTextMuted : Color.primary)
                .frame(width: Self.size, height: Self.size)
                .background(fill, in: RoundedRectangle(cornerRadius: StudioRadius.control, style: .continuous))
                .contentShape(Rectangle())
        }
        .buttonStyle(.studioPlain)
        .opacity(isEnabled ? 1 : 0.34)
        .onHover { isHovering = $0 }
        .studioHoverTip(title, shortcut: shortcut, edge: tipEdge)
        .accessibilityLabel(title)
    }

    private var fill: Color {
        if isOn == true { return .studioSelectedFill }
        return isHovering && isEnabled ? .studioFaintFill : .clear
    }
}
