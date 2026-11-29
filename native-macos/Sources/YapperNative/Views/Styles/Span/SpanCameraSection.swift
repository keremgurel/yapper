import SwiftUI

/// Where the camera sits in the stretch: the seam and how the take is framed
/// in a split; the corners and the take's height in a card.
struct SpanCameraSection: View {
    @ObservedObject var session: EditorSession
    let span: LayoutSpan

    var body: some View {
        InspectorFoldSection("Camera", id: "styles.span.camera") {
            VStack(alignment: .leading, spacing: 6) {
                if span.isCard { cardRows } else { splitRows }
            }
        }
    }

    @ViewBuilder private var splitRows: some View {
        InspectorRow("Seam", detail: "Or drag the line on the preview.") {
            InspectorCommitSlider(value: span.region.y, range: 0.3 ... 0.72, decimals: 2) {
                await session.changeSplit(span.id, seam: $0)
            }
        }
        InspectorRow("Zoom") {
            InspectorCommitSlider(value: span.cameraZoom, range: 1 ... 2, decimals: 2) {
                await session.changeSplit(span.id, zoom: $0)
            }
        }
        InspectorRow("Focus", detail: "0 keeps the top of the take in view, 1 the bottom.") {
            InspectorCommitSlider(value: span.cameraFocusY, range: 0 ... 1, decimals: 2) {
                await session.changeSplit(span.id, focusY: $0)
            }
        }
        InspectorRow("Top margin") {
            InspectorCommitSlider(value: span.visualInset, range: 0 ... 0.15, decimals: 2) {
                await session.changeSplit(span.id, inset: $0)
            }
        }
    }

    @ViewBuilder private var cardRows: some View {
        InspectorRow("Corners") {
            InspectorCommitSlider(value: span.cornerRadius ?? 0, range: 0 ... 0.12, decimals: 2) {
                await session.changeSplit(span.id, cornerRadius: $0)
            }
        }
        InspectorRow("Height", detail: "Moves the take up or down inside the card.") {
            InspectorCommitSlider(value: span.cameraTop ?? 0, range: -0.4 ... 0.4, decimals: 2) {
                await session.changeSplit(span.id, cameraTop: $0)
            }
        }
    }
}
