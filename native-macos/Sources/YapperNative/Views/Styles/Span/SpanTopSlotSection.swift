import SwiftUI

/// What fills the area above the camera: a picture or clip from the project,
/// a flat colour, or nothing so the background shows. A picture can be
/// zoomed and panned inside the slot.
struct SpanTopSlotSection: View {
    @ObservedObject var session: EditorSession
    let span: LayoutSpan

    enum Fill: Hashable { case media, color, empty }

    private var fill: Fill {
        if session.project.topOverlay(of: span) != nil { return .media }
        return span.topColor == nil ? .empty : .color
    }

    @State private var pickingMedia = false

    var body: some View {
        InspectorFoldSection("Top", id: "styles.span.top", summary: session.project.topSlotLabel(span)) {
            VStack(alignment: .leading, spacing: 10) {
                InspectorSegmentedControl(
                    options: [.init(value: Fill.media, label: "Picture"), .init(value: .color, label: "Colour"),
                              .init(value: .empty, label: "Empty")],
                    selection: pickingMedia ? .media : fill,
                    onSelect: select
                )
                switch pickingMedia ? .media : fill {
                case .media: mediaControls
                case .color: colorControls
                case .empty:
                    Text("The background shows through. Drop a picture on the top of the preview to fill it.")
                        .font(.studioCaption).foregroundStyle(Color.studioTextMuted)
                        .fixedSize(horizontal: false, vertical: true)
                }
            }
        }
        .onChange(of: span.id) { _, _ in pickingMedia = false }
    }

    private func select(_ choice: Fill) {
        switch choice {
        case .media:
            pickingMedia = true
        case .color:
            pickingMedia = false
            Task { await session.changeTopSlot(span.id, color: span.topColor ?? StudioColor(hex: "#101828")!) }
        case .empty:
            pickingMedia = false
            Task { await session.changeTopSlot(span.id, empty: true) }
        }
    }

    @ViewBuilder private var mediaControls: some View {
        let current = session.project.topOverlay(of: span)?.mediaID
        SpanMediaPicker(session: session, chosen: current) { media in
            pickingMedia = false
            Task { await session.changeTopSlot(span.id, mediaID: media.id) }
        }
        if current != nil {
            SpanTopFrameControls(session: session, span: span)
        }
    }

    private var colorControls: some View {
        InspectorRow("Colour") {
            SpanColorWell(color: span.topColor ?? StudioColor(hex: "#101828")!) { color in
                await session.changeTopSlot(span.id, color: color)
            }
        }
    }
}

/// Zoom and pan of the picture inside the top slot.
struct SpanTopFrameControls: View {
    @ObservedObject var session: EditorSession
    let span: LayoutSpan

    private var frame: TopVisualFrame { span.topFrame ?? .centred }

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            InspectorRow("Zoom") {
                InspectorCommitSlider(value: frame.zoom, range: TopVisualFrame.zoomRange, decimals: 2) {
                    await session.changeTopSlot(span.id, zoom: $0)
                }
            }
            InspectorRow("Left to right") {
                InspectorCommitSlider(value: frame.focusX, range: 0 ... 1, decimals: 2) {
                    await session.changeTopSlot(span.id, focusX: $0)
                }
            }
            InspectorRow("Top to bottom") {
                InspectorCommitSlider(value: frame.focusY, range: 0 ... 1, decimals: 2) {
                    await session.changeTopSlot(span.id, focusY: $0)
                }
            }
        }
    }
}
