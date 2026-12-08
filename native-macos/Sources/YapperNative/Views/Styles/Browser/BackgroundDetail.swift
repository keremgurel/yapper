import SwiftUI

/// A still background picked in the recipe browser, large at the shape of
/// this video, with the button that puts it on the main track.
struct BackgroundDetail: View {
    @ObservedObject var session: EditorSession
    let background: GradientBackground
    let use: () -> Void

    private var aspect: Double {
        min(16.0 / 9.0, max(9.0 / 16.0, session.project.resolvedAspectRatio))
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            BackgroundSwatch(background: background, aspect: aspect, paintWidth: 360, cornerRadius: 12)
                .frame(maxWidth: .infinity, maxHeight: 460)
            VStack(alignment: .leading, spacing: 6) {
                Text(RecipeCategory.backgrounds.label.uppercased())
                    .font(.studioMicro)
                    .tracking(0.6)
                    .foregroundStyle(Color.studioTextMuted)
                Text(background.name).font(.system(size: 20, weight: .semibold))
                Text(background.mood.title)
                    .font(.studioLabelStrong)
                    .foregroundStyle(Color.studioTextMuted)
            }
            Button("Use as background", action: use)
                .buttonStyle(EditorPrimaryButtonStyle())
                .keyboardShortcut(.defaultAction)
            Text("Goes on the main track. Put pictures and text over it, and drag its edge on the timeline to make it longer.")
                .font(.studioCaption)
                .foregroundStyle(Color.studioTextMuted)
                .fixedSize(horizontal: false, vertical: true)
        }
        .padding(24)
        .frame(width: 400)
        .frame(maxHeight: .infinity, alignment: .top)
    }
}
