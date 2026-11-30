import AppKit
import SwiftUI

@testable import YapperNative

/// Draws a SwiftUI view into a PNG without the app running, AppKit-backed
/// controls included, so a panel can be looked at after a change.
@MainActor
enum ViewSnapshot {
    static func write<Content: View>(
        _ view: Content,
        size: CGSize,
        dark: Bool,
        to url: URL
    ) async throws {
        OverlayScrollers.enforce()
        _ = NSApplication.shared
        let appearance = NSAppearance(named: dark ? .darkAqua : .aqua)
        let host = NSHostingView(rootView: view.frame(width: size.width, height: size.height))
        let window = NSWindow(
            contentRect: CGRect(origin: CGPoint(x: -20000, y: -20000), size: size),
            styleMask: [.borderless],
            backing: .buffered,
            defer: false
        )
        window.appearance = appearance
        window.contentView = host
        window.orderFrontRegardless()
        host.layoutSubtreeIfNeeded()
        // Longer when asked: template cards draw their stills in the
        // background and need a few seconds to arrive.
        let settle = Double(ProcessInfo.processInfo.environment["YAPPER_SNAPSHOT_SETTLE"] ?? "") ?? 0.3
        // Slept, not spun: a view's own tasks run on the main actor, which
        // a run loop spun from here never gives back to them.
        try await Task.sleep(for: .seconds(settle))
        host.layoutSubtreeIfNeeded()

        guard let bitmap = host.bitmapImageRepForCachingDisplay(in: host.bounds) else {
            throw CocoaError(.fileWriteUnknown)
        }
        host.cacheDisplay(in: host.bounds, to: bitmap)
        window.orderOut(nil)
        guard let data = bitmap.representation(using: .png, properties: [:]) else {
            throw CocoaError(.fileWriteUnknown)
        }
        try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
        try data.write(to: url)
    }
}
