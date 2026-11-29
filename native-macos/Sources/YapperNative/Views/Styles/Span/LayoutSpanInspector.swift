import SwiftUI

/// The settings of the laid-out stretch under the playhead, in folding
/// sections: what fills the top, what is behind it, where the seam and the
/// camera sit, and when it is on screen.
struct LayoutSpanInspector: View {
    @ObservedObject var session: EditorSession
    let span: LayoutSpan

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            header
            Divider().padding(.vertical, 6)
            if session.project.topBox(of: span) != nil {
                SpanTopSlotSection(session: session, span: span)
            }
            SpanBackgroundSection(session: session, span: span)
            SpanCameraSection(session: session, span: span)
            SpanTimingSection(session: session, span: span)
        }
    }

    private var header: some View {
        HStack(alignment: .firstTextBaseline, spacing: 8) {
            VStack(alignment: .leading, spacing: 2) {
                Text("This \(span.isCard ? "card" : "split")").font(.studioBodyStrong)
                Text("\(span.templateName) · \(extentLabel)")
                    .font(.studioCaption)
                    .foregroundStyle(Color.studioTextMuted)
            }
            Spacer(minLength: 0)
        }
    }

    private var extentLabel: String {
        guard let extent = session.project.timelineExtent(of: span) else { return "" }
        return "\(StyleOfferLabel.clock(extent.lowerBound)) to \(StyleOfferLabel.clock(extent.upperBound))"
    }
}
