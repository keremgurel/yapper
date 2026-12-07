import SwiftUI

/// The style library's ready-made looks, each drawn on this video. A click
/// changes the style the pane is showing, or starts the look at the playhead
/// when there is none; its block on the timeline sets how long it runs. Under
/// the cards, the look on screen and a way to tell Chirpy what to change
/// (`StyleSpanChatPrompt`). Looks have no settings panel: they are recipes,
/// named in Chirpy with `/`, and changed in words.
struct StylesWorkbench: View {
    @ObservedObject var session: EditorSession
    /// Watched so the layout shown here changes as the playhead moves from
    /// one layout to another.
    @ObservedObject private var cursor: PlaybackCursor
    @ObservedObject private var favorites = RecipeFavorites.shared

    init(session: EditorSession) {
        self.session = session
        _cursor = ObservedObject(wrappedValue: session.playbackCursor)
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                header
                picker
                if let span = spanOnScreen {
                    Divider()
                    StyleSpanChatPrompt(session: session, span: span)
                }
                Spacer(minLength: 0)
            }
            .padding(InspectorMetrics.paneInset)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .inspectorPane(maxWidth: 660)
    }

    /// The template cards, and one line on where a click puts a look.
    @ViewBuilder private var picker: some View {
        if session.project.clips.isEmpty {
            WorkbenchEmptyState(
                glyph: WorkbenchTab.styles.glyph,
                title: "Nothing to style yet",
                detail: "Import a video to try a look on it."
            ) {
                ImportMediaButton(session: session)
            }
        } else {
            VStack(alignment: .leading, spacing: 14) {
                cards(offer)
                Text(spanOnScreen == nil
                    ? "A look starts at the playhead. Drag the edges of its block on the timeline to set where it plays."
                    : "Click another look to change this one. What is in its boxes stays.")
                    .font(.studioCaption)
                    .foregroundStyle(.secondary)
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
    }

    private var header: some View {
        WorkbenchPaneHeader(
            title: "Styles",
            detail: "Click a look to use it, or type / in Chirpy to name one, like “/half-and-half when I talk about pricing”."
        ) {
            if !session.project.clips.isEmpty {
                Button { session.isStyleBrowserOpen = true } label: {
                    Label("All recipes", systemImage: "square.grid.2x2")
                }
                .buttonStyle(EditorSecondaryButtonStyle(size: .small))
            }
        }
    }

    /// The stretch on screen, or the one picked on the timeline's layout lane.
    private var spanOnScreen: LayoutSpan? {
        session.focusedLayoutSpan
    }

    /// The featured layouts and the creator's favorites, each playing, on a
    /// line that scrolls sideways. A click uses the look at the playhead;
    /// every other look is in the recipe browser or named with / in Chirpy.
    private func cards(_ offer: StyleOffer) -> some View {
        let onScreen = spanOnScreen?.templateID ?? "talking-head"
        let layouts = StyleTemplateCatalog.bundled.featured.map { StyleRecipe(kind: .layout($0)) }
        let all = StyleRecipe.all()
        let hearted = favorites.ids.compactMap { id in all.first { $0.id == id && $0.isPlaceable } }
            .filter { recipe in !layouts.contains { $0.id == recipe.id } }
        return ScrollView(.horizontal, showsIndicators: false) {
            HStack(alignment: .top, spacing: 12) {
                ForEach(layouts + hearted) { recipe in
                    StyleTabRecipeCard(recipe: recipe, isChosen: recipe.id == onScreen) { use(recipe) }
                        .frame(width: Self.cardWidth)
                }
            }
            .padding(.vertical, 4)
            .padding(.leading, 4)
            .padding(.trailing, 32)
        }
        .padding(.leading, -4)
        .mask {
            HStack(spacing: 0) {
                Rectangle()
                LinearGradient(colors: [.black, .clear], startPoint: .leading, endPoint: .trailing)
                    .frame(width: 32)
            }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel("Layouts and favorites")
    }

    private func use(_ recipe: StyleRecipe) {
        Task {
            switch recipe.kind {
            case .layout:
                await session.applyStyleAtPlayhead(recipe.id)
            case .block:
                let placed = await session.performAppAction(StyleBlockPlaceInput(
                    styleID: recipe.id, at: .playhead, until: nil, content: nil, options: nil
                ))
                if placed.status != .applied { session.setStatus(placed.message) }
            }
        }
    }

    private static let cardWidth: CGFloat = 116

    /// The stretch the cards are drawn on. A click works its own out, so
    /// this one going stale while the playhead moves only costs a card its
    /// picture being of a moment ago.
    private var offer: StyleOffer {
        let ids = StyleTemplateCatalog.bundled.templates.map(\.id)
        return session.styleOfferAtPlayhead(templateIDs: ids)
            ?? StyleOffer(at: nil, until: nil, start: 0, end: session.duration, templateIDs: ids)
    }
}
