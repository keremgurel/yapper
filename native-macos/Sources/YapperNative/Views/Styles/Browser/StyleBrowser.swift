import SwiftUI

/// Every look Yapper can make, over the whole editor, laid out like a shot
/// gallery: categories on the left, a header with search, a grid where every
/// look plays at once, and the picked look large on the right. A click picks
/// a look for that side preview, a double click or Use puts it on, and looks
/// can be selected and copied as `/names` for Chirpy or hearted. Changing a
/// look is a sentence to Chirpy, never a control here.
struct StyleBrowser: View {
    @ObservedObject var session: EditorSession
    /// The look to have picked when the browser appears. For snapshots.
    var openOn: String?
    @State private var filter = StyleBrowserFilter()
    @State private var pickedID: String?
    @State private var selected: [String] = []
    @StateObject private var pickedPreview = StylePreviewPlayer()
    @ObservedObject private var favorites = RecipeFavorites.shared

    private let recipes = StyleRecipe.all()
    private var shown: [StyleRecipe] { filter.apply(to: recipes, favorites: favorites.ids) }
    private var shownBackgrounds: [GradientBackground] { filter.apply(to: GradientCatalog.all) }
    private var shownIDs: [String] { shown.map(\.id) + shownBackgrounds.map(StyleBrowserPick.backgroundID) }
    private var picked: StyleBrowserPick? { StyleBrowserPick.resolve(pickedID, recipes: recipes) }

    /// Where a layout would go, worked out once when the browser opens: the
    /// playhead does not move while it is up.
    @State private var opened: StyleOffer?

    private var offer: StyleOffer {
        opened ?? StyleOffer(at: nil, until: nil, start: 0, end: session.duration, templateIDs: [])
    }

    private var backgroundAspect: Double {
        min(16.0 / 9.0, max(9.0 / 16.0, session.project.resolvedAspectRatio))
    }

    var body: some View {
        ZStack(alignment: .bottom) {
            HStack(spacing: 0) {
                StyleBrowserRail(
                    selection: $filter.selection, filter: filter, recipes: recipes, favoriteIDs: favorites.ids
                )
                .equatable()
                Rectangle().fill(Color.studioLine).frame(width: 1)
                StyleBrowserGrid(
                    recipes: shown, backgrounds: shownBackgrounds, backgroundAspect: backgroundAspect,
                    pickedID: pickedID, selected: Set(selected), selection: filter.selection, query: filter.query,
                    clearSearch: { filter.query = "" }, pick: { pickedID = $0 }, use: use, toggleSelect: toggleSelect
                ) {
                    StyleBrowserHeader(query: $filter.query, lookCount: recipes.count,
                                       favoriteCount: favorites.ids.count, close: close)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                if let picked {
                    Rectangle().fill(Color.studioLine).frame(width: 1)
                    detail(picked)
                }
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
        }
        .animation(.easeOut(duration: 0.16), value: selected.isEmpty)
        .background(Color.editorBackground)
        .contentShape(Rectangle())
        .onAppear(perform: start)
        .onDisappear { pickedPreview.stop() }
        // A search or category that hides the picked look moves the preview
        // to the first look left, so it never shows something not in the grid.
        .onChange(of: filter) { _, _ in
            if let pickedID, shownIDs.contains(pickedID) { return }
            pickedID = shownIDs.first
        }
    }

    private func start() {
        session.pausePlayback()
        opened = session.styleOfferAtPlayhead(templateIDs: StyleTemplateCatalog.bundled.templates.map(\.id))
        let request = session.styleBrowserStart
        session.styleBrowserStart = nil
        if let browse = request?.browse { filter.selection = browse }
        // Open on what was asked for, else the look already on screen, so
        // the first thing seen is where the creator is now.
        let wanted = [request?.pick, openOn, session.focusedLayoutSpan?.templateID]
            .compactMap { $0 }
            .first { shownIDs.contains($0) }
        pickedID = wanted ?? shownIDs.first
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
    private func detail(_ pick: StyleBrowserPick) -> some View {
        switch pick {
        case let .recipe(recipe):
            switch recipe.kind {
            case let .layout(plan):
                StyleBrowserDetail(
                    session: session, plan: plan, offer: offer, preview: pickedPreview,
                    settings: settingsOnScreen(for: plan),
                    use: usePicked,
                    mention: { mention([recipe]) }
                )
            case let .block(block):
                BlockRecipeDetail(recipe: recipe, block: block, use: usePicked, mention: { mention([recipe]) })
            case let .technique(technique):
                TechniqueRecipeDetail(recipe: recipe, technique: technique, use: usePicked)
            }
        case let .background(background):
            BackgroundDetail(session: session, background: background, use: usePicked)
        }
    }

    /// The picked look as it is at the press, not at the draw the button came
    /// from: Return reaches the button through a shortcut SwiftUI keeps from
    /// an earlier draw, and that one would use the look picked before.
    private func usePicked() {
        if let pickedID { use(pickedID) }
    }

    /// The look on screen keeps the switches Chirpy put it on with; any other
    /// look is shown as it comes.
    private func settingsOnScreen(for plan: StyleTemplatePlan) -> [String: String] {
        guard let span = session.focusedLayoutSpan, span.templateID == plan.id,
              let settings = span.templateSettings else { return plan.defaultSettings }
        return plan.defaultSettings.merging(settings) { _, kept in kept }
    }

    private func use(_ id: String) {
        guard let pick = StyleBrowserPick.resolve(id, recipes: recipes) else { return }
        Task {
            switch pick {
            case let .recipe(recipe):
                guard recipe.isPlaceable else { return }
                await session.useRecipeAtPlayhead(recipe)
            case let .background(background):
                await session.addBackgroundClip(background)
            }
            close()
        }
    }

    /// Closes the browser and starts a message to Chirpy with the looks named.
    /// Overlays and techniques get a line each naming where in the video they
    /// go; anything else is named as it is, for the creator to finish.
    private func mention(_ recipes: [StyleRecipe]) {
        let overlays = recipes.compactMap(\.overlay)
        let techniques = recipes.compactMap(\.technique)
        let rest = recipes.filter { $0.overlay == nil && $0.technique == nil }
        close()
        if !techniques.isEmpty { session.askChirpy(aboutTechniques: techniques) }
        if overlays.isEmpty, !techniques.isEmpty {
            if !rest.isEmpty { session.askChirpy(about: [], alsoNaming: RecipeClipboard.text(rest)) }
        } else if overlays.isEmpty {
            StudioWebCommands.shared.openAssistant(prompt: RecipeClipboard.text(rest) + " ")
        } else {
            session.askChirpy(about: overlays, alsoNaming: rest.isEmpty ? nil : RecipeClipboard.text(rest))
        }
    }

    private func close() {
        session.isStyleBrowserOpen = false
    }
}
