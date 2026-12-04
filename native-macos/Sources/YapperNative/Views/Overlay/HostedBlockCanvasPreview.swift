import SwiftUI

/// A hosted style block on the preview, drawn live in the style host web view
/// over the player and moved by the player's clock. Export steps the same
/// page through the same frames, so what plays here is what comes out.
struct HostedBlockCanvasPreview: View {
    let record: HostedBlockRecord
    let overlay: ProjectOverlay
    let size: CGSize
    @ObservedObject var clock: PlaybackClock

    var body: some View {
        HostedBlockWebHost(frame: StyleHostFrame(
            width: size.width,
            height: size.height,
            fps: Double(HostedBlockExport.fps),
            blocks: [StyleHostFrame.Block(record: record, key: overlay.id.uuidString,
                                          time: clock.currentTime - overlay.timelineStart,
                                          duration: overlay.duration)]
        ))
    }
}

private struct HostedBlockWebHost: NSViewRepresentable {
    let frame: StyleHostFrame

    func makeNSView(context: Context) -> StyleHostWebView {
        StyleHostWebView(frame: CGRect(x: 0, y: 0, width: frame.width, height: frame.height))
    }

    func updateNSView(_ view: StyleHostWebView, context: Context) {
        view.show(frame)
    }
}
