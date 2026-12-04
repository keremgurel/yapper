import AppKit
import WebKit

/// Draws style host frames off screen and reads each back with its alpha.
///
/// The web view sits in a borderless, transparent window far off screen:
/// WebKit only paints a view that is in a window, and a snapshot of an
/// unpainted view is empty.
@MainActor
final class StyleHostCapture {
    let pixelSize: CGSize
    private let window: NSWindow
    private let host: StyleHostWebView

    init(pixelSize: CGSize) {
        self.pixelSize = pixelSize
        let frame = CGRect(origin: .zero, size: pixelSize)
        host = StyleHostWebView(frame: frame)
        window = NSWindow(contentRect: frame.offsetBy(dx: -20_000, dy: -20_000), styleMask: [.borderless],
                          backing: .buffered, defer: false)
        window.isReleasedWhenClosed = false
        window.isOpaque = false
        window.backgroundColor = .clear
        window.ignoresMouseEvents = true
        window.contentView = host
        window.orderBack(nil)
    }

    func close() {
        window.orderOut(nil)
        window.contentView = nil
    }

    /// The frame drawn and read back at exactly `pixelSize`, premultiplied
    /// BGRA, transparent wherever no block drew.
    func capture(_ frame: StyleHostFrame) async throws -> CGImage {
        try await host.draw(frame)
        guard let webView = host.webView else {
            throw NativeEditorError.exportFailed("The style host page did not load.")
        }
        let configuration = WKSnapshotConfiguration()
        configuration.afterScreenUpdates = true
        configuration.snapshotWidth = NSNumber(value: Double(pixelSize.width / max(1, window.backingScaleFactor)))
        let snapshot = try await webView.takeSnapshot(configuration: configuration)
        var rect = CGRect(origin: .zero, size: snapshot.size)
        guard let image = snapshot.cgImage(forProposedRect: &rect, context: nil, hints: nil) else {
            throw NativeEditorError.exportFailed("The style host frame could not be read back.")
        }
        return try Self.normalized(image, to: pixelSize)
    }

    private static func normalized(_ image: CGImage, to size: CGSize) throws -> CGImage {
        let width = Int(size.width), height = Int(size.height)
        guard let context = CGContext(
            data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: width * 4,
            space: CGColorSpace(name: CGColorSpace.sRGB) ?? CGColorSpaceCreateDeviceRGB(),
            bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue
        ) else { throw NativeEditorError.exportFailed("The style host frame could not be read back.") }
        context.interpolationQuality = .high
        context.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
        guard let result = context.makeImage() else {
            throw NativeEditorError.exportFailed("The style host frame could not be read back.")
        }
        return result
    }
}
