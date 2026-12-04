import Foundation

/// A style library block placed on the timeline and drawn by the web view
/// overlay host (`docs/style-library.md`, "Marketplace items").
///
/// The project keeps what the block is, never its pixels: the entry's id and
/// version, the options that differ from its defaults, and what it shows.
/// Changing a word reruns the render; the rendered movie is only a cache
/// (`HostedBlockRenderCache`).
struct HostedBlockRecord: Codable, Equatable, Hashable, Sendable {
    /// `<category>.<name>` from `src/lib/style-library`, such as `cards.card-stack`.
    var styleID: String
    /// The entry's version when this was placed. A raised version means an
    /// option changed meaning; the host draws whatever version it bundles.
    var version: Int
    var options: [String: HostedBlockValue]
    var content: [String: HostedBlockValue]
}
