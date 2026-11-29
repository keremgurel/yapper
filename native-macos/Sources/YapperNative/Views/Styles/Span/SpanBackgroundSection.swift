import SwiftUI

/// What fills the frame behind one stretch: the project's own backdrop, the
/// grid, a flat colour, the take blurred, or a picture.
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
        }
    }

    @State private var pickingImage = false
    private static let defaultColor = StudioColor(hex: "#0B1020")!

    var body: some View {
        InspectorFoldSection("Background", id: "styles.span.background",
                             summary: session.project.backgroundLabel(span.background)) {
            VStack(alignment: .leading, spacing: 10) {
                InspectorSegmentedControl(
                    options: [.init(value: StyleBackgroundKind.project, label: "Project"),
                              .init(value: .grid, label: "Grid"), .init(value: .color, label: "Colour"),
                              .init(value: .blurredTake, label: "Blur"), .init(value: .image, label: "Picture")],
                    selection: pickingImage ? .image : kind,
                    onSelect: select
                )
                details
            }
        }
        .onChange(of: span.id) { _, _ in pickingImage = false }
    }

    @ViewBuilder private var details: some View {
        switch pickingImage ? .image : kind {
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
        case .image:
            SpanMediaPicker(session: session, picturesOnly: true, chosen: span.background?.mediaID) { media in
                pickingImage = false
                Task { await session.changeSpanBackground(span.id, .image, mediaID: media.id) }
            }
        }
    }

    private func select(_ choice: StyleBackgroundKind) {
        pickingImage = choice == .image
        guard choice != .image else { return }
        let color = choice == .color ? span.background?.color ?? Self.defaultColor : nil
        Task { await session.changeSpanBackground(span.id, choice, color: color) }
    }

    private func note(_ text: String) -> some View {
        Text(text).font(.studioCaption).foregroundStyle(Color.studioTextMuted)
            .fixedSize(horizontal: false, vertical: true)
    }
}
