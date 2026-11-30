import AppKit
import Foundation
import UniformTypeIdentifiers

/// What the layout inspector, the canvas handles and the timeline lane call.
/// Each goes through the registered action, so a slider, a drag, a Chirpy
/// plan and a connector take the same path.
extension EditorSession {
    func changeTake(_ spanID: UUID, _ box: LayoutBoxInput? = nil, popOut: Bool? = nil) async {
        await performAppAction(LayoutTakeInput(spanID: spanID, box: box, popOut: popOut))
    }

    func addLayoutBox(_ spanID: UUID, _ box: LayoutBoxInput, mediaID: UUID? = nil, color: StudioColor? = nil) async {
        await performAppAction(LayoutAddLayerInput(spanID: spanID, box: box, mediaID: mediaID, color: color?.hex, behindTake: nil))
    }

    func changeLayoutBox(_ spanID: UUID, _ layerID: UUID, box: LayoutBoxInput? = nil, mediaID: UUID? = nil,
                         color: StudioColor? = nil, empty: Bool? = nil, behindTake: Bool? = nil) async {
        await performAppAction(LayoutSetLayerInput(
            spanID: spanID, layerID: layerID, box: box, mediaID: mediaID,
            color: color?.hex, empty: empty, behindTake: behindTake
        ))
    }

    func removeLayoutBox(_ spanID: UUID, _ layerID: UUID) async {
        await performAppAction(LayoutRemoveLayerInput(spanID: spanID, layerID: layerID))
    }

    func changeSpanBackground(
        _ spanID: UUID,
        _ kind: StyleBackgroundKind,
        color: StudioColor? = nil,
        mediaID: UUID? = nil,
        gradientID: String? = nil
    ) async {
        await performAppAction(StyleBackgroundInput(
            spanID: spanID, kind: kind, color: color?.hex, mediaID: mediaID, gradientID: gradientID
        ))
    }

    func retimeSpan(_ spanID: UUID, from start: Double, to end: Double) async {
        await performAppAction(StyleTimingInput(spanID: spanID, at: .timeAnchor(start), until: .timeAnchor(end)))
    }

    func removeSpan(_ spanID: UUID) async {
        await performAppAction(StyleRemoveInput(spanID: spanID))
    }

    /// "Choose a file" on an empty box: the open panel, then the same thing a
    /// drop does.
    func chooseFileForLayoutBox(spanID: UUID, layerID: UUID) async {
        let panel = NSOpenPanel()
        panel.title = "Choose a picture or clip"
        panel.prompt = "Use"
        panel.allowedContentTypes = [.movie, .mpeg4Movie, .quickTimeMovie, .image]
        panel.allowsMultipleSelection = false
        panel.canChooseDirectories = false
        guard await FilePanelPresenter.present(panel) == .OK, !panel.urls.isEmpty else { return }
        await dropOnLayoutBox(panel.urls, spanID: spanID, layerID: layerID)
    }

    /// Files dropped from Finder onto a box: imported, then the first one
    /// placed in it.
    func dropOnLayoutBox(_ urls: [URL], spanID: UUID, layerID: UUID) async {
        let known = Set(project.media.map(\.id))
        await importMedia(urls)
        guard let added = project.media.first(where: { !known.contains($0.id) }) else { return }
        await changeLayoutBox(spanID, layerID, mediaID: added.id)
    }
}

extension LayoutBoxInput {
    /// A change to some of a box's values; the rest are left as they are.
    static func change(
        x: Double? = nil, y: Double? = nil, width: Double? = nil, height: Double? = nil,
        fit: LayoutFit? = nil, zoom: Double? = nil, focusX: Double? = nil, focusY: Double? = nil,
        cornerRadius: Double? = nil
    ) -> LayoutBoxInput {
        LayoutBoxInput(
            x: x, y: y, width: width, height: height,
            fit: fit.map { $0 == .fit ? .fit : .fill },
            zoom: zoom, focusX: focusX, focusY: focusY, cornerRadius: cornerRadius
        )
    }

    /// Every value of a box, for a drag that moved or resized it.
    static func whole(_ box: LayoutBox) -> LayoutBoxInput {
        change(x: box.frame.x, y: box.frame.y, width: box.frame.width, height: box.frame.height,
               fit: box.fit, zoom: box.zoom, focusX: box.focusX, focusY: box.focusY, cornerRadius: box.cornerRadius)
    }
}
