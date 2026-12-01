import SwiftUI

/// A look playing on the creator's own video, drawn over its still until
/// the video is ready, so nothing goes blank while it loads. The caption
/// card is drawn over both, as the editor's canvas draws it.
///
/// The still and the video sit in overlays on a plain fill, so they take the
/// size they are given. As the content of the view they asked for their own
/// pixel size, and the grid around them grew past the window.
struct StyleLivePreview: View {
    @ObservedObject var preview: StylePreviewPlayer
    let planID: String
    let still: CGImage?
    /// The card on screen in the still.
    var stillCaption: ProjectCaptionCue?

    private var isMine: Bool { preview.shownPlanID == planID && preview.isReady }

    var body: some View {
        Color.studioFaintFill
            .overlay {
                if let still {
                    Image(decorative: still, scale: 1).resizable().scaledToFill()
                } else if !isMine {
                    ProgressView().controlSize(.small)
                }
            }
            .overlay {
                if isMine {
                    NativePlayerView(player: preview.player)
                        .allowsHitTesting(false)
                        .transition(.opacity)
                }
            }
            .overlay {
                if isMine {
                    StylePreviewLiveCaption(clock: preview.clock)
                } else if still != nil {
                    StylePreviewCaption(cue: stillCaption)
                }
            }
            .clipped()
            .animation(.easeOut(duration: 0.12), value: isMine)
    }
}
