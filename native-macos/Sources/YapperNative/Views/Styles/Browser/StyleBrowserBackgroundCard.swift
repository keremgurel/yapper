import SwiftUI

/// A still background in the browser's grid: the swatch at the video's shape
/// and its name. A click picks it for the side preview; a double click puts
/// it on the main track.
struct StyleBrowserBackgroundCard: View {
    let background: GradientBackground
    let aspect: Double
    let isPicked: Bool
    let pick: () -> Void
    let use: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            BackgroundSwatch(background: background, aspect: aspect, paintWidth: 220, isCurrent: isPicked, cornerRadius: 12)
            Text(background.name)
                .font(isPicked ? .studioCaptionStrong : .studioCaption)
                .foregroundStyle(isPicked ? Color.primary : Color.studioTextMuted)
                .lineLimit(1)
        }
        .contentShape(Rectangle())
        .onTapGesture(count: 2, perform: use)
        .onTapGesture(perform: pick)
        .clickableCursor()
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(background.name) background")
        .accessibilityAddTraits(isPicked ? [.isSelected, .isButton] : .isButton)
        .accessibilityAction(named: "Use as background", use)
    }
}
