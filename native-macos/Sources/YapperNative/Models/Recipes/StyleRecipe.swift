import Foundation

/// One recipe in the style browser: a layout the editor lays out today, an
/// animated recipe it lists and previews, or an editing technique Chirpy does
/// on the take. All are named in Chirpy with `/`.
struct StyleRecipe: Identifiable, Equatable, Sendable {
    enum Kind: Equatable, Sendable {
        case layout(StyleTemplatePlan)
        case block(BlockRecipe)
        case technique(TechniqueRecipe)
    }

    let kind: Kind

    var id: String {
        switch kind {
        case let .layout(plan): plan.id
        case let .block(block): block.id
        case let .technique(technique): technique.id
        }
    }

    var name: String {
        switch kind {
        case let .layout(plan): plan.name
        case let .block(block): block.name
        case let .technique(technique): technique.name
        }
    }

    var summary: String {
        switch kind {
        case let .layout(plan): plan.summary
        case let .block(block): block.summary
        case let .technique(technique): technique.summary
        }
    }

    var shelf: RecipeShelf {
        switch kind {
        case let .layout(plan): RecipeShelf(plan.shelf)
        case let .block(block): RecipeShelf(blockShelf: block.shelf) ?? .emphasis
        case .technique: .techniques
        }
    }

    /// The block, when it is an overlay that goes on a moment of the video
    /// (one with a cue), as opposed to a caption or background look.
    var overlay: BlockRecipe? {
        if case let .block(block) = kind, block.cue != nil { return block }
        return nil
    }

    var plan: StyleTemplatePlan? {
        if case let .layout(plan) = kind { return plan }
        return nil
    }

    /// The technique, when it is one: picked for Chirpy like an overlay.
    var technique: TechniqueRecipe? {
        if case let .technique(technique) = kind { return technique }
        return nil
    }

    /// The editor can put it on a project: every layout, and the animated
    /// recipes the web view host draws (`HOSTED_BLOCK_IDS`). Captions and
    /// blocks that need the take or a picture are browse-only for now.
    var isPlaceable: Bool { plan != nil || technique != nil || RecipeEntry.isPlaceable(id) }

    /// What is typed after `/` in Chirpy: a layout's id, or a block's id
    /// without its shelf (`card-stack`), the way the `/` list writes it.
    var slashName: String {
        if let technique { return technique.slashName }
        guard plan == nil else { return id }
        return id.split(separator: ".").last.map(String.init) ?? id
    }

    /// The short silent loop the style runner renders on the stand-in
    /// presenter (`style-runner/scripts/render-loops.ts`).
    var loopURL: URL? {
        AppResources.url(forResource: loopName, withExtension: "mp4", subdirectory: "StyleLoops")
    }

    /// Width over height of the loop. A framing plays the whole 9:16 frame
    /// with the stand-in presenter; anything else plays only what it draws,
    /// cropped to its own shape.
    var previewAspect: Double {
        RecipeLoopManifest.bundled.aspect(of: loopName) ?? 9.0 / 16.0
    }

    /// True when the loop is the presenter's whole frame and fills its card;
    /// otherwise it is the look alone on a plain surface and is fitted. A
    /// technique's before and after plays on the presenter's whole frame.
    var previewFillsFrame: Bool { plan != nil || technique != nil }

    private var loopName: String { plan != nil ? "template.\(id)" : id }

    /// Every recipe in browsing order: layouts, animated recipes, then
    /// editing techniques.
    static func all(
        templates: StyleTemplateCatalog = .bundled,
        blocks: BlockRecipeCatalog = .bundled,
        techniques: TechniqueCatalog = .bundled
    ) -> [StyleRecipe] {
        templates.featured.map { StyleRecipe(kind: .layout($0)) }
            + blocks.blocks.map { StyleRecipe(kind: .block($0)) }
            + techniques.techniques.map { StyleRecipe(kind: .technique($0)) }
    }
}
