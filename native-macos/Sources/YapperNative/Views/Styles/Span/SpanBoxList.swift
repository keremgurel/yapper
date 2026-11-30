import SwiftUI

/// What is in a layout: you, then every other box, one row each with a small
/// picture of what it holds. An empty box says so and offers to fill it,
/// because that is the next thing to do after picking a layout.
///
/// Picking a row picks the same box on the preview.
struct SpanBoxList: View {
    @ObservedObject var session: EditorSession
    let span: LayoutSpan
    let picked: UUID?

    private var takeFrame: CGImage? {
        session.project.clips.first.flatMap { session.thumbnailsByMedia[$0.mediaID]?.first }
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            SpanSlotRow(
                title: "You",
                detail: span.take.fit == .fit ? "Shown whole" : "Fills its box",
                isPicked: picked == nil,
                pick: { pick(nil) }
            ) {
                SpanSlotThumbnail(content: .picture(takeFrame))
            } trailing: {
                EmptyView()
            }

            ForEach(span.layers) { layer in
                SpanSlotRow(
                    title: title(of: layer),
                    detail: detail(of: layer),
                    isPicked: picked == layer.id,
                    pick: { pick(layer.id) }
                ) {
                    SpanSlotThumbnail(content: thumbnail(of: layer))
                } trailing: {
                    if layer.content == .empty {
                        SpanAddPictureButton(session: session, span: span, layer: layer)
                    }
                }
            }

            Button {
                Task {
                    await session.addLayoutBox(span.id, .change(x: 0.1, y: 0.08, width: 0.8, height: 0.34))
                    pick(session.project.layoutSpan(span.id)?.layers.last?.id)
                }
            } label: {
                Label("Add a box", systemImage: "plus")
            }
            .buttonStyle(EditorGhostButtonStyle(size: .small))
            .padding(.top, 2)
        }
    }

    /// A box's name in the list: its file, its colour, or that it is empty.
    private func title(of layer: LayoutLayer) -> String {
        switch layer.content {
        case .empty: "Empty box"
        case .color: "Colour \(session.project.contentLabel(layer))"
        case .media: session.project.contentLabel(layer)
        }
    }

    private func detail(of layer: LayoutLayer) -> String {
        if layer.content == .empty { return "Add a picture or a clip" }
        return layer.isBehindTake ? "Behind you" : (layer.box.fit == .fit ? "Shown whole" : "Fills its box")
    }

    private func thumbnail(of layer: LayoutLayer) -> SpanSlotThumbnail.Content {
        switch layer.content {
        case .empty:
            return .empty
        case let .color(color):
            return .color(color)
        case .media:
            let mediaID = session.project.overlay(of: layer)?.mediaID
            return .picture(mediaID.flatMap { session.thumbnailsByMedia[$0]?.first })
        }
    }

    /// Picks the box here and on the preview, which outlines the picked box
    /// of the picked layout only.
    private func pick(_ layer: UUID?) {
        session.selectedLayoutSpanID = span.id
        session.selectedLayoutLayerID = layer
    }
}
