import SwiftUI

/// What goes over the video, as tiles at each look's own shape, one height.
/// Hearted overlays come first, then the rest of the library in the
/// browser's order. A click never puts one on the video by itself: it opens
/// Chirpy with a line naming the look and the moment of the video it fits,
/// and a click on another adds a line for that one, so several can be
/// picked. A look the message already names is let go of by clicking it
/// again. One the editor cannot place yet opens in the browser.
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
                let picked = session.isPickedForChirpy(recipe.slashName)
                StyleTabRecipeCard(
                    recipe: recipe, isChosen: picked, height: 108, widths: 60...200,
                    tip: tip(for: recipe, picked: picked)
                ) {
                    if recipe.isPlaceable, case let .block(block) = recipe.kind {
                        session.pickOverlayForChirpy(block)
                    } else {
                        session.openStyleBrowser(on: .category(.overlays), picking: recipe.id)
                    }
                }
            }
        }
    }

    private func tip(for recipe: StyleRecipe, picked: Bool) -> String {
        guard recipe.isPlaceable else { return "Open /\(recipe.slashName) in the recipe browser" }
        return picked
            ? "Unpick /\(recipe.slashName). Lines you wrote or changed stay in the message"
            : "Ask Chirpy where /\(recipe.slashName) fits in your video"
    }
}
