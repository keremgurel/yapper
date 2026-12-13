import Foundation
import os

private let log = Logger(subsystem: "com.yapper.studio.native", category: "chirpy-draft")

extension EditorSession {
    /// Asks a model for a better line for each look just picked, and swaps
    /// it in for the quick one. One request for every look picked together.
    /// A line is swapped only while it still reads exactly as Yapper wrote
    /// it and its look is still picked; anything the creator typed or changed
    /// stays. Errors keep the quick line and are not shown.
    func suggestChirpyLines(for picks: [ChirpyDraftPick], recipes: [BlockRecipe], sentences: [TranscriptSentence], taken: Set<Int>) {
        guard let body = ChirpyDraftRequest(recipes: recipes, sentences: sentences, taken: taken) else { return }
        let ask = chirpyDrafter ?? ChirpyDraftService.suggest
        let projectID = project.id
        chirpyDraftTask = Task { [weak self] in
            let started = ContinuousClock.now
            do {
                let reply = try await ask(body)
                guard let self, !Task.isCancelled, self.project.id == projectID else { return }
                let swapped = self.swapInChirpyLines(reply, for: picks, recipes: recipes, sentences: sentences)
                log.info("suggested \(reply.lines.count) line(s), swapped \(swapped) in \(String(describing: ContinuousClock.now - started))")
            } catch {
                log.info("kept the quick line(s): \(error.localizedDescription, privacy: .public)")
            }
        }
    }

    /// Puts each suggested line in place of its quick line, returning how
    /// many went in.
    @discardableResult
    func swapInChirpyLines(_ reply: ChirpyDraftReply, for asked: [ChirpyDraftPick], recipes: [BlockRecipe], sentences: [TranscriptSentence]) -> Int {
        var text = chirpyDraftText
        var picks = chirpyPicks
        var swapped = 0
        for pick in asked {
            guard
                let recipe = recipes.first(where: { $0.slashName == pick.slashName }),
                let answer = reply.lines.first(where: { $0.name == pick.slashName }),
                let better = ChirpyDraftSuggestion.line(for: recipe, from: answer, in: sentences),
                // Unpicked and picked again since: that pick has a line of its own.
                let index = picks.firstIndex(where: { $0 == pick }),
                let result = pick.replacing(with: better, in: text)
            else { continue }
            text = result.draft
            picks[index] = result.pick
            swapped += 1
        }
        if swapped > 0 { postChirpyDraft(text, picks: picks, inPlace: true) }
        return swapped
    }
}
