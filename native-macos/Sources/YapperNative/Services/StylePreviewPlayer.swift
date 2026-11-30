@preconcurrency import AVFoundation
import Foundation

/// Plays a look on the creator's own video, for the style browser: a copy of
/// the project with the look applied, built the way the editor's preview is
/// and looped over up to six seconds of the stretch the look would cover.
/// Silent, because a gallery that talks over itself is noise.
///
/// Captions, text and cutaways are drawn by the editor's canvas over its
/// player, not by the composition, so they are not in this preview.
@MainActor
final class StylePreviewPlayer: ObservableObject {
    let player = AVPlayer()
    @Published private(set) var isReady = false
    @Published private(set) var isPlaying = false
    /// The look being shown or loaded, so a card can tell whether the video
    /// is its own.
    @Published private(set) var shownPlanID: String?

    /// The longest stretch played before it starts again.
    static let loopLength = 6.0

    private var shownKey: String?
    private var loadTask: Task<Void, Never>?
    private var loopObserver: Any?
    private var loopStart = CMTime.zero

    init() {
        player.isMuted = true
        player.actionAtItemEnd = .pause
    }

    /// Shows `plan` over the stretch `offer` covers. Asking again for what
    /// is already shown only starts it playing.
    func show(
        _ plan: StyleTemplatePlan,
        offer: StyleOffer,
        project: EditorProject,
        playhead: Double,
        size: Double,
        autoplay: Bool
    ) {
        let key = "\(plan.id)|\(offer.start)|\(offer.end)|\(project.updatedAt.timeIntervalSinceReferenceDate)|\(size)"
        guard key != shownKey else {
            if autoplay { play() }
            return
        }
        shownKey = key
        shownPlanID = plan.id
        loadTask?.cancel()
        pause()
        isReady = false
        loadTask = Task { [weak self] in
            guard
                let copy = StyleThumbnailRenderer.previewProject(of: plan, offer: offer, project: project, playhead: playhead),
                let built = try? await CompositionBuilder.build(project: copy, for: .preview, maximumRenderDimension: size),
                !Task.isCancelled,
                let self
            else { return }
            self.install(built.playerItem, from: offer.start, to: min(offer.end, offer.start + Self.loopLength))
            await self.player.seek(to: self.loopStart, toleranceBefore: .zero, toleranceAfter: .zero)
            guard !Task.isCancelled else { return }
            self.isReady = true
            if autoplay { self.play() }
        }
    }

    func play() {
        guard isReady else { return }
        player.play()
        isPlaying = true
    }

    func pause() {
        player.pause()
        isPlaying = false
    }

    func togglePlaying() {
        isPlaying ? pause() : play()
    }

    /// Lets go of the video, for when the browser closes.
    func stop() {
        loadTask?.cancel()
        pause()
        removeLoop()
        player.replaceCurrentItem(with: nil)
        shownKey = nil
        shownPlanID = nil
        isReady = false
    }

    private func install(_ item: AVPlayerItem, from start: Double, to end: Double) {
        removeLoop()
        player.replaceCurrentItem(with: item)
        loopStart = CMTime(seconds: start, preferredTimescale: 600)
        let boundary = NSValue(time: CMTime(seconds: max(start + 0.2, end), preferredTimescale: 600))
        loopObserver = player.addBoundaryTimeObserver(forTimes: [boundary], queue: .main) { [weak self] in
            MainActor.assumeIsolated { self?.restart() }
        }
    }

    private func restart() {
        player.seek(to: loopStart, toleranceBefore: .zero, toleranceAfter: .zero) { [weak self] _ in
            MainActor.assumeIsolated {
                guard let self, self.isPlaying else { return }
                self.player.play()
            }
        }
    }

    private func removeLoop() {
        if let loopObserver { player.removeTimeObserver(loopObserver) }
        loopObserver = nil
    }
}
