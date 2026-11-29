import SwiftUI

/// The seam of the split under the playhead, as a line with a grip you can
/// drag up or down on the preview. Shown while paused. The line follows the
/// pointer and the split itself is redrawn once it is let go.
struct LayoutSeamHandle: View {
    @ObservedObject var session: EditorSession
    let stageSize: CGSize

    @State private var draft: Double?

    static let range = 0.3 ... 0.72

    var body: some View {
        if !session.isPlaying, let span = session.project.layoutSpan(atTimeline: session.currentTime), !span.isCard {
            let seam = draft ?? span.region.y
            ZStack(alignment: .topLeading) {
                Rectangle()
                    .fill(Color.yapperOrange.opacity(draft == nil ? 0.55 : 0.9))
                    .frame(width: stageSize.width, height: 1)
                    .offset(y: stageSize.height * seam)
                    .allowsHitTesting(false)
                // At the edge, so it never sits on the captions that hang
                // just under the seam.
                grip
                    .position(x: stageSize.width - 22, y: stageSize.height * seam)
                    .gesture(drag(span))
            }
            .frame(width: stageSize.width, height: stageSize.height, alignment: .topLeading)
            .onChange(of: span.id) { _, _ in draft = nil }
        }
    }

    private var grip: some View {
        Capsule(style: .continuous)
            .fill(Color.yapperOrange)
            .frame(width: 30, height: 16)
            .overlay {
                Image(systemName: "arrow.up.and.down")
                    .font(.system(size: 8, weight: .bold))
                    .foregroundStyle(.white)
            }
            .contentShape(Rectangle().inset(by: -6))
            .cursor(.resizeUpDown)
            .help("Drag to move the seam")
            .accessibilityLabel("Seam")
    }

    private func drag(_ span: LayoutSpan) -> some Gesture {
        DragGesture(minimumDistance: 1, coordinateSpace: .named(CanvasCoordinateSpace.stage))
            .onChanged { value in
                guard stageSize.height > 0 else { return }
                draft = min(Self.range.upperBound, max(Self.range.lowerBound, value.location.y / stageSize.height))
            }
            .onEnded { _ in
                guard let seam = draft else { return }
                Task {
                    await session.changeSplit(span.id, seam: seam)
                    draft = nil
                }
            }
    }
}
