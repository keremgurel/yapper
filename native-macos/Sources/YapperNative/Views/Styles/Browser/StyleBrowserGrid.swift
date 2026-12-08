import SwiftUI

/// The looks the search and category leave, as a grid of playing cards
/// under the header, then the still backgrounds when Backgrounds is open, or
/// a line saying there are none.
struct StyleBrowserGrid<Header: View>: View {
    let recipes: [StyleRecipe]
    let backgrounds: [GradientBackground]
    /// Width over height of a background swatch: this video's shape.
    let backgroundAspect: Double
    let pickedID: String?
    let selected: Set<String>
    let selection: RecipeBrowse
    let query: String
    let clearSearch: () -> Void
    let pick: (String) -> Void
    let use: (String) -> Void
    let toggleSelect: (String) -> Void
    @ViewBuilder let header: () -> Header

    private let columns = [GridItem(.adaptive(minimum: 196, maximum: 250), spacing: 20, alignment: .top)]
    private let swatchColumns = [GridItem(.adaptive(minimum: 120, maximum: 160), spacing: 16, alignment: .top)]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 28) {
                header()
                if recipes.isEmpty && backgrounds.isEmpty {
                    empty
                } else {
                    if !recipes.isEmpty {
                        LazyVGrid(columns: columns, alignment: .leading, spacing: 22) {
                            ForEach(recipes) { recipe in
                                StyleBrowserCard(
                                    recipe: recipe, isPicked: recipe.id == pickedID,
                                    isSelected: selected.contains(recipe.id),
                                    pick: { pick(recipe.id) }, use: { use(recipe.id) },
                                    toggleSelect: { toggleSelect(recipe.id) }
                                )
                                .equatable()
                            }
                        }
                    }
                    if !backgrounds.isEmpty { stills }
                }
            }
            .padding(.horizontal, 36)
            .padding(.top, 28)
            // Room for the selection bar to float over the last row.
            .padding(.bottom, 110)
        }
    }

    private var stills: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("Still backgrounds")
                .font(.studioLabelStrong)
                .foregroundStyle(Color.studioTextMuted)
            LazyVGrid(columns: swatchColumns, alignment: .leading, spacing: 18) {
                ForEach(backgrounds) { background in
                    let id = StyleBrowserPick.backgroundID(background)
                    StyleBrowserBackgroundCard(
                        background: background, aspect: backgroundAspect, isPicked: id == pickedID,
                        pick: { pick(id) }, use: { use(id) }
                    )
                    .equatable()
                }
            }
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
