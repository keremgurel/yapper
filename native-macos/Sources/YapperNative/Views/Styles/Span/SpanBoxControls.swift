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
        InspectorFoldSection(title, id: "styles.span.box") {
            VStack(alignment: .leading, spacing: 6) {
                if holdsPicture { framing }
                InspectorRow("Corners") {
                    InspectorCommitSlider(value: box.cornerRadius, range: LayoutBox.cornerRange, decimals: 3) {
                        await commit(.change(cornerRadius: $0))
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
