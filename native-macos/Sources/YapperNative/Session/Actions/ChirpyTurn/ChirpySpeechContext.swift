import Foundation

extension EditorProject {
    /// The kept words with their timeline start and end, for the turn's
    /// `context.speech`: Chirpy reads sentences with times from it, so it can
    /// anchor a block to a phrase and know where to look.
    var chirpySpeech: [ActionJSON] {
        TimelineCue.words(in: self).prefix(Self.chirpySpeechLimit).map { word in
            .object([
                "text": .string(word.text),
                "time": .number((word.time * 100).rounded() / 100),
                "end": .number((word.end * 100).rounded() / 100),
            ])
        }
    }

    /// About forty minutes of talking; the request stays under its size cap.
    static let chirpySpeechLimit = 8_000
}
