import SwiftUI

/// The boxes of the layout under the playhead, on the preview, while paused.
/// Click a box to pick it (the Styles tab shows its controls), drag it to move
/// it, drag a corner of the picked one to resize it. The outline follows the
/// pointer and the picture is redrawn when it is let go, through the same
/// actions Chirpy uses.
///
/// Stacked under the text and the captions, so a click on either still
/// reaches them, and over the overlays, so a picture in a box moves as a box.
struct LayoutBoxHandles: View {
    @ObservedObject var session: EditorSession
    /// Watched so the outlines come and go with the layout under the
    /// playhead. The session does not publish the time itself.
    @ObservedObject var cursor: PlaybackCursor
    let stageSize: CGSize

    @State private var draft: Draft?

    struct Draft: Equatable {
        let box: UUID?
        var frame: OverlayBox
    }

    var body: some View {
        if !session.isPlaying, let id = cursor.canvasItems.layoutSpanID, let span = session.project.layoutSpan(id) {
            ZStack(alignment: .topLeading) {
                // Back to front, the way they are drawn, so the front-most
                // box under a click is the one that gets it.
                ForEach(span.layers.filter(\.isBehindTake)) { layer in
                    box(layer.id, frame: layer.box.frame, in: span)
                }
                box(nil, frame: span.take.frame, in: span)
                ForEach(span.layers.filter { !$0.isBehindTake }) { layer in
                    box(layer.id, frame: layer.box.frame, in: span)
                }
            }
            .frame(width: stageSize.width, height: stageSize.height, alignment: .topLeading)
            .onChange(of: span.id) { _, _ in draft = nil }
        }
    }

    private func isPicked(_ id: UUID?, in span: LayoutSpan) -> Bool {
        session.selectedLayoutSpanID == span.id && session.selectedLayoutLayerID == id
    }

    @ViewBuilder
    private func box(_ id: UUID?, frame: OverlayBox, in span: LayoutSpan) -> some View {
        let shown = draft?.box == id && draft != nil ? draft!.frame : frame
        let rect = rect(shown)
        let picked = isPicked(id, in: span)
        let isEmpty = id.flatMap { span.layer($0) }?.content == .empty
        LayoutBoxOutline(isPicked: picked, isDragging: draft?.box == id && draft != nil)
            .background { if isEmpty { LayoutBoxPlaceholder(size: rect.size) } }
            .frame(width: max(1, rect.width), height: max(1, rect.height))
            .contentShape(Rectangle())
            .onTapGesture { pick(id, in: span) }
            .gesture(moveGesture(id, frame: frame, in: span))
            .overlay {
                if picked {
                    ForEach(LayoutBoxDrag.Corner.allCases, id: \.self) { corner in
                        LayoutBoxCornerGrip()
                            .position(point(corner, in: rect.size))
                            .gesture(resizeGesture(id, corner: corner, frame: frame, in: span))
                    }
                }
            }
            .offset(x: rect.minX, y: rect.minY)
            .help(id == nil ? "You. Drag to move, or pick and drag a corner to resize." : "A box. Drag to move it.")
    }

    private func pick(_ id: UUID?, in span: LayoutSpan) {
        session.selectedLayoutSpanID = span.id
        session.selectedLayoutLayerID = id
        session.requestInspector(WorkbenchTab.styles.rawValue)
    }

    private func moveGesture(_ id: UUID?, frame: OverlayBox, in span: LayoutSpan) -> some Gesture {
        DragGesture(minimumDistance: 2, coordinateSpace: .named(CanvasCoordinateSpace.stage))
            .onChanged { value in
                if draft == nil { pick(id, in: span) }
                draft = Draft(box: id, frame: LayoutBoxDrag.moved(frame, dx: dx(value), dy: dy(value)))
            }
            .onEnded { _ in commit(span) }
    }

    private func resizeGesture(_ id: UUID?, corner: LayoutBoxDrag.Corner, frame: OverlayBox, in span: LayoutSpan) -> some Gesture {
        DragGesture(minimumDistance: 1, coordinateSpace: .named(CanvasCoordinateSpace.stage))
            .onChanged { value in
                draft = Draft(box: id, frame: LayoutBoxDrag.resized(frame, corner: corner, dx: dx(value), dy: dy(value)))
            }
            .onEnded { _ in commit(span) }
    }

    private func commit(_ span: LayoutSpan) {
        guard let landed = draft else { return }
        let change = LayoutBoxInput.change(x: landed.frame.x, y: landed.frame.y,
                                           width: landed.frame.width, height: landed.frame.height)
        Task {
            if let layer = landed.box {
                await session.changeLayoutBox(span.id, layer, box: change)
            } else {
                await session.changeTake(span.id, change)
            }
            draft = nil
        }
    }

    private func dx(_ value: DragGesture.Value) -> Double {
        stageSize.width > 0 ? (value.location.x - value.startLocation.x) / stageSize.width : 0
    }

    private func dy(_ value: DragGesture.Value) -> Double {
        stageSize.height > 0 ? (value.location.y - value.startLocation.y) / stageSize.height : 0
    }

    private func rect(_ frame: OverlayBox) -> CGRect {
        CGRect(x: frame.x * stageSize.width, y: frame.y * stageSize.height,
               width: frame.width * stageSize.width, height: frame.height * stageSize.height)
    }

    private func point(_ corner: LayoutBoxDrag.Corner, in size: CGSize) -> CGPoint {
        switch corner {
        case .topLeading: .zero
        case .topTrailing: CGPoint(x: size.width, y: 0)
        case .bottomLeading: CGPoint(x: 0, y: size.height)
        case .bottomTrailing: CGPoint(x: size.width, y: size.height)
        }
    }
}
