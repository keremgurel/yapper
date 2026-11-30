import SwiftUI

/// The project's pictures and clips as small tiles to pick from. The take on
/// the main track is left out: it is already the camera.
struct SpanMediaPicker: View {
    @ObservedObject var session: EditorSession
    var picturesOnly = false
    let chosen: UUID?
    let onPick: (ProjectMedia) -> Void

    private var choices: [ProjectMedia] {
        session.project.media.filter { media in
            !session.project.clips.contains { $0.mediaID == media.id }
                && (media.isImage || (!picturesOnly && media.duration > 0.1))
        }
    }

    var body: some View {
        if choices.isEmpty {
            Text(picturesOnly ? "Add a picture in the Media tab to use it here." : "Add a clip or picture in the Media tab to use it here.")
                .font(.studioCaption)
                .foregroundStyle(Color.studioTextMuted)
                .fixedSize(horizontal: false, vertical: true)
        } else {
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 64, maximum: 76), spacing: 8, alignment: .top)],
                      alignment: .leading, spacing: 8) {
                ForEach(choices) { media in tile(media) }
            }
        }
    }

    private func tile(_ media: ProjectMedia) -> some View {
        let isChosen = media.id == chosen
        return Button { onPick(media) } label: {
            VStack(alignment: .leading, spacing: 3) {
                ZStack {
                    Color.studioFaintFill
                    if let frame = session.thumbnailsByMedia[media.id]?.first {
                        Image(decorative: frame, scale: 1).resizable().scaledToFill()
                    }
                }
                .frame(width: 64, height: 48)
                .clipShape(RoundedRectangle(cornerRadius: StudioRadius.control, style: .continuous))
                .overlay {
                    RoundedRectangle(cornerRadius: StudioRadius.control, style: .continuous)
                        .stroke(isChosen ? Color.yapperOrange : Color.studioLine, lineWidth: isChosen ? 2 : 1)
                }
                Text(media.name).font(.studioMicro).lineLimit(1).frame(width: 64, alignment: .leading)
            }
        }
        .buttonStyle(.plain)
        .help(media.name)
        .accessibilityLabel(media.name)
        .accessibilityAddTraits(isChosen ? .isSelected : [])
    }
}
