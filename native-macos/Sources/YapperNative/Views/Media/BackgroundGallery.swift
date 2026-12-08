import SwiftUI

/// The background library: every generated background, drawn at the shape of
/// this video, grouped by mood. A click puts one on the main track.
struct BackgroundGallery: View {
    @ObservedObject var session: EditorSession

    /// Width over height of a tile: the video's own shape, kept between a
    /// tall phone frame and a wide one so the grid stays a grid.
    private var aspect: Double {
        min(16.0 / 9.0, max(9.0 / 16.0, session.project.resolvedAspectRatio))
    }

    private var columns: [GridItem] {
        [GridItem(.adaptive(minimum: aspect < 1 ? 74 : 132), spacing: 8, alignment: .top)]
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text(hint)
                .font(.studioCaption)
                .foregroundStyle(Color.studioTextMuted)
                .fixedSize(horizontal: false, vertical: true)

            ForEach(GradientBackground.Mood.allCases) { mood in
                VStack(alignment: .leading, spacing: 8) {
                    Text(mood.title)
                        .font(.studioLabelStrong)
                        .foregroundStyle(Color.studioTextMuted)
                    LazyVGrid(columns: columns, alignment: .leading, spacing: 10) {
                        ForEach(GradientCatalog.backgrounds(in: mood)) { background in
                            BackgroundTile(background: background, aspect: aspect, isCurrent: background.id == currentID) {
                                Task { await session.addBackgroundClip(background) }
                            }
                        }
                    }
                }
            }
        }
        .disabled(session.isBusy)
    }

    /// The background of the clip picked on the timeline, which a click here
    /// would change.
    private var currentID: String? {
        session.project.background(ofClip: session.selectedBackgroundClipID)?.id
    }

    private var hint: String {
        if currentID != nil {
            return "Click one to change the background picked on the timeline. Click away from it there to add another."
        }
        switch session.backgroundPlacement {
        case .start:
            return "Click one to open the video with it. Put pictures and text over it, and drag its edge on the timeline to make it longer."
        case .afterCurrentClip:
            return "Click one to add it after the clip under the playhead. Put pictures and text over it, and drag its edge on the timeline to make it longer."
        case .end:
            return "Click one to put it on the main track. Put pictures and text over it, and drag its edge on the timeline to make it longer."
        }
    }
}
