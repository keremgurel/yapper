import SwiftUI

/// Any hosted style block playing on a loop, away from the timeline: for a
/// card in the style browser or the `/` list. Drawn by the same web view host
/// as the preview and the export, on a transparent background, so put it on
/// a take or a stand-in picture.
///
/// `options` and `content` are the block's own values; empty content plays
/// the block's sample. The loop is the block's own length unless `duration`
/// says otherwise.
struct StyleBlockPreview: View {
    let styleID: String
    var options: [String: HostedBlockValue] = [:]
    var content: [String: HostedBlockValue] = [:]
    var duration: Double?
    /// False holds the block still at its poster moment.
    var isPlaying = true

    private var spec: HostedBlockSpec? { HostedBlockCatalog.bundled.block(styleID) }

    var body: some View {
        GeometryReader { proxy in
            if let spec {
                let length = max(0.5, duration ?? spec.durationS)
                TimelineView(.animation(minimumInterval: 1 / 30, paused: !isPlaying)) { timeline in
                    let time = isPlaying
                        ? timeline.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: length)
                        : length * 0.85
                    StyleBlockPreviewHost(frame: StyleHostFrame(
                        width: proxy.size.width,
                        height: proxy.size.height,
                        fps: 30,
                        blocks: [StyleHostFrame.Block(
                            record: HostedBlockRecord(styleID: spec.id, version: spec.version, options: options, content: content),
                            key: "preview-\(spec.id)",
                            time: time,
                            duration: length
                        )]
                    ))
                }
            }
        }
    }
}

private struct StyleBlockPreviewHost: NSViewRepresentable {
    let frame: StyleHostFrame

    func makeNSView(context: Context) -> StyleHostWebView {
        StyleHostWebView(frame: CGRect(x: 0, y: 0, width: frame.width, height: frame.height))
    }

    func updateNSView(_ view: StyleHostWebView, context: Context) {
        view.show(frame)
    }
}
