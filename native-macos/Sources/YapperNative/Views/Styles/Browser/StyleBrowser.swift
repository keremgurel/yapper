import SwiftUI

/// Every look Yapper can make, over the whole editor, laid out like a shot
/// gallery: categories on the left, a header with search, and a grid where
/// every look plays at once. Looks are selected and copied as `/names` for
/// Chirpy, hearted, or opened large to use one straight away. Changing a look
/// is a sentence to Chirpy, never a control here.
struct StyleBrowser: View {
    @ObservedObject var session: EditorSession
    /// The look to open large when the browser appears. For snapshots.
    var openOn: String?
    @State private var filter = StyleBrowserFilter()
    @State private var selected: [String] = []
    @State private var expandedID: String?
    @StateObject private var expandedPreview = StylePreviewPlayer()
    @ObservedObject private var favorites = RecipeFavorites.shared

    private let recipes = StyleRecipe.all()
    private var shown: [StyleRecipe] { filter.apply(to: recipes, favorites: favorites.ids) }
    private var expanded: StyleRecipe? { recipes.first { $0.id == expandedID } }

    /// Where a layout would go, worked out once when the browser opens: the
    /// playhead does not move while it is up.
    @State private var opened: StyleOffer?

    private var offer: StyleOffer {
        opened ?? StyleOffer(at: nil, until: nil, start: 0, end: session.duration, templateIDs: [])
    }

    var body: some View {
        ZStack(alignment: .bottom) {
            HStack(spacing: 0) {
                StyleBrowserRail(selection: $filter.selection, counts: filter.counts(in: recipes, favorites: favorites.ids))
                Rectangle().fill(Color.studioLine).frame(width: 1)
                StyleBrowserGrid(
                    recipes: shown, selected: Set(selected), selection: filter.selection, query: filter.query,
                    clearSearch: { filter.query = "" }, toggleSelect: toggleSelect, expand: { expandedID = $0 }
                ) {
                    StyleBrowserHeader(query: $filter.query, lookCount: recipes.count,
                                       favoriteCount: favorites.ids.count, close: close)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
            }
            if !selected.isEmpty {
                RecipeSelectionBar(
                    count: selected.count,
                    copy: { RecipeClipboard.copy(selectedRecipes) },
                    useInChirpy: { mention(selectedRecipes) },
                    clear: { selected = [] }
                )
                .padding(.bottom, 28)
                .transition(.move(edge: .bottom).combined(with: .opacity))
            }
            if let expanded {
                RecipeExpandedView(close: { expandedID = nil }) { detail(expanded) }
            }
        }
        .animation(.easeOut(duration: 0.16), value: selected.isEmpty)
        .animation(.easeOut(duration: 0.16), value: expandedID)
        .background(Color.editorBackground)
        .contentShape(Rectangle())
        .onAppear {
            session.pausePlayback()
            opened = session.styleOfferAtPlayhead(templateIDs: StyleTemplateCatalog.bundled.templates.map(\.id))
            expandedID = openOn
        }
        .onDisappear { expandedPreview.stop() }
    }

    /// Selected looks in the order they were picked, so "/a /b" reads the way
    /// the creator chose them.
    private var selectedRecipes: [StyleRecipe] {
        selected.compactMap { id in recipes.first { $0.id == id } }
    }

    private func toggleSelect(_ id: String) {
        if let index = selected.firstIndex(of: id) { selected.remove(at: index) } else { selected.append(id) }
    }

    @ViewBuilder
    private func detail(_ recipe: StyleRecipe) -> some View {
        switch recipe.kind {
        case let .layout(plan):
            StyleBrowserDetail(
                session: session, plan: plan, offer: offer, preview: expandedPreview,
                settings: settingsOnScreen(for: plan),
                use: { use(recipe) },
                mention: { mention([recipe]) }
            )
        case let .block(block):
            BlockRecipeDetail(recipe: recipe, block: block, use: { use(recipe) }, mention: { mention([recipe]) })
        }
    }

    /// The look on screen keeps the switches Chirpy put it on with; any other
    /// look is shown as it comes.
    private func settingsOnScreen(for plan: StyleTemplatePlan) -> [String: String] {
        guard let span = session.focusedLayoutSpan, span.templateID == plan.id,
              let settings = span.templateSettings else { return plan.defaultSettings }
        return plan.defaultSettings.merging(settings) { _, kept in kept }
    }

    private func use(_ recipe: StyleRecipe) {
        guard recipe.isPlaceable else { return }
        Task {
            switch recipe.kind {
            case .layout:
                await session.applyStyleAtPlayhead(recipe.id)
            case .block:
                // As it comes, at the playhead, with the sample words; the
                // creator changes the words by saying so in Chirpy.
                let placed = await session.performAppAction(StyleBlockPlaceInput(
                    styleID: recipe.id, at: .playhead, until: nil, content: nil, options: nil
                ))
                if placed.status != .applied { session.setStatus(placed.message) }
            }
            close()
        }
    }

    /// Closes the browser and starts a message to Chirpy with the looks named.
    private func mention(_ recipes: [StyleRecipe]) {
        let names = RecipeClipboard.text(recipes)
        close()
        StudioWebCommands.shared.openAssistant(prompt: names + " ")
    }

    private func close() {
        session.isStyleBrowserOpen = false
    }
}
