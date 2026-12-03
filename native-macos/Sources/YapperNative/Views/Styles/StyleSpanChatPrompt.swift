import SwiftUI

/// What the Styles tab shows for the look on screen: which look it is, what
/// is in it, and a way to tell Chirpy what to change. Changes are sentences
/// ("put my screenshot on top", "make me smaller", "a dark grid behind"),
/// not controls; boxes can still be dragged on the preview.
struct StyleSpanChatPrompt: View {
    @ObservedObject var session: EditorSession
    let span: LayoutSpan

    private var holds: [String] {
        span.layers.map { session.project.contentLabel($0) }
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            VStack(alignment: .leading, spacing: 4) {
                Text("On screen")
                    .font(.studioMicro)
                    .tracking(0.6)
                    .foregroundStyle(Color.studioTextMuted)
                Text(span.templateName)
                    .font(.studioLabelStrong)
                Text(contents)
                    .font(.studioCaption)
                    .foregroundStyle(Color.studioTextMuted)
                    .fixedSize(horizontal: false, vertical: true)
            }
            Text("Tell Chirpy what to change, like “put my screenshot on top” or “a dark grid behind me”. Drag a box on the preview to move it.")
                .font(.studioCaption)
                .foregroundStyle(.secondary)
                .fixedSize(horizontal: false, vertical: true)
            Button {
                StudioWebCommands.shared.openAssistant(prompt: "In this \(span.templateName) part, ")
            } label: {
                Label("Change with Chirpy", systemImage: "bubble.left")
            }
            .buttonStyle(EditorSecondaryButtonStyle(size: .small))
        }
    }

    private var contents: String {
        let boxes = holds.isEmpty ? "No other boxes" : "Boxes: " + holds.joined(separator: ", ")
        return boxes + ". Background: " + session.project.backgroundLabel(span.background) + "."
    }
}
