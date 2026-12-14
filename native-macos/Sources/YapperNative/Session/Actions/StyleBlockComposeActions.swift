import Foundation

/// `editor.styles.composeBlock`: a block Chirpy writes from a library recipe
/// and the creator's brief, then places like `editor.styles.placeBlock`. The
/// project keeps the built module with the block, so it draws and exports
/// without asking the server again.
extension AppActionRegistry {
    func registerStyleBlockComposeActions() {
        register(StyleBlockComposeInput.self, availability: { session in
            session.project.clips.isEmpty ? .init(reason: "Add a clip to the main track first.") : .available
        }) { session, input in
            let catalog = HostedBlockCatalog.bundled
            guard let base = catalog.block(input.baseStyleID) ?? catalog.blocks.first(where: { $0.shortID == input.baseStyleID }) else {
                throw AppActionError("There is no recipe called \(input.baseStyleID) to start from. Choose one of: \(catalog.blocks.map(\.id).joined(separator: ", ")).")
            }
            let start = try TimelineCue.resolve(input.at, project: session.project, playhead: session.currentTime)
            guard start >= 0, start < session.duration else { throw AppActionError("Choose a moment inside the video.") }

            let source = try await ChirpyComposeCache.source(
                for: ChirpyComposeService.body(brief: input.brief, base: base), write: session.chirpyComposer)
            let spec = source.spec
            let content = try HostedBlockFieldValue.coerce((input.content ?? []).map { ($0.field, $0.value) },
                                                           against: spec.content, what: "field")
            let options = try HostedBlockFieldValue.coerce((input.options ?? []).map { ($0.field, $0.value) },
                                                           against: spec.options, what: "setting")
            // The brief's own example fills it; content the step sends wins.
            let written = spec.sampleContent.mapValues(HostedBlockValue.text).merging(content) { _, sent in sent }
            let end = try input.until.map {
                try TimelineCue.resolveEnd($0, after: start, project: session.project, playhead: session.currentTime)
            } ?? Self.blockEnd(start: start, spec: spec, project: session.project)
            let duration = min(end, session.duration) - start
            guard duration >= 0.5 else { throw AppActionError("\(spec.name) needs at least half a second. Choose a later end.") }

            let record = HostedBlockRecord(styleID: spec.id, version: spec.version, options: options,
                                           content: written, source: source)
            let overlay = try session.placeHostedBlock(record, named: spec.name, start: start, duration: duration)
            return AppActionMutation(
                message: "Wrote \(spec.name) from \(base.name) · ⌘Z to undo",
                changes: [AppActionChange(targetID: overlay.id, property: "block", before: "none", after: spec.id)],
                afterCommit: { session.selectTimelineItem(.overlay(overlay.id)) }
            )
        }
    }
}
