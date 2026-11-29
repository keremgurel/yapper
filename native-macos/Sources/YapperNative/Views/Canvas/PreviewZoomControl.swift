import SwiftUI

/// Pulls the preview back from the panel it fills, and pushes it past it.
///
/// The readout is a button rather than a label: at 60% or at 300% the thing you
/// want next is almost always 100%, and a click on the number you are already
/// reading is the shortest way to say so.
struct PreviewZoomControl: View {
    @Binding var zoom: PreviewZoom

    var body: some View {
        HStack(spacing: 2) {
            stepButton(.minus, to: zoom.stepped(by: -PreviewZoom.step))
                .disabled(zoom.isMinimum)
                .studioHoverTip("Zoom out")

            Button {
                zoom = .fit
            } label: {
                Text("\(zoom.percent)%")
                    .font(.studioLabelStrong)
                    .monospacedDigit()
                    .frame(width: 44, height: 24)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.studioPlain)
            .disabled(zoom.isFit)
            .studioHoverTip("Fit")

            stepButton(.plus, to: zoom.stepped(by: PreviewZoom.step))
                .disabled(zoom.isMaximum)
                .studioHoverTip("Zoom in")
        }
        .padding(.horizontal, 2)
        .frame(height: StudioBarButtonStyle.height)
        .background(Color.studioFaintFill, in: Capsule(style: .continuous))
    }

    private func stepButton(_ glyph: StudioGlyphKind, to next: PreviewZoom) -> some View {
        Button {
            zoom = next
        } label: {
            StudioGlyph(glyph, size: 11)
                .frame(width: 24, height: 24)
                .contentShape(Rectangle())
        }
        .buttonStyle(.studioPlain)
    }
}
