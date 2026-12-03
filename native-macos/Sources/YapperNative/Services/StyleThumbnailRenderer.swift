@preconcurrency import AVFoundation
import AppKit
import Foundation

/// A still of the creator's own video with a template applied, for the cards
/// Chirpy offers. Drawn by the same composition the player and the export use,
/// on a copy of the project, so the card shows what tapping it will do.
enum StyleThumbnailRenderer {
    /// Stills already drawn, by the card's key. Switching tabs and coming
    /// back used to rebuild a composition for every card and show a row of
    /// spinners while it did.
    @MainActor private static var drawn: [String: CGImage] = [:]
    @MainActor private static var order: [String] = []

    @MainActor static func remembered(_ key: String) -> CGImage? { drawn[key] }

    @MainActor static func remember(_ image: CGImage, for key: String) {
        if drawn[key] == nil { order.append(key) }
        drawn[key] = image
        while order.count > 64 { drawn[order.removeFirst()] = nil }
    }

    /// What a card shows where the creator's picture will go.
    static let standIn = StudioColor(hex: "#C9D4E8")!

    /// A copy of the project with the template applied over the offer's
    /// stretch, for a card or a preview to draw. `nil` when the stretch does
    /// not resolve.
    @MainActor static func previewProject(
        of plan: StyleTemplatePlan,
        offer: StyleOffer,
        project: EditorProject,
        playhead: Double
    ) -> EditorProject? {
        var copy = project
        guard let ranges = try? StyleRange.resolve(at: offer.at, until: offer.until, project: copy, playhead: playhead) else {
            return nil
        }
        let spans = copy.applyStyleTemplate(plan, over: ranges)
        // An empty picture box is drawn as a soft block, so a card shows
        // where the picture goes. Left empty, every split looked the same:
        // the speaker at the bottom and nothing above.
        for span in spans {
            copy.editLayout(span.id) { edited in
                for index in edited.layers.indices where edited.layers[index].content == .empty {
                    edited.layers[index].content = .color(Self.standIn)
                }
            }
        }
        return copy
    }

    /// - Parameter size: the longest side of the still in pixels. The
    ///   Styles tab's cards are small, and a short render keeps a row of
    ///   them quick; the browser's are about twice as big.
    @MainActor static func still(
        of plan: StyleTemplatePlan,
        offer: StyleOffer,
        project: EditorProject,
        playhead: Double,
        size: Double = 360
    ) async -> CGImage? {
        guard let copy = previewProject(of: plan, offer: offer, project: project, playhead: playhead),
              let built = try? await CompositionBuilder.build(project: copy, maximumRenderDimension: size)
        else { return nil }
        let generator = AVAssetImageGenerator(asset: built.asset)
        generator.videoComposition = built.playbackVideoComposition
        generator.requestedTimeToleranceBefore = .zero
        generator.requestedTimeToleranceAfter = .zero
        return try? await generator.image(at: CMTime(seconds: moment(of: offer), preferredTimescale: 600)).image
    }

    /// Where in the stretch a still is taken: a second in, or the middle of
    /// a shorter one.
    static func moment(of offer: StyleOffer) -> Double {
        offer.start + min(1, max(0, (offer.end - offer.start) / 2))
    }

    /// The caption card on screen at the still's moment, in the look's
    /// caption style. Captions are drawn by the editor's canvas rather than
    /// the composition, so the still does not have them and the browser
    /// draws this over it.
    @MainActor static func caption(
        of plan: StyleTemplatePlan,
        offer: StyleOffer,
        project: EditorProject,
        playhead: Double
    ) -> ProjectCaptionCue? {
        previewProject(of: plan, offer: offer, project: project, playhead: playhead)?
            .captionCue(at: moment(of: offer))
    }
}
