import Foundation

/// Putting imported media in a layout box. The picture is an ordinary overlay
/// on the timeline that the span keeps on its box: see `fitLayerOverlays`.
extension EditorSession {
    /// Media the creator imported, checked before anything is changed.
    func layoutMedia(_ id: UUID) throws -> ProjectMedia {
        guard let media = project.media.first(where: { $0.id == id }) else {
            throw AppActionError("That media is not in this project. Import it first.")
        }
        guard media.isImage || media.duration > 0.1 else {
            throw AppActionError("\(media.name) has no picture to show.")
        }
        return media
    }

    /// Shows `media` in one box of a span: swaps what its overlay shows, or
    /// adds one for as long as the span is on screen.
    func placeLayoutMedia(_ media: ProjectMedia, in spanID: UUID, layerID: UUID) {
        guard
            let span = project.layoutSpan(spanID),
            let layer = span.layer(layerID),
            let extent = project.timelineExtent(of: span)
        else { return }
        if let existing = project.overlay(of: layer) {
            updateProject { project in
                guard let index = project.overlays?.firstIndex(where: { $0.id == existing.id }) else { return }
                project.overlays![index].mediaID = media.id
                project.overlays![index].sourceStart = 0
                project.fitLayerOverlays(of: spanID)
            }
            return
        }
        let length = extent.upperBound - extent.lowerBound
        var overlay = introducedOverlay(media: media, timelineStart: extent.lowerBound,
                                        duration: max(0.1, media.isImage ? length : min(length, media.duration)))
        // A box in a layout is not a cutaway card. The backdrop remembered
        // from the last card would fill the frame behind it and hide the
        // take; the layout has its own background.
        overlay.backdrop = nil
        updateProject { project in
            project.overlays = (project.overlays ?? []) + [overlay]
            project.editLayout(spanID) { span in
                guard let index = span.layers.firstIndex(where: { $0.id == layerID }) else { return }
                span.layers[index].content = .media(overlayID: overlay.id)
            }
        }
    }

    /// The first box of a span that can take a picture, for "put my
    /// screenshot on top" with no box named.
    func firstPictureBox(of spanID: UUID) -> UUID? {
        project.layoutSpan(spanID)?.layers.first { layer in
            if case .color = layer.content { return false }
            return true
        }?.id
    }
}
