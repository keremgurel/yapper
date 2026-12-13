import Foundation
import Testing

@testable import YapperNative

private actor SuggestionTestStore: ProjectPersisting {
    func load() async throws -> EditorProject? { nil }
    func save(_ project: EditorProject) async throws {}
}

/// Records what was asked and answers with a fixed reply.
private actor DrafterLog {
    var asked: [ChirpyDraftRequest] = []
    func note(_ request: ChirpyDraftRequest) { asked.append(request) }
}

private func block(_ id: String) -> BlockRecipe {
    BlockRecipeCatalog.bundled.blocks.first { $0.id == id }!
}

/// A model's line for a picked look reads like the quick one, quotes only the
/// creator's words, and points at the second those words are said.
@Suite struct ChirpyDraftSuggestionTests {
    private let sentences = [
        TranscriptSentence(words: ["Most", "people", "quit", "after", "two", "weeks."], start: 0, times: [0, 0.3, 0.6, 0.9, 1.2, 1.5]),
        TranscriptSentence(words: ["Honestly,", "consistency", "beats", "perfection,", "every", "time."], start: 4,
                           times: [4, 4.6, 6.2, 6.5, 7, 7.3]),
    ]

    private func fits(_ name: String, sentence: Int, quote: String, shows: String) -> ChirpyDraftReply.Line {
        .init(name: name, fit: true, sentence: sentence, quote: quote, shows: shows, missing: nil, nearest: nil)
    }

    @Test func aFittingLookNamesTheWordsTheirTimeAndWhatItShows() {
        let answer = fits("versus", sentence: 1, quote: "consistency beats perfection", shows: "consistency against perfection, consistency wins.")
        let line = ChirpyDraftSuggestion.line(for: block("cards.versus"), from: answer, in: sentences)
        #expect(line == "Use /versus when I say \u{201C}consistency beats perfection\u{201D} (0:04), consistency against perfection, consistency wins.")
    }

    @Test func theClockIsWhenTheQuoteStartsNotTheSentence() {
        let answer = fits("versus", sentence: 1, quote: "beats perfection every time", shows: "a against b")
        let line = ChirpyDraftSuggestion.line(for: block("cards.versus"), from: answer, in: sentences)
        #expect(line?.contains("\u{201C}beats perfection, every time\u{201D} (0:06)") == true)
    }

    @Test func anOpeningLookSaysOpeningLine() {
        let answer = fits("big-first-word", sentence: 0, quote: "Most people quit", shows: "most fills the screen")
        let line = ChirpyDraftSuggestion.line(for: block("hooks.big-first-word"), from: answer, in: sentences)
        #expect(line == "Use /big-first-word on my opening line, \u{201C}Most people quit\u{201D}, most fills the screen.")
    }

    @Test func aLookWithNothingToFitSaysWhatIsMissingAndTheClosestMoment() {
        let answer = ChirpyDraftReply.Line(name: "timeline", fit: false, sentence: nil, quote: nil, shows: nil,
                                           missing: "no dates or steps in time", nearest: .init(sentence: 0, quote: "after two weeks"))
        let line = ChirpyDraftSuggestion.line(for: block("cards.timeline"), from: answer, in: sentences)
        #expect(line == "Use /timeline when I tell the story in dates (nothing in the take fits this, no dates or steps in time; closest is \u{201C}after two weeks\u{201D} (0:00)).")
    }

    @Test func wordsTheCreatorNeverSaidAreRefused() {
        let invented = fits("versus", sentence: 1, quote: "quality beats quantity", shows: "quality against quantity")
        #expect(ChirpyDraftSuggestion.line(for: block("cards.versus"), from: invented, in: sentences) == nil)
        let outOfRange = fits("versus", sentence: 7, quote: "consistency", shows: "x")
        #expect(ChirpyDraftSuggestion.line(for: block("cards.versus"), from: outOfRange, in: sentences) == nil)
    }

    @Test func aSwappedLineKeepsTheCaretWhereTheCreatorLeftIt() {
        let old = "Make it punchy\nUse /versus when I say \u{201C}a\u{201D} (0:01).\nThen trim"
        let new = "Make it punchy\nUse /versus when I say \u{201C}a vs b\u{201D} (0:01), a against b.\nThen trim"
        let grown = new.utf16.count - old.utf16.count
        #expect(ChirpyDraftSync.caret(5, from: old, to: new) == 5)
        #expect(ChirpyDraftSync.caret(old.utf16.count, from: old, to: new) == new.utf16.count)
        #expect(ChirpyDraftSync.caret(old.utf16.count - 2, from: old, to: new) == old.utf16.count - 2 + grown)
    }
}

/// The quick line shows the moment a look is picked; the model's line takes
/// its place only while the quick line is untouched. Anything typed stays.
@MainActor
@Suite(.serialized)
struct ChirpyDraftSwapTests {
    private let versus = block("cards.versus")
    private let statRoll = block("cards.stat-roll")
    private let said = "Most people quit after two weeks. Consistency beats perfection every time. I post three short videos a week."

    private func session(reply: ChirpyDraftReply? = nil, failing: Bool = false, log: DrafterLog = DrafterLog()) async -> EditorSession {
        let session = EditorSession(store: SuggestionTestStore())
        await Task.yield()
        let media = ProjectMedia(url: URL(fileURLWithPath: "/tmp/stand-in-take.mov"), name: "stand-in-take.mov", duration: 30,
                                 width: 1080, height: 1920, hasAudio: true, kind: .video)
        let words = said.split(separator: " ").enumerated().map { index, word in
            TranscriptWord(mediaID: media.id, text: String(word), start: Double(index) * 0.5, end: Double(index) * 0.5 + 0.4)
        }
        session.updateProject {
            $0 = EditorProject(media: [media], clips: [TimelineClip(mediaID: media.id, sourceStart: 0, sourceEnd: 30)], transcript: words)
        }
        session.chirpyDrafter = { request in
            await log.note(request)
            if failing { throw URLError(.notConnectedToInternet) }
            return reply ?? ChirpyDraftReply(lines: [])
        }
        return session
    }

    private let versusAnswer = ChirpyDraftReply.Line(
        name: "versus", fit: true, sentence: 1, quote: "Consistency beats perfection",
        shows: "consistency against perfection, consistency wins", missing: nil, nearest: nil)
    private let statAnswer = ChirpyDraftReply.Line(
        name: "stat-roll", fit: true, sentence: 2, quote: "three short videos a week",
        shows: "3 rolling up, short videos a week", missing: nil, nearest: nil)

    @Test func theModelLineReplacesAnUntouchedQuickLineAndUnpickingTakesItOut() async {
        let session = await session(reply: ChirpyDraftReply(lines: [versusAnswer]))
        session.noteChirpyDraft("Keep the hook")
        session.pickOverlayForChirpy(versus)
        await session.chirpyDraftTask?.value
        let better = "Use /versus when I say \u{201C}Consistency beats perfection\u{201D} (0:03), consistency against perfection, consistency wins."
        #expect(session.chirpyDraftText == "Keep the hook\n" + better)
        #expect(session.chirpyPicks == [ChirpyDraftPick(slashName: "versus", line: better)])
        #expect(session.chirpyDraftEdit?.inPlace == true)
        session.pickOverlayForChirpy(versus)
        #expect(session.chirpyDraftText == "Keep the hook")
    }

    @Test func aQuickLineTheCreatorChangedIsNeverReplaced() async {
        let session = await session(reply: ChirpyDraftReply(lines: [versusAnswer]))
        session.pickOverlayForChirpy(versus)
        let edited = session.chirpyDraftText + " Make it red."
        session.noteChirpyDraft(edited)
        await session.chirpyDraftTask?.value
        #expect(session.chirpyDraftText == edited)
    }

    @Test func aLookUnpickedBeforeTheAnswerStaysGone() async {
        let session = await session(reply: ChirpyDraftReply(lines: [versusAnswer]))
        session.noteChirpyDraft("Typed first")
        session.pickOverlayForChirpy(versus)
        session.pickOverlayForChirpy(versus)
        await session.chirpyDraftTask?.value
        #expect(session.chirpyDraftText == "Typed first")
        #expect(session.chirpyPicks.isEmpty)
    }

    @Test func looksPickedTogetherAreOneRequestAndEachGetsItsLine() async {
        let log = DrafterLog()
        let session = await session(reply: ChirpyDraftReply(lines: [statAnswer, versusAnswer]), log: log)
        session.askChirpy(about: [versus, statRoll])
        await session.chirpyDraftTask?.value
        let asked = await log.asked
        #expect(asked.count == 1)
        #expect(asked.first?.looks.map(\.name) == ["versus", "stat-roll"])
        #expect(asked.first?.sentences.count == 3)
        #expect(asked.first?.looks.first?.fields.contains { $0.id == "winner" && $0.choices == ["left", "right", "none"] } == true)
        let lines = session.chirpyDraftText.components(separatedBy: "\n")
        #expect(lines.count == 2)
        #expect(lines[0].hasSuffix("consistency against perfection, consistency wins."))
        #expect(lines[1].hasSuffix("3 rolling up, short videos a week."))
        #expect(session.chirpyPicks.map(\.line) == lines)
    }

    @Test func aLookTheModelLeftOutKeepsItsQuickLine() async {
        let session = await session(reply: ChirpyDraftReply(lines: [versusAnswer]))
        session.askChirpy(about: [versus, statRoll])
        let quick = session.chirpyPicks[1].line
        await session.chirpyDraftTask?.value
        #expect(session.chirpyPicks[1].line == quick)
        #expect(session.chirpyDraftText.hasSuffix(quick))
    }

    @Test func anErrorKeepsTheQuickLineSilently() async {
        let session = await session(failing: true)
        session.pickOverlayForChirpy(versus)
        let quick = session.chirpyDraftText
        await session.chirpyDraftTask?.value
        #expect(session.chirpyDraftText == quick)
        #expect(session.chirpyPicks.first?.line == quick)
    }

    @Test func noTranscriptAsksNothing() async {
        let log = DrafterLog()
        let session = EditorSession(store: SuggestionTestStore())
        await Task.yield()
        session.chirpyDrafter = { request in await log.note(request); return ChirpyDraftReply(lines: []) }
        session.pickOverlayForChirpy(versus)
        await session.chirpyDraftTask?.value
        #expect(await log.asked.isEmpty)
        #expect(session.chirpyDraftText.hasPrefix("Use /versus"))
    }
}
