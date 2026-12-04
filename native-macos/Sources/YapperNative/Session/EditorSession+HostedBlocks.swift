import Foundation

/// Putting a hosted style block on the timeline: a full-frame, borderless
/// overlay whose media keeps the block, drawn live by the web view host and
/// rendered to an alpha movie on export.
extension EditorSession {
    /// Where a hosted block's file is written: the open package, as for
    /// generated scenes.
    var hostedBlockRoot: URL {
        generatedAssetRoot ?? projectNavigation.currentPackage?.url ?? ProjectStore.directory
    }

    @discardableResult
    func placeHostedBlock(_ record: HostedBlockRecord, named name: String, start: Double, duration: Double) throws -> ProjectOverlay {
        let media = try HostedBlockFile.media(record, id: UUID(), name: name, duration: duration, root: hostedBlockRoot)
        var overlay = introducedOverlay(media: media, timelineStart: start, duration: duration,
                                        box: OverlayBox(x: 0, y: 0, width: 1, height: 1))
        // Drawn on the whole frame with its own transparency: never as a card,
        // and never over the backdrop new cutaways inherit, which would hide
        // the take the block is meant to sit on.
        overlay.flush = true
        overlay.backdrop = nil
        updateProject { project in
            project.media.append(media)
            project.overlays = (project.overlays ?? []) + [overlay]
        }
        return overlay
    }
}
