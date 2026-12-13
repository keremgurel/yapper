import Foundation

/// The line a model wrote for a picked look, in the same shape as the quick
/// line `ChirpyDraftLine` writes, so the creator reads one kind of message:
/// `Use /versus when I say “Consistency beats perfection” (0:06),
/// consistency against perfection, consistency wins.`
enum ChirpyDraftSuggestion {
    /// The line for `recipe`, or nil when the answer does not hold up against
    /// the transcript here, so the quick line stays.
    static func line(for recipe: BlockRecipe, from answer: ChirpyDraftReply.Line, in sentences: [TranscriptSentence]) -> String? {
        let name = "/" + recipe.slashName
        if let moment = answer.moment {
            guard let shows = phrase(answer.shows), let spot = locate(moment, in: sentences) else { return nil }
            switch recipe.cue?.moment {
            case .opening:
                return "Use \(name) on my opening line, \(spot.quote), \(shows)."
            case .cut:
                return "Use \(name) on the cut before \(spot.quote) (\(spot.clock)), \(shows)."
            default:
                return "Use \(name) when I say \(spot.quote) (\(spot.clock)), \(shows)."
            }
        }
        guard !answer.fit, let missing = phrase(answer.missing) else { return nil }
        let when = recipe.cue.map { " when I \($0.when)" } ?? ""
        let closest = answer.nearest.flatMap { locate($0, in: sentences) }.map { "; closest is \($0.quote) (\($0.clock))" } ?? ""
        return "Use \(name)\(when) (nothing in the take fits this, \(missing)\(closest))."
    }

    /// The creator's own words for a quote, curly quoted, and the clock time
    /// of its first word.
    static func locate(_ moment: ChirpyDraftReply.Moment, in sentences: [TranscriptSentence]) -> (quote: String, clock: String)? {
        guard sentences.indices.contains(moment.sentence) else { return nil }
        let sentence = sentences[moment.sentence]
        let wanted = moment.quote.split(whereSeparator: \.isWhitespace).map { loose(String($0)) }.filter { !$0.isEmpty }
        let have = sentence.tokens.map(loose)
        guard !wanted.isEmpty, wanted.count <= have.count else { return nil }
        guard let start = (0 ... have.count - wanted.count).first(where: { Array(have[$0 ..< $0 + wanted.count]) == wanted }) else {
            return nil
        }
        let words = sentence.words[start ..< start + wanted.count].joined(separator: " ")
            .trimmingCharacters(in: CharacterSet(charactersIn: ".!?,;: "))
        return ("\u{201C}\(words)\u{201D}", ChirpyDraftLine.clock(sentence.time(ofWord: start)))
    }

    /// A word for matching whatever its apostrophes: the server and the Mac
    /// clean curly ones differently.
    private static func loose(_ token: String) -> String {
        token.lowercased().filter { $0.isLetter || $0.isNumber || $0 == "%" || $0 == "$" }
    }

    private static func phrase(_ text: String?) -> String? {
        guard let text else { return nil }
        let line = text.components(separatedBy: .newlines).joined(separator: " ")
            .trimmingCharacters(in: CharacterSet(charactersIn: ".;:, ").union(.whitespaces))
        return line.isEmpty ? nil : String(line.prefix(160))
    }
}
