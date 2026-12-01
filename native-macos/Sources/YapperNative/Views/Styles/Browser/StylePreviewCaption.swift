import SwiftUI

/// A caption card over a style preview, where and how the editor's canvas
/// would draw it. The canvas floors its type for legibility while editing;
/// here it is scaled with the frame so a small card looks like the video.
struct StylePreviewCaption: View {
    let cue: ProjectCaptionCue?

    var body: some View {
        GeometryReader { proxy in
            if let cue {
                let style = cue.style
                AppearanceText(
                    text: cue.text,
                    appearance: style.appearance,
                    fontSize: proxy.size.height * style.fontScale
                )
                .frame(maxWidth: max(20, proxy.size.width * style.width))
                .rotationEffect(.degrees(style.rotation))
                .position(x: proxy.size.width * style.x, y: proxy.size.height * style.y)
            }
        }
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }
}

/// The caption that follows a playing preview.
struct StylePreviewLiveCaption: View {
    @ObservedObject var clock: StylePreviewClock

    var body: some View {
        StylePreviewCaption(cue: clock.caption)
    }
}
