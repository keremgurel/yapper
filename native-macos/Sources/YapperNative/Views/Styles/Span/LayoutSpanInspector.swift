import SwiftUI

/// The layout of one stretch: its boxes, the box picked (on the preview or
/// in the list) with the same few controls whatever it holds, what fills the
/// frame behind, and when the layout is on screen. Anything else is one
/// sentence to Chirpy.
struct LayoutSpanInspector: View {
    @ObservedObject var session: EditorSession
    let span: LayoutSpan

    /// The picked box, or the take when nothing in this span is picked.
    private var picked: LayoutLayer? {
        session.selectedLayoutLayerID.flatMap { span.layer($0) }
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            header
            SpanBoxList(session: session, span: span, picked: picked?.id)
                .padding(.top, 10)
                .padding(.bottom, 8)
            Divider().opacity(0.45)
            // Folded until asked for. What most people do after picking a
            // layout is put a picture in it, which the rows above offer;
            // zoom and corners are for after that.
            if let layer = picked {
                SpanBoxControls(title: "Adjust this box", box: layer.box, holdsPicture: layer.overlayID != nil) { change in
                    await session.changeLayoutBox(span.id, layer.id, box: change)
                }
                Divider().opacity(0.45)
                SpanLayerContentSection(session: session, span: span, layer: layer)
            } else {
                SpanBoxControls(title: "Adjust you", box: span.take) { change in
                    await session.changeTake(span.id, change)
                }
            }
            Divider().opacity(0.45)
            SpanBackgroundSection(session: session, span: span)
            Divider().opacity(0.45)
            SpanTimingSection(session: session, span: span)
        }
    }

    /// Which layout this is and when it is on, with the way out of it.
    private var header: some View {
        HStack(alignment: .firstTextBaseline, spacing: 8) {
            VStack(alignment: .leading, spacing: 2) {
                Text(span.templateName).font(.studioSectionTitle)
                Text("\(extentLabel) · drag a box on the preview to move it")
                    .font(.studioCaption)
                    .foregroundStyle(Color.studioTextMuted)
                    .fixedSize(horizontal: false, vertical: true)
            }
            Spacer(minLength: 8)
            Button("Remove") { Task { await session.removeSpan(span.id) } }
                .buttonStyle(EditorGhostButtonStyle(size: .mini))
                .help("Take this layout off and go back to the full frame")
        }
    }

    private var extentLabel: String {
        guard let extent = session.project.timelineExtent(of: span) else { return "" }
        return "\(StyleOfferLabel.clock(extent.lowerBound)) to \(StyleOfferLabel.clock(extent.upperBound))"
    }
}
