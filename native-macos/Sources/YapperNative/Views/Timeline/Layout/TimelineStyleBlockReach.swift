import SwiftUI

/// The part of a style's block that reaches down over the take: a faint tint
/// and an outline around the stretch the style covers, joined to the head
/// above it. It is what makes the head and that stretch of the take read as
/// one block. Drawn only; every press goes through to the clip underneath.
struct TimelineStyleBlockReach: View {
    let range: ClosedRange<Double>
    let selected: Bool
    let contentWidth: Double
    let projectDuration: Double

    /// From the top of the head to the bottom of the take's picture.
    static let height = TimelineRowLayout.layoutHeadGap + TimelineLayoutBar.height + TimelineRowLayout.takePictureHeight

    var body: some View {
        let startX = contentWidth * range.lowerBound / max(0.001, projectDuration)
        let width = max(2, contentWidth * (range.upperBound - range.lowerBound) / max(0.001, projectDuration))
        let shape = RoundedRectangle(cornerRadius: StudioRadius.control, style: .continuous)
        shape
            .fill(StyleBlockPalette.line.opacity(0.10))
            .overlay {
                shape.strokeBorder(
                    selected ? Color.yapperOrange.opacity(0.7) : StyleBlockPalette.line.opacity(0.6),
                    lineWidth: 1
                )
            }
            .frame(width: width, height: Self.height)
            .offset(x: startX)
            .allowsHitTesting(false)
            .accessibilityHidden(true)
    }
}
