import SwiftUI

/// Every look in the style library over the whole editor: shelves on the
/// left, a grid where every look plays at once, and the picked one large on
/// the right. Layouts play on the creator's own video there and can be used
/// straight away; animated recipes play their sample and can be hearted.
/// Every look's `/` name is on its card, because Chirpy is where looks are
/// used and changed.
struct StyleBrowser: View {
    @ObservedObject var session: EditorSession
    /// The look to open on when none is under the playhead. For snapshots.
    var openOn: String?
    @State private var filter = StyleBrowserFilter()
    @State private var pickedID: String?
    @StateObject private var pickedPreview = StylePreviewPlayer()
    @ObservedObject private var favorites = RecipeFavorites.shared

    private let recipes = StyleRecipe.all()
    private var shown: [StyleRecipe] { filter.apply(to: recipes, favorites: favorites.ids) }
    private var picked: StyleRecipe? { shown.first { $0.id == pickedID } }

    /// Where a look would go, worked out once when the browser opens: the
    /// playhead does not move while it is up.
    @State private var opened: StyleOffer?

    private var offer: StyleOffer {
        opened ?? StyleOffer(at: nil, until: nil, start: 0, end: session.duration, templateIDs: [])
    }

    var body: some View {
        VStack(spacing: 0) {
            StyleBrowserTopBar(query: $filter.query, count: shown.count, close: close)
            Divider().overlay(Color.studioLine)
            HStack(spacing: 0) {
                StyleBrowserRail(selection: $filter.selection, counts: filter.counts(in: recipes, favorites: favorites.ids))
                Rectangle().fill(Color.studioLine).frame(width: 1)
                StyleBrowserGrid(
                    recipes: shown, pickedID: pickedID, selection: filter.selection, query: filter.query,
                    clearSearch: { filter.query = "" },
                    pick: { pickedID = $0 }, use: use
                )
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                if let picked {
                    Rectangle().fill(Color.studioLine).frame(width: 1)
                    detail(picked)
                }
            }
        }
        .background(Color.editorBackground)
        .contentShape(Rectangle())
        .onAppear {
            session.pausePlayback()
            opened = session.styleOfferAtPlayhead(templateIDs: StyleTemplateCatalog.bundled.templates.map(\.id))
            // Open on the look already on screen, so the first thing seen is
            // where the creator is now.
            pickedID = session.focusedLayoutSpan?.templateID ?? openOn ?? recipes.first?.id
        }
        .onDisappear { pickedPreview.stop() }
    }

    @ViewBuilder
    private func detail(_ recipe: StyleRecipe) -> some View {
        switch recipe.kind {
        case let .layout(plan):
            StyleBrowserDetail(
                session: session, plan: plan, offer: offer, preview: pickedPreview,
                settings: settingsOnScreen(for: plan),
                use: {
                    // The picked look as it is at the press, not at this
                    // draw: Return reaches the button through a shortcut
                    // SwiftUI keeps from an earlier draw.
                    if let pickedID { use(pickedID) }
                },
                mention: { if let pickedID { mention(pickedID) } }
            )
        case let .block(block):
            BlockRecipeDetail(recipe: recipe, block: block)
        }
    }

    /// The look on screen keeps the switches Chirpy put it on with; any other
    /// look is shown as it comes.
    private func settingsOnScreen(for plan: StyleTemplatePlan) -> [String: String] {
        guard let span = session.focusedLayoutSpan, span.templateID == plan.id,
              let settings = span.templateSettings else { return plan.defaultSettings }
        return plan.defaultSettings.merging(settings) { _, kept in kept }
    }

    private func use(_ id: String) {
        guard recipes.first(where: { $0.id == id })?.isPlaceable == true else { return }
        Task {
            await session.applyStyleAtPlayhead(id)
            close()
        }
    }

    /// Closes the browser and starts a message to Chirpy with the look named.
    private func mention(_ id: String) {
        close()
        StudioWebCommands.shared.openAssistant(prompt: "/\(id) ")
    }

    private func close() {
        session.isStyleBrowserOpen = false
    }
}
