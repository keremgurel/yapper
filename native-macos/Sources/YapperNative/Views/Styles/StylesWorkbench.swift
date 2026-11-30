import SwiftUI

/// The style library's ready-made looks, each drawn on this video. A click
/// changes the style the pane is showing, or starts the look at the playhead
/// when there is none; its block on the timeline sets how long it runs. Under
/// the cards, the settings of the style on screen. See `LayoutSpanInspector`.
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
                if let span = spanOnScreen {
                    // Side by side when the pane is wide enough, so the
                    // settings are in view without scrolling past the cards.
                    ViewThatFits(in: .horizontal) {
                        HStack(alignment: .top, spacing: 20) {
                            picker.frame(width: 400, alignment: .topLeading)
                            Divider()
                            LayoutSpanInspector(session: session, span: span)
                                .frame(minWidth: 300, maxWidth: 460, alignment: .topLeading)
                        }
                        VStack(alignment: .leading, spacing: 20) {
                            picker
                            LayoutSpanInspector(session: session, span: span)
                        }
                    }
                } else {
                    picker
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
            detail: "Click a look to use it. Or ask Chirpy, for example “split screen when I talk about pricing”."
        ) {
            if !session.project.clips.isEmpty {
                Button { session.isStyleBrowserOpen = true } label: {
                    Label("Browse all", systemImage: "square.grid.2x2")
                }
                .buttonStyle(EditorSecondaryButtonStyle(size: .small))
            }
        }
    }

    /// The stretch on screen, or the one picked on the timeline's layout lane.
    private var spanOnScreen: LayoutSpan? {
        session.focusedLayoutSpan
    }

    /// The layouts on one line that scrolls sideways, each drawn on this
    /// video. One line, so the gallery stays the same height however many
    /// layouts there are and the layout being worked on is never pushed off
    /// the bottom of the pane.
    private func cards(_ offer: StyleOffer) -> some View {
        let onScreen = spanOnScreen?.templateID ?? "talking-head"
        return ScrollViewReader { proxy in
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(alignment: .top, spacing: 12) {
                    ForEach(StyleTemplateCatalog.bundled.templates, id: \.id) { plan in
                        StyleOfferCard(session: session, plan: plan, offer: offer, isChosen: plan.id == onScreen) {
                            Task { await session.applyStyleAtPlayhead(plan.id) }
                        }
                        .frame(width: Self.cardWidth)
                        .id(plan.id)
                    }
                }
                // Room for the selection ring, and for the last card to
                // clear the fade.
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
            .onAppear { proxy.scrollTo(onScreen, anchor: .center) }
            .onChange(of: onScreen) { _, id in
                withAnimation(.easeOut(duration: 0.15)) { proxy.scrollTo(id, anchor: .center) }
            }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel("Layouts")
    }

    private static let cardWidth: CGFloat = 104

    /// The stretch the cards are drawn on. A click works its own out, so
    /// this one going stale while the playhead moves only costs a card its
    /// picture being of a moment ago.
    private var offer: StyleOffer {
        let ids = StyleTemplateCatalog.bundled.templates.map(\.id)
        return session.styleOfferAtPlayhead(templateIDs: ids)
            ?? StyleOffer(at: nil, until: nil, start: 0, end: session.duration, templateIDs: ids)
    }
}
