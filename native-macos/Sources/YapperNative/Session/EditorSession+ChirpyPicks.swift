import Foundation
import os

private let log = Logger(subsystem: "com.yapper.studio.native", category: "chirpy-draft")

/// A change to Chirpy's message box asked for from outside it: the whole new
/// text, worked out from what the box held a moment ago.
struct ChirpyDraftEdit: Equatable, Sendable {
    let id = UUID()
    let text: String
}

extension EditorSession {
    /// Picking an overlay never puts it on the video by itself. An overlay is
    /// only worth having on a moment of the creator's video, with their words
    /// in it, so it opens Chirpy with a line naming the look and the moment it
    /// fits, which the creator can change before sending. Picking a look the
    /// open message already names takes its line out again.
    func pickOverlayForChirpy(_ recipe: BlockRecipe) {
        if chirpyDraftNames.contains(recipe.slashName) {
            postChirpyDraft(ChirpyDraftText.removing(recipe.slashName, from: chirpyDraftText))
            return
        }
        askChirpy(about: [recipe])
    }

    /// Opens Chirpy with a line for each look the message does not name yet,
    /// each on its own moment of the transcript.
    /// `alsoNaming` is a line added as it is, for looks picked alongside that
    /// are not overlays.
    func askChirpy(about recipes: [BlockRecipe], alsoNaming extra: String? = nil) {
        let started = ContinuousClock.now
        // The unsent message is kept while the panel is closed, so a pick
        // adds to it rather than starting over.
        let current = chirpyDraftText
        let named = chirpyDraftNames
        let fresh = recipes.filter { !named.contains($0.slashName) }
        if !fresh.isEmpty || extra != nil {
            let sentences = TranscriptSentence.all(in: project)
            let used = ChirpyDraftText.quoted(in: current, from: sentences)
            let lines = ChirpyDraftLine.lines(for: fresh, in: sentences, avoiding: used) + (extra.map { [$0 + " "] } ?? [])
            postChirpyDraft(ChirpyDraftText.adding(lines, to: current))
            log.info("drafted \(fresh.count) line(s) over \(sentences.count) sentences in \(String(describing: ContinuousClock.now - started))")
        }
        isAssistantOpen = true
    }

    private func postChirpyDraft(_ text: String) {
        chirpyDraftText = text
        chirpyDraftNames = ChirpyDraftText.names(text)
        chirpyDraftEdit = ChirpyDraftEdit(text: text)
    }

    /// Called by the message box as it changes, so a pick can add to it.
    func noteChirpyDraft(_ text: String) {
        chirpyDraftText = text
        let names = ChirpyDraftText.names(text)
        if names != chirpyDraftNames { chirpyDraftNames = names }
    }

    /// Drops the unsent message, as when another project opens.
    func forgetChirpyDraft() {
        if !chirpyDraftText.isEmpty { postChirpyDraft("") }
    }
}
