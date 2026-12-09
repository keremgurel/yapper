import Foundation

/// Edits to the text in Chirpy's message box when looks are picked or let go
/// of. Lines are added under what is already there and only a look's own line
/// is taken out, so nothing the creator typed is ever replaced.
enum ChirpyDraftText {
    /// `draft` with `lines` under it.
    static func adding(_ lines: [String], to draft: String) -> String {
        let kept = draft.trimmingCharacters(in: .whitespacesAndNewlines)
        let added = lines.joined(separator: "\n")
        return kept.isEmpty ? added : kept + "\n" + added
    }

    /// `draft` without the lines that name `/slashName`.
    static func removing(_ slashName: String, from draft: String) -> String {
        draft.components(separatedBy: "\n")
            .filter { !names($0).contains(slashName) }
            .joined(separator: "\n")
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
