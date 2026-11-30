import CoreGraphics
import Foundation

/// Changing a span's boxes. Each change keeps the overlays on its picture
/// boxes fitted and the captions under the take in step.
extension EditorProject {
    /// The frame as a size one unit tall, for placing boxes on it.
    var layoutFrameSize: CGSize { CGSize(width: resolvedAspectRatio, height: 1) }

    func overlay(of layer: LayoutLayer) -> ProjectOverlay? {
        guard let id = layer.overlayID else { return nil }
        return overlays?.first { $0.id == id }
    }

    /// Changes a span and puts everything that follows its boxes back in
    /// place: the pictures on them, and the captions spoken inside.
    mutating func editLayout(_ id: UUID, _ change: (inout LayoutSpan) -> Void) {
        guard let index = layoutSpans?.firstIndex(where: { $0.id == id }) else { return }
        let before = layoutSpans![index]
        change(&layoutSpans![index])
        layoutSpans![index].take = layoutSpans![index].take.clamped
        for layer in layoutSpans![index].layers.indices {
            layoutSpans![index].layers[layer].box = layoutSpans![index].layers[layer].box.clamped
        }
        let after = layoutSpans![index]
        // An overlay whose box went, or now holds something else, goes too.
        let dropped = Set(before.overlayIDs).subtracting(after.overlayIDs)
        if !dropped.isEmpty {
            overlays?.removeAll { dropped.contains($0.id) }
            if overlays?.isEmpty == true { overlays = nil }
        }
        if before.take.frame.y != after.take.frame.y || before.captionY != after.captionY {
            setSpanCaptionHeight(after)
        }
        fitLayerOverlays(of: id)
        updatedAt = Date()
    }

    mutating func setSpanBackground(_ id: UUID, _ background: LayoutSpanBackground?) {
        editLayout(id) { $0.background = background }
    }

    /// Keeps every picture box's overlay on its box, cropped the way the box
    /// says, for exactly as long as the span is on screen.
    mutating func fitLayerOverlays(of spanID: UUID) {
        guard let span = layoutSpan(spanID), let extent = timelineExtent(of: span) else { return }
        let size = layoutFrameSize
        for layer in span.layers {
            guard
                let id = layer.overlayID,
                let index = overlays?.firstIndex(where: { $0.id == id })
            else { continue }
            var overlay = overlays![index]
            overlay.rotation = nil
            overlay.keys = nil
            overlay.behindSpeaker = nil
            overlay.inLayout = true
            overlay.track = nil
            overlay.timelineStart = extent.lowerBound
            let length = extent.upperBound - extent.lowerBound
            if let media = media.first(where: { $0.id == overlay.mediaID }) {
                overlay.duration = media.isImage ? length : min(length, max(0.1, media.duration - overlay.sourceStart))
                let placed = LayoutPlacement.place(layer.box, mediaAspect: CompositionBuilder.aspect(of: media), in: size)
                overlay.x = placed.visible.minX / size.width
                overlay.y = placed.visible.minY / size.height
                overlay.width = placed.visible.width / size.width
                overlay.height = placed.visible.height / size.height
                let crop = placed.crop.clamped
                overlay.crop = crop.isFull ? nil : crop
            }
            let rounded = layer.box.cornerRadius > 0
            overlay.cornerRadius = rounded ? layer.box.cornerRadius : nil
            overlay.flush = rounded ? nil : true
            overlays![index] = overlay
        }
    }

    /// Marks every overlay a style holds as off the lanes. Projects saved
    /// before December 2026 kept those overlays on a lane like any other.
    mutating func markLayoutOverlays() {
        let held = Set(resolvedLayoutSpans.flatMap(\.overlayIDs))
        guard !held.isEmpty, overlays != nil else { return }
        for index in overlays!.indices where held.contains(overlays![index].id) && !overlays![index].isInLayout {
            overlays![index].inLayout = true
            overlays![index].track = nil
        }
    }

    /// Takes a span's pictures off the timeline, for when the span goes.
    mutating func removeLayerOverlays(of span: LayoutSpan) {
        let ids = Set(span.overlayIDs)
        guard !ids.isEmpty else { return }
        overlays?.removeAll { ids.contains($0.id) }
        if overlays?.isEmpty == true { overlays = nil }
    }
}
