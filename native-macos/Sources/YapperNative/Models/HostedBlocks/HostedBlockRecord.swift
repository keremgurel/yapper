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
    /// A block Chirpy wrote rather than one from the library: its built
    /// module and its fields. Nil for every library block.
    var source: HostedBlockSource? = nil

    /// What the block's fields are: its own for a written block, the
    /// bundled catalog's for a library one.
    var spec: HostedBlockSpec? { source?.spec ?? HostedBlockCatalog.bundled.block(styleID) }
}

/// A block module Chirpy wrote (`src/lib/style-library/compose`), checked by
/// the server: only the block kit imported, no network, timers or page.
struct HostedBlockSource: Codable, Equatable, Hashable, Sendable {
    /// The first 16 hex digits of the module's SHA-256, which the style host
    /// defines it under.
    let hash: String
    /// `(function (require) { ... })`, handed to `yapperStyleHost.define`.
    let script: String
    let spec: HostedBlockSpec
    /// The TSX it was built from, kept so it can be revised or saved.
    var code: String? = nil
}
