import Foundation

/// Reads and adds to the text in Chirpy's message box. Lines are added under
/// what is already there, so nothing the creator typed is replaced. Taking a
/// suggestion out again is `ChirpyDraftPick.withdrawn(from:)`.
enum ChirpyDraftText {
    /// `draft` with `lines` under it.
    static func adding(_ lines: [String], to draft: String) -> String {
        let kept = draft.trimmingCharacters(in: .whitespacesAndNewlines)
        let added = lines.joined(separator: "\n")
        return kept.isEmpty ? added : kept + "\n" + added
    }

    /// The `/names` written in `text`, whether or not the library has them.
    static func names(_ text: String) -> Set<String> {
        var found = Set<String>()
        let characters = Array(text)
        for index in characters.indices where characters[index] == "/" {
            if index > 0, !characters[index - 1].isWhitespace { continue }
            let word = String(characters[(index + 1)...].prefix { !$0.isWhitespace })
                .trimmingCharacters(in: .punctuationCharacters.subtracting(CharacterSet(charactersIn: "-")))
                .lowercased()
            if !word.isEmpty { found.insert(word) }
        }
        return found
    }

    /// The sentences already quoted in `draft`, so another look picked later
    /// goes on a different moment.
    static func quoted(in draft: String, from sentences: [TranscriptSentence]) -> Set<Int> {
        let quotes = draft.components(separatedBy: "\u{201C}").dropFirst().compactMap { part in
            part.components(separatedBy: "\u{201D}").first?
                .trimmingCharacters(in: CharacterSet(charactersIn: "\u{2026}"))
        }.filter { !$0.isEmpty }
        return Set(sentences.indices.filter { index in quotes.contains { sentences[index].text.contains($0) } })
    }
}
