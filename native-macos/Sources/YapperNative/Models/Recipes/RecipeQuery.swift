import Foundation

/// The `/` being typed right now, and the looks it is offering. The recipe
/// twin of `MentionQuery`.
struct RecipeQuery {
    let span: RecipeSlash.Span?
    let recipes: [StyleTemplatePlan]

    var isActive: Bool { !recipes.isEmpty }

    init(text: String, caret: Int, in library: [StyleTemplatePlan], isDismissed: Bool) {
        guard !isDismissed, let span = RecipeSlash.slash(in: text, caret: caret) else {
            self.span = nil
            recipes = []
            return
        }
        self.span = span
        recipes = RecipeSlash.suggestions(library, query: span.query)
    }

    /// The text and caret after taking `recipe`, or nothing when there is no slash to replace.
    func accepting(_ recipe: StyleTemplatePlan, in text: String) -> (text: String, caret: Int)? {
        guard let span else { return nil }
        let result = RecipeSlash.applying(recipe.id, to: text, span: span)
        return (result.value, result.caret)
    }
}
