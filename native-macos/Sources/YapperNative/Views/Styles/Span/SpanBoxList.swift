import SwiftUI

/// The boxes in a layout, the take first, one row each. Picking a row picks
/// the same box on the preview.
struct SpanBoxList: View {
    @ObservedObject var session: EditorSession
    let span: LayoutSpan
    let picked: UUID?

    var body: some View {
        InspectorFoldSection("Boxes", id: "styles.span.boxes", summary: "\(span.layers.count + 1)") {
            VStack(alignment: .leading, spacing: 2) {
                row(title: "You", detail: span.take.fit == .fit ? "fit" : "fill", isPicked: picked == nil) {
                    session.selectedLayoutLayerID = nil
                }
                ForEach(span.layers) { layer in
                    row(title: session.project.contentLabel(layer),
                        detail: layer.isBehindTake ? "behind you" : nil,
                        isPicked: picked == layer.id) {
                        session.selectedLayoutLayerID = layer.id
                    }
                }
                Button {
                    Task {
                        await session.addLayoutBox(span.id, .change(x: 0.1, y: 0.08, width: 0.8, height: 0.34))
                        session.selectedLayoutLayerID = session.project.layoutSpan(span.id)?.layers.last?.id
                    }
                } label: {
                    Label("Add a box", systemImage: "plus")
                }
                .buttonStyle(EditorSecondaryButtonStyle())
                .padding(.top, 6)
            }
        }
    }

    private func row(title: String, detail: String?, isPicked: Bool, pick: @escaping () -> Void) -> some View {
        Button(action: pick) {
            HStack(spacing: 8) {
                Text(title).font(.studioBody).lineLimit(1)
                Spacer(minLength: 0)
                if let detail {
                    Text(detail).font(.studioCaption).foregroundStyle(Color.studioTextMuted)
                }
            }
            .padding(.horizontal, 8)
            .frame(height: 28)
            .background(
                RoundedRectangle(cornerRadius: StudioRadius.control, style: .continuous)
                    .fill(isPicked ? Color.yapperOrange.opacity(0.16) : Color.clear)
            )
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }
}
