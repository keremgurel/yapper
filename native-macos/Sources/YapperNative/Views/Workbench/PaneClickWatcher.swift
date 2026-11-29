import AppKit
import SwiftUI

/// Calls back when a mouse button goes down anywhere inside the view it sits
/// behind, including on the buttons, fields and scrollers in it, and lets the
/// click carry on to them.
///
/// A SwiftUI tap gesture misses clicks that a control inside takes for
/// itself, which is most of them in a pane. The pane needs every one, to know
/// it is the one in use.
struct PaneClickWatcher: NSViewRepresentable {
    let onMouseDown: () -> Void

    func makeNSView(context: Context) -> WatcherView {
        let view = WatcherView()
        view.onMouseDown = onMouseDown
        return view
    }

    func updateNSView(_ view: WatcherView, context: Context) {
        view.onMouseDown = onMouseDown
    }

    final class WatcherView: NSView {
        var onMouseDown: (() -> Void)?
        /// Removed when the view leaves its window, which every pane does
        /// before it goes away.
        private var monitor: Any?

        override func hitTest(_ point: NSPoint) -> NSView? { nil }

        override func viewDidMoveToWindow() {
            super.viewDidMoveToWindow()
            if let monitor { NSEvent.removeMonitor(monitor) }
            monitor = nil
            guard window != nil else { return }
            monitor = NSEvent.addLocalMonitorForEvents(matching: [.leftMouseDown, .rightMouseDown]) { [weak self] event in
                guard let self, event.window === self.window else { return event }
                let point = self.convert(event.locationInWindow, from: nil)
                if self.bounds.contains(point) { self.onMouseDown?() }
                return event
            }
        }
    }
}
