import Foundation

/// What the browser's side preview is showing: a recipe by its id, or a still
/// background by its id behind a prefix no recipe id starts with.
enum StyleBrowserPick: Equatable {
    case recipe(StyleRecipe)
    case background(GradientBackground)

    private static let backgroundPrefix = "background:"

    static func backgroundID(_ background: GradientBackground) -> String {
        backgroundPrefix + background.id
    }

    /// The pick an id names, or `nil` when it names nothing this build has.
    static func resolve(_ id: String?, recipes: [StyleRecipe]) -> StyleBrowserPick? {
        guard let id else { return nil }
        if id.hasPrefix(backgroundPrefix) {
            return GradientCatalog.background(id: String(id.dropFirst(backgroundPrefix.count))).map(Self.background)
        }
        return recipes.first { $0.id == id }.map(Self.recipe)
    }
}
