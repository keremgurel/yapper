import AVFoundation
import AppKit
import SwiftUI

/// A recipe's bundled loop, silent and repeating for as long as it is on
/// screen: what makes every card in the browser alive at once, the way a
/// shot gallery plays every sample. Leaving the screen stops it, so a long
/// scroll does not keep dozens of players running.
struct RecipeLoopView: NSViewRepresentable {
    let url: URL
    /// A framing's loop is the presenter's whole frame and fills the card; an
    /// overlay's is the look alone, with alpha, fitted inside it.
    var fills = true

    func makeNSView(context: Context) -> LoopLayerView {
        let view = LoopLayerView()
        view.fills = fills
        view.play(url)
        return view
    }

    func updateNSView(_ view: LoopLayerView, context: Context) {
        view.fills = fills
        view.play(url)
    }

    static func dismantleNSView(_ view: LoopLayerView, coordinator: ()) {
        view.stop()
    }

    final class LoopLayerView: NSView {
        private let player = AVQueuePlayer()
        private var looper: AVPlayerLooper?
        private var playing: URL?
        private let playerLayer = AVPlayerLayer()

        var fills = true {
            didSet { playerLayer.videoGravity = fills ? .resizeAspectFill : .resizeAspect }
        }

        override init(frame: NSRect) {
            super.init(frame: frame)
            wantsLayer = true
            playerLayer.player = player
            playerLayer.videoGravity = .resizeAspectFill
            // Clear behind the video, so an overlay's transparent loop shows
            // the card's surface instead of black.
            playerLayer.backgroundColor = .clear
            playerLayer.isOpaque = false
            layer?.addSublayer(playerLayer)
            player.isMuted = true
            player.preventsDisplaySleepDuringVideoPlayback = false
        }

        @available(*, unavailable)
        required init?(coder: NSCoder) { fatalError("init(coder:) is not used") }

        /// The card around it takes the clicks: a click on the playing video
        /// picks the look, and a double click uses it.
        override func hitTest(_ point: NSPoint) -> NSView? { nil }

        override func layout() {
            super.layout()
            CATransaction.begin()
            CATransaction.setDisableActions(true)
            playerLayer.frame = bounds
            CATransaction.commit()
        }

        func play(_ url: URL) {
            guard playing != url else { return }
            playing = url
            looper = AVPlayerLooper(player: player, templateItem: AVPlayerItem(url: url))
            player.play()
        }

        func stop() {
            player.pause()
            looper = nil
            playing = nil
        }
    }
}
