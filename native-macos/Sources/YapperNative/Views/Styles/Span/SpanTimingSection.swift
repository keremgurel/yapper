import SwiftUI

/// When the stretch is on screen, and the way to give it the full frame
/// back. Its ends move to the playhead from here.
struct SpanTimingSection: View {
    @ObservedObject var session: EditorSession
    let span: LayoutSpan

    var body: some View {
        InspectorFoldSection("Timing", id: "styles.span.timing") {
            VStack(alignment: .leading, spacing: 8) {
                if let extent = session.project.timelineExtent(of: span) {
                    HStack(spacing: 8) {
                        Button("Start here") {
                            Task { await session.retimeSpan(span.id, from: session.currentTime, to: extent.upperBound) }
                        }
                        .disabled(extent.upperBound - session.currentTime < 0.5)
                        Button("End here") {
                            Task { await session.retimeSpan(span.id, from: extent.lowerBound, to: session.currentTime) }
                        }
                        .disabled(session.currentTime - extent.lowerBound < 0.5)
                    }
                    .buttonStyle(EditorSecondaryButtonStyle())
                }
                Text("Moves the start or the end to the playhead. To lay this look over other words, pick a card above with This sentence, or ask Chirpy.")
                    .font(.studioCaption).foregroundStyle(Color.studioTextMuted)
                    .fixedSize(horizontal: false, vertical: true)
                Button("Back to full frame") { Task { await session.removeSpan(span.id) } }
                    .buttonStyle(EditorSecondaryButtonStyle())
            }
        }
    }
}
