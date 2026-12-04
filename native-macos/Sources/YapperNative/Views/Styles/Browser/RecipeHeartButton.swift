import SwiftUI

/// Hearts a look. Favorites get their own shelf and come first in `/`.
struct RecipeHeartButton: View {
    let id: String
    var size: CGFloat = 28
    @ObservedObject private var favorites = RecipeFavorites.shared

    var body: some View {
        let isFavorite = favorites.contains(id)
        Button { favorites.toggle(id) } label: {
            Image(systemName: isFavorite ? "heart.fill" : "heart")
                .font(.system(size: size * 0.46, weight: .semibold))
                .foregroundStyle(isFavorite ? Color(red: 1, green: 0.36, blue: 0.42) : Color.white)
                .frame(width: size, height: size)
                .background(Circle().fill(Color.black.opacity(0.5)))
                .contentShape(Circle())
        }
        .buttonStyle(.studioPlain)
        .clickableCursor()
        .studioHoverTip(isFavorite ? "Remove from favorites" : "Add to favorites")
        .accessibilityLabel(isFavorite ? "Remove from favorites" : "Add to favorites")
    }
}
