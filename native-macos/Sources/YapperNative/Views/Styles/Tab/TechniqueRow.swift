import SwiftUI

/// Editing techniques, as tiles playing each one's before and after. A click
/// never edits the video by itself: it opens Chirpy with a line naming the
/// technique and where it goes in the creator's video, and a click on another
/// adds a line for that one. Clicking a picked technique again lets go of it.
struct TechniqueRow: View {
    @ObservedObject var session: EditorSession
    let recipes: [StyleRecipe]
    @ObservedObject private var favorites = RecipeFavorites.shared

    var body: some View {
        StylesTabSection(category: .techniques, count: recipes.count, seeAll: {
            session.openStyleBrowser(on: .category(.techniques))
        }) {
            ForEach(favorites.favoritesFirst(recipes, id: \.id)) { recipe in
                if let technique = recipe.technique {
                    let picked = session.isPickedForChirpy(technique.slashName)
                    StyleTabRecipeCard(
                        recipe: recipe, isChosen: picked, height: 132, widths: 60...200,
                        tip: picked
                            ? "Unpick /\(technique.slashName). Lines you wrote or changed stay in the message"
                            : "Ask Chirpy to do /\(technique.slashName) on your video"
                    ) {
                        session.pickTechniqueForChirpy(technique)
                    }
                }
            }
        }
    }
}
