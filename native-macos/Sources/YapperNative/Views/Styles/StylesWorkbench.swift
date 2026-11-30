import SwiftUI

/// The style library's ready-made looks, each drawn on this video. One tap
/// lays it over the whole video, the sentence under the playhead, or the
/// stretch already laid out there. Under the cards, the settings of the
/// stretch on screen. See `LayoutSpanInspector`.
struct StylesWorkbench: View {
    @ObservedObject var session: EditorSession
    /// Watched so the layout shown here changes as the playhead moves from
    /// one layout to another.
    @ObservedObject private var cursor: PlaybackCursor
    @State private var scope: StyleScope = .wholeVideo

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

    /// The scope and the template cards.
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
                InspectorSegmentedControl(
                    options: scopes.map { .init(value: $0, label: $0.label) },
                    selection: scopes.contains(scope) ? scope : .wholeVideo,
                    onSelect: { scope = $0 }
                )
                if let offer = offer {
                    Text("For \(StyleOfferLabel.range(offer))")
                        .font(.studioCaption)
                        .foregroundStyle(.secondary)
                    cards(offer)
                } else if scope == .sentence {
                    Text("Transcribe the video to put a look on one sentence.")
                        .font(.studioCaption)
                        .foregroundStyle(.secondary)
                }
            }
        }
    }

    private var header: some View {
        WorkbenchPaneHeader(
            title: "Styles",
            detail: "Click a look to use it. Or ask Chirpy, for example “split screen when I talk about pricing”."
        )
    }

    /// The stretch on screen, or the one picked on the timeline's layout lane.
    private var spanOnScreen: LayoutSpan? {
        session.focusedLayoutSpan
    }

    /// "This layout" only while one is on screen.
    private var scopes: [StyleScope] {
        spanOnScreen == nil ? [.wholeVideo, .sentence] : StyleScope.allCases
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
                            Task { await session.applyStyle(plan.id, to: offer) }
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

    /// The stretch a tap will cover.
    private var offer: StyleOffer? {
        let ids = StyleTemplateCatalog.bundled.templates.map(\.id)
        let anchor = { (time: Double) in
            TimelineAnchorInput(kind: .time, time: time, phrase: nil, occurrence: nil, eventID: nil, offset: nil)
        }
        switch scopes.contains(scope) ? scope : .wholeVideo {
        case .wholeVideo:
            return StyleOffer(at: nil, until: nil, start: 0, end: session.duration, templateIDs: ids)
        case .sentence:
            guard let sentence = StyleRange.sentence(at: session.currentTime, in: session.project) else { return nil }
            return StyleOffer(at: anchor(sentence.lowerBound), until: anchor(sentence.upperBound),
                              start: sentence.lowerBound, end: sentence.upperBound, templateIDs: ids)
        case .span:
            guard let span = spanOnScreen, let extent = session.project.timelineExtent(of: span) else { return nil }
            return StyleOffer(at: anchor(extent.lowerBound), until: anchor(extent.upperBound),
                              start: extent.lowerBound, end: extent.upperBound, templateIDs: ids)
        }
    }
}

/// How much of the video a tap in the Styles tab covers.
enum StyleScope: String, CaseIterable, Hashable {
    case wholeVideo
    case sentence
    /// The laid-out stretch under the playhead, to swap its template.
    case span

    var label: String {
        switch self {
        case .wholeVideo: "Whole video"
        case .sentence: "This sentence"
        case .span: "This layout"
        }
    }
}
