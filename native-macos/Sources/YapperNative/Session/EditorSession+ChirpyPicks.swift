import Foundation
import os

private let log = Logger(subsystem: "com.yapper.studio.native", category: "chirpy-draft")

/// A change to Chirpy's message box asked for from outside it: the whole new
/// text, worked out from what the box held a moment ago.
struct ChirpyDraftEdit: Equatable, Sendable {
    let id = UUID()
    let text: String
    /// A line swapped where it was, like a model's suggestion replacing the
    /// quick one, rather than lines added: the caret stays where the creator
    /// left it and the box does not take focus.
    var inPlace = false
}

extension EditorSession {
    /// Whether `slashName` is picked for Chirpy, so its tile shows a ring.
    func isPickedForChirpy(_ slashName: String) -> Bool {
        chirpyPicks.contains { $0.slashName == slashName }
    }

    /// Picking an overlay never puts it on the video by itself. An overlay is
    /// only worth having on a moment of the creator's video, with their words
    /// in it, so it opens Chirpy with a line naming the look and the moment it
    /// fits, which the creator can change before sending. Picking it again
    /// lets go of it (`dropChirpyPick`).
    func pickOverlayForChirpy(_ recipe: BlockRecipe) {
        if isPickedForChirpy(recipe.slashName) { return dropChirpyPick(recipe.slashName) }
        askChirpy(about: [recipe])
    }

    /// Lets go of a picked overlay, from its tile or its chip. Its suggestion
    /// leaves the message only if it still reads as Yapper wrote it; a line
    /// the creator typed or changed stays, even one that names the look.
    func dropChirpyPick(_ slashName: String) {
        guard let pick = chirpyPicks.first(where: { $0.slashName == slashName }) else { return }
        let picks = chirpyPicks.filter { $0.slashName != slashName }
        postChirpyDraft(pick.withdrawn(from: chirpyDraftText), picks: picks)
    }

    /// Opens Chirpy with a line for each look not picked yet, each on its own
    /// moment of the transcript. The quick lines show at once; a model's
    /// lines replace them when they arrive (`suggestChirpyLines`).
    /// `alsoNaming` is a line added as it is, for looks picked alongside that
    /// are not overlays.
    func askChirpy(about recipes: [BlockRecipe], alsoNaming extra: String? = nil) {
        let started = ContinuousClock.now
        // The unsent message is kept while the panel is closed, so a pick
        // adds to it rather than starting over.
        let current = chirpyDraftText
        let fresh = recipes.filter { !isPickedForChirpy($0.slashName) }
        if !fresh.isEmpty || extra != nil {
            let sentences = TranscriptSentence.all(in: project)
            let used = ChirpyDraftText.quoted(in: current, from: sentences)
            let lines = ChirpyDraftLine.lines(for: fresh, in: sentences, avoiding: used)
            let picks = zip(fresh, lines).map { ChirpyDraftPick(slashName: $0.slashName, line: $1) }
            let text = ChirpyDraftText.adding(lines + (extra.map { [$0 + " "] } ?? []), to: current)
            postChirpyDraft(text, picks: chirpyPicks + picks)
            log.info("drafted \(fresh.count) line(s) over \(sentences.count) sentences in \(String(describing: ContinuousClock.now - started))")
            suggestChirpyLines(for: picks, recipes: fresh, sentences: sentences, taken: used)
        }
        isAssistantOpen = true
    }

    func postChirpyDraft(_ text: String, picks: [ChirpyDraftPick], inPlace: Bool = false) {
        chirpyDraftText = text
        chirpyPicks = picks
        chirpyDraftEdit = ChirpyDraftEdit(text: text, inPlace: inPlace)
    }

    /// Called by the message box as it changes, so a pick adds to it. A pick
    /// whose look the message no longer names (sent, cleared, deleted by
    /// hand) is let go of.
    func noteChirpyDraft(_ text: String) {
        chirpyDraftText = text
        let kept = ChirpyDraftPick.kept(chirpyPicks, in: text)
        if kept != chirpyPicks { chirpyPicks = kept }
    }

    /// Drops the unsent message, as when another project opens.
    func forgetChirpyDraft() {
        chirpyDraftTask?.cancel()
        if !chirpyDraftText.isEmpty || !chirpyPicks.isEmpty { postChirpyDraft("", picks: []) }
    }
}
