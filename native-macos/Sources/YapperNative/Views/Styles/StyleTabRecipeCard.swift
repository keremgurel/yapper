import SwiftUI

/// A small playing card in the Styles tab: the look's loop and its name. A
/// click uses it at the playhead, the same as Use in the recipe browser.
struct StyleTabRecipeCard: View {
    let recipe: StyleRecipe
    let isChosen: Bool
    let use: () -> Void
    private let shape = RoundedRectangle(cornerRadius: 10, style: .continuous)

    var body: some View {
        Button(action: use) {
            VStack(alignment: .leading, spacing: 6) {
                ZStack {
                    Color.black
                    if let url = recipe.loopURL { RecipeLoopView(url: url) }
                }
                .aspectRatio(9.0 / 16.0, contentMode: .fit)
                .clipShape(shape)
                .overlay { shape.strokeBorder(Color.studioLineStrong, lineWidth: 1) }
                .overlay {
                    if isChosen { shape.inset(by: -3).strokeBorder(Color.studioAccent, lineWidth: 2) }
                }
                Text(recipe.name)
                    .font(isChosen ? .studioCaptionStrong : .studioCaption)
                    .foregroundStyle(isChosen ? Color.primary : Color.studioTextMuted)
                    .lineLimit(1)
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.studioPlain)
        .clickableCursor()
        .studioHoverTip("Use /\(recipe.slashName) at the playhead")
        .accessibilityLabel(recipe.name)
        .accessibilityHint(recipe.summary)
    }
}
