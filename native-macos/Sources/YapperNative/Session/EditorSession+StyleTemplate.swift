import Foundation

/// What a tapped template card calls. It goes through the registered action,
/// so a tap, a Chirpy plan and a connector take the same path.
extension EditorSession {
    func chooseOfferedStyle(_ templateID: String, from offer: StyleOffer, in messageID: UUID) async {
        let result = await performAppAction(
            StyleApplyInput(templateID: templateID, at: offer.at, until: offer.until, topMediaID: nil)
        )
        guard result.status == .applied || result.status == .unchanged else { return }
        conversation.markChosen(templateID, in: messageID)
    }
}

extension EditorSession {
    /// Where a look clicked in the Styles tab goes. There is nothing to
    /// choose first: the style the pane is showing gets the new look, and
    /// with none showing the look starts at the playhead. See
    /// `EditorProject.openStyleStretch`. `nil` when there is no room.
    func styleOfferAtPlayhead(templateIDs: [String]) -> StyleOffer? {
        let stretch: ClosedRange<Double>
        if let span = focusedLayoutSpan, let extent = project.timelineExtent(of: span) {
            stretch = extent
        } else if let open = project.openStyleStretch(from: currentTime) {
            stretch = open
        } else {
            return nil
        }
        // The whole video is asked for as that, so a look with captions sets
        // their height the way it does from Chirpy.
        let whole = stretch.lowerBound <= 0.001 && stretch.upperBound >= duration - 0.001
        return StyleOffer(
            at: whole ? nil : .timeAnchor(stretch.lowerBound),
            until: whole ? nil : .timeAnchor(stretch.upperBound),
            start: stretch.lowerBound, end: stretch.upperBound, templateIDs: templateIDs
        )
    }

    /// A card in the Styles tab, or "Use this look" in the browser with the
    /// switches set there. Worked out at the click, because the pane is not
    /// redrawn as the playhead moves.
    func applyStyleAtPlayhead(_ templateID: String, settings: [String: String] = [:]) async {
        guard let offer = styleOfferAtPlayhead(templateIDs: [templateID]) else {
            setStatus("There is under half a second free here. Move the playhead to where the look should start.")
            return
        }
        let result = await performAppAction(
            StyleApplyInput(
                templateID: templateID, at: offer.at, until: offer.until, topMediaID: nil,
                settings: settings.isEmpty ? nil : settings.sorted { $0.key < $1.key }.map {
                    StyleSettingInput(option: $0.key, value: $0.value)
                }
            )
        )
        // The new style is what the next click should change, wherever the
        // playhead is by then.
        guard result.status == .applied, let placed = project.layoutSpan(atTimeline: offer.start + 0.01) else { return }
        selectedLayoutSpanID = placed.id
        selectedLayoutLayerID = nil
        // A look that starts at the playhead starts between two frames, and
        // the frame on screen is the one before it: the click looked as if
        // it had done nothing. Step onto the look's first whole frame.
        let firstFrame = offer.start + 1.5 * max(frameDuration, 1.0 / 120.0)
        if currentTime < firstFrame, firstFrame < offer.end { seekToTimelineTime(firstFrame) }
    }
}
