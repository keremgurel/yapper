import Foundation

/// How a split's top visual is cropped inside its slot: how close it is
/// zoomed, and which point of the picture stays in view.
struct TopVisualFrame: Codable, Equatable, Sendable {
    static let zoomRange = 1.0 ... 4.0

    /// 1 shows as much of the picture as the slot allows.
    var zoom: Double = 1
    /// The point kept in view, as fractions of the picture: 0 the left or top
    /// edge, 1 the right or bottom.
    var focusX: Double = 0.5
    var focusY: Double = 0.5

    static let centred = TopVisualFrame()

    var clamped: TopVisualFrame {
        TopVisualFrame(
            zoom: min(Self.zoomRange.upperBound, max(Self.zoomRange.lowerBound, zoom.isFinite ? zoom : 1)),
            focusX: min(1, max(0, focusX.isFinite ? focusX : 0.5)),
            focusY: min(1, max(0, focusY.isFinite ? focusY : 0.5))
        )
    }

    /// The part of the picture to show, given how much of it the slot shows
    /// at zoom 1 (`base`, centred): that much narrowed by the zoom, slid over
    /// the whole picture so the focus point sits as near its middle as the
    /// picture's edges allow. Centred at zoom 1, this is `base` itself.
    func crop(sizedLike base: OverlayCrop) -> OverlayCrop {
        let frame = clamped
        let width = base.width / frame.zoom
        let height = base.height / frame.zoom
        let x = min(1 - width, max(0, frame.focusX - width / 2))
        let y = min(1 - height, max(0, frame.focusY - height / 2))
        return OverlayCrop(x: x, y: y, width: width, height: height).clamped
    }
}
