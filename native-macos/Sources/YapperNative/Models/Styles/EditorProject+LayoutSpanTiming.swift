import Foundation

/// When a laid-out stretch is on screen: moving its ends, and taking it away.
extension EditorProject {
    /// Moves a span onto another stretch of a take, cutting back any other
    /// span it now overlaps. Its boxes, pictures and background go with it.
    mutating func retimeLayoutSpan(_ id: UUID, to range: StyleRange) {
        guard var span = layoutSpan(id) else { return }
        clearSpanCaptionHeight(span)
        layoutSpans?.removeAll { $0.id == id }
        // The others give way; this span's own pictures are not among them.
        clearLayout(mediaID: range.mediaID, source: range.source)
        span.mediaID = range.mediaID
        span.sourceStart = range.source.lowerBound
        span.sourceEnd = range.source.upperBound
        layoutSpans = (layoutSpans ?? []) + [span]
        setSpanCaptionHeight(span)
        fitLayerOverlays(of: id)
        updatedAt = Date()
    }

    /// Gives a span's stretch the whole frame back, taking its pictures off
    /// the timeline and its captions back where they were.
    mutating func removeLayoutSpan(_ id: UUID) {
        guard let span = layoutSpan(id) else { return }
        clearSpanCaptionHeight(span)
        removeLayerOverlays(of: span)
        layoutSpans?.removeAll { $0.id == id }
        if layoutSpans?.isEmpty == true { layoutSpans = nil }
        updatedAt = Date()
    }
}
