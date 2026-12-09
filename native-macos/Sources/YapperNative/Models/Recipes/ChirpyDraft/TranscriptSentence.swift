import Foundation

/// One sentence of what the creator says in the cut, where it starts on the
/// timeline, and its words cleaned for matching.
struct TranscriptSentence: Equatable, Sendable {
    /// The words as transcribed, punctuation kept, for quoting.
    let words: [String]
    /// Each word lowercased, letters, digits, `%` and `$` only, for matching.
    /// One per word, so an index points at the same word in both; a word that
    /// is only punctuation is empty.
    let tokens: [String]
    /// Seconds from the start of the edited video.
    let start: Double

    init(words: [String], start: Double) {
        self.words = words
        self.start = start
        tokens = words.map { word in
            word.lowercased().filter { $0.isLetter || $0.isNumber || $0 == "%" || $0 == "$" || $0 == "'" }
        }
    }

    var text: String { words.joined(separator: " ") }

    /// A run-on longer than this is cut into pieces, so a quote stays short
    /// enough to read in a message box.
    static let longest = 28

    /// Every sentence still in the cut, in the order it plays.
    static func all(in project: EditorProject) -> [TranscriptSentence] {
        let kept = project.timelineTranscript.filter(project.isWordKept)
        var sentences: [TranscriptSentence] = []
        var words: [String] = []
        var start: Double?
        func close() {
            if let start, !words.isEmpty { sentences.append(TranscriptSentence(words: words, start: start)) }
            words = []
            start = nil
        }
        for word in kept {
            if start == nil { start = project.timelineTime(for: word) }
            words.append(word.text)
            if SentenceSeamRepair.endsSentence(word.text) || words.count >= longest { close() }
        }
        close()
        return sentences
    }
}
