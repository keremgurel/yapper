import Foundation

/// When a laid-out stretch is on screen: moving it onto other words, and
/// taking it away.
extension AppActionRegistry {
    func registerStyleTiming() {
        register(StyleTimingInput.self, availability: Self.needsLayoutSpan) { session, input in
            guard let span = session.project.layoutSpan(input.spanID),
                  let before = session.project.timelineExtent(of: span)
            else { throw AppActionError("That laid-out stretch no longer exists.") }
            let ranges = try StyleRange.resolve(at: input.at, until: input.until, project: session.project, playhead: session.currentTime)
            guard let range = ranges.first, ranges.count == 1 else { throw AppActionError("Choose a stretch inside one take.") }
            session.updateProject { $0.retimeLayoutSpan(span.id, to: range) }
            let after = session.project.layoutSpan(span.id).flatMap(session.project.timelineExtent(of:)) ?? before
            let label = { (r: ClosedRange<Double>) in "\(StyleOfferLabel.clock(r.lowerBound)) to \(StyleOfferLabel.clock(r.upperBound))" }
            return AppActionMutation(
                message: "\(span.templateName) · \(label(after))",
                changes: [.init(targetID: span.id, property: "timing", before: label(before), after: label(after))]
            )
        }
    }

    func registerStyleRemove() {
        register(StyleRemoveInput.self, availability: Self.needsLayoutSpan) { session, input in
            guard let span = session.project.layoutSpan(input.spanID) else { throw AppActionError("That laid-out stretch no longer exists.") }
            session.updateProject { $0.removeLayoutSpan(span.id) }
            return AppActionMutation(
                message: "\(span.templateName) removed",
                changes: [.init(targetID: span.id, property: "layout", before: span.templateID, after: "full frame")]
            )
        }
    }
}
