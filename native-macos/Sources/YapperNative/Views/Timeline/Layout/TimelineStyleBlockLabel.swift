import SwiftUI

/// What a style's block on the timeline says: its name, then one chip for each
/// thing it puts on screen. Pressing a chip picks that part, here, on the
/// preview and in the Styles tab. Pressing an empty box opens what fills it.
struct TimelineStyleBlockLabel: View {
    /// Held, not observed: the lane redraws the block when the project changes.
    let session: EditorSession
    let spanID: UUID
    let title: String
    let parts: [StyleBlockPart]
    let selected: Bool
    let pickedLayerID: UUID?
    /// Where on the stretch a press should bring the playhead when it is
    /// somewhere else.
    let time: Double

    @State private var fillingLayerID: UUID?

    var body: some View {
        HStack(spacing: 6) {
            HStack(spacing: 5) {
                StudioGlyph(.splitPane, size: 12)
                Text(title).lineLimit(1).fixedSize()
            }
            .font(.studioCaptionStrong)
            .foregroundStyle(Color.white.opacity(0.95))
            .padding(.trailing, 2)

            ForEach(parts) { part in
                Button { press(part) } label: {
                    StyleBlockChip(part: part, thumbnail: thumbnail(of: part), isPicked: isPicked(part))
                }
                .buttonStyle(.plain)
                .help(help(for: part))
                .accessibilityLabel(accessibilityLabel(for: part))
                .popover(isPresented: filling(part), arrowEdge: .top) {
                    if let layerID = part.layerID {
                        SpanAddPicturePopover(session: session, spanID: spanID, layerID: layerID, isOpen: filling(part))
                    }
                }
            }
        }
        .padding(.leading, selected ? 11 : 7)
        .padding(.trailing, 7)
    }

    private func isPicked(_ part: StyleBlockPart) -> Bool {
        guard selected else { return false }
        switch part.kind {
        case .you: return pickedLayerID == nil
        case .background: return false
        default: return part.layerID == pickedLayerID
        }
    }

    private func press(_ part: StyleBlockPart) {
        session.selectLayoutSpan(spanID, near: time)
        switch part.kind {
        case .you, .background:
            session.selectedLayoutLayerID = nil
        case .empty:
            session.selectedLayoutLayerID = part.layerID
            fillingLayerID = part.layerID
        case .picture, .color:
            session.selectedLayoutLayerID = part.layerID
        }
    }

    private func filling(_ part: StyleBlockPart) -> Binding<Bool> {
        Binding(
            get: { part.layerID != nil && fillingLayerID == part.layerID },
            set: { open in if !open, fillingLayerID == part.layerID { fillingLayerID = nil } }
        )
    }

    private func thumbnail(of part: StyleBlockPart) -> CGImage? {
        switch part.kind {
        case .you:
            return takeFrame
        case let .picture(mediaID):
            return mediaID.flatMap { session.thumbnailsByMedia[$0]?.first }
        case let .background(background):
            if background.kind == .blurredTake { return takeFrame }
            return background.mediaID.flatMap { session.thumbnailsByMedia[$0]?.first }
        case .color, .empty:
            return nil
        }
    }

    private var takeFrame: CGImage? {
        guard let mediaID = session.project.layoutSpan(spanID)?.mediaID else { return nil }
        return session.thumbnailsByMedia[mediaID]?.first
    }

    private func help(for part: StyleBlockPart) -> String {
        switch part.kind {
        case .you: "You, in this style. Click to adjust your box."
        case .picture: "\(part.title). Click to adjust its box."
        case .color: "A colour box. Click to adjust it."
        case .empty: "An empty box. Click to put a picture or clip in it."
        case .background: "Behind everything: \(part.title)."
        }
    }

    private func accessibilityLabel(for part: StyleBlockPart) -> String {
        switch part.kind {
        case .you: "You"
        case .picture: "Picture: \(part.title)"
        case .color: "Colour box"
        case .empty: "Empty box, add a picture"
        case .background: "Background: \(part.title)"
        }
    }
}
