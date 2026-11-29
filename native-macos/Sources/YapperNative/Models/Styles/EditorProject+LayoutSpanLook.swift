import Foundation

/// What fills a laid-out stretch outside the camera: its top slot and its
/// background. Each change keeps the top visual fitted to its slot.
extension EditorProject {
    /// Shows the project backdrop again when `background` is `nil`.
    mutating func setSpanBackground(_ id: UUID, _ background: LayoutSpanBackground?) {
        editSpan(id) { $0.background = background }
    }

    /// A flat colour in the top slot, in place of any picture there.
    mutating func setTopColor(_ id: UUID, _ color: StudioColor) {
        removeTopOverlay(of: id)
        editSpan(id) { $0.topColor = color }
    }

    /// Leaves the top slot empty, so the background shows through it.
    mutating func clearTopSlot(_ id: UUID) {
        removeTopOverlay(of: id)
        editSpan(id) { $0.topColor = nil }
    }

    /// How the top visual is cropped in its slot.
    mutating func setTopFrame(_ id: UUID, _ frame: TopVisualFrame) {
        editSpan(id) { $0.topFrame = frame.clamped }
        fitTopOverlay(of: id)
    }

    private mutating func removeTopOverlay(of id: UUID) {
        guard let overlayID = layoutSpan(id)?.topOverlayID else { return }
        overlays?.removeAll { $0.id == overlayID }
        if overlays?.isEmpty == true { overlays = nil }
        editSpan(id) { $0.topOverlayID = nil }
    }

    mutating func editSpan(_ id: UUID, _ change: (inout LayoutSpan) -> Void) {
        guard let index = layoutSpans?.firstIndex(where: { $0.id == id }) else { return }
        change(&layoutSpans![index])
        updatedAt = Date()
    }
}
