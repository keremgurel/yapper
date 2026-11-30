import SwiftUI

/// A look playing on the creator's own video, drawn over its still until
/// the video is ready, so nothing goes blank while it loads.
///
/// The still and the video sit in overlays on a plain fill, so they take the
/// size they are given. As the content of the view they asked for their own
/// pixel size, and the grid around them grew past the window.
struct StyleLivePreview: View {
    @ObservedObject var preview: StylePreviewPlayer
    let planID: String
    let still: CGImage?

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
            .clipped()
            .animation(.easeOut(duration: 0.12), value: isMine)
    }
}
