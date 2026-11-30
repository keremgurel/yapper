import SwiftUI

/// What opens from an empty box, wherever the box is shown: the Styles tab's
/// row or the style's block on the timeline. Pick something already in the
/// project, or choose a file.
struct SpanAddPicturePopover: View {
    @ObservedObject var session: EditorSession
    let spanID: UUID
    let layerID: UUID
    @Binding var isOpen: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Put in this box")
                .font(.studioBodyStrong)
            SpanMediaPicker(session: session, chosen: nil) { media in
                isOpen = false
                Task { await session.changeLayoutBox(spanID, layerID, mediaID: media.id) }
            }
            Button {
                isOpen = false
                Task { await session.chooseFileForLayoutBox(spanID: spanID, layerID: layerID) }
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
