import Foundation

/// `editor.styles.placeBlock`: a drawn block from the style library put over
/// the words it belongs to, with its content written from what the creator
/// said. The block is stored as its id, version, options and content; the web
/// view host draws it in the preview and renders it for export.
extension AppActionRegistry {
    func registerStyleBlockActions() {
        registerStyleBlockSet()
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
            } ?? Self.blockEnd(start: start, spec: spec, project: session.project)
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

    /// Where a block placed without an end stops: at the end of the sentence
    /// it starts in, so it stays up while the creator is on that point, and
    /// never before its own motion has played out.
    static func blockEnd(start: Double, spec: HostedBlockSpec, project: EditorProject) -> Double {
        max(start + spec.durationS, StyleRange.sentenceEnd(after: start, in: project))
    }

    /// `editor.styles.setBlock`: "make the cards gold" or "change the second
    /// step" about a block already placed. Only the fields sent change; the
    /// block keeps its place, timing and everything else it shows.
    private func registerStyleBlockSet() {
        register(StyleBlockSetInput.self, availability: { session in
            session.project.placedHostedBlocks.isEmpty ? .init(reason: "There is no drawn block on the timeline to change.") : .available
        }) { session, input in
            guard
                let overlay = (session.project.overlays ?? []).first(where: { $0.id == input.overlayID }),
                let media = session.project.media.first(where: { $0.id == overlay.mediaID }),
                media.isHostedBlock, let record = media.hostedBlock
            else {
                let placed = session.project.placedHostedBlocks.map { "\($0.name) (\($0.overlay.id.uuidString))" }
                throw AppActionError(placed.isEmpty
                    ? "There is no drawn block on the timeline to change. Place one with editor.styles.placeBlock."
                    : "That is not a drawn block. These are: \(placed.joined(separator: ", ")).")
            }
            guard let spec = HostedBlockCatalog.bundled.block(record.styleID) else {
                throw AppActionError("This build cannot draw \(record.styleID), so it cannot change it.")
            }
            guard !(input.content ?? []).isEmpty || !(input.options ?? []).isEmpty else {
                throw AppActionError("Say what should change: content for what it shows, options for how it looks.")
            }
            let content = try HostedBlockFieldValue.coerce((input.content ?? []).map { ($0.field, $0.value) },
                                                           against: spec.content, what: "field")
            let options = try HostedBlockFieldValue.coerce((input.options ?? []).map { ($0.field, $0.value) },
                                                           against: spec.options, what: "setting")
            var changed = record
            changed.content.merge(content) { _, new in new }
            changed.options.merge(options) { _, new in new }
            guard changed != record else {
                return AppActionMutation(message: "\(spec.name) already looks like that", changes: [])
            }
            // A new file per edit, so undo, which restores the document, never
            // reads one that was overwritten (see `HostedBlockFile`).
            let url = try HostedBlockFile.write(changed, mediaID: media.id, root: session.hostedBlockRoot)
            session.updateProject { project in
                guard let index = project.media.firstIndex(where: { $0.id == media.id }) else { return }
                project.media[index].url = url
                project.media[index].hostedBlock = changed
            }
            let fields = (Array(content.keys) + Array(options.keys)).compactMap { id in
                (spec.content + spec.options).first { $0.id == id }?.label.lowercased()
            }
            return AppActionMutation(
                message: "\(spec.name): changed \(fields.joined(separator: ", ")) · ⌘Z to undo",
                changes: [AppActionChange(targetID: overlay.id, property: "block", before: record.styleID, after: changed.styleID)],
                afterCommit: { session.selectTimelineItem(.overlay(overlay.id)) }
            )
        }
    }
}
