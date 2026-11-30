import SwiftUI

/// The looks the search and shelf leave, as a grid that fills the room it
/// is given, or a line saying the search found none.
struct StyleBrowserGrid: View {
    @ObservedObject var session: EditorSession
    let plans: [StyleTemplatePlan]
    let offer: StyleOffer
    let pickedID: String?
    let hoverPreview: StylePreviewPlayer
    let query: String
    let clearSearch: () -> Void
    let pick: (String) -> Void
    let use: (String) -> Void

    private let columns = [GridItem(.adaptive(minimum: 176, maximum: 260), spacing: 24, alignment: .top)]

    var body: some View {
        if plans.isEmpty {
            empty
        } else {
            ScrollView {
                LazyVGrid(columns: columns, alignment: .leading, spacing: 28) {
                    ForEach(plans, id: \.id) { plan in
                        StyleBrowserCard(
                            session: session, plan: plan, offer: offer, isPicked: plan.id == pickedID,
                            hoverPreview: hoverPreview,
                            pick: { pick(plan.id) }, use: { use(plan.id) }
                        )
                    }
                }
                .padding(24)
            }
        }
    }

    private var empty: some View {
        VStack(spacing: 10) {
            Text(query.isEmpty ? "No looks on this shelf yet." : "No look matches \u{201C}\(query)\u{201D}.")
                .font(.studioBody)
                .foregroundStyle(Color.studioTextMuted)
            if !query.isEmpty {
                Button("Clear search", action: clearSearch)
                    .buttonStyle(EditorSecondaryButtonStyle(size: .small))
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}
