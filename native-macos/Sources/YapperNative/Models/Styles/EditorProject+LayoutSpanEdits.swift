import Foundation

/// Placing and clearing layout spans. Each keeps the parts that belong to it
/// (the pictures on its boxes, the captions under the take) in step.
extension EditorProject {
    /// Captions sit this far under a split's seam, as a fraction of the frame
    /// height: the gallery's 48 px on a 1920 px frame, just on the camera half
    /// so a white screenshot above cannot swallow them.
    static let captionGapUnderSeam = 0.025

    /// Lays a layout over part of one take, cutting back any span it
    /// overlaps. Returns the new span.
    @discardableResult
    mutating func placeLayoutSpan(
        templateID: String,
        take: LayoutBox,
        layers: [LayoutLayer] = [],
        popOut: Bool? = nil,
        captionY: Double? = nil,
        mediaID: UUID,
        source: ClosedRange<Double>
    ) -> LayoutSpan {
        clearLayout(mediaID: mediaID, source: source)
        let span = LayoutSpan(
            templateID: templateID, mediaID: mediaID,
            sourceStart: source.lowerBound, sourceEnd: source.upperBound,
            take: take.clamped, layers: layers, popOut: popOut, captionY: captionY
        )
        layoutSpans = (layoutSpans ?? []) + [span]
        setSpanCaptionHeight(span)
        updatedAt = Date()
        return span
    }

    /// Gives part of one take the whole frame back: spans inside it go, spans
    /// that reach into it are cut back to the side that is left. A span cut in
    /// two keeps the longer side.
    mutating func clearLayout(mediaID: UUID, source: ClosedRange<Double>) {
        var kept: [LayoutSpan] = []
        for span in resolvedLayoutSpans {
            guard span.mediaID == mediaID, span.sourceEnd > source.lowerBound, span.sourceStart < source.upperBound else {
                kept.append(span)
                continue
            }
            clearSpanCaptionHeight(span)
            let before = source.lowerBound - span.sourceStart
            let after = span.sourceEnd - source.upperBound
            guard max(before, after) > 0.2 else {
                removeLayerOverlays(of: span)
                continue
            }
            var trimmed = span
            if before >= after { trimmed.sourceEnd = source.lowerBound } else { trimmed.sourceStart = source.upperBound }
            kept.append(trimmed)
        }
        layoutSpans = kept.isEmpty ? nil : kept
        for span in kept where span.mediaID == mediaID {
            setSpanCaptionHeight(span)
            fitLayerOverlays(of: span.id)
        }
    }

    /// Captions spoken inside the span sit just under the top of the take's
    /// box. Done as each
    /// caption's own height, so the inspector shows it and a caption moved by
    /// hand can be moved again.
    /// A take that starts at the top of the frame leaves them where the
    /// project has them.
    mutating func setSpanCaptionHeight(_ span: LayoutSpan) {
        guard span.captionY != nil || span.take.frame.y > 0.1 else {
            clearSpanCaptionHeight(span)
            return
        }
        let y = min(0.95, max(0.05, span.captionY ?? (span.take.frame.y + Self.captionGapUnderSeam)))
        editCaptions(in: span) { $0.override(with: TextStylePatch(y: y)) }
    }

    mutating func clearSpanCaptionHeight(_ span: LayoutSpan) {
        editCaptions(in: span) { $0.clearOverrides(in: TextStylePatch(y: 0)) }
    }

    private mutating func editCaptions(in span: LayoutSpan, _ change: (inout ProjectCaption) -> Void) {
        guard captions != nil else { return }
        for index in captions!.indices {
            let caption = captions![index]
            let middle = (caption.sourceStart + caption.sourceEnd) / 2
            guard !caption.locked, span.contains(mediaID: caption.mediaID, source: middle) else { continue }
            change(&captions![index])
        }
    }
}
