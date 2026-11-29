import Foundation

/// Where a layout box lands when it is dragged or one of its corners is,
/// in fractions of the frame.
enum LayoutBoxDrag {
    enum Corner: CaseIterable, Sendable {
        case topLeading, topTrailing, bottomLeading, bottomTrailing
    }

    /// Moved by `dx`, `dy`. It may hang off the frame, as long as some of it
    /// stays on.
    static func moved(_ frame: OverlayBox, dx: Double, dy: Double) -> OverlayBox {
        let margin = LayoutBox.minimumSide
        return OverlayBox(
            x: min(1 - margin, max(margin - frame.width, frame.x + dx)),
            y: min(1 - margin, max(margin - frame.height, frame.y + dy)),
            width: frame.width,
            height: frame.height
        )
    }

    /// One corner dragged by `dx`, `dy`, the opposite corner holding still.
    /// Never smaller than a box can be.
    static func resized(_ frame: OverlayBox, corner: Corner, dx: Double, dy: Double) -> OverlayBox {
        let minimum = LayoutBox.minimumSide
        var left = frame.x, top = frame.y
        var right = frame.x + frame.width, bottom = frame.y + frame.height
        switch corner {
        case .topLeading: left = min(right - minimum, left + dx); top = min(bottom - minimum, top + dy)
        case .topTrailing: right = max(left + minimum, right + dx); top = min(bottom - minimum, top + dy)
        case .bottomLeading: left = min(right - minimum, left + dx); bottom = max(top + minimum, bottom + dy)
        case .bottomTrailing: right = max(left + minimum, right + dx); bottom = max(top + minimum, bottom + dy)
        }
        return OverlayBox(x: left, y: top, width: min(1, right - left), height: min(1, bottom - top))
    }
}
