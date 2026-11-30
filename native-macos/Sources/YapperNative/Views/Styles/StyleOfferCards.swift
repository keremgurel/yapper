import SwiftUI

/// The templates Chirpy offered, as cards drawn on the creator's own video.
/// Tapping one applies it to the stretch the offer was for.
struct StyleOfferCards: View {
    @ObservedObject var session: EditorSession
    let offer: StyleOffer
    let messageID: UUID

    private var plans: [StyleTemplatePlan] {
        offer.templateIDs.compactMap(StyleTemplateCatalog.bundled.template)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(offer.chosen == nil ? "For \(StyleOfferLabel.range(offer))" : "Applied to \(StyleOfferLabel.range(offer))")
                .font(.studioCaption)
                .foregroundStyle(.secondary)
            HStack(alignment: .top, spacing: 8) {
                ForEach(plans, id: \.id) { plan in
                    StyleOfferCard(
                        session: session,
                        plan: plan,
                        offer: offer,
                        isChosen: offer.chosen == plan.id
                    ) {
                        Task { await session.chooseOfferedStyle(plan.id, from: offer, in: messageID) }
                    }
                    .frame(width: 84)
                }
            }
        }
    }
}

/// One template: a still of the result and its name. Used by Chirpy's cards
/// and by the Styles tab. As wide as it is given, and the shape of the video.
struct StyleOfferCard: View {
    @ObservedObject var session: EditorSession
    let plan: StyleTemplatePlan
    let offer: StyleOffer
    let isChosen: Bool
    let choose: () -> Void

    @State private var still: CGImage?
    @State private var isHovering = false

    private let shape = RoundedRectangle(cornerRadius: StudioRadius.field, style: .continuous)

    /// Width over height of the card: the video's own shape, kept between a
    /// tall phone frame and a wide one.
    private var aspect: Double {
        min(16.0 / 9.0, max(9.0 / 16.0, session.project.resolvedAspectRatio))
    }

    /// What the still depends on. Not every edit: a caption retyped or an
    /// overlay nudged changes nothing a card this size shows, and redrawing
    /// eight compositions for each one made the whole tab flicker.
    private var stillKey: String {
        let clips = session.project.clips.map { "\($0.mediaID.uuidString.prefix(8))\(Int($0.sourceStart * 10))\(Int($0.sourceEnd * 10))" }
        return "\(plan.id)-\(offer.start)-\(offer.end)-\(aspect)-\(clips.joined())"
    }

    /// The still to draw: this card's own, or one drawn earlier for the same
    /// key, so a card coming back on screen has its picture at once.
    private var shown: CGImage? { still ?? StyleThumbnailRenderer.remembered(stillKey) }

    var body: some View {
        Button(action: choose) {
            VStack(alignment: .leading, spacing: 6) {
                Color.studioFaintFill
                    .aspectRatio(aspect, contentMode: .fit)
                    .overlay {
                        if let shown {
                            Image(decorative: shown, scale: 1).resizable().scaledToFill()
                        } else {
                            ProgressView().controlSize(.small)
                        }
                    }
                    .overlay { if shown != nil { slotMarks } }
                    .clipShape(shape)
                    .overlay { shape.strokeBorder(Color.studioLineStrong, lineWidth: 1) }
                    .overlay {
                        // The same ring every other gallery in the editor
                        // puts on its choice.
                        if isChosen { shape.inset(by: -3).strokeBorder(Color.studioAccent, lineWidth: 1.5) }
                    }
                    .scaleEffect(isHovering && !isChosen ? 1.02 : 1)
                    .animation(.easeOut(duration: 0.12), value: isHovering)
                // The whole name, on two lines when it needs them. "Speaker
                // bel…" did not say which look it was.
                Text(plan.name)
                    .font(isChosen ? .studioCaptionStrong : .studioCaption)
                    .foregroundStyle(isChosen || isHovering ? Color.primary : Color.studioTextMuted)
                    .lineLimit(2)
                    .multilineTextAlignment(.leading)
                    .fixedSize(horizontal: false, vertical: true)
                    .frame(maxWidth: .infinity, minHeight: 28, alignment: .topLeading)
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.studioPlain)
        .onHover { isHovering = $0 }
        .help(plan.summary)
        .accessibilityLabel(plan.name)
        .accessibilityHint(plan.summary)
        .accessibilityAddTraits(isChosen ? .isSelected : [])
        .task(id: stillKey) {
            let key = stillKey
            if let remembered = StyleThumbnailRenderer.remembered(key) {
                still = remembered
                return
            }
            guard let drawn = await StyleThumbnailRenderer.still(
                of: plan, offer: offer, project: session.project, playhead: session.currentTime
            ) else { return }
            StyleThumbnailRenderer.remember(drawn, for: key)
            still = drawn
        }
    }

    /// A picture mark in the middle of each box that waits for the creator's
    /// own picture, over the stand-in block the still draws there.
    private var slotMarks: some View {
        GeometryReader { proxy in
            ForEach(Array(plan.layout.pictureBoxes.enumerated()), id: \.offset) { _, box in
                Image(systemName: "photo")
                    .font(.system(size: max(9, min(proxy.size.width, proxy.size.height) * 0.13), weight: .medium))
                    .foregroundStyle(Color.black.opacity(0.45))
                    .position(
                        x: (box.x + box.width / 2) * proxy.size.width,
                        y: (box.y + box.height / 2) * proxy.size.height
                    )
            }
        }
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }
}

extension StyleLayoutPlan {
    /// The boxes a template leaves for the creator's pictures, as fractions
    /// of the frame.
    var pictureBoxes: [OverlayBox] {
        switch self {
        case .fullFrame: []
        case let .split(_, _, _, top): [top.box]
        case let .card(_, _, _, _, visual): [visual.box]
        case let .boxes(boxes): boxes.layers.map(\.box.box.frame)
        }
    }
}
