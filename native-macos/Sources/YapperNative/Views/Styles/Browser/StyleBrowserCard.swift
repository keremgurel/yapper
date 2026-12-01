import SwiftUI

/// One look in the browser's grid: a large still on the creator's own video
/// that plays while the pointer is on it. A click picks it, a double click
/// uses it.
struct StyleBrowserCard: View {
    @ObservedObject var session: EditorSession
    let plan: StyleTemplatePlan
    let offer: StyleOffer
    let isPicked: Bool
    let hoverPreview: StylePreviewPlayer
    let pick: () -> Void
    let use: () -> Void

    @State private var still: CGImage?
    @State private var stillCaption: ProjectCaptionCue?
    @State private var isHovering = false

    private let shape = RoundedRectangle(cornerRadius: 10, style: .continuous)

    /// The video's own shape, kept between a tall phone frame and a wide one.
    private var aspect: Double {
        min(16.0 / 9.0, max(9.0 / 16.0, session.project.resolvedAspectRatio))
    }

    private var stillKey: String { Self.stillKey(plan, offer: offer, project: session.project) }

    /// The key a card's still is remembered by, so the large preview can
    /// show the same still while its video loads.
    static func stillKey(_ plan: StyleTemplatePlan, offer: StyleOffer, project: EditorProject) -> String {
        let aspect = min(16.0 / 9.0, max(9.0 / 16.0, project.resolvedAspectRatio))
        return "browser-\(plan.id)-\(offer.start)-\(offer.end)-\(aspect)-\(project.clips.map(\.id.uuidString).joined())"
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            StyleLivePreview(
                preview: hoverPreview, planID: plan.id,
                still: still ?? StyleThumbnailRenderer.remembered(stillKey), stillCaption: stillCaption
            )
                .aspectRatio(aspect, contentMode: .fit)
                .clipShape(shape)
                .overlay { shape.strokeBorder(Color.studioLineStrong, lineWidth: 1) }
                .overlay {
                    // The same ring every other gallery in the editor puts
                    // on its choice.
                    if isPicked { shape.inset(by: -3).strokeBorder(Color.studioAccent, lineWidth: 2) }
                }
            VStack(alignment: .leading, spacing: 2) {
                Text(plan.name)
                    .font(.studioBodyStrong)
                    .foregroundStyle(isPicked || isHovering ? Color.primary : Color.primary.opacity(0.85))
                Text(plan.shelf.label)
                    .font(.studioCaption)
                    .foregroundStyle(Color.studioTextMuted)
            }
        }
        .contentShape(Rectangle())
        .onTapGesture(count: 2, perform: use)
        .onTapGesture(perform: pick)
        .onHover { inside in
            isHovering = inside
            if inside {
                hoverPreview.show(plan, offer: offer, project: session.project, playhead: session.currentTime,
                                  size: 540, autoplay: true)
            } else if hoverPreview.shownPlanID == plan.id {
                hoverPreview.pause()
            }
        }
        .clickableCursor()
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(plan.name)
        .accessibilityHint("\(plan.summary) Double-click to use it.")
        .accessibilityAddTraits(isPicked ? [.isButton, .isSelected] : .isButton)
        .accessibilityAction(named: "Use this look", use)
        .task(id: stillKey) {
            let key = stillKey
            stillCaption = StyleThumbnailRenderer.caption(
                of: plan, offer: offer, project: session.project, playhead: session.currentTime
            )
            if let remembered = StyleThumbnailRenderer.remembered(key) {
                still = remembered
                return
            }
            guard let drawn = await StyleThumbnailRenderer.still(
                of: plan, offer: offer, project: session.project, playhead: session.currentTime, size: 540
            ) else { return }
            StyleThumbnailRenderer.remember(drawn, for: key)
            still = drawn
        }
    }
}
