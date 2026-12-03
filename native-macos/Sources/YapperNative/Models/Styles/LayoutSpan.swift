import Foundation

/// A stretch of the video with its own layout: where the take sits, the
/// pictures, clips and colours around it, and what fills the rest.
///
/// Any arrangement is one of these. A split is the take in the bottom half
/// with a picture box above; a face cam is a small round take box over a
/// screen recording behind it; "bigger and centred at the start" is a span on
/// the opening words with a larger take box. Templates are starting points
/// that fill these values in, not limits on them.
///
/// Anchored to the take's own seconds, like captions, so cutting a pause or a
/// retake inside it keeps the layout on the same words. Outside every span
/// the take fills the frame as it always has.
struct LayoutSpan: Codable, Equatable, Identifiable, Sendable {
    var id: UUID = UUID()
    /// The template it started from, for its name. Empty when it was built
    /// from nothing.
    var templateID: String
    /// The template's switches that were changed when it was applied, such
    /// as the face cam's corner, so the style browser opens on them. `nil`
    /// when it came as it is.
    var templateSettings: [String: String]? = nil
    /// The take the span sits on, and where in it, in that take's seconds.
    var mediaID: UUID
    var sourceStart: Double
    var sourceEnd: Double
    /// Where the speaker is drawn and how they are framed in their box.
    var take: LayoutBox
    /// Every other box, pictures, clips and colours.
    var layers: [LayoutLayer] = []
    /// Draw the speaker's cut-out again over the top edge of their box, so a
    /// raised hand comes out past it.
    var popOut: Bool? = nil
    /// Where captions spoken inside sit. `nil` puts them just under the top
    /// of the take's box.
    var captionY: Double? = nil
    /// What fills the frame around the boxes. `nil` shows the project
    /// backdrop.
    var background: LayoutSpanBackground? = nil

    enum CodingKeys: String, CodingKey {
        case id, templateID, templateSettings, mediaID, sourceStart, sourceEnd, take, layers, popOut, captionY, background
    }

    func contains(mediaID: UUID, source time: Double) -> Bool {
        self.mediaID == mediaID && time >= sourceStart && time < sourceEnd
    }

    func layer(_ id: UUID) -> LayoutLayer? {
        layers.first { $0.id == id }
    }

    /// The layer showing an overlay, if one does.
    func layer(showing overlayID: UUID) -> LayoutLayer? {
        layers.first { $0.overlayID == overlayID }
    }

    /// The overlays the span keeps on its boxes.
    var overlayIDs: [UUID] { layers.compactMap(\.overlayID) }
}

extension EditorProject {
    var resolvedLayoutSpans: [LayoutSpan] { layoutSpans ?? [] }

    func layoutSpan(_ id: UUID) -> LayoutSpan? {
        resolvedLayoutSpans.first { $0.id == id }
    }

    /// The span on screen at a moment of the timeline, if any.
    func layoutSpan(atTimeline time: Double) -> LayoutSpan? {
        guard let location = sourceLocation(atTimeline: time) else { return nil }
        return resolvedLayoutSpans.first { $0.contains(mediaID: location.mediaID, source: location.source) }
    }

    /// The span keeping an overlay on one of its boxes, if any.
    func layoutSpan(owningOverlay overlayID: UUID) -> LayoutSpan? {
        resolvedLayoutSpans.first { $0.overlayIDs.contains(overlayID) }
    }
}
