import SwiftUI

/// One background, as a small picture of itself with its name under it. A
/// click runs `action`; the Media shelf and the Styles tab both put it on the
/// main track.
struct BackgroundTile: View {
    let background: GradientBackground
    let aspect: Double
    let isCurrent: Bool
    let action: () -> Void

    @State private var isHovering = false

    var body: some View {
        Button(action: action) {
            VStack(alignment: .leading, spacing: 5) {
                BackgroundSwatch(
                    background: background, aspect: aspect,
                    paintWidth: aspect < 1 ? 150 : 264, isCurrent: isCurrent
                )
                .overlay(alignment: .bottomTrailing) {
                    if isHovering, !isCurrent {
                        Image(systemName: "plus")
                            .font(.system(size: 10, weight: .bold))
                            .foregroundStyle(Color.studioAccentForeground)
                            .frame(width: 20, height: 20)
                            .background(Color.studioAccent, in: Circle())
                            .padding(5)
                            .transition(.opacity)
                    }
                }
                .scaleEffect(isHovering ? 1.02 : 1)
                .animation(.easeOut(duration: 0.12), value: isHovering)
                Text(background.name)
                    .font(isCurrent ? .studioCaptionStrong : .studioCaption)
                    .foregroundStyle(isHovering || isCurrent ? Color.primary : Color.studioTextMuted)
                    .lineLimit(1)
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.studioPlain)
        .onHover { isHovering = $0 }
        .accessibilityLabel("\(background.name) background")
        .accessibilityHint("Adds it to the main track")
        .accessibilityAddTraits(isCurrent ? .isSelected : [])
    }
}
