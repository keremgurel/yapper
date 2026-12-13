import Foundation

extension EditorSession {
    /// Uses a recipe: a framing lays out the stretch at the playhead and a
    /// caption look goes on there. An overlay is never dropped at the
    /// playhead with sample words; it opens Chirpy with a line naming the
    /// moment it fits (`askChirpy`), and so does a technique. A look the
    /// editor cannot place yet does nothing.
    func useRecipeAtPlayhead(_ recipe: StyleRecipe) async {
        guard recipe.isPlaceable else { return }
        switch recipe.kind {
        case .layout:
            await applyStyleAtPlayhead(recipe.id)
        case let .technique(technique):
            askChirpy(aboutTechniques: [technique])
        case let .block(block) where block.cue != nil:
            // An overlay goes on a moment of the video, which Chirpy finds.
            askChirpy(about: [block])
        case .block:
            let placed = await performAppAction(StyleBlockPlaceInput(
                styleID: recipe.id, at: .playhead, until: nil, content: nil, options: nil
            ))
            if placed.status != .applied { setStatus(placed.message) }
        }
    }

    /// Opens the recipe browser on a part of the rail, with a look picked.
    func openStyleBrowser(on browse: RecipeBrowse, picking id: String? = nil) {
        styleBrowserStart = StyleBrowserStart(browse: browse, pick: id)
        isStyleBrowserOpen = true
    }
}
