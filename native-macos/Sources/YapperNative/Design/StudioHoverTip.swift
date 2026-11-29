import SwiftUI

/// A small label that appears under an icon button shortly after the pointer
/// settles on it: the name, and the key when there is one.
///
/// The system tooltip waits more than a second and then covers the thing you
/// were about to click. Icon-only bars need their names faster than that, so
/// this one comes up after a short pause and sits below the button. The parent
/// has to draw it above its siblings (`zIndex`) for it to show over them.
struct StudioHoverTip: ViewModifier {
    enum Edge { case below, belowLeading, trailing }

    let title: String
    let shortcut: String?
    var edge: Edge = .below

    @State private var isHovering = false
    @State private var isShowing = false

    func body(content: Content) -> some View {
        content
            .onHover { hovering in
                isHovering = hovering
                if hovering {
                    Task { @MainActor in
                        try? await Task.sleep(for: .milliseconds(350))
                        if isHovering { withAnimation(.easeOut(duration: 0.12)) { isShowing = true } }
                    }
                } else {
                    withAnimation(.easeOut(duration: 0.08)) { isShowing = false }
                }
            }
            .simultaneousGesture(TapGesture().onEnded { isShowing = false })
            .overlay(alignment: overlayAlignment) {
                if isShowing {
                    label
                        .fixedSize()
                        // Trailing: the label's own leading edge is pinned a
                        // little past the button's trailing edge.
                        .alignmentGuide(HorizontalAlignment.trailing) { $0[.leading] - 8 }
                        .offset(y: edge == .trailing ? 0 : 30)
                        .allowsHitTesting(false)
                        .transition(.opacity)
                }
            }
            .accessibilityHint(shortcut.map { "\(title). Keyboard shortcut: \($0)" } ?? title)
    }

    /// Centred under the button, or flush with its left edge for a button at
    /// the left of the window, where a centred label would be cut off.
    private var overlayAlignment: Alignment {
        switch edge {
        case .below: .bottom
        case .belowLeading: .bottomLeading
        case .trailing: .trailing
        }
    }

    private var label: some View {
        HStack(spacing: 6) {
            Text(title)
                .font(.studioLabelStrong)
                .foregroundStyle(Color.primary)
            if let shortcut {
                Text(shortcut)
                    .font(.studioLabelStrong)
                    .foregroundStyle(Color.studioTextMuted)
            }
        }
        .padding(.horizontal, 8)
        .frame(height: 24)
        .background(Color.panelBackground, in: RoundedRectangle(cornerRadius: 6, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 6, style: .continuous)
                .stroke(Color.studioLine, lineWidth: 1)
        )
        .shadow(color: .black.opacity(0.28), radius: 6, y: 2)
    }
}

extension View {
    func studioHoverTip(
        _ title: String,
        shortcut: String? = nil,
        edge: StudioHoverTip.Edge = .below
    ) -> some View {
        modifier(StudioHoverTip(title: title, shortcut: shortcut, edge: edge))
    }
}
