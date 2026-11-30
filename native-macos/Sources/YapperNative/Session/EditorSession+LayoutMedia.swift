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

    /// Shows a still picture whole when filling its box would cut a good part
    /// of it off.
    ///
    /// What goes in a box is mostly a chart or a screenshot, and one cropped
    /// to fill loses its title or its last column. Footage is left filling:
    /// a clip with its edges trimmed still reads, a chart does not. Only
    /// called when nobody said how the picture should sit.
    func showWholePictureIfCropped(_ media: ProjectMedia, spanID: UUID, layerID: UUID) {
        guard
            media.isPicture, media.width > 0, media.height > 0,
            let layer = project.layoutSpan(spanID)?.layer(layerID),
            layer.box.fit == .fill
        else { return }
        let frame = layer.box.frame
        guard frame.width > 0, frame.height > 0 else { return }
        let boxShape = frame.width * project.resolvedAspectRatio / frame.height
        let pictureShape = Double(media.width) / Double(media.height)
        // More than a fifth of the picture would be outside the box.
        guard max(boxShape / pictureShape, pictureShape / boxShape) > 1.25 else { return }
        updateProject { project in
            project.editLayout(spanID) { span in
                guard let index = span.layers.firstIndex(where: { $0.id == layerID }) else { return }
                span.layers[index].box.fit = .fit
            }
        }
    }

    /// Puts the clips a replaced style was holding into the boxes of the one
    /// that replaced it, first clip in the first box. A clip with no box left
    /// to go in stays in the Media tab.
    func carryLayoutMedia(_ mediaIDs: [UUID], into spanID: UUID) {
        guard let span = project.layoutSpan(spanID) else { return }
        let boxes = span.layers.filter { $0.content == .empty }
        for (layer, mediaID) in zip(boxes, mediaIDs) {
            guard let media = project.media.first(where: { $0.id == mediaID }) else { continue }
            placeLayoutMedia(media, in: spanID, layerID: layer.id)
            showWholePictureIfCropped(media, spanID: spanID, layerID: layer.id)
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
