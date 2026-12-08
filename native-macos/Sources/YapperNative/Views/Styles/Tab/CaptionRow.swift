import SwiftUI

/// How the words animate, as wide tiles that play the animation alone. The
/// editor cannot put a caption animation on its captions yet, so a click
/// opens it large in the recipe browser instead of doing nothing.
struct CaptionRow: View {
    @ObservedObject var session: EditorSession
    let recipes: [StyleRecipe]

    var body: some View {
        StylesTabSection(category: .captions, count: recipes.count, seeAll: {
            session.openStyleBrowser(on: .category(.captions))
        }) {
            ForEach(recipes) { recipe in
                StyleTabRecipeCard(
                    recipe: recipe, isChosen: false, height: 90, widths: 50...200,
                    tip: recipe.isPlaceable ? nil : "Open /\(recipe.slashName) in the recipe browser"
                ) {
                    if recipe.isPlaceable {
                        Task { await session.useRecipeAtPlayhead(recipe) }
                    } else {
                        session.openStyleBrowser(on: .category(.captions), picking: recipe.id)
                    }
                }
            }
        }
    }
}
