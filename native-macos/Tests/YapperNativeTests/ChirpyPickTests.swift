import Foundation
import Testing

@testable import YapperNative

private actor PickTestStore: ProjectPersisting {
    func load() async throws -> EditorProject? { nil }
    func save(_ project: EditorProject) async throws {}
}

/// Taking a suggestion back out removes a line only while it still reads
/// exactly as Yapper wrote it.
@Suite struct ChirpyDraftPickTests {
    private let pick = ChirpyDraftPick(slashName: "versus", line: "Use /versus when I say \u{201C}a vs b\u{201D} (0:12).")

    @Test func anUntouchedSuggestionComesOut() {
        #expect(pick.withdrawn(from: "Make it punchy\n" + pick.line) == "Make it punchy")
        #expect(pick.withdrawn(from: pick.line + "  ") == "")
    }

    @Test func aChangedSuggestionStays() {
        let changed = "Use /versus when I say \u{201C}a vs b\u{201D} (0:14)."
        #expect(pick.withdrawn(from: changed) == changed)
    }

    @Test func onlyOneCopyOfAPastedSuggestionGoes() {
        #expect(pick.withdrawn(from: pick.line + "\n" + pick.line) == pick.line)
    }

    @Test func aPickStaysWhileTheMessageNamesItsLook() {
        #expect(ChirpyDraftPick.kept([pick], in: "leave /versus at 0:12") == [pick])
        #expect(ChirpyDraftPick.kept([pick], in: "leave it at 0:12").isEmpty)
        #expect(ChirpyDraftPick.kept([pick], in: "").isEmpty)
    }
}

/// Letting go of a picked overlay, from its tile or its chip, takes out only
/// the line Yapper wrote for it. Whatever the creator typed or changed stays,
/// even when it names the look.
@MainActor
@Suite(.serialized)
struct ChirpyPickTests {
    private let versus = BlockRecipeCatalog.bundled.blocks.first { $0.id == "cards.versus" }!
    private let statRoll = BlockRecipeCatalog.bundled.blocks.first { $0.id == "cards.stat-roll" }!
    private let typed = "Keep the first sentence and leave /versus at 0:12"

    private func session() async -> EditorSession {
        let session = EditorSession(store: PickTestStore())
        await Task.yield()
        return session
    }

    /// The box as the creator leaves it: the session hears every change.
    private func type(_ text: String, in session: EditorSession) {
        session.noteChirpyDraft(text)
    }

    @Test func lettingGoFromTheTileKeepsATypedLineThatNamesTheLook() async {
        let session = await session()
        session.pickOverlayForChirpy(versus)
        type(session.chirpyDraftText + "\n" + typed, in: session)
        session.pickOverlayForChirpy(versus)
        #expect(session.chirpyDraftText == typed)
        #expect(!session.isPickedForChirpy("versus"))
    }

    @Test func lettingGoFromTheChipKeepsATypedLineThatNamesTheLook() async {
        let session = await session()
        session.pickOverlayForChirpy(versus)
        type(typed + "\n" + session.chirpyDraftText, in: session)
        session.dropChirpyPick("versus")
        #expect(session.chirpyDraftText == typed)
        #expect(session.chirpyPicks.isEmpty)
    }

    @Test func anEditedSuggestionStaysAndOnlyTheChipGoes() async {
        let session = await session()
        session.pickOverlayForChirpy(versus)
        let edited = session.chirpyDraftText.replacingOccurrences(of: "Use /versus", with: "Use /versus slowly")
        type(edited, in: session)
        session.dropChirpyPick("versus")
        #expect(session.chirpyDraftText == edited)
        #expect(!session.isPickedForChirpy("versus"))
    }

    @Test func linesTypedAboveAndBelowStay() async {
        let session = await session()
        session.pickOverlayForChirpy(versus)
        let suggestion = session.chirpyDraftText
        type("Above\n" + suggestion + "\nBelow", in: session)
        session.pickOverlayForChirpy(versus)
        #expect(session.chirpyDraftText == "Above\nBelow")
    }

    @Test func aPickAfterTypingGoesUnderIt() async {
        let session = await session()
        type("Make the opening punchy", in: session)
        session.pickOverlayForChirpy(versus)
        #expect(session.chirpyDraftText.hasPrefix("Make the opening punchy\nUse /versus"))
        session.dropChirpyPick("versus")
        #expect(session.chirpyDraftText == "Make the opening punchy")
    }

    @Test func lettingGoOfOneKeepsTheOthersInPickOrder() async {
        let session = await session()
        session.pickOverlayForChirpy(statRoll)
        session.pickOverlayForChirpy(versus)
        let statLine = session.chirpyPicks[0].line
        session.dropChirpyPick("stat-roll")
        #expect(session.chirpyPicks.map(\.slashName) == ["versus"])
        #expect(!session.chirpyDraftText.contains(statLine))
        #expect(session.chirpyDraftText.contains("/versus"))
    }

    @Test func pickingAgainAfterLettingGoWritesAFreshSuggestion() async {
        let session = await session()
        session.pickOverlayForChirpy(versus)
        type(session.chirpyDraftText + "\n" + typed, in: session)
        session.pickOverlayForChirpy(versus)
        session.pickOverlayForChirpy(versus)
        #expect(session.isPickedForChirpy("versus"))
        #expect(session.chirpyDraftText.hasPrefix(typed + "\nUse /versus"))
        session.pickOverlayForChirpy(versus)
        #expect(session.chirpyDraftText == typed)
    }

    @Test func clearingTheBoxLetsGoOfEveryPick() async {
        let session = await session()
        session.pickOverlayForChirpy(statRoll)
        session.pickOverlayForChirpy(versus)
        type("", in: session)
        #expect(session.chirpyPicks.isEmpty)
        session.pickOverlayForChirpy(versus)
        #expect(session.chirpyDraftText.hasPrefix("Use /versus"))
    }

    @Test func typingALooksNameDoesNotPickIt() async {
        let session = await session()
        type(typed, in: session)
        #expect(!session.isPickedForChirpy("versus"))
        session.pickOverlayForChirpy(versus)
        #expect(session.chirpyDraftText.hasPrefix(typed + "\nUse /versus"))
        session.pickOverlayForChirpy(versus)
        #expect(session.chirpyDraftText == typed)
    }
}
