import Foundation

/// One look `/` can name in Chirpy's box: a template that lays out a stretch
/// of the video, or a block the web view host draws over it.
struct RecipeEntry: Equatable, Identifiable, Sendable {
    enum Kind: Equatable, Sendable {
        /// Applied with `editor.styles.apply`.
        case template
        /// Placed on words with `editor.styles.placeBlock`. The id typed after
        /// `/` drops the shelf (`card-stack`); `styleID` keeps it.
        case block(styleID: String)
    }

    let id: String
    let name: String
    let summary: String
    let shelf: String?
    let kind: Kind

    init(template: StyleTemplatePlan) {
        id = template.id
        name = template.name
        summary = template.summary
        shelf = template.category?.label
        kind = .template
    }

    init(block: HostedBlockSpec) {
        id = block.shortID
        name = block.name
        summary = block.summary
        shelf = block.categoryLabel
        kind = .block(styleID: block.id)
    }

    /// True when the editor can put this look on a project: a template it
    /// compiled, or a block the web view host draws. Everything `library()`
    /// returns is placeable; a look known only from elsewhere is not.
    static func isPlaceable(_ id: String, in library: [RecipeEntry] = library()) -> Bool {
        library.contains { entry in
            if entry.id == id { return true }
            if case let .block(styleID) = entry.kind { return styleID == id }
            return false
        }
    }

    /// Every look offered by name, the featured layouts first.
    static func library(
        templates: StyleTemplateCatalog = .bundled,
        blocks: HostedBlockCatalog = .bundled
    ) -> [RecipeEntry] {
        let laidOut = templates.featured.map(RecipeEntry.init(template:))
        let taken = Set(laidOut.map(\.id))
        // Only blocks that are recipes in the gallery are offered by name; a
        // retired one still draws on projects that use it.
        let offered = Set(BlockRecipeCatalog.bundled.blocks.map(\.id))
        return laidOut + blocks.blocks
            .filter { offered.isEmpty || offered.contains($0.id) }
            .map(RecipeEntry.init(block:))
            .filter { !taken.contains($0.id) }
    }
}
