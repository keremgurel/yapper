import SwiftUI

/// A small playing card in the Styles tab: the look's loop at its own shape
/// and its name. A click runs `action`, which uses the look at the playhead,
/// or opens the browser on a look that cannot go on yet.
struct StyleTabRecipeCard: View {
    let recipe: StyleRecipe
    let isChosen: Bool
    /// The loop's height; its width follows the loop's shape.
    let height: CGFloat
    /// The narrowest and widest the loop may be drawn, so one very wide or
    /// very tall look does not take the row over.
    var widths: ClosedRange<CGFloat> = 60...240
    var tip: String?
    let action: () -> Void
    private let shape = RoundedRectangle(cornerRadius: 10, style: .continuous)

    private var width: CGFloat {
        min(widths.upperBound, max(widths.lowerBound, height * recipe.previewAspect))
    }

    var body: some View {
        Button(action: action) {
            VStack(alignment: .leading, spacing: 6) {
                RecipeLoopTile(recipe: recipe)
                    .frame(width: width, height: height)
                    .clipShape(shape)
                    .overlay { shape.strokeBorder(Color.studioLineStrong, lineWidth: 1) }
                    .overlay {
                        if isChosen { shape.inset(by: -3).strokeBorder(Color.studioAccent, lineWidth: 2) }
                    }
                Text(recipe.name)
                    .font(isChosen ? .studioCaptionStrong : .studioCaption)
                    .foregroundStyle(isChosen ? Color.primary : Color.studioTextMuted)
                    .lineLimit(1)
                    .frame(width: width, alignment: .leading)
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.studioPlain)
        .clickableCursor()
        .studioHoverTip(tip ?? "Use /\(recipe.slashName) at the playhead")
        .accessibilityLabel(recipe.name)
        .accessibilityHint(recipe.summary)
    }
}
