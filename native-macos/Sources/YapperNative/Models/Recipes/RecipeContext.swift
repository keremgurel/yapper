import Foundation

/// What Chirpy is told about each look named with a slash in the
/// conversation: enough to apply it by id and to know which of its switches
/// it can set, so "like /face-bubble but on the left" is one call.
struct RecipeContext: Encodable, Equatable {
    struct Switch: Encodable, Equatable {
        let id: String
        let label: String
        let values: [String]
        let `default`: String
    }

    let id: String
    let name: String
    let summary: String
    let shelf: String?
    let switches: [Switch]

    init(_ recipe: StyleTemplatePlan) {
        id = recipe.id
        name = recipe.name
        summary = recipe.summary
        shelf = recipe.category?.label
        switches = (recipe.options ?? []).map {
            Switch(id: $0.id, label: $0.label, values: $0.choices.map(\.value), default: $0.default)
        }
    }

    /// The looks named anywhere in what the creator has said so far, first named first.
    static func named(in messages: [String], catalog: StyleTemplateCatalog) -> [RecipeContext] {
        var seen = Set<String>()
        return messages
            .flatMap { RecipeSlash.named(in: $0, recipes: catalog.templates) }
            .filter { seen.insert($0.id).inserted }
            .map(RecipeContext.init)
    }
}
