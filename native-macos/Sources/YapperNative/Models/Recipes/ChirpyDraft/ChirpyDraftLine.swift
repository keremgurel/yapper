import Foundation

/// One line of the message Chirpy opens with when overlays are picked: the
/// look by `/name`, and the moment of the creator's video it goes on, found
/// in the transcript by the look's cue.
enum ChirpyDraftLine {
    /// One line per look, each on its own moment. Two looks never get the same
    /// sentence; a look with nothing that fits says so instead of guessing.
    static func lines(for recipes: [BlockRecipe], in sentences: [TranscriptSentence], avoiding used: Set<Int> = []) -> [String] {
        var taken = used
        return recipes.map { recipe in line(for: recipe, in: sentences, taken: &taken) }
    }

    static func line(for recipe: BlockRecipe, in sentences: [TranscriptSentence], taken: inout Set<Int>) -> String {
        let name = "/" + recipe.slashName
        guard let cue = recipe.cue else { return "Use \(name) " }
        guard !sentences.isEmpty else { return "Use \(name) when I \(cue.when) (no transcript yet)." }
        let listen = Set(cue.listen ?? [])
        guard let best = bestSentence(for: cue.moment, listening: listen, in: sentences, skipping: taken) else {
            return "Use \(name) when I \(cue.when) (nothing like that in the transcript yet)."
        }
        taken.insert(best.index)
        let sentence = sentences[best.index]
        let quote = "\u{201C}\(excerpt(sentence, around: best.match.anchor))\u{201D}"
        switch cue.moment {
        case .opening:
            return "Use \(name) on my opening line, \(quote)."
        case .cut:
            return "Use \(name) on the cut before \(quote) (\(clock(sentence.start)))."
        default:
            return "Use \(name) when I say \(quote) (\(clock(sentence.start)))."
        }
    }

    /// The best-fitting sentence nobody has yet, the earliest on a tie, or nil
    /// when none fits well enough.
    static func bestSentence(
        for moment: CueMoment, listening listen: Set<String>, in sentences: [TranscriptSentence], skipping taken: Set<Int>
    ) -> (index: Int, match: CueMatch)? {
        var best: (index: Int, match: CueMatch)?
        for index in sentences.indices where !taken.contains(index) {
            guard let match = moment.match(sentences[index], index: index, listen: listen) else { continue }
            if match.score > (best?.match.score ?? 0) { best = (index, match) }
        }
        return best
    }

    /// Up to `limit` words of the sentence with `anchor` in them, a little
    /// after its start, so a quote always holds the words that made it fit.
    static func excerpt(_ sentence: TranscriptSentence, around anchor: Int = 0, limit: Int = 14) -> String {
        let words = sentence.words
        guard words.count > limit else { return trimmed(sentence.text) }
        let start = min(max(0, anchor - 4), words.count - limit)
        let end = start + limit
        let body = words[start ..< end].joined(separator: " ")
        return (start > 0 ? "\u{2026}" : "") + trimmed(body) + (end < words.count ? "\u{2026}" : "")
    }

    private static func trimmed(_ text: String) -> String {
        text.trimmingCharacters(in: CharacterSet(charactersIn: ".!?,;: "))
    }

    /// `0:42`, `1:05`.
    static func clock(_ seconds: Double) -> String {
        let total = max(0, Int(seconds.rounded(.down)))
        return "\(total / 60):" + String(format: "%02d", total % 60)
    }
}
