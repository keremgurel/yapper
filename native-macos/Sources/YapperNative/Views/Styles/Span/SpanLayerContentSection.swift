import SwiftUI

/// What a box holds: a picture or clip from the project, a flat colour, or
/// nothing yet. Also whether it sits behind you, and taking it out.
struct SpanLayerContentSection: View {
    @ObservedObject var session: EditorSession
    let span: LayoutSpan
    let layer: LayoutLayer

    enum Fill: Hashable { case media, color, empty }

    @State private var pickingMedia = false

    private var fill: Fill {
        switch layer.content {
        case .media: .media
        case .color: .color
        case .empty: .empty
        }
    }

    private var color: StudioColor {
        if case let .color(color) = layer.content { return color }
        return StudioColor(hex: "#101828")!
    }

    var body: some View {
        InspectorFoldSection("What it holds", id: "styles.span.content", summary: "Clip, colour or nothing", openByDefault: false) {
            VStack(alignment: .leading, spacing: 10) {
                InspectorSegmentedControl(
                    options: [.init(value: Fill.media, label: "Clip"), .init(value: .color, label: "Colour"),
                              .init(value: .empty, label: "Empty")],
                    selection: pickingMedia ? .media : fill,
                    onSelect: select
                )
                switch pickingMedia ? .media : fill {
                case .media:
                    SpanMediaPicker(session: session, chosen: session.project.overlay(of: layer)?.mediaID) { media in
                        pickingMedia = false
                        Task { await session.changeLayoutBox(span.id, layer.id, mediaID: media.id) }
                    }
                case .color:
                    InspectorRow("Colour") {
                        SpanColorWell(color: color) { await session.changeLayoutBox(span.id, layer.id, color: $0) }
                    }
                case .empty:
                    Text("The background shows through. Drop a clip or picture on this box in the preview to fill it.")
                        .font(.studioCaption).foregroundStyle(Color.studioTextMuted)
                        .fixedSize(horizontal: false, vertical: true)
                        // Capped, or this one line asks for more width than
                        // the pane has beside the cards and the whole tab
                        // drops to one column while it shows.
                        .frame(maxWidth: 300, alignment: .leading)
                }
                InspectorCheckbox(title: "Behind you", isOn: Binding(
                    get: { layer.isBehindTake },
                    set: { behind in Task { await session.changeLayoutBox(span.id, layer.id, behindTake: behind) } }
                ))
                Button(role: .destructive) {
                    session.selectedLayoutLayerID = nil
                    Task { await session.removeLayoutBox(span.id, layer.id) }
                } label: {
                    Label("Remove this box", systemImage: "trash")
                }
                .buttonStyle(EditorSecondaryButtonStyle(size: .mini))
            }
        }
        .onChange(of: layer.id) { _, _ in pickingMedia = false }
    }

    private func select(_ choice: Fill) {
        switch choice {
        case .media:
            pickingMedia = true
        case .color:
            pickingMedia = false
            Task { await session.changeLayoutBox(span.id, layer.id, color: color) }
        case .empty:
            pickingMedia = false
            Task { await session.changeLayoutBox(span.id, layer.id, empty: true) }
        }
    }
}
