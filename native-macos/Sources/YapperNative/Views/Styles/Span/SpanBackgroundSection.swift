import SwiftUI

/// What fills the frame behind one stretch, picked from small pictures of
/// each choice: the project's own backdrop, the grid, a flat colour, the take
/// blurred, a picture, or a gradient from the background library.
///
/// Pictures, like an overlay's Backdrop row, because the choice is visual and
/// a row of six words was wider than a narrow pane.
struct SpanBackgroundSection: View {
    @ObservedObject var session: EditorSession
    let span: LayoutSpan

    private var kind: StyleBackgroundKind {
        switch span.background?.kind {
        case nil: .project
        case .grid: .grid
        case .color: .color
        case .blurredTake: .blurredTake
        case .image: .image
        case .gradient: .gradient
        }
    }

    @State private var pickingImage = false
    private static let defaultColor = StudioColor(hex: "#0B1020")!

    /// What the swatches show as chosen: the picture picker while it is open,
    /// otherwise what the stretch has.
    private var shown: StyleBackgroundKind { pickingImage ? .image : kind }

    private var speakerFrame: CGImage? {
        session.project.clips.first.flatMap { session.thumbnailsByMedia[$0.mediaID]?.first }
    }

    var body: some View {
        InspectorFoldSection("Background", id: "styles.span.background",
                             summary: session.project.backgroundLabel(span.background)) {
            VStack(alignment: .leading, spacing: 8) {
                LazyVGrid(columns: BackdropSwatchGrid.columns, alignment: .leading, spacing: 6) {
                    BackdropSwatch(name: "Project backdrop", selected: shown == .project) { select(.project) } picture: {
                        BackdropIconTile(systemImage: "rectangle.dashed")
                    }
                    BackdropSwatch(name: "Dotted grid", selected: shown == .grid) { select(.grid) } picture: {
                        BackdropPresetPicture(preset: .shapeGrid, colors: kind == .grid ? span.background?.gridColors : nil)
                    }
                    BackdropSwatch(name: "Colour", selected: shown == .color) { select(.color) } picture: {
                        (kind == .color ? span.background?.color ?? Self.defaultColor : Self.defaultColor).swiftUIColor
                    }
                    BackdropSwatch(name: "Blurred take", selected: shown == .blurredTake) { select(.blurredTake) } picture: {
                        blurredTake
                    }
                    BackdropSwatch(name: "Picture", selected: shown == .image) { select(.image) } picture: {
                        BackdropIconTile(systemImage: "photo")
                    }
                    // The same library the Media tab's Backgrounds shelf has.
                    ForEach(GradientCatalog.all) { gradient in
                        let selected = !pickingImage && span.background?.gradient == gradient
                        BackdropSwatch(name: gradient.name, selected: selected) {
                            pickingImage = false
                            guard !selected else { return }
                            Task { await session.changeSpanBackground(span.id, .gradient, gradientID: gradient.id) }
                        } picture: {
                            BackdropGradientPicture(gradient: gradient)
                        }
                    }
                }
                details
            }
        }
        .onChange(of: span.id) { _, _ in pickingImage = false }
    }

    @ViewBuilder private var details: some View {
        switch shown {
        case .project:
            note("The same backdrop as the rest of the video. Set it in the Video tab.")
        case .grid, .color:
            InspectorRow(kind == .grid ? "Grid colour" : "Colour") {
                SpanColorWell(color: span.background?.color ?? Self.defaultColor) { color in
                    await session.changeSpanBackground(span.id, kind, color: color)
                }
            }
        case .blurredTake:
            note("The take itself, enlarged and blurred behind the camera.")
        case .gradient:
            note("\(span.background?.gradient?.name ?? "A gradient"), from the background library.")
        case .image:
            SpanMediaPicker(session: session, picturesOnly: true, chosen: span.background?.mediaID) { media in
                pickingImage = false
                Task { await session.changeSpanBackground(span.id, .image, mediaID: media.id) }
            }
        }
    }

    private var blurredTake: some View {
        ZStack {
            if let speakerFrame {
                Image(decorative: speakerFrame, scale: 1)
                    .resizable()
                    .scaledToFill()
                    .scaleEffect(1.5)
                    .blur(radius: 3)
                    .brightness(-0.07)
            } else {
                BackdropIconTile(systemImage: "drop")
            }
        }
        .clipped()
    }

    private func select(_ choice: StyleBackgroundKind) {
        pickingImage = choice == .image
        guard choice != .image, choice != .gradient else { return }
        let color = choice == .color ? span.background?.color ?? Self.defaultColor : nil
        Task { await session.changeSpanBackground(span.id, choice, color: color) }
    }

    private func note(_ text: String) -> some View {
        Text(text).font(.studioCaption).foregroundStyle(Color.studioTextMuted)
            .fixedSize(horizontal: false, vertical: true)
    }
}
