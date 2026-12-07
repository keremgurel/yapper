import CryptoKit
import Foundation

/// What a render of a hosted block depends on, and nothing else: the block,
/// its version, options and content, the size, the frame rate, how long it
/// plays, and the host page that drew it. Two placements that agree on all of
/// these share one movie.
struct HostedBlockRenderKey: Encodable, Equatable, Sendable {
    let record: HostedBlockRecord
    let width: Int
    let height: Int
    let fps: Int
    /// Milliseconds, so floating point noise does not miss the cache.
    let durationMS: Int
    let page: String
    /// Raised when the movie format changes, so older files are never reused.
    let format = "hevc-alpha-1"

    init(record: HostedBlockRecord, width: Int, height: Int, fps: Int, duration: Double, page: String) {
        self.record = record
        self.width = width
        self.height = height
        self.fps = fps
        durationMS = Int((duration * 1000).rounded())
        self.page = page
    }

    var duration: Double { Double(durationMS) / 1000 }

    var fileName: String {
        let encoder = JSONEncoder()
        encoder.outputFormatting = .sortedKeys
        let data = (try? encoder.encode(self)) ?? Data()
        let digest = SHA256.hash(data: data).map { String(format: "%02x", $0) }.joined()
        // The hash alone: a style id comes from the project file and must
        // never steer where the movie is written.
        return "block-\(digest.prefix(32)).mov"
    }
}
