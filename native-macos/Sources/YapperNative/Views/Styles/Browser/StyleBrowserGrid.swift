import SwiftUI

/// The looks the search and category leave, as a grid of playing cards
/// under the header, or a line saying there are none.
struct StyleBrowserGrid<Header: View>: View {
    let recipes: [StyleRecipe]
    let selected: Set<String>
    let selection: RecipeBrowse
    let query: String
    let clearSearch: () -> Void
    let toggleSelect: (String) -> Void
    let expand: (String) -> Void
    @ViewBuilder let header: () -> Header

    private let columns = [GridItem(.adaptive(minimum: 196, maximum: 250), spacing: 20, alignment: .top)]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 28) {
                header()
                if recipes.isEmpty {
                    empty
                } else {
                    LazyVGrid(columns: columns, alignment: .leading, spacing: 22) {
                        ForEach(recipes) { recipe in
                            StyleBrowserCard(
                                recipe: recipe, isSelected: selected.contains(recipe.id),
                                toggleSelect: { toggleSelect(recipe.id) }, expand: { expand(recipe.id) }
                            )
                        }
                    }
                }
            }
            .padding(.horizontal, 36)
            .padding(.top, 28)
            // Room for the selection bar to float over the last row.
            .padding(.bottom, 110)
        }
    }

    private var empty: some View {
        VStack(spacing: 10) {
            Text(emptyLine)
                .font(.studioBody)
                .foregroundStyle(Color.studioTextMuted)
                .multilineTextAlignment(.center)
            if !query.isEmpty {
                Button("Clear search", action: clearSearch)
                    .buttonStyle(EditorSecondaryButtonStyle(size: .small))
            }
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 80)
    }

    private var emptyLine: String {
        if !query.isEmpty { return "No look matches \u{201C}\(query)\u{201D}." }
        if selection == .favorites { return "Heart a look and it shows up here, and first when you type / in Chirpy." }
        return "No looks in this category yet."
    }
}
