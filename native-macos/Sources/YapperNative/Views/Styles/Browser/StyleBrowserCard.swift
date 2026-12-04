import SwiftUI

/// One look in the browser's grid, always playing: its loop on the stand-in
/// presenter, a heart, its `/` name and one line on what it is for. A click
/// picks it, a double click uses it when the editor can lay it out.
struct StyleBrowserCard: View {
    let recipe: StyleRecipe
    let isPicked: Bool
    let pick: () -> Void
    let use: () -> Void

    @State private var isHovering = false
    @ObservedObject private var favorites = RecipeFavorites.shared
    private let shape = RoundedRectangle(cornerRadius: 10, style: .continuous)

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            ZStack {
                Color.black
                if let url = recipe.loopURL { RecipeLoopView(url: url) }
            }
            .aspectRatio(9.0 / 16.0, contentMode: .fit)
            .clipShape(shape)
            .overlay { shape.strokeBorder(Color.studioLineStrong, lineWidth: 1) }
            .overlay {
                if isPicked { shape.inset(by: -3).strokeBorder(Color.studioAccent, lineWidth: 2) }
            }
            .overlay(alignment: .topTrailing) {
                RecipeHeartButton(id: recipe.id)
                    .padding(8)
                    .opacity(isHovering || favorites.contains(recipe.id) ? 1 : 0)
            }
            VStack(alignment: .leading, spacing: 3) {
                Text(recipe.name)
                    .font(.studioBodyStrong)
                    .foregroundStyle(isPicked || isHovering ? Color.primary : Color.primary.opacity(0.85))
                Text("/" + recipe.slashName)
                    .font(.studioCaption)
                    .foregroundStyle(Color.studioTextMuted)
                Text(recipe.summary)
                    .font(.studioCaption)
                    .foregroundStyle(Color.studioTextMuted)
                    .lineLimit(2)
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
        .contentShape(Rectangle())
        .onTapGesture(count: 2) { if recipe.isPlaceable { use() } }
        .onTapGesture(perform: pick)
        .onHover { isHovering = $0 }
        .clickableCursor()
        .accessibilityElement(children: .contain)
        .accessibilityLabel(recipe.name)
        .accessibilityHint(recipe.summary)
        .accessibilityAddTraits(isPicked ? [.isButton, .isSelected] : .isButton)
    }
}
