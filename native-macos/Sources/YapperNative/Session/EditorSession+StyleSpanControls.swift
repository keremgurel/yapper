import Foundation

/// What the span inspector's controls call. Each goes through the registered
/// action, so a slider, a Chirpy plan and a connector take the same path.
extension EditorSession {
    func changeSplit(_ spanID: UUID, seam: Double? = nil, zoom: Double? = nil, focusY: Double? = nil,
                     inset: Double? = nil, cornerRadius: Double? = nil, cameraTop: Double? = nil) async {
        await performAppAction(StyleSplitInput(
            spanID: spanID, seam: seam, cameraZoom: zoom, cameraFocusY: focusY,
            visualInset: inset, cornerRadius: cornerRadius, cameraTop: cameraTop
        ))
    }

    func changeTopSlot(_ spanID: UUID, mediaID: UUID? = nil, color: StudioColor? = nil, empty: Bool? = nil,
                       zoom: Double? = nil, focusX: Double? = nil, focusY: Double? = nil) async {
        await performAppAction(StyleTopVisualInput(
            spanID: spanID, mediaID: mediaID, color: color?.hex, empty: empty,
            zoom: zoom, focusX: focusX, focusY: focusY
        ))
    }

    func changeSpanBackground(_ spanID: UUID, _ kind: StyleBackgroundKind, color: StudioColor? = nil, mediaID: UUID? = nil) async {
        await performAppAction(StyleBackgroundInput(spanID: spanID, kind: kind, color: color?.hex, mediaID: mediaID))
    }

    /// Moves one end of a span to the playhead, keeping the other.
    func retimeSpan(_ spanID: UUID, from start: Double, to end: Double) async {
        let anchor = { (time: Double) in
            TimelineAnchorInput(kind: .time, time: time, phrase: nil, occurrence: nil, eventID: nil, offset: nil)
        }
        await performAppAction(StyleTimingInput(spanID: spanID, at: anchor(start), until: anchor(end)))
    }

    func removeSpan(_ spanID: UUID) async {
        await performAppAction(StyleRemoveInput(spanID: spanID))
    }

    /// Files dropped from Finder onto a split's top slot: imported, then the
    /// first one placed there.
    func dropOnTopSlot(_ urls: [URL], spanID: UUID) async {
        let known = Set(project.media.map(\.id))
        await importMedia(urls)
        guard let added = project.media.first(where: { !known.contains($0.id) }) else { return }
        await changeTopSlot(spanID, mediaID: added.id)
    }
}
