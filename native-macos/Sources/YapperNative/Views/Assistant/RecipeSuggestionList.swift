import SwiftUI

/// The looks a `/` is offering, walked with the arrow keys like the `@` list.
/// Each row says what the look does, so the list can be read without opening
/// the style browser.
struct RecipeSuggestionList: View {
    let recipes: [RecipeEntry]
    let active: Int
    let availableHeight: CGFloat
    let onPick: (RecipeEntry) -> Void
    let onHover: (Int) -> Void

    static let rowHeight: CGFloat = 44
    private static let padding: CGFloat = 5
    private static let maximumVisibleRows: CGFloat = 8

    private var height: CGFloat {
        let wanted = min(CGFloat(recipes.count), Self.maximumVisibleRows)
        let afforded = ((availableHeight - 2 * Self.padding) / Self.rowHeight).rounded(.down)
        return max(2, min(wanted, afforded)) * Self.rowHeight + 2 * Self.padding
    }

    var body: some View {
        ScrollViewReader { scroller in
            ScrollView {
                LazyVStack(spacing: 0) {
                    ForEach(Array(recipes.enumerated()), id: \.element.id) { index, recipe in
                        row(recipe, index: index).id(recipe.id)
                    }
                }
                .padding(Self.padding)
            }
            .scrollBounceBehavior(.basedOnSize)
            .frame(height: height)
            .onChange(of: active) { _, index in
                guard recipes.indices.contains(index) else { return }
                withAnimation(.easeOut(duration: 0.12)) { scroller.scrollTo(recipes[index].id) }
            }
        }
        .background(Color.raisedBackground)
        .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
        .overlay {
            RoundedRectangle(cornerRadius: 10, style: .continuous)
                .strokeBorder(Color.studioLineStrong, lineWidth: 1)
        }
        .shadow(color: .black.opacity(0.42), radius: 18, y: 8)
    }

    private func row(_ recipe: RecipeEntry, index: Int) -> some View {
        let isActive = index == active
        return Button {
            onPick(recipe)
        } label: {
            VStack(alignment: .leading, spacing: 2) {
                HStack(spacing: 8) {
                    Text("/" + recipe.id)
                        .font(.studioLabelStrong)
                        .foregroundStyle(Color.primary)
                    Text(recipe.name)
                        .font(.studioCaption)
                        .foregroundStyle(Color.studioTextMuted)
                    if RecipeFavorites.shared.contains(recipe.favoriteKey) {
                        Image(systemName: "heart.fill")
                            .font(.studioCaption)
                            .foregroundStyle(Color(red: 1, green: 0.36, blue: 0.42))
                            .accessibilityLabel("Favorite")
                    }
                    Spacer(minLength: 8)
                    if let shelf = recipe.shelf {
                        Text(shelf)
                            .font(.studioCaption)
                            .foregroundStyle(Color.studioTextMuted)
                    }
                }
                Text(recipe.summary)
                    .font(.studioCaption)
                    .foregroundStyle(Color.studioTextMuted)
                    .lineLimit(1)
                    .truncationMode(.tail)
            }
            .padding(.horizontal, 8)
            .frame(height: Self.rowHeight)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(isActive ? Color.studioSelectedFill : Color.clear)
            .clipShape(RoundedRectangle(cornerRadius: 6, style: .continuous))
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .help(recipe.summary)
        .onHover { if $0 { onHover(index) } }
    }
}
