import Foundation

/// A layout from nothing on any words, and where the take sits in one.
extension AppActionRegistry {
    func registerLayoutCreate() {
        register(LayoutCreateInput.self, availability: { session in
            session.project.clips.isEmpty ? .init(reason: "Add a clip to the main track first.") : .available
        }) { session, input in
            let ranges = try StyleRange.resolve(at: input.at, until: input.until, project: session.project, playhead: session.currentTime)
            guard !ranges.isEmpty else { throw AppActionError("There is no recorded take on the main track to lay out.") }
            let take = LayoutBox.fullFrame.merging(input.take)
            var placed: [LayoutSpan] = []
            session.updateProject { project in
                placed = ranges.map { range in
                    project.placeLayoutSpan(templateID: "", take: take, mediaID: range.mediaID, source: range.source)
                }
            }
            return AppActionMutation(
                message: "Layout added · take \(take.label)",
                changes: placed.map { AppActionChange(targetID: $0.id, property: "layout", before: "full frame", after: "custom") }
            )
        }
    }

    func registerLayoutTake() {
        register(LayoutTakeInput.self, availability: Self.needsLayoutSpan) { session, input in
            guard let span = session.project.layoutSpan(input.spanID) else { throw AppActionError("That laid-out stretch no longer exists.") }
            guard input.box.map({ !$0.isEmpty }) == true || input.popOut != nil else {
                throw AppActionError("Send box with what to change, or popOut.")
            }
            let take = span.take.merging(input.box)
            session.updateProject { project in
                project.editLayout(span.id) { span in
                    span.take = take
                    if let popOut = input.popOut { span.popOut = popOut ? true : nil }
                }
            }
            var changes: [AppActionChange] = []
            if take != span.take {
                changes.append(.init(targetID: span.id, property: "take", before: span.take.label, after: take.label))
            }
            if let popOut = input.popOut, popOut != (span.popOut == true) {
                changes.append(.init(targetID: span.id, property: "popOut", before: String(!popOut), after: String(popOut)))
            }
            return AppActionMutation(message: changes.isEmpty ? "The take already sits like that." : "Your box changed · ⌘Z to undo", changes: changes)
        }
    }

    static func needsLayoutSpan(_ session: EditorSession) -> AppActionAvailability {
        session.project.resolvedLayoutSpans.isEmpty ? .init(reason: "Give part of the video a layout first.") : .available
    }
}
