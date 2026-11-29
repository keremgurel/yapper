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
            Divider().padding(.vertical, 6)
            SpanBoxList(session: session, span: span, picked: picked?.id)
            if let layer = picked {
                SpanLayerContentSection(session: session, span: span, layer: layer)
                SpanBoxControls(title: layer.overlayID == nil ? "The box" : "Picture in its box",
                                box: layer.box, holdsPicture: layer.overlayID != nil) { change in
                    await session.changeLayoutBox(span.id, layer.id, box: change)
                }
            } else {
                SpanBoxControls(title: "You in your box", box: span.take) { change in
                    await session.changeTake(span.id, change)
                }
            }
            SpanBackgroundSection(session: session, span: span)
            SpanTimingSection(session: session, span: span)
        }
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text("This layout").font(.studioBodyStrong)
            Text("\(span.templateName) · \(extentLabel)")
                .font(.studioCaption)
                .foregroundStyle(Color.studioTextMuted)
            Text("Drag a box on the preview to move it, or tell Chirpy, for example “make me bigger and round the corners”.")
                .font(.studioCaption)
                .foregroundStyle(Color.studioTextMuted)
                .fixedSize(horizontal: false, vertical: true)
                .padding(.top, 4)
        }
    }

    private var extentLabel: String {
        guard let extent = session.project.timelineExtent(of: span) else { return "" }
        return "\(StyleOfferLabel.clock(extent.lowerBound)) to \(StyleOfferLabel.clock(extent.upperBound))"
    }
}
