import SwiftUI

/// How what a box holds sits inside it: filled or fitted, how close, which
/// part stays in view, and its corners. The same rows for the take and for
/// every picture, so there is one set of controls to learn.
struct SpanBoxControls: View {
    let title: String
    let box: LayoutBox
    /// A colour or an empty box has nothing to fit or frame, only corners.
    var holdsPicture = true
    let commit: (LayoutBoxInput) async -> Void

    var body: some View {
        InspectorFoldSection(title, id: "styles.span.adjust", summary: "Fill or whole, zoom, corners", openByDefault: false) {
            VStack(alignment: .leading, spacing: InspectorMetrics.rowSpacing) {
                if holdsPicture { framing }
                // Shown as a percentage of the frame's width. The stored
                // fraction read as "0.040", which says nothing about roundness.
                InspectorRow("Corners") {
                    InspectorCommitSlider(
                        value: box.cornerRadius * 100,
                        range: (LayoutBox.cornerRange.lowerBound * 100) ... (LayoutBox.cornerRange.upperBound * 100),
                        decimals: 1
                    ) {
                        await commit(.change(cornerRadius: $0 / 100))
                    }
                }
            }
        }
    }

    @ViewBuilder
    private var framing: some View {
        InspectorRow("Shows") {
            InspectorSegmentedControl(
                options: [.init(value: LayoutFit.fill, label: "Fill"), .init(value: LayoutFit.fit, label: "Whole")],
                selection: box.fit,
                onSelect: { fit in Task { await commit(.change(fit: fit)) } }
            )
        }
        InspectorRow("Zoom") {
            InspectorCommitSlider(value: box.zoom, range: LayoutBox.zoomRange, decimals: 2) {
                await commit(.change(zoom: $0))
            }
        }
        InspectorRow("Left to right") {
            InspectorCommitSlider(value: box.focusX, range: 0 ... 1, decimals: 2) {
                await commit(.change(focusX: $0))
            }
        }
        InspectorRow("Top to bottom") {
            InspectorCommitSlider(value: box.focusY, range: 0 ... 1, decimals: 2) {
                await commit(.change(focusY: $0))
            }
        }
    }
}
