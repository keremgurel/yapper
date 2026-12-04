import Foundation

/// `editor.styles.placeBlock`: a drawn block from the style library put over
/// the words it belongs to, with its content written from what the creator
/// said. The block is stored as its id, version, options and content; the web
/// view host draws it in the preview and renders it for export.
extension AppActionRegistry {
    func registerStyleBlockActions() {
        register(StyleBlockPlaceInput.self, availability: { session in
            session.project.clips.isEmpty ? .init(reason: "Add a clip to the main track first.") : .available
        }) { session, input in
            let catalog = HostedBlockCatalog.bundled
            guard let spec = catalog.block(input.styleID) ?? catalog.blocks.first(where: { $0.shortID == input.styleID }) else {
                throw AppActionError("There is no block called \(input.styleID). Choose one of: \(catalog.blocks.map(\.id).joined(separator: ", ")).")
            }
            let content = try HostedBlockFieldValue.coerce((input.content ?? []).map { ($0.field, $0.value) },
                                                           against: spec.content, what: "field")
            let options = try HostedBlockFieldValue.coerce((input.options ?? []).map { ($0.field, $0.value) },
                                                           against: spec.options, what: "setting")
            let start = try TimelineCue.resolve(input.at, project: session.project, playhead: session.currentTime)
            guard start >= 0, start < session.duration else { throw AppActionError("Choose a moment inside the video.") }
            let end = try input.until.map {
                try TimelineCue.resolveEnd($0, after: start, project: session.project, playhead: session.currentTime)
            } ?? start + spec.durationS
            let duration = min(end, session.duration) - start
            guard duration >= 0.5 else { throw AppActionError("\(spec.name) needs at least half a second. Choose a later end.") }

            let record = HostedBlockRecord(styleID: spec.id, version: spec.version, options: options, content: content)
            let overlay = try session.placeHostedBlock(record, named: spec.name, start: start, duration: duration)
            let usesSample = content.values.allSatisfy { $0 == .text("") }
            let note = usesSample ? " with sample content; send content to fill it" : ""
            return AppActionMutation(
                message: "\(spec.name) placed\(note) · ⌘Z to undo",
                changes: [AppActionChange(targetID: overlay.id, property: "block", before: "none", after: spec.id)],
                afterCommit: { session.selectTimelineItem(.overlay(overlay.id)) }
            )
        }
    }
}
