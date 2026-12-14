import AppKit
import Foundation
import Testing
@testable import YapperNative

private actor FieldFitTestStore: ProjectPersisting {
    func load() async throws -> EditorProject? { nil }
    func save(_ project: EditorProject) async throws {}
}

private final class FieldFitLog: @unchecked Sendable {
    private let lock = NSLock()
    private var bodies: [[String: ActionJSON]] = []
    func add(_ body: [String: ActionJSON]) { lock.withLock { bodies.append(body) } }
    var all: [[String: ActionJSON]] { lock.withLock { bodies } }
}

private struct ReviewDown: Error {}

/// Text past a field's limit is cut to fit so the block lands, and the look
/// tells the review which fields were cut and which are empty.
@MainActor
@Suite(.serialized)
struct ChirpyFieldFitTests {
    // MARK: - Cutting

    @Test func oneLineIsCutAtAClauseWhenOneFits() {
        let cut = ChirpyFieldFit.shorten("I tracked every coffee for a year, and it changed how I spend", to: 40)
        #expect(cut == "I tracked every coffee for a year")
    }

    @Test func oneLineIsCutAtAWordAndNeverEndsOnASmallWord() {
        let cut = ChirpyFieldFit.shorten("Nobody tells you that the hardest part of the whole thing is starting", to: 32)
        #expect(cut.count <= 32)
        #expect(!cut.hasSuffix(" the") && !cut.hasSuffix(" of") && !cut.hasSuffix(" that"))
        #expect("Nobody tells you that the hardest part of the whole thing is starting".hasPrefix(cut))
    }

    @Test func aListLosesItsDetailsBeforeItsItems() {
        let text = "Script | one page, written out loud in one go\nRecord | three takes at most\nCut | drop every retake"
        let cut = ChirpyFieldFit.shorten(text, to: 60)
        #expect(cut.count <= 60)
        #expect(cut.split(separator: "\n").count == 3)
        #expect(cut.hasPrefix("Script\n"))
    }

    @Test func theLimitAlwaysHolds() {
        let samples = [
            "Supercalifragilisticexpialidocious-and-then-some-more-letters",
            "One two three four five six seven eight nine ten eleven twelve",
            "A\nB\nC\nD\nE\nF\nG\nH\nI\nJ\nK\nL\nM\nN\nO\nP\nQ\nR\nS\nT",
            "Price went from $412 a year to $19, a 95% drop, in three months flat",
        ]
        for text in samples {
            for limit in [5, 12, 24, 40] {
                #expect(ChirpyFieldFit.shorten(text, to: limit).count <= limit, "\(limit): \(text)")
            }
        }
        #expect(ChirpyFieldFit.shorten("Short", to: 40) == "Short")
    }

    // MARK: - In a turn

    private func fixture() async throws -> (EditorSession, URL) {
        let root = FileManager.default.temporaryDirectory.appending(path: "chirpy-fit-\(UUID())")
        try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
        let takeURL = root.appending(path: "take.mov")
        try await SyntheticVideo.write(color: NSColor.green.cgColor, size: CGSize(width: 360, height: 640), seconds: 4, to: takeURL)
        let take = try await MediaProbe.inspect(url: takeURL)
        let lines = [("Hello", "there."), ("I", "tracked."), ("Every", "coffee."), ("Bye", "now.")]
        var words: [TranscriptWord] = []
        for (index, line) in lines.enumerated() {
            let t = Double(index)
            words.append(TranscriptWord(mediaID: take.id, text: line.0, start: t + 0.1, end: t + 0.4))
            words.append(TranscriptWord(mediaID: take.id, text: line.1, start: t + 0.5, end: t + 0.9))
        }
        let session = EditorSession(store: FieldFitTestStore(), generatedAssetRoot: root)
        await Task.yield()
        session.updateProject {
            $0 = EditorProject(media: [take], clips: [TimelineClip(mediaID: take.id, sourceStart: 0, sourceEnd: 4)],
                               transcript: words, aspectRatio: .source)
        }
        return (session, root)
    }

    private func plan(_ styleID: String, content: [String: String]) -> ChirpyPlanReply {
        let anchor = { (phrase: String) -> ActionJSON in .object(["kind": .string("phrase"), "phrase": .string(phrase)]) }
        var arguments: [String: ActionJSON] = ["styleID": .string(styleID), "at": anchor("Hello"), "until": anchor("Bye")]
        if !content.isEmpty {
            arguments["content"] = .array(content.sorted { $0.key < $1.key }.map {
                .object(["field": .string($0.key), "value": .string($0.value)])
            })
        }
        return ChirpyPlanReply(message: "Placed.", actions: [ChirpyActionCall(action: AppActionID.styleBlockPlace.rawValue, arguments: arguments)])
    }

    private let longLine = "I tracked every single coffee I bought for a whole year and the number shocked me"

    @Test func anOverLongFieldLandsCutAndTheReviewIsToldToReword() async throws {
        let (session, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root); session.player.replaceCurrentItem(with: nil) }
        let log = FieldFitLog()
        session.chirpyPlanner = { _ in self.plan("hooks.dictation-pill", content: ["line": self.longLine]) }
        session.chirpyReviewer = { body in
            log.add(body)
            guard body["round"] == .number(1), case let .array(blocks)? = body["blocks"],
                  case let .string(text)? = blocks.first?["overlayID"], let id = UUID(uuidString: text) else { return [] }
            // The review rewrites it, and even a long rewrite is kept inside the limit.
            return [ChirpyLookVerdict(overlayID: id, verdict: .fix, problems: ["Cut mid thought."],
                                      content: [StyleBlockFieldInput(field: "line", value: "I tracked every coffee for a year, every single one of them")],
                                      options: nil)]
        }
        await session.runAssistant(instruction: "Use /dictation-pill on Hello.")

        let placed = try #require(session.project.placedHostedBlocks.first)
        guard case let .text(line)? = placed.record.content["line"] else { Issue.record("no line"); return }
        #expect(line.count <= 60)
        #expect(line.hasPrefix("I tracked every coffee for a year"))
        guard case let .array(blocks)? = log.all.first?["blocks"], let block = blocks.first else { Issue.record("no review"); return }
        #expect(block["cut"] == .array([.string("line")]))
        #expect(block["textLimits"]?["line"] == .number(60))
        #expect(block["showsSample"] == .bool(false))
        #expect(log.all.count == 2)
        #expect(log.all.last?["blocks"]?[0]?["cut"] == nil, "only the first look is told about the cut")
        #expect(session.conversation.messages.last?.tone == .done)
    }

    @Test func withNoReviewTheCutStaysAndChirpySaysSo() async throws {
        let (session, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root); session.player.replaceCurrentItem(with: nil) }
        session.chirpyPlanner = { _ in self.plan("hooks.dictation-pill", content: ["line": self.longLine]) }
        session.chirpyReviewer = { _ in throw ReviewDown() }
        await session.runAssistant(instruction: "Use /dictation-pill on Hello.")
        #expect(session.project.placedHostedBlocks.count == 1)
        let notes = session.conversation.messages.last?.notes ?? []
        #expect(notes.contains { $0.contains("shortened") && $0.contains("line") }, "\(notes)")
    }

    @Test func aBlockShowingItsSampleIsFlaggedToTheReview() async throws {
        let (session, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root); session.player.replaceCurrentItem(with: nil) }
        let log = FieldFitLog()
        session.chirpyPlanner = { _ in self.plan("hooks.big-first-word", content: [:]) }
        session.chirpyReviewer = { body in log.add(body); return [] }
        await session.runAssistant(instruction: "Use /big-first-word on Hello.")
        guard case let .array(blocks)? = log.all.first?["blocks"], let block = blocks.first else { Issue.record("no review"); return }
        #expect(block["showsSample"] == .bool(true))
        #expect(block["emptyFields"] == .array([.string("hook"), .string("subline")]))
        #expect(block["cut"] == nil)
    }
}

/// The look's parts called on their own, as the v2 loop's look tool does.
@MainActor
@Suite(.serialized)
struct ChirpyLookToolTests {
    @Test func placedBlocksAreSeenFittedAndReviewedWithoutAPlan() async throws {
        let root = FileManager.default.temporaryDirectory.appending(path: "chirpy-tool-\(UUID())")
        try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
        defer { try? FileManager.default.removeItem(at: root) }
        let takeURL = root.appending(path: "take.mov")
        try await SyntheticVideo.write(color: NSColor.green.cgColor, size: CGSize(width: 360, height: 640), seconds: 4, to: takeURL)
        let take = try await MediaProbe.inspect(url: takeURL)
        let words = ["Hello", "there.", "Speed", "wins."].enumerated().map { index, text in
            TranscriptWord(mediaID: take.id, text: text, start: Double(index) + 0.1, end: Double(index) + 0.6)
        }
        let session = EditorSession(store: FieldFitTestStore(), generatedAssetRoot: root)
        defer { session.player.replaceCurrentItem(with: nil) }
        await Task.yield()
        session.updateProject {
            $0 = EditorProject(media: [take], clips: [TimelineClip(mediaID: take.id, sourceStart: 0, sourceEnd: 4)],
                               transcript: words, aspectRatio: .source)
        }
        let spec = try #require(HostedBlockCatalog.bundled.block("hooks.dictation-pill"))
        let record = HostedBlockRecord(styleID: spec.id, version: spec.version, options: [:], content: ["line": .text("Speed wins")])
        let overlay = try session.placeHostedBlock(record, named: spec.name, start: 0.5, duration: 3)

        let looks = await session.chirpyLookBlocks([overlay.id, UUID()])
        let look = try #require(looks[overlay.id])
        #expect(looks.count == 1, "a block not on the timeline is left out")
        #expect(look.stills.count == 3)
        #expect(look.words.contains("Speed"))
        if let fit = session.chirpyFit(look) {
            #expect(fit.placement == .clear, "nothing to cover on a plain take")
        }

        let block = try #require(look.json)
        session.chirpyReviewer = { _ in [.pass(overlay.id)] }
        let verdicts = await session.chirpyReview([block], request: "check it", round: 1, executionID: UUID())
        #expect(verdicts?[overlay.id]?.verdict == .pass)
        session.chirpyReviewer = { _ in throw ReviewDown() }
        #expect(await session.chirpyReview([block], request: "check it", round: 1, executionID: UUID()) == nil)
    }
}

private extension ActionJSON {
    subscript(index: Int) -> ActionJSON? {
        guard case let .array(items) = self, items.indices.contains(index) else { return nil }
        return items[index]
    }
}
