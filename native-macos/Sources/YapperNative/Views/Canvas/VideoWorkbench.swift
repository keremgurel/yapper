import SwiftUI

/// The speaker's own picture: where it sits in the frame, and how it moves.
///
/// Framing has been dragged on the canvas since it existed, which is right for
/// choosing a shot and useless for building a move: a push-in is two moments,
/// and the canvas only ever shows you one. The numbers and the keyframes live
/// here, where both ends of a move can be reached without losing your place.
struct VideoWorkbench: View {
    @ObservedObject var session: EditorSession

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                header

                if session.project.clips.isEmpty {
                    WorkbenchEmptyState(
                        glyph: .video,
                        title: "No video yet",
                        detail: "Import a video to frame it, change its speed or retouch it."
                    ) {
                        ImportMediaButton(session: session)
                    }
                    .padding(.top, 6)
                } else {
                    TransformInspector(
                        session: session,
                        drag: session.canvasDrag,
                        clock: session.playbackClock
                    )
                    Divider().opacity(0.45)
                    shortcuts
                }
                Spacer(minLength: 0)
            }
            .padding(InspectorMetrics.paneInset)
            .frame(maxWidth: 620, alignment: .leading)
        }
        .inspectorPane(maxWidth: 660)
    }

    /// What the tab is for, which depends on what the playhead is on.
    private var detail: String {
        let media = session.speedClip.flatMap { session.project.media(for: $0) }
        if media?.isBackground == true {
            return "A background from the library. Lay pictures, text and overlays over it."
        }
        if media?.isImage == true {
            return "A picture on the main track. Set how long it stays and how it is framed."
        }
        return "Frame the shot or keyframe a push-in. These act on the clip under the playhead."
    }

    private var header: some View {
        WorkbenchPaneHeader(title: "Video", detail: detail)
        .padding(.bottom, 8)
    }

    private var shortcuts: some View {
        HStack(spacing: 8) {
            if session.framingFillScale != nil {
                Button("Fill frame") { session.fillFrameWithVideo() }
                    .buttonStyle(EditorSecondaryButtonStyle(size: .mini))
                    .help("Zoom until the footage covers the whole frame, with no bars")
            }
            Spacer(minLength: 0)
        }
        .padding(.vertical, 10)
    }
}
