import SwiftUI

/// What sits behind the video: the moving backgrounds first, then the still
/// ones as small swatches at this video's shape. A click puts a still one on
/// the main track, the same as Media's Backgrounds shelf, and a moving one
/// on at the playhead.
struct BackgroundRow: View {
    @ObservedObject var session: EditorSession
    let recipes: [StyleRecipe]

    private var aspect: Double {
        min(16.0 / 9.0, max(9.0 / 16.0, session.project.resolvedAspectRatio))
    }

    private var currentID: String? {
        session.project.background(ofClip: session.selectedBackgroundClipID)?.id
    }

    private static let height: CGFloat = 84

    var body: some View {
        StylesTabSection(
            category: .backgrounds, count: recipes.count + GradientCatalog.all.count,
            seeAll: { session.openStyleBrowser(on: .category(.backgrounds)) }
        ) {
            ForEach(recipes) { recipe in
                StyleTabRecipeCard(recipe: recipe, isChosen: false, height: Self.height, widths: 44...160) {
                    Task { await session.useRecipeAtPlayhead(recipe) }
                }
            }
            ForEach(GradientCatalog.all) { background in
                BackgroundTile(background: background, aspect: aspect, isCurrent: background.id == currentID) {
                    Task { await session.addBackgroundClip(background) }
                }
                .frame(width: Self.height * aspect)
            }
        }
        .disabled(session.isBusy)
    }
}
