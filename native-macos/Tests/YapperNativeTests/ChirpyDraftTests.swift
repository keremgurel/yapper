import Foundation
import Testing

@testable import YapperNative

/// Picking an overlay starts a message to Chirpy that names a real moment of
/// the video, found in the transcript by the look's cue, and never a made-up one.
@Suite struct ChirpyDraftTests {
    private func block(_ id: String) -> BlockRecipe {
        BlockRecipeCatalog.bundled.blocks.first { $0.id == id }!
    }

    private func sentences(_ lines: [String]) -> [TranscriptSentence] {
        lines.enumerated().map { index, line in
            TranscriptSentence(words: line.split(separator: " ").map(String.init), start: Double(index * 6))
        }
    }

    private let talk = [
        "Most people plan their week the wrong way.",
        "I tried three apps, a paper planner, and a whiteboard.",
        "Index funds versus picking stocks is the question everyone asks.",
        "A Stanford study found people who plan on Sunday finish 40% more.",
        "My posting went from 3 to 7 videos a week.",
        "So here is the part nobody tells you.",
    ]

    @Test func everyOverlayInTheCatalogHasACue() {
        let overlays = BlockRecipeCatalog.bundled.blocks.filter { $0.shelf != "captions" && $0.shelf != "backgrounds" }
        #expect(!overlays.isEmpty)
        #expect(overlays.allSatisfy { $0.cue != nil })
    }

    @Test func aNumberLookGoesWhereANumberIsSaid() {
        let line = ChirpyDraftLine.lines(for: [block("cards.stat-roll")], in: sentences(talk))[0]
        #expect(line.hasPrefix("Use /stat-roll when I say"))
        #expect(line.contains("40%") || line.contains("from 3 to 7"))
    }

    @Test func versusGoesOnTheComparison() {
        let line = ChirpyDraftLine.lines(for: [block("cards.versus")], in: sentences(talk))[0]
        #expect(line.contains("Index funds versus picking stocks"))
        #expect(line.contains("(0:12)"))
    }

    @Test func aSourceCardGoesWhereAStudyIsCited() {
        let line = ChirpyDraftLine.lines(for: [block("cards.source-card")], in: sentences(talk))[0]
        #expect(line.contains("Stanford study"))
    }

    @Test func aHookGoesOnTheOpeningLine() {
        let line = ChirpyDraftLine.lines(for: [block("hooks.big-first-word")], in: sentences(talk))[0]
        #expect(line == "Use /big-first-word on my opening line, \u{201C}Most people plan their week the wrong way\u{201D}.")
    }

    @Test func severalLooksTakeDifferentMoments() {
        let lines = ChirpyDraftLine.lines(
            for: [block("cards.stat-roll"), block("cards.score-slam"), block("cards.versus")], in: sentences(talk)
        )
        #expect(lines.count == 3)
        let quotes = lines.compactMap { $0.split(separator: "\u{201C}").dropFirst().first.map(String.init) }
        #expect(Set(quotes).count == 3)
    }

    @Test func withNothingThatFitsItSaysSoInsteadOfGuessing() {
        let line = ChirpyDraftLine.lines(
            for: [block("cards.source-card")], in: sentences(["I love making videos on my couch."])
        )[0]
        #expect(line == "Use /source-card when I cite a study or an article (nothing like that in the transcript yet).")
    }

    @Test func withNoTranscriptItSaysSo() {
        let line = ChirpyDraftLine.lines(for: [block("cards.versus")], in: [])[0]
        #expect(line == "Use /versus when I compare two options (no transcript yet).")
    }

    @Test func aLongSentenceIsQuotedShort() {
        let long = Array(repeating: "word", count: 30).joined(separator: " ") + "."
        let excerpt = ChirpyDraftLine.excerpt(sentences([long])[0])
        #expect(excerpt.hasSuffix("\u{2026}"))
        #expect(excerpt.split(separator: " ").count == 14)
    }

    @Test func linesAreAddedUnderWhatIsTypedAndTakenOutByName() {
        let typed = "Make it punchy"
        let added = ChirpyDraftText.adding(["Use /versus when I say \u{201C}a vs b\u{201D}."], to: typed)
        #expect(added == "Make it punchy\nUse /versus when I say \u{201C}a vs b\u{201D}.")
        #expect(ChirpyDraftText.names(added) == ["versus"])
        #expect(ChirpyDraftText.removing("versus", from: added) == "Make it punchy")
    }
}
