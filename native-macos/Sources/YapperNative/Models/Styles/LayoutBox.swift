import CoreGraphics
import Foundation

/// One box in a layout: where it sits on the frame and how what it holds is
/// shown inside it. The take and every picture, clip or colour in a layout is
/// one of these, so "make me bigger", "show the whole chart" and "round the
/// corners" are the same few properties whichever box they land on.
struct LayoutBox: Codable, Equatable, Sendable {
    /// Where the box sits, as fractions of the frame from its top left.
    var frame: OverlayBox
    /// Fill covers the box and crops what does not fit; fit shows all of it,
    /// with the background around it.
    var fit: LayoutFit = .fill
    /// 1 is exactly filled or fitted. Higher crops closer, lower shrinks it
    /// inside the box.
    var zoom: Double = 1
    /// The point of the picture kept in view, from 0 (left, top) to 1 (right,
    /// bottom). Also where a smaller picture sits inside its box.
    var focusX: Double = 0.5
    var focusY: Double = 0.5
    /// Rounding of the corners, as a fraction of the frame's width.
    var cornerRadius: Double = 0

    static let zoomRange = 0.25 ... 4.0
    static let cornerRange = 0.0 ... 0.2
    /// Smaller than this and nobody can see what is in it.
    static let minimumSide = 0.05

    static let fullFrame = LayoutBox(frame: OverlayBox(x: 0, y: 0, width: 1, height: 1))

    /// Kept on the frame and inside the ranges, so a box from a model or a
    /// hand-edited file always draws.
    var clamped: LayoutBox {
        var box = self
        let width = Self.clamp(frame.width, Self.minimumSide ... 1)
        let height = Self.clamp(frame.height, Self.minimumSide ... 1)
        box.frame = OverlayBox(
            x: Self.clamp(frame.x, -width + Self.minimumSide ... 1 - Self.minimumSide),
            y: Self.clamp(frame.y, -height + Self.minimumSide ... 1 - Self.minimumSide),
            width: width,
            height: height
        )
        box.zoom = Self.clamp(zoom, Self.zoomRange)
        box.focusX = Self.clamp(focusX, 0 ... 1)
        box.focusY = Self.clamp(focusY, 0 ... 1)
        box.cornerRadius = Self.clamp(cornerRadius, Self.cornerRange)
        return box
    }

    /// The box in pixels of a frame this size, origin at the top left.
    func rect(in size: CGSize) -> CGRect {
        CGRect(x: frame.x * size.width, y: frame.y * size.height,
               width: frame.width * size.width, height: frame.height * size.height)
    }

    private static func clamp(_ value: Double, _ range: ClosedRange<Double>) -> Double {
        guard value.isFinite else { return range.lowerBound }
        return min(range.upperBound, max(range.lowerBound, value))
    }
}

enum LayoutFit: String, Codable, Equatable, Sendable, CaseIterable {
    case fill
    case fit
}

/// Where a picture of some shape lands in a box: the rectangle it is drawn
/// at, the part of it that shows, and which part of the picture that is.
/// The take and an overlay are both placed with this, so they behave alike.
struct LayoutPlacement: Equatable, Sendable {
    /// The whole picture as drawn, in pixels from the frame's top left. It
    /// may reach outside the box when it fills.
    let drawn: CGRect
    /// The part that shows: the drawn picture cut to the box.
    let visible: CGRect
    /// The same part as fractions of the picture, origin at its top left.
    let crop: OverlayCrop

    static func place(_ box: LayoutBox, mediaAspect: Double, in size: CGSize) -> LayoutPlacement {
        let rect = box.rect(in: size)
        let aspect = mediaAspect.isFinite && mediaAspect > 0 ? mediaAspect : 1
        guard rect.width > 0, rect.height > 0 else {
            return LayoutPlacement(drawn: rect, visible: rect, crop: .full)
        }
        // A picture one pixel tall, scaled to the box.
        let covering = max(rect.width / aspect, rect.height)
        let fitting = min(rect.width / aspect, rect.height)
        let height = (box.fit == .fill ? covering : fitting) * box.zoom
        let width = height * aspect
        let drawn = CGRect(
            x: rect.minX + (rect.width - width) * box.focusX,
            y: rect.minY + (rect.height - height) * box.focusY,
            width: width,
            height: height
        )
        let visible = drawn.intersection(rect)
        guard !visible.isNull, visible.width > 0, visible.height > 0 else {
            return LayoutPlacement(drawn: drawn, visible: rect, crop: .full)
        }
        // Rounded, so a picture shown whole reads as uncropped rather than
        // as a crop a hair short of it.
        let snap = { (value: Double) in (value * 1_000_000).rounded() / 1_000_000 }
        let crop = OverlayCrop(
            x: snap((visible.minX - drawn.minX) / drawn.width),
            y: snap((visible.minY - drawn.minY) / drawn.height),
            width: snap(visible.width / drawn.width),
            height: snap(visible.height / drawn.height)
        )
        return LayoutPlacement(drawn: drawn, visible: visible, crop: crop)
    }
}
