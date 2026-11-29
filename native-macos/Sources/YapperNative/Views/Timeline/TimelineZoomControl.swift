import SwiftUI

/// The zoom slider at the end of the timeline toolbar.
///
/// The only toolbar control that follows viewport scale, so horizontal panning
/// does not ask SwiftUI to rebuild the fixed action buttons beside it.
struct TimelineZoomControl: View {
    @ObservedObject var viewport: TimelineViewportState
    let layout: TimelineViewportLayout

    var body: some View {
        HStack(spacing: 4) {
            TimelineIconButton(title: "Zoom out", glyph: .zoomOut) { step(by: 0.8) }
            Slider(value: zoom, in: TimelineZoomGeometry.scaleRange)
                .frame(width: 120)
                .controlSize(.mini)
                .studioHoverTip("Zoom", shortcut: "pinch or ⌘-scroll")
                .accessibilityLabel("Timeline zoom")
            TimelineIconButton(title: "Zoom in", glyph: .zoomIn) { step(by: 1.25) }
        }
        .foregroundStyle(Color.studioTextMuted)
        .fixedSize()
    }

    private func step(by factor: Double) {
        let range = TimelineZoomGeometry.scaleRange
        let next = min(range.upperBound, max(range.lowerBound, viewport.pointsPerSecond * factor))
        viewport.setPointsPerSecond(next, anchorX: layout.viewportWidth / 2, layout: layout)
    }

    /// The slider has no pointer to anchor to, so it zooms about the middle of
    /// the viewport the way the zoom control in any editor does.
    private var zoom: Binding<Double> {
        Binding(
            get: { viewport.pointsPerSecond },
            set: { value in
                viewport.setPointsPerSecond(
                    value,
                    anchorX: layout.viewportWidth / 2,
                    layout: layout
                )
            }
        )
    }
}
