import SwiftUI

/// What goes over the video, as tiles at each look's own shape, one height.
/// Hearted overlays come first, then the rest of the library in the
/// browser's order. A click puts one on at the playhead; one the editor
/// cannot place yet opens in the browser.
struct OverlayRow: View {
    @ObservedObject var session: EditorSession
    let recipes: [StyleRecipe]
    @ObservedObject private var favorites = RecipeFavorites.shared

    private var ordered: [StyleRecipe] {
        let hearted = favorites.ids.compactMap { id in recipes.first { $0.id == id } }
        return hearted + recipes.filter { !favorites.ids.contains($0.id) }
    }

    var body: some View {
        StylesTabSection(category: .overlays, count: recipes.count, seeAll: {
            session.openStyleBrowser(on: .category(.overlays))
        }) {
            ForEach(ordered) { recipe in
                StyleTabRecipeCard(
                    recipe: recipe, isChosen: false, height: 104, widths: 72...190,
                    tip: recipe.isPlaceable ? nil : "Open /\(recipe.slashName) in the recipe browser"
                ) {
                    if recipe.isPlaceable {
                        Task { await session.useRecipeAtPlayhead(recipe) }
                    } else {
                        session.openStyleBrowser(on: .category(.overlays), picking: recipe.id)
                    }
                }
            }
        }
    }
}
