@preconcurrency import AVFoundation
import Foundation

/// Plays a look on the creator's own video, for the style browser: a copy of
/// the project with the look applied, built the way the editor's preview is
/// and looped over up to six seconds of the stretch the look would cover.
/// Silent, because a gallery that talks over itself is noise.
///
/// Captions are drawn by the editor's canvas over its player, not by the
/// composition, so `clock` says which card is on screen and the browser
/// draws it over the video. Text and cutaways are not in the preview.
@MainActor
final class StylePreviewPlayer: ObservableObject {
    let player = AVPlayer()
    @Published private(set) var isReady = false
    @Published private(set) var isPlaying = false
    /// The look being shown or loaded, so a card can tell whether the video
    /// is its own.
    @Published private(set) var shownPlanID: String?
    /// A new version of the shown look is being built, after a setting
    /// changed. The last one stays on screen meanwhile.
    @Published private(set) var isLoading = false
    let clock = StylePreviewClock()

    /// The longest stretch played before it starts again.
    static let loopLength = 6.0

    private var shownKey: String?
    private var loadTask: Task<Void, Never>?
    private var loopObserver: Any?
    private var loopStart = CMTime.zero

    init() {
        player.isMuted = true
        player.actionAtItemEnd = .pause
        player.addPeriodicTimeObserver(forInterval: CMTime(value: 1, timescale: 20), queue: .main) { [weak self] time in
            MainActor.assumeIsolated { self?.clock.tick(time.seconds) }
        }
    }

    /// Shows `plan`, with `settings` switched on it, over the stretch
    /// `offer` covers. Asking again for what is already shown only starts it
    /// playing.
    func show(
        _ plan: StyleTemplatePlan,
        settings: [String: String] = [:],
        offer: StyleOffer,
        project: EditorProject,
        playhead: Double,
        size: Double,
        autoplay: Bool
    ) {
        let key = "\(plan.id)|\(plan.settingsKey(settings))|\(offer.start)|\(offer.end)|\(project.updatedAt.timeIntervalSinceReferenceDate)|\(size)"
        guard key != shownKey else {
            if autoplay { play() }
            return
        }
        shownKey = key
        loadTask?.cancel()
        // Another look starts from its still. The same look with a setting
        // changed keeps playing the last version until the new one is ready,
        // so the frame never jumps back to the look as it comes.
        let sameLook = shownPlanID == plan.id && isReady
        if !sameLook {
            pause()
            isReady = false
            clock.clear()
        }
        shownPlanID = plan.id
        isLoading = true
        let drawn = plan.with(settings: settings)
        loadTask = Task { [weak self] in
            guard
                let copy = StyleThumbnailRenderer.previewProject(of: drawn, offer: offer, project: project, playhead: playhead),
                let built = try? await CompositionBuilder.build(project: copy, for: .preview, maximumRenderDimension: size),
                !Task.isCancelled,
                let self
            else { return }
            let wasPlaying = self.isPlaying
            self.install(built.playerItem, from: offer.start, to: min(offer.end, offer.start + Self.loopLength))
            self.clock.load(copy.captionCues, at: offer.start)
            await self.player.seek(to: self.loopStart, toleranceBefore: .zero, toleranceAfter: .zero)
            guard !Task.isCancelled else { return }
            self.isReady = true
            self.isLoading = false
            if autoplay || wasPlaying { self.play() }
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
        isLoading = false
        clock.clear()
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
