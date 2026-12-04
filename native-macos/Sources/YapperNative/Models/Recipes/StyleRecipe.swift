import Foundation

/// One look in the style browser: a layout the editor lays out today, or an
/// animated recipe it lists and previews. Both are named in Chirpy with `/`.
struct StyleRecipe: Identifiable, Equatable, Sendable {
    enum Kind: Equatable, Sendable {
        case layout(StyleTemplatePlan)
        case block(BlockRecipe)
    }

    let kind: Kind

    var id: String {
        switch kind {
        case let .layout(plan): plan.id
        case let .block(block): block.id
        }
    }

    var name: String {
        switch kind {
        case let .layout(plan): plan.name
        case let .block(block): block.name
        }
    }

    var summary: String {
        switch kind {
        case let .layout(plan): plan.summary
        case let .block(block): block.summary
        }
    }

    var shelf: RecipeShelf {
        switch kind {
        case let .layout(plan): RecipeShelf(plan.shelf)
        case let .block(block): RecipeShelf(blockShelf: block.shelf) ?? .emphasis
        }
    }

    var plan: StyleTemplatePlan? {
        if case let .layout(plan) = kind { return plan }
        return nil
    }

    /// The editor can put it on a project: every layout, and the animated
    /// recipes the web view host draws (`HOSTED_BLOCK_IDS`). Captions and
    /// blocks that need the take or a picture are browse-only for now.
    var isPlaceable: Bool { plan != nil || RecipeEntry.isPlaceable(id) }

    /// What is typed after `/` in Chirpy: a layout's id, or a block's id
    /// without its shelf (`card-stack`), the way the `/` list writes it.
    var slashName: String {
        guard plan == nil else { return id }
        return id.split(separator: ".").last.map(String.init) ?? id
    }

    /// The short silent loop the style runner renders on the stand-in
    /// presenter (`style-runner/scripts/render-loops.ts`).
    var loopURL: URL? {
        let name = plan != nil ? "template.\(id)" : id
        return AppResources.url(forResource: name, withExtension: "mp4", subdirectory: "StyleLoops")
    }

    /// Every look in browsing order: layouts, then animated recipes.
    static func all(
        templates: StyleTemplateCatalog = .bundled,
        blocks: BlockRecipeCatalog = .bundled
    ) -> [StyleRecipe] {
        templates.templates.map { StyleRecipe(kind: .layout($0)) }
            + blocks.blocks.map { StyleRecipe(kind: .block($0)) }
    }
}
