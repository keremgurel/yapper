import Foundation

extension EditorSession {
    /// Puts a recipe on at the playhead as it comes: a framing lays out the
    /// stretch there, an animated look goes on with its sample words, which
    /// the creator changes by saying so in Chirpy. A look the editor cannot
    /// place yet does nothing.
    func useRecipeAtPlayhead(_ recipe: StyleRecipe) async {
        guard recipe.isPlaceable else { return }
        switch recipe.kind {
        case .layout:
            await applyStyleAtPlayhead(recipe.id)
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
