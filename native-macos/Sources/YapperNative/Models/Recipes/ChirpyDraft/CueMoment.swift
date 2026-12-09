import Foundation

/// The kind of moment a look belongs on, as each overlay's `cue` names it in
/// `recipes.json` (`src/lib/style-library/format/style-cue.ts`), and how well
/// a sentence of the transcript fits it.
enum CueMoment: String, Decodable, Sendable {
    case opening, topic, claim, number, measure, change, comparison, choice, list, story, source, quote, product, cut

    /// How well `sentence` fits, and the word that shows it, or nil when it
    /// does not fit well enough to propose. `index` is its place in the
    /// video, since an opening is only ever the first thing said. `listen`
    /// is the look's own words, like "prompt" for the prompt box.
    func match(_ sentence: TranscriptSentence, index: Int, listen: Set<String> = []) -> CueMatch? {
        let tokens = sentence.tokens
        let spoken = tokens.filter { !$0.isEmpty }
        guard spoken.count >= 3 else { return nil }
        if self == .opening { return index == 0 ? CueMatch(score: 10, anchor: 0) : nil }
        let words = Set(spoken)
        let hits = { (list: Set<String>) in Double(words.intersection(list).count) }
        let digits = tokens.contains { $0.contains(where: \.isNumber) }
        let number = digits || !words.isDisjoint(with: CueWords.numberWords)
        let evidence: Set<String>
        var base: Double
        switch self {
        case .opening:
            return nil
        case .topic:
            base = hits(CueWords.topic) * 1.5 + (index == 0 ? 1 : 0)
            evidence = CueWords.topic
        case .claim:
            base = hits(CueWords.claim)
            evidence = CueWords.claim
        case .number:
            // A figure on screen reads best as digits: "40%" over "three apps".
            base = number ? (digits ? 3 : 1) + hits(CueWords.multipliers) + (sentence.text.contains("%") ? 1 : 0) : 0
            evidence = []
        case .measure:
            base = number && !words.isDisjoint(with: CueWords.units) ? 3 + hits(CueWords.units) : 0
            evidence = []
        case .change:
            let fromTo = words.contains("from") && words.contains("to")
            base = (fromTo && number ? 3 : 0) + hits(CueWords.change) + (digits ? 1 : 0)
            evidence = fromTo ? ["from"] : CueWords.change
        case .comparison:
            base = hits(CueWords.comparison) * 2.5
            evidence = CueWords.comparison
        case .choice:
            base = hits(CueWords.choice) * 1.5
            evidence = CueWords.choice
        case .list:
            let commas = sentence.words.filter { $0.hasSuffix(",") }.count
            base = (commas >= 2 ? 1.5 : 0) + hits(CueWords.list)
            evidence = CueWords.list
        case .story:
            let years = Double(spoken.filter(CueWords.isYear).count)
            base = years * 3 + hits(CueWords.story) * 0.5
            evidence = []
        case .source:
            base = hits(CueWords.source) * 3
            evidence = CueWords.source
        case .quote:
            base = hits(CueWords.quote) * 1.5
            evidence = CueWords.quote
        case .product:
            base = hits(CueWords.product)
            evidence = CueWords.product
        case .cut:
            base = index > 0 && CueWords.turns.contains(spoken[0]) ? 3 : 0
            evidence = []
        }
        // The look's own words count for most: they are what it is about.
        base += hits(listen) * 2.5
        guard base >= 2.5 else { return nil }
        // Between six and twenty-two words reads as one thought on screen.
        let readable = (6 ... 22).contains(spoken.count) ? 0.5 : 0
        return CueMatch(score: base + readable, anchor: anchor(in: tokens, evidence: evidence.union(listen)))
    }

    /// The word the moment turns on: a figure for a number look, otherwise
    /// the first word that made it fit.
    private func anchor(in tokens: [String], evidence: Set<String>) -> Int {
        switch self {
        case .number, .measure, .change:
            if let figure = tokens.firstIndex(where: { $0.contains(where: \.isNumber) }) { return figure }
            if let word = tokens.firstIndex(where: CueWords.numberWords.contains) { return word }
        case .story:
            if let year = tokens.firstIndex(where: CueWords.isYear) { return year }
        case .cut:
            return 0
        default:
            break
        }
        return tokens.firstIndex(where: evidence.contains) ?? 0
    }
}

/// How well a sentence fits a look, and which of its words shows it.
struct CueMatch: Equatable, Sendable {
    let score: Double
    /// Index into the sentence's words.
    let anchor: Int
}

/// The words each kind of moment is listened for by.
enum CueWords {
    static let topic: Set<String> = ["about", "today", "talk", "talking", "called", "introducing", "meet", "topic"]
    static let claim: Set<String> = [
        "never", "always", "most", "only", "best", "biggest", "worst", "secret", "key", "truth", "nobody",
        "everyone", "stop", "mistake", "must", "secret", "truth", "important", "nothing", "everything", "free",
        "wrong", "biggest", "lesson",
    ]
    static let multipliers: Set<String> = [
        "x", "times", "%", "percent", "double", "doubled", "triple", "tripled", "k", "million", "thousand", "hundred",
    ]
    static let units: Set<String> = [
        "hours", "hour", "minutes", "minute", "seconds", "days", "weeks", "months", "steps", "percent", "dollars",
        "pounds", "kg", "miles", "km", "calories", "pages", "posts", "videos", "reps", "words", "hrs", "mins",
    ]
    static let change: Set<String> = [
        "went", "grew", "doubled", "tripled", "increased", "dropped", "used", "now", "became", "jumped", "turned",
        "before", "after", "gone",
    ]
    static let comparison: Set<String> = [
        "vs", "versus", "instead", "compared", "than", "rather", "better", "worse", "difference", "beats",
    ]
    static let choice: Set<String> = ["or", "either", "option", "options", "choose", "pick", "between"]
    static let list: Set<String> = [
        "second", "third", "step", "steps", "things", "ways", "tools", "tips", "apps",
    ]
    static let story: Set<String> = ["ago", "started", "back", "years", "year", "later", "since", "when", "first"]
    static let source: Set<String> = [
        "study", "studies", "research", "researchers", "according", "survey", "report", "paper", "scientists",
        "found", "data", "article", "published", "university",
    ]
    static let quote: Set<String> = [
        "said", "told", "asked", "clients", "client", "customers", "customer", "dm", "dms", "message", "comments",
        "review", "reviews", "everyone",
    ]
    static let product: Set<String> = [
        "app", "website", "click", "screen", "dashboard", "software", "feature", "button", "screenshot",
    ]
    static let turns: Set<String> = ["next", "now", "second", "so", "but", "step", "part", "okay", "alright", "lets", "let's"]

    static let numberWords: Set<String> = [
        "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "twenty", "thirty", "fifty",
        "hundred", "thousand", "million", "billion", "half", "double", "twice",
    ]

    static func isYear(_ token: String) -> Bool {
        token.count == 4 && (token.hasPrefix("19") || token.hasPrefix("20")) && token.allSatisfy(\.isNumber)
    }
}
