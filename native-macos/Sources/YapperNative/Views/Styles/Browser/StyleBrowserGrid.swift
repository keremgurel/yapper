import SwiftUI

/// The looks the search and shelf leave, as a grid of playing cards that
/// fills the room it is given, or a line saying there are none.
struct StyleBrowserGrid: View {
    let recipes: [StyleRecipe]
    let pickedID: String?
    let selection: RecipeBrowse
    let query: String
    let clearSearch: () -> Void
    let pick: (String) -> Void
    let use: (String) -> Void

    private let columns = [GridItem(.adaptive(minimum: 176, maximum: 240), spacing: 24, alignment: .top)]

    var body: some View {
        if recipes.isEmpty {
            empty
        } else {
            ScrollView {
                LazyVGrid(columns: columns, alignment: .leading, spacing: 28) {
                    ForEach(recipes) { recipe in
                        StyleBrowserCard(
                            recipe: recipe, isPicked: recipe.id == pickedID,
                            pick: { pick(recipe.id) }, use: { use(recipe.id) }
                        )
                    }
                }
                .padding(24)
            }
        }
    }

    private var empty: some View {
        VStack(spacing: 10) {
            Text(emptyLine)
                .font(.studioBody)
                .foregroundStyle(Color.studioTextMuted)
            if !query.isEmpty {
                Button("Clear search", action: clearSearch)
                    .buttonStyle(EditorSecondaryButtonStyle(size: .small))
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private var emptyLine: String {
        if !query.isEmpty { return "No look matches \u{201C}\(query)\u{201D}." }
        if selection == .favorites { return "Heart a look and it shows up here, and first when you type / in Chirpy." }
        return "No looks on this shelf yet."
    }
}
