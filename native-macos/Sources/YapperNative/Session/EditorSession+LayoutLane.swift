import Foundation

/// What the timeline's layout lane does: picking a laid-out stretch, and the
/// edits its bars offer. Every edit goes through the `editor.styles.*`
/// actions, so undo and Chirpy see the same thing a drag did.
extension EditorSession {
    /// The stretch whose settings the Styles tab shows: the one on screen,
    /// or, on a full-frame moment, the one last picked on the lane.
    var focusedLayoutSpan: LayoutSpan? {
        let onScreen = project.layoutSpan(atTimeline: currentTime)
        guard let picked = selectedLayoutSpanID.flatMap({ project.layoutSpan($0) }) else { return onScreen }
        return onScreen == nil || onScreen?.id == picked.id ? picked : onScreen
    }

    /// A click on a bar: picks its stretch, brings the playhead onto it when
    /// it is elsewhere, and opens the Styles tab on its settings.
    func selectLayoutSpan(_ id: UUID, near time: Double) {
        setTimelineSelection([])
        selectedLayoutSpanID = id
        if project.layoutSpan(atTimeline: currentTime)?.id != id {
            seekToTimelineTime(time)
        }
        requestInspector(WorkbenchTab.styles.rawValue)
    }

    /// A click on a picture a style keeps in one of its boxes: picks that box
    /// of that style, the same as pressing its chip on the style's block. The
    /// cutaway settings do not apply to it; its box's settings do. Answers
    /// whether the overlay was a style's.
    @discardableResult
    func selectLayoutBox(showing overlayID: UUID) -> Bool {
        guard let span = project.layoutSpan(owningOverlay: overlayID),
              let layer = span.layer(showing: overlayID)
        else { return false }
        let start = project.timelineExtent(of: span)?.lowerBound ?? currentTime
        selectLayoutSpan(span.id, near: start)
        selectedLayoutLayerID = layer.id
        return true
    }

    /// Whether an overlay is the picked box of the picked style.
    func isPickedLayoutBox(showing overlayID: UUID) -> Bool {
        guard timelineSelection.isEmpty,
              let spanID = selectedLayoutSpanID,
              let layerID = selectedLayoutLayerID
        else { return false }
        return project.layoutSpan(spanID)?.layer(layerID)?.overlayID == overlayID
    }

    /// Puts another template on the stretch a span covers, keeping its timing.
    func replaceLayoutTemplate(_ spanID: UUID, with templateID: String) async {
        guard let span = project.layoutSpan(spanID), let extent = project.timelineExtent(of: span) else { return }
        await performAppAction(StyleApplyInput(
            templateID: templateID,
            at: .timeAnchor(extent.lowerBound),
            until: .timeAnchor(extent.upperBound),
            topMediaID: nil
        ))
    }

    /// Delete on the timeline with nothing else picked takes the picked
    /// stretch back to the full frame.
    func deleteSelectedLayoutSpan() async -> Bool {
        guard timelineSelection.isEmpty,
              let id = selectedLayoutSpanID,
              project.layoutSpan(id) != nil
        else { return false }
        selectedLayoutSpanID = nil
        await removeSpan(id)
        return true
    }
}

extension TimelineAnchorInput {
    static func timeAnchor(_ time: Double) -> TimelineAnchorInput {
        TimelineAnchorInput(kind: .time, time: time, phrase: nil, occurrence: nil, eventID: nil, offset: nil)
    }
}
