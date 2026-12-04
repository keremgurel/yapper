import Foundation

/// One picture for the style host page: the blocks on screen and where each
/// is in its own time. Mirrors `HostFrame` in
/// `src/lib/style-library/native-host/host-frame.ts`.
struct StyleHostFrame: Encodable, Equatable, Sendable {
    struct Block: Encodable, Equatable, Sendable {
        /// Stable while the block is on screen, so React keeps its elements.
        let key: String
        let styleId: String
        let options: [String: HostedBlockValue]
        let content: [String: HostedBlockValue]
        /// Seconds since the block came on screen.
        let time: Double
        let durationS: Double
    }

    /// CSS pixels; the block's design frame is scaled to the width.
    let width: Double
    let height: Double
    let fps: Double
    let blocks: [Block]

    /// The call that draws this frame. JSON is valid JavaScript, so nothing
    /// the creator typed can break out of the argument.
    var script: String {
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.sortedKeys, .withoutEscapingSlashes]
        let json = (try? encoder.encode(self)).flatMap { String(data: $0, encoding: .utf8) } ?? "null"
        return "window.yapperStyleHost && window.yapperStyleHost.render(\(json))"
    }
}

extension StyleHostFrame.Block {
    /// A placed block at a moment of the timeline. Content the creator left
    /// empty shows the block's sample, so it never draws nothing.
    init(record: HostedBlockRecord, key: String, time: Double, duration: Double) {
        let sample = HostedBlockCatalog.bundled.block(record.styleID)?.sampleContent ?? [:]
        var content = sample.mapValues(HostedBlockValue.text)
        let filled = record.content.filter { _, value in value != .text("") }
        if !filled.isEmpty { content = filled }
        self.init(key: key, styleId: record.styleID, options: record.options, content: content,
                  time: max(0, time), durationS: duration)
    }
}
