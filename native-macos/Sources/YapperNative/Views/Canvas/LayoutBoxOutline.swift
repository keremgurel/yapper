import SwiftUI

/// The edge of a layout box on the preview: a faint dashed line so the
/// layout's structure is visible while paused, orange once picked.
struct LayoutBoxOutline: View {
    let isPicked: Bool
    let isDragging: Bool

    var body: some View {
        Rectangle()
            .fill(Color.clear)
            .overlay {
                if isPicked || isDragging {
                    Rectangle().stroke(Color.yapperOrange.opacity(isDragging ? 1 : 0.9), lineWidth: 1.5)
                } else {
                    Rectangle().stroke(Color.white.opacity(0.35), style: StrokeStyle(lineWidth: 1, dash: [4, 4]))
                }
            }
    }
}

/// A corner of the picked box, dragged to resize it.
struct LayoutBoxCornerGrip: View {
    var body: some View {
        RoundedRectangle(cornerRadius: 2, style: .continuous)
            .fill(Color.white)
            .overlay {
                RoundedRectangle(cornerRadius: 2, style: .continuous).stroke(Color.yapperOrange, lineWidth: 1.5)
            }
            .frame(width: 10, height: 10)
            .contentShape(Rectangle().inset(by: -6))
            .cursor(.crosshair)
            .accessibilityLabel("Resize")
    }
}
