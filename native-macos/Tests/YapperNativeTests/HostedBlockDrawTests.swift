import CoreGraphics
import Foundation
import ImageIO
import Testing
import UniformTypeIdentifiers

@testable import YapperNative

/// Every block the host bundles draws something on its transparent page,
/// with only its sample content: a block that loads but draws nothing would
/// otherwise reach a creator as an empty overlay. With `YAPPER_SNAPSHOT_DIR`
/// set the frames are written there to be looked at.
@MainActor
@Suite struct HostedBlockDrawTests {
    @Test func everyHostedBlockDraws() async throws {
        let size = CGSize(width: 270, height: 480)
        let capture = StyleHostCapture(pixelSize: size)
        defer { capture.close() }
        let folder = ProcessInfo.processInfo.environment["YAPPER_SNAPSHOT_DIR"].map { URL(filePath: $0).appending(path: "hosted") }
        if let folder { try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true) }

        for block in HostedBlockCatalog.bundled.blocks {
            var mostDrawn = 0
            for share in [0.3, 0.6, 0.9] {
                let time = block.durationS * share
                let record = HostedBlockRecord(styleID: block.id, version: block.version, options: [:], content: [:])
                let frame = StyleHostFrame(width: size.width, height: size.height, fps: 30,
                                           blocks: [.init(record: record, key: block.id, time: time, duration: block.durationS)])
                let image = try await capture.capture(frame)
                mostDrawn = max(mostDrawn, image.drawnPixels())
                if let folder {
                    try image.writePNG(to: folder.appending(path: "\(block.id)-\(Int(share * 100)).png"))
                }
            }
            // A few hundred pixels at least: real type or a card, not a stray edge.
            #expect(mostDrawn > 400, "\(block.id) drew \(mostDrawn) pixels")
        }
    }
}

private extension CGImage {
    func drawnPixels() -> Int {
        guard let data = dataProvider?.data, let bytes = CFDataGetBytePtr(data) else { return 0 }
        var count = 0
        for y in 0 ..< height {
            for x in 0 ..< width where bytes[y * bytesPerRow + x * 4 + 3] > 32 { count += 1 }
        }
        return count
    }

    func writePNG(to url: URL) throws {
        guard let destination = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil) else { return }
        CGImageDestinationAddImage(destination, self, nil)
        CGImageDestinationFinalize(destination)
    }
}
