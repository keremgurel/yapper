import Foundation

/// What Chirpy is told about each look named with a slash in the
/// conversation: enough to apply it by id and to know which of its switches
/// it can set, so "like /face-bubble but on the left" is one call.
///
/// A template is applied with `editor.styles.apply`. A block is placed on
/// words with `editor.styles.placeBlock`, and lists the fields it shows
/// (`fields`) so Chirpy can fill them from what the creator said. A
/// technique has no single action: it carries its steps, rules and what to
/// read in the take (`technique`), and Chirpy does the steps.
struct RecipeContext: Encodable, Equatable {
    struct Switch: Encodable, Equatable {
        let id: String
        let label: String
        let values: [String]
        let `default`: String
    }

    struct Field: Encodable, Equatable {
        let id: String
        let label: String
        let help: String?
        let maxLength: Int?
        /// For a field that takes one of a few values, like Versus's winner,
        /// the values it takes, so Chirpy never writes a side's title there.
        let choices: [String]?
    }

    let id: String
    let name: String
    let summary: String
    let shelf: String?
    /// The action that applies it. None for a technique, which is steps.
    let action: String?
    /// For a block, the id `editor.styles.placeBlock` takes.
    let styleID: String?
    let switches: [Switch]
    let fields: [Field]?
    /// For a block, every setting it has, colours and sizes included, so
    /// "/card-stack but gold" is one call.
    let settings: [HostedBlockSettingContext]?
    /// For a technique, how it is done.
    let technique: TechniqueContext?

    init(_ recipe: StyleTemplatePlan) {
        id = recipe.id
        name = recipe.name
        summary = recipe.summary
        shelf = recipe.category?.label
        action = AppActionID.styleApply.rawValue
        styleID = nil
        switches = (recipe.options ?? []).map {
            Switch(id: $0.id, label: $0.label, values: $0.choices.map(\.value), default: $0.default)
        }
        fields = nil
        settings = nil
        technique = nil
    }

    init(_ block: HostedBlockSpec) {
        id = block.shortID
        name = block.name
        summary = block.summary
        shelf = block.categoryLabel
        action = AppActionID.styleBlockPlace.rawValue
        styleID = block.id
        // Only settings with a handful of values; lengths and colours are
        // still options the planner may send, they are just not offered.
        switches = block.options.compactMap { option in
            switch option.kind {
            case .enum:
                return Switch(id: option.id, label: option.label, values: (option.choices ?? []).map(\.value),
                              default: option.default.label)
            case .boolean:
                return Switch(id: option.id, label: option.label, values: ["true", "false"],
                              default: option.default == .flag(true) ? "true" : "false")
            default:
                return nil
            }
        }
        fields = block.content.map {
            Field(id: $0.id, label: $0.label, help: $0.help, maxLength: $0.maxLength, choices: $0.choices?.map(\.value))
        }
        settings = block.options.map(HostedBlockSettingContext.init)
        technique = nil
    }

    init(_ technique: TechniqueRecipe) {
        id = technique.slashName
        name = technique.name
        summary = technique.summary
        shelf = RecipeCategory.techniques.label
        action = nil
        styleID = nil
        switches = []
        fields = nil
        settings = nil
        self.technique = TechniqueContext(technique)
    }

    /// The looks named anywhere in what the creator has said so far, first named first.
    static func named(
        in messages: [String],
        catalog: StyleTemplateCatalog,
        blocks: HostedBlockCatalog = .bundled,
        techniques: TechniqueCatalog = .bundled
    ) -> [RecipeContext] {
        let library = RecipeEntry.library(templates: catalog, blocks: blocks, techniques: techniques)
        var seen = Set<String>()
        return messages
            .flatMap { RecipeSlash.named(in: $0, recipes: library) }
            .filter { seen.insert($0.id).inserted }
            .compactMap { entry in
                switch entry.kind {
                case .template: catalog.template(entry.id).map(RecipeContext.init)
                case let .block(styleID): blocks.block(styleID).map(RecipeContext.init)
                case let .technique(techniqueID): techniques.technique(techniqueID).map(RecipeContext.init)
                }
            }
    }
}
