import AppKit
import SwiftUI

/// A small label with a control's name, and its key when there is one, that
/// comes up a third of a second after the pointer settles on the control.
///
/// The system tooltip waits more than a second. This one is drawn in its own
/// floating window, so no pane, split or scroller can cover or cut it, and it
/// is kept on screen at the window's edges.
struct StudioHoverTip: ViewModifier {
    enum Edge { case below, trailing }

    let title: String
    let shortcut: String?
    var edge: Edge = .below

    @State private var anchor = HoverTipAnchor()

    func body(content: Content) -> some View {
        content
            .background(HoverTipAnchorView(anchor: anchor))
            .onHover { hovering in
                if hovering {
                    HoverTipPanel.shared.schedule(title: title, shortcut: shortcut, edge: edge, anchor: anchor)
                } else {
                    HoverTipPanel.shared.hide(for: anchor)
                }
            }
            .simultaneousGesture(TapGesture().onEnded { HoverTipPanel.shared.hide(for: anchor) })
            .onDisappear { HoverTipPanel.shared.hide(for: anchor) }
            .accessibilityHint(shortcut.map { "\(title). Keyboard shortcut: \($0)" } ?? title)
    }
}

extension View {
    /// A quick name label on hover. Every control that is only an icon
    /// gets one.
    func studioHoverTip(
        _ title: String,
        shortcut: String? = nil,
        edge: StudioHoverTip.Edge = .below
    ) -> some View {
        modifier(StudioHoverTip(title: title, shortcut: shortcut, edge: edge))
    }
}

/// Holds the AppKit view behind a control, to measure where it is on screen.
final class HoverTipAnchor {
    weak var view: NSView?
}

private struct HoverTipAnchorView: NSViewRepresentable {
    let anchor: HoverTipAnchor

    func makeNSView(context: Context) -> NSView {
        let view = PassThroughView()
        anchor.view = view
        return view
    }

    func updateNSView(_ view: NSView, context: Context) {
        anchor.view = view
    }

    private final class PassThroughView: NSView {
        override func hitTest(_ point: NSPoint) -> NSView? { nil }
    }
}

@MainActor
private final class HoverTipPanel {
    static let shared = HoverTipPanel()

    private var panel: NSPanel?
    private var pending: DispatchWorkItem?
    private weak var owner: HoverTipAnchor?

    func schedule(title: String, shortcut: String?, edge: StudioHoverTip.Edge, anchor: HoverTipAnchor) {
        pending?.cancel()
        owner = anchor
        // Moving straight from one control to the next shows the next label
        // at once, the way a toolbar does.
        let delay = panel?.isVisible == true ? 0.0 : 0.35
        let work = DispatchWorkItem { [weak self, weak anchor] in
            guard let self, let anchor, self.owner === anchor else { return }
            self.present(title: title, shortcut: shortcut, edge: edge, anchor: anchor)
        }
        pending = work
        DispatchQueue.main.asyncAfter(deadline: .now() + delay, execute: work)
    }

    func hide(for anchor: HoverTipAnchor) {
        guard owner === anchor else { return }
        pending?.cancel()
        owner = nil
        panel?.orderOut(nil)
    }

    private func present(title: String, shortcut: String?, edge: StudioHoverTip.Edge, anchor: HoverTipAnchor) {
        guard let view = anchor.view, let window = view.window, window.isVisible else { return }
        let rectInWindow = view.convert(view.bounds, to: nil)
        let anchorRect = window.convertToScreen(rectInWindow)

        let host = NSHostingView(rootView: HoverTipLabel(title: title, shortcut: shortcut))
        let size = host.fittingSize
        var origin: CGPoint
        switch edge {
        case .below:
            origin = CGPoint(x: anchorRect.midX - size.width / 2, y: anchorRect.minY - 2 - size.height)
        case .trailing:
            origin = CGPoint(x: anchorRect.maxX - 4, y: anchorRect.midY - size.height / 2)
        }
        if let screen = window.screen ?? NSScreen.main {
            let bounds = window.frame.intersection(screen.visibleFrame)
            origin.x = min(max(origin.x, bounds.minX + 4), bounds.maxX - size.width - 4)
            origin.y = max(origin.y, screen.visibleFrame.minY + 4)
        }

        let panel = self.panel ?? makePanel()
        self.panel = panel
        panel.appearance = window.effectiveAppearance
        panel.contentView = host
        panel.setFrame(CGRect(origin: origin, size: size), display: true)
        panel.orderFront(nil)
    }

    private func makePanel() -> NSPanel {
        let panel = NSPanel(
            contentRect: .zero,
            styleMask: [.borderless, .nonactivatingPanel],
            backing: .buffered,
            defer: true
        )
        panel.isOpaque = false
        panel.backgroundColor = .clear
        panel.hasShadow = false
        panel.ignoresMouseEvents = true
        panel.level = .popUpMenu
        panel.collectionBehavior = [.transient, .ignoresCycle, .fullScreenAuxiliary]
        panel.isReleasedWhenClosed = false
        return panel
    }
}

private struct HoverTipLabel: View {
    let title: String
    let shortcut: String?

    var body: some View {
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
        .lineLimit(1)
        .fixedSize()
        .padding(.horizontal, 8)
        .frame(height: 24)
        .background(Color.panelBackground, in: RoundedRectangle(cornerRadius: 6, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 6, style: .continuous)
                .stroke(Color.studioLine, lineWidth: 1)
        )
        .shadow(color: .black.opacity(0.3), radius: 6, y: 2)
        .padding(8)
    }
}
