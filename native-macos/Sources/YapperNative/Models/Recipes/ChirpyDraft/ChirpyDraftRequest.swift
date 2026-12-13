import Foundation

/// What the server is asked when overlays are picked for Chirpy
/// (`/api/chirpy/draft`): each look as the library describes it and the kept
/// transcript as sentences, so a model can pick the moment each one belongs
/// on and say what it will show there.
struct ChirpyDraftRequest: Encodable, Equatable, Sendable {
    struct Field: Encodable, Equatable, Sendable {
        let id: String
        let label: String
        let help: String?
        let choices: [String]?
    }

    struct Look: Encodable, Equatable, Sendable {
        let name: String
        let title: String
        let summary: String
        let moment: String?
        let when: String?
        let listen: [String]?
        let fields: [Field]
    }

    struct Sentence: Encodable, Equatable, Sendable {
        let start: Double
        let text: String
    }

    let looks: [Look]
    let sentences: [Sentence]
    /// Sentences other suggestions in the message already quote.
    let taken: [Int]

    /// The most sentences sent; the server takes no more.
    static let sentenceLimit = 400

    /// Nil when there is nothing to ask: no looks, or no transcript yet.
    init?(recipes: [BlockRecipe], sentences: [TranscriptSentence], taken: Set<Int>, blocks: HostedBlockCatalog = .bundled) {
        guard !recipes.isEmpty, !sentences.isEmpty, sentences.count <= Self.sentenceLimit else { return nil }
        looks = recipes.prefix(8).map { recipe in
            // The host's catalog has each field's help, which says what shape
            // it takes; the recipe list only names them.
            let fields = blocks.block(recipe.id).map { block in
                block.content.map { Field(id: $0.id, label: $0.label, help: $0.help, choices: $0.choices?.map(\.value)) }
            } ?? recipe.content.map { Field(id: $0.id, label: $0.label, help: nil, choices: $0.choices) }
            return Look(
                name: recipe.slashName, title: recipe.name, summary: recipe.summary,
                moment: recipe.cue?.moment.rawValue, when: recipe.cue?.when, listen: recipe.cue?.listen,
                fields: fields
            )
        }
        self.sentences = sentences.map { Sentence(start: $0.start, text: String($0.text.prefix(400))) }
        self.taken = taken.sorted()
    }
}

/// The server's answer: for each look, a moment and what it shows there, or
/// what the take is missing for it. A look it got wrong is left out.
struct ChirpyDraftReply: Decodable, Equatable, Sendable {
    struct Moment: Decodable, Equatable, Sendable {
        let sentence: Int
        let quote: String
    }

    struct Line: Decodable, Equatable, Sendable {
        let name: String
        let fit: Bool
        let sentence: Int?
        let quote: String?
        let shows: String?
        let missing: String?
        let nearest: Moment?

        /// The moment it fits, when it fits one.
        var moment: Moment? {
            guard fit, let sentence, let quote else { return nil }
            return Moment(sentence: sentence, quote: quote)
        }
    }

    let lines: [Line]
}
