import SwiftUI

/// A recipe's loop on the surface it reads best on: a framing fills its tile
/// with the presenter's frame, and anything else (an overlay, a caption, a
/// moving background) plays alone, fitted, on a plain dark stage, so it looks
/// like the thing that goes over the video rather than a video. The stage
/// stays dark in light mode too: these looks are drawn to sit over footage,
/// and white words on a light tray wash out.
struct RecipeLoopTile: View {
    let recipe: StyleRecipe

    var body: some View {
        ZStack {
            if recipe.previewFillsFrame { Color.black } else { Self.stage }
            if let url = recipe.loopURL {
                RecipeLoopView(url: url, fills: recipe.previewFillsFrame)
                    .id(url)
                    .padding(recipe.previewFillsFrame ? 0 : 8)
            }
        }
    }

    private static let stage = Color(white: 0.13)
}
