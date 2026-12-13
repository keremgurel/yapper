import SwiftUI

/// The style library by category (framings, captions, overlays, backgrounds
/// and editing techniques), each a row of recipes that play. A click puts a look on at
/// the playhead; its block on the timeline sets how long it runs. Under the
/// rows, the framing on screen and a way to tell Chirpy what to change
/// (`StyleSpanChatPrompt`). Looks have no settings panel: they are recipes,
/// named in Chirpy with `/`, and changed in words.
struct StylesWorkbench: View {
    @ObservedObject var session: EditorSession
    /// Watched so the layout shown here changes as the playhead moves from
    /// one layout to another.
    @ObservedObject private var cursor: PlaybackCursor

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

    /// A row per category, then one line on where a click puts a look.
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
            let all = StyleRecipe.all()
            let inCategory = { (category: RecipeCategory) in all.filter { $0.shelf.category == category } }
            VStack(alignment: .leading, spacing: 22) {
                FramingRow(session: session, recipes: inCategory(.framings))
                CaptionRow(session: session, recipes: inCategory(.captions))
                OverlayRow(session: session, recipes: inCategory(.overlays))
                BackgroundRow(session: session, recipes: inCategory(.backgrounds))
                TechniqueRow(session: session, recipes: inCategory(.techniques))
                Text(spanOnScreen == nil
                    ? "Framings, captions and backgrounds start at the playhead. An overlay or a technique opens Chirpy with a line saying where it goes in your video, for you to change and send."
                    : "Click another framing to change this one. What is in its boxes stays.")
                    .font(.studioCaption)
                    .foregroundStyle(.secondary)
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
    }

    private var header: some View {
        WorkbenchPaneHeader(
            title: "Styles",
            detail: "Click a framing, caption or background to use it. Click overlays or techniques and Chirpy suggests where each goes in your video, or type / in Chirpy to name one."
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
}
