import SwiftUI

/// A recipe's loop filling its tile. A framing's loop is the presenter's
/// frame; every other look's loop is the look alone, staged on a dark lit
/// backdrop baked into the video, at its own shape. Until the first frame
/// arrives the tile shows the backdrop's base colour, so nothing flashes.
struct RecipeLoopTile: View {
    let recipe: StyleRecipe

    var body: some View {
        ZStack {
            recipe.previewFillsFrame ? Color.black : Self.stageBase
            if let url = recipe.loopURL {
                RecipeLoopView(url: url).id(url)
            }
        }
    }

    /// The base of the backdrop the loops are rendered on
    /// (`style-runner/src/PreviewStage.tsx`).
    static let stageBase = Color(red: 12 / 255, green: 12 / 255, blue: 14 / 255)
}
