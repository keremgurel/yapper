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
        /// A block Chirpy wrote. Only its hash goes in the frame; the module
        /// is defined once per page (`script(defining:)`).
        var source: HostedBlockSource? = nil

        private enum CodingKeys: String, CodingKey { case key, styleId, options, content, time, durationS, sourceKey }

        func encode(to encoder: Encoder) throws {
            var container = encoder.container(keyedBy: CodingKeys.self)
            try container.encode(key, forKey: .key)
            try container.encode(styleId, forKey: .styleId)
            try container.encode(options, forKey: .options)
            try container.encode(content, forKey: .content)
            try container.encode(time, forKey: .time)
            try container.encode(durationS, forKey: .durationS)
            try container.encodeIfPresent(source?.hash, forKey: .sourceKey)
        }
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

    /// Written blocks in this frame whose modules the page does not have yet.
    func sources(skipping defined: Set<String>) -> [HostedBlockSource] {
        var seen = defined
        return blocks.compactMap(\.source).filter { seen.insert($0.hash).inserted }
    }

    /// Defines the given modules, then draws. A module is the server-checked
    /// `(function (require) {...})` text, passed as a function literal so the
    /// page never turns a string into code; its hash is hex digits only.
    func script(defining sources: [HostedBlockSource]) -> String {
        let defines = sources
            .filter { $0.hash.allSatisfy(\.isHexDigit) && $0.script.hasPrefix("(function (require) {") }
            .map { "window.yapperStyleHost && window.yapperStyleHost.define(\"\($0.hash)\", \($0.script));" }
        return (defines + [script]).joined(separator: "\n")
    }
}

extension StyleHostFrame.Block {
    /// A placed block at a moment of the timeline. Content the creator left
    /// empty shows the block's sample, so it never draws nothing. A written
    /// block gets its spec's defaults under the settings the record has: a
    /// library block's own definition fills them in inside the host, but a
    /// written one only has what it is sent.
    init(record: HostedBlockRecord, key: String, time: Double, duration: Double) {
        let sample = record.spec?.sampleContent ?? [:]
        var content = sample.mapValues(HostedBlockValue.text)
        let filled = record.content.filter { _, value in value != .text("") }
        if !filled.isEmpty { content = filled }
        var options = record.options
        if let written = record.source {
            for field in written.spec.options where options[field.id] == nil { options[field.id] = field.default }
        }
        self.init(key: key, styleId: record.styleID, options: options, content: content,
                  time: max(0, time), durationS: duration, source: record.source)
    }
}
