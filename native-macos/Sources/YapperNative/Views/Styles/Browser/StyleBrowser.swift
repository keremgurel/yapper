import SwiftUI

/// Every look in the style library on the creator's own video, over the
/// whole editor: shelves on the left, a grid that plays the look under the
/// pointer, and the picked one large on the right with the button that uses
/// it. The Styles tab's line of cards is for a quick swap; this is for
/// looking properly.
struct StyleBrowser: View {
    @ObservedObject var session: EditorSession
    @State private var filter = StyleBrowserFilter()
    @State private var pickedID: String?
    @StateObject private var hoverPreview = StylePreviewPlayer()
    @StateObject private var pickedPreview = StylePreviewPlayer()

    private let plans = StyleTemplateCatalog.bundled.templates
    private var shown: [StyleTemplatePlan] { filter.apply(to: plans) }
    private var picked: StyleTemplatePlan? { shown.first { $0.id == pickedID } }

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
                StyleBrowserRail(selection: $filter.category, counts: filter.counts(in: plans))
                Rectangle().fill(Color.studioLine).frame(width: 1)
                StyleBrowserGrid(
                    session: session, plans: shown, offer: offer, pickedID: pickedID,
                    hoverPreview: hoverPreview, query: filter.query,
                    clearSearch: { filter.query = "" },
                    pick: pick, use: use
                )
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                if let picked {
                    Rectangle().fill(Color.studioLine).frame(width: 1)
                    StyleBrowserDetail(session: session, plan: picked, offer: offer, preview: pickedPreview) {
                        use(picked.id)
                    }
                }
            }
        }
        .background(Color.editorBackground)
        .contentShape(Rectangle())
        .onAppear {
            session.pausePlayback()
            opened = session.styleOfferAtPlayhead(templateIDs: plans.map(\.id))
            // Open on the look already on screen, so the first thing seen is
            // where the creator is now.
            pickedID = session.focusedLayoutSpan?.templateID ?? plans.first?.id
        }
        .onDisappear {
            hoverPreview.stop()
            pickedPreview.stop()
        }
        .onChange(of: pickedID) { _, _ in hoverPreview.pause() }
    }

    private func pick(_ id: String) {
        pickedID = id
    }

    private func use(_ id: String) {
        Task {
            await session.applyStyleAtPlayhead(id)
            close()
        }
    }

    private func close() {
        session.isStyleBrowserOpen = false
    }
}
