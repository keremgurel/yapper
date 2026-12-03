import Foundation

extension EditorProject {
    /// Lays a template over each stretch: its look on the whole project, its
    /// layout only where it was asked for. A full-frame template gives those
    /// stretches the whole frame back. Returns the spans it placed.
    mutating func applyStyleTemplate(_ plan: StyleTemplatePlan, over ranges: [StyleRange]) -> [LayoutSpan] {
        let wholeVideo = ranges == StyleRange.wholeVideo(self)
        if let backdrop = plan.backdrop { applyStyleBackdrop(backdrop) }
        if let captions = plan.captions {
            // Validated by the caller before anything changed.
            try? applyStyleCaptions(captions, includingHeight: wholeVideo && plan.layout == .fullFrame)
        }
        switch plan.layout {
        case .fullFrame:
            for range in ranges { clearLayout(mediaID: range.mediaID, source: range.source) }
            return []
        case let .card(camera, cameraTop, cornerRadius, popOut, visual):
            // The take in a rounded box placed by its headroom, and a box above
            // that shows a picture whole.
            return ranges.map { range in
                let picture = LayoutLayer(box: LayoutBox(frame: visual.box, fit: .fit, cornerRadius: 0.018))
                var take = LayoutBox(frame: camera.box, cornerRadius: cornerRadius)
                take.focusY = cardFocus(cameraTop: cameraTop, card: take.frame, mediaID: range.mediaID)
                return placeLayoutSpan(
                    templateID: plan.id, take: take, layers: [picture], popOut: popOut,
                    captionY: plan.captions?.style.y, mediaID: range.mediaID, source: range.source
                )
            }
        case let .boxes(boxes):
            return ranges.map { range in
                let span = placeLayoutSpan(
                    templateID: plan.id, take: boxes.take.box, layers: boxes.layers.map(\.layer),
                    captionY: plan.captions?.style.y, mediaID: range.mediaID, source: range.source
                )
                // Its own background, so the rest of the video keeps the
                // backdrop it had.
                guard let background = boxes.background?.background else { return span }
                setSpanBackground(span.id, background)
                return layoutSpan(span.id) ?? span
            }
        case let .split(camera, zoom, focusY, top):
            return ranges.map { range in
                placeLayoutSpan(
                    templateID: plan.id,
                    take: LayoutBox(frame: camera.box, zoom: zoom, focusY: focusY),
                    layers: [LayoutLayer(box: LayoutBox(frame: top.box))],
                    captionY: splitCaptionY(plan, takeTop: camera.y),
                    mediaID: range.mediaID, source: range.source
                )
            }
        }
    }

    /// Where a split's captions are pinned. Just under the seam is what a
    /// span does by itself, and it follows the seam when the take is moved,
    /// so only a look that wants them elsewhere pins them: You on top has
    /// them above the seam, Banner keeps them low.
    private func splitCaptionY(_ plan: StyleTemplatePlan, takeTop: Double) -> Double? {
        guard let y = plan.captions?.style.y else { return nil }
        let underSeam = takeTop > 0.1 && abs(y - (takeTop + Self.captionGapUnderSeam)) < 0.001
        return underSeam ? nil : y
    }

    /// Where a card shows the take when the template placed it by headroom:
    /// the take's top edge `cameraTop` of the frame's height from the card's.
    private func cardFocus(cameraTop: Double, card: OverlayBox, mediaID: UUID) -> Double {
        let mediaAspect = media.first { $0.id == mediaID }.map(CompositionBuilder.aspect(of:)) ?? 9.0 / 16.0
        let width = card.width * resolvedAspectRatio
        let drawnHeight = max(width / max(0.01, mediaAspect), card.height)
        let excess = drawnHeight - card.height
        return excess > 0.001 ? min(1, max(0, -cameraTop / excess)) : 0.5
    }

    /// From the first moment any of these stretches is on screen to the last.
    func timelineExtent(of ranges: [StyleRange]) -> ClosedRange<Double> {
        let spans = ranges.map {
            LayoutSpan(templateID: "", mediaID: $0.mediaID, sourceStart: $0.source.lowerBound, sourceEnd: $0.source.upperBound,
                       take: .fullFrame)
        }
        let extents = spans.compactMap(timelineExtent(of:))
        guard let first = extents.map(\.lowerBound).min(), let last = extents.map(\.upperBound).max() else { return 0 ... 0 }
        return first ... last
    }
}
