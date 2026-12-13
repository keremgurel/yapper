import Foundation

/// One recipe `/` can name in Chirpy's box: a template that lays out a
/// stretch of the video, a block the web view host draws over it, or an
/// editing technique Chirpy carries out on the take.
struct RecipeEntry: Equatable, Identifiable, Sendable {
    enum Kind: Equatable, Sendable {
        /// Applied with `editor.styles.apply`.
        case template
        /// Placed on words with `editor.styles.placeBlock`. The id typed after
        /// `/` drops the shelf (`card-stack`); `styleID` keeps it.
        case block(styleID: String)
        /// Done by Chirpy in steps made of editor actions. The id typed after
        /// `/` drops `techniques.`; `techniqueID` keeps it.
        case technique(techniqueID: String)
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

    init(technique: TechniqueRecipe) {
        id = technique.slashName
        name = technique.name
        summary = technique.summary
        shelf = RecipeCategory.techniques.label
        kind = .technique(techniqueID: technique.id)
    }

    /// True when the editor can put this look on a project: a template it
    /// compiled, or a block the web view host draws. Everything `library()`
    /// returns is placeable; a look known only from elsewhere is not.
    static func isPlaceable(_ id: String, in library: [RecipeEntry] = library()) -> Bool {
        library.contains { entry in
            if entry.id == id { return true }
            switch entry.kind {
            case let .block(styleID): return styleID == id
            case let .technique(techniqueID): return techniqueID == id
            case .template: return false
            }
        }
    }

    /// Every recipe offered by name: the featured layouts first, then the
    /// blocks the host draws, then the editing techniques.
    static func library(
        templates: StyleTemplateCatalog = .bundled,
        blocks: HostedBlockCatalog = .bundled,
        techniques: TechniqueCatalog = .bundled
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
            + techniques.techniques.map(RecipeEntry.init(technique:))
    }
}
