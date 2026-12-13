import Foundation

extension EditorSession {
    /// Picking a technique works like picking an overlay: it never edits the
    /// video by itself. It opens Chirpy with a line naming the technique and
    /// where it applies, which the creator can change before sending, and
    /// picking it again lets go of it. The pick is tracked with the overlay
    /// picks, so chips, rings and taking a line back out behave the same.
    func pickTechniqueForChirpy(_ technique: TechniqueRecipe) {
        if isPickedForChirpy(technique.slashName) { return dropChirpyPick(technique.slashName) }
        askChirpy(aboutTechniques: [technique])
    }

    /// Opens Chirpy with a line for each technique not picked yet.
    func askChirpy(aboutTechniques techniques: [TechniqueRecipe]) {
        let fresh = techniques.filter { !isPickedForChirpy($0.slashName) }
        if !fresh.isEmpty {
            let current = chirpyDraftText
            let sentences = TranscriptSentence.all(in: project)
            var taken = ChirpyDraftText.quoted(in: current, from: sentences)
            let picks = fresh.map { technique in
                ChirpyDraftPick(
                    slashName: technique.slashName,
                    line: TechniqueDraftLine.line(for: technique, in: sentences, taken: &taken)
                )
            }
            let text = ChirpyDraftText.adding(picks.map(\.line), to: current)
            // The same three values `postChirpyDraft` sets for overlay picks.
            chirpyDraftText = text
            chirpyPicks += picks
            chirpyDraftEdit = ChirpyDraftEdit(text: text)
        }
        isAssistantOpen = true
    }
}
