import SwiftUI

/// One box of a layout as a row: a small picture of what it holds, its name,
/// one line about it, and whatever it offers at the end.
struct SpanSlotRow<Thumbnail: View, Trailing: View>: View {
    let title: String
    let detail: String
    let isPicked: Bool
    let pick: () -> Void
    @ViewBuilder var thumbnail: Thumbnail
    @ViewBuilder var trailing: Trailing

    @State private var isHovering = false

    var body: some View {
        HStack(spacing: 10) {
            thumbnail
            // The name and its line are one thing to press. The button at the
            // end stays its own, so pressing it is not read as picking the row:
            // wrapped together, "Add picture" could not be reached at all.
            VStack(alignment: .leading, spacing: 1) {
                Text(title).font(.studioBodyStrong).lineLimit(1)
                Text(detail).font(.studioCaption).foregroundStyle(Color.studioTextMuted).lineLimit(1)
            }
            .accessibilityElement(children: .combine)
            .accessibilityAddTraits(isPicked ? [.isButton, .isSelected] : .isButton)
            .accessibilityAction(.default, pick)
            Spacer(minLength: 6)
            trailing
        }
        .padding(.horizontal, 8)
        .frame(minHeight: 52)
        .background(
            fill,
            in: RoundedRectangle(cornerRadius: StudioRadius.field, style: .continuous)
        )
        .contentShape(Rectangle())
        .onTapGesture(perform: pick)
        .onHover { isHovering = $0 }
        .clickableCursor()
    }

    private var fill: Color {
        if isPicked { return .studioSelectedFill }
        return isHovering ? .studioFaintFill : .clear
    }
}

/// What a box holds, at the size of a row: the picture, the colour, or a
/// dashed outline for nothing yet.
struct SpanSlotThumbnail: View {
    enum Content {
        case picture(CGImage?)
        case color(StudioColor)
        case empty
    }

    let content: Content
    private let shape = RoundedRectangle(cornerRadius: StudioRadius.control, style: .continuous)

    var body: some View {
        Group {
            switch content {
            case let .picture(image):
                ZStack {
                    Color.studioTray
                    if let image { Image(decorative: image, scale: 1).resizable().scaledToFill() }
                }
            case let .color(color):
                color.swiftUIColor
            case .empty:
                ZStack {
                    Color.clear
                    Image(systemName: "plus")
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundStyle(Color.studioTextMuted)
                }
            }
        }
        .frame(width: 36, height: 36)
        .clipShape(shape)
        .overlay {
            if case .empty = content {
                shape.strokeBorder(Color.studioTextMuted.opacity(0.7), style: StrokeStyle(lineWidth: 1, dash: [3, 3]))
            } else {
                shape.strokeBorder(Color.studioLineStrong, lineWidth: 1)
            }
        }
        .accessibilityHidden(true)
    }
}

/// Fills an empty box: pick something already in the project, or choose a
/// file. The step a layout is waiting for, so it sits on the row itself.
struct SpanAddPictureButton: View {
    @ObservedObject var session: EditorSession
    let span: LayoutSpan
    let layer: LayoutLayer

    @State private var isOpen = false

    var body: some View {
        Button("Add picture") { isOpen = true }
            .buttonStyle(EditorPrimaryButtonStyle(size: .mini))
            .help("Put a picture or a clip in this box")
            .popover(isPresented: $isOpen, arrowEdge: .trailing) {
                VStack(alignment: .leading, spacing: 10) {
                    Text("Put in this box")
                        .font(.studioBodyStrong)
                    SpanMediaPicker(session: session, chosen: nil) { media in
                        isOpen = false
                        Task { await session.changeLayoutBox(span.id, layer.id, mediaID: media.id) }
                    }
                    Button {
                        isOpen = false
                        Task { await session.chooseFileForLayoutBox(spanID: span.id, layerID: layer.id) }
                    } label: {
                        Label("Choose a file", systemImage: "folder")
                    }
                    .buttonStyle(EditorSecondaryButtonStyle(size: .small))
                    Text("Or drop a file on the box in the preview.")
                        .font(.studioCaption)
                        .foregroundStyle(Color.studioTextMuted)
                }
                .padding(14)
                .frame(width: 280, alignment: .leading)
            }
    }
}
