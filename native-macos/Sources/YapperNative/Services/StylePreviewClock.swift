import Foundation

/// Which caption card is on screen in a style preview as it plays. Kept
/// apart from the player so only the caption redraws as the video runs, and
/// only when the card changes, not on every tick.
@MainActor
final class StylePreviewClock: ObservableObject {
    @Published private(set) var caption: ProjectCaptionCue?
    private var cues: [ProjectCaptionCue] = []

    /// The cards of the project being previewed, starting at `time`.
    func load(_ cues: [ProjectCaptionCue], at time: Double) {
        self.cues = cues
        tick(time)
    }

    func tick(_ time: Double) {
        let next = cues.first { $0.isVisible(at: time) }
        if next != caption { caption = next }
    }

    func clear() {
        cues = []
        caption = nil
    }
}
