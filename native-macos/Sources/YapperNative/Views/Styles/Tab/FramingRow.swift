import SwiftUI

/// The ways of framing the creator, as tall cards that play the stand-in
/// presenter in each. A click lays the framing out at the playhead; the one
/// on screen is ringed.
struct FramingRow: View {
    @ObservedObject var session: EditorSession
    let recipes: [StyleRecipe]

    var body: some View {
        let onScreen = session.focusedLayoutSpan?.templateID ?? "talking-head"
        StylesTabSection(category: .framings, count: recipes.count, seeAll: {
            session.openStyleBrowser(on: .category(.framings))
        }) {
            ForEach(recipes) { recipe in
                StyleTabRecipeCard(recipe: recipe, isChosen: recipe.id == onScreen, height: 150) {
                    Task { await session.useRecipeAtPlayhead(recipe) }
                }
            }
        }
    }
}
