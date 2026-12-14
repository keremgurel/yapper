import AppKit
import Foundation
import Testing
@testable import YapperNative

private actor LookTestStore: ProjectPersisting {
    func load() async throws -> EditorProject? { nil }
    func save(_ project: EditorProject) async throws {}
}

/// What the stub reviewer was sent, round by round.
private final class ReviewLog: @unchecked Sendable {
    private let lock = NSLock()
    private var bodies: [[String: ActionJSON]] = []
    func add(_ body: [String: ActionJSON]) { lock.withLock { bodies.append(body) } }
    var all: [[String: ActionJSON]] { lock.withLock { bodies } }
}

private struct ReviewUnavailable: Error {}

/// Look before it lands: a block Chirpy places is moved off what it covers,
/// shown to a review in three stills, fixed once, and taken out if it still
/// fails, all inside the one step ⌘Z takes back.
@MainActor
@Suite(.serialized)
struct ChirpyLookTests {
    /// A 4 s green 9:16 take with one sentence a second.
    private func fixture() async throws -> (EditorSession, URL) {
        let root = FileManager.default.temporaryDirectory.appending(path: "chirpy-look-\(UUID())")
        try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
        let takeURL = root.appending(path: "take.mov")
        try await SyntheticVideo.write(color: NSColor.green.cgColor, size: CGSize(width: 360, height: 640), seconds: 4, to: takeURL)
        let take = try await MediaProbe.inspect(url: takeURL)
        let lines = [("Hello", "there."), ("My", "workflow."), ("Then", "growth."), ("Bye", "now.")]
        var words: [TranscriptWord] = []
        for (index, line) in lines.enumerated() {
            let t = Double(index)
            words.append(TranscriptWord(mediaID: take.id, text: line.0, start: t + 0.1, end: t + 0.4))
            words.append(TranscriptWord(mediaID: take.id, text: line.1, start: t + 0.5, end: t + 0.9))
        }
        let project = EditorProject(
            media: [take],
            clips: [TimelineClip(mediaID: take.id, sourceStart: 0, sourceEnd: 4)],
            transcript: words,
            aspectRatio: .source
        )
        let session = EditorSession(store: LookTestStore(), generatedAssetRoot: root)
        await Task.yield()
        session.updateProject { $0 = project }
        return (session, root)
    }

    private func plan(_ styleID: String, options: [String: String] = [:]) -> ChirpyPlanReply {
        let anchor = { (phrase: String) -> ActionJSON in .object(["kind": .string("phrase"), "phrase": .string(phrase)]) }
        var arguments: [String: ActionJSON] = ["styleID": .string(styleID), "at": anchor("Hello"), "until": anchor("Bye")]
        if !options.isEmpty {
            arguments["options"] = .array(options.sorted { $0.key < $1.key }.map {
                .object(["field": .string($0.key), "value": .string($0.value)])
            })
        }
        return ChirpyPlanReply(message: "Placed it.", actions: [ChirpyActionCall(action: AppActionID.styleBlockPlace.rawValue, arguments: arguments)])
    }

    private func blockIDs(_ body: [String: ActionJSON]) -> [String] {
        guard case let .array(blocks)? = body["blocks"] else { return [] }
        return blocks.compactMap { if case let .string(id)? = $0["overlayID"] { id } else { nil } }
    }

    // MARK: - Fit

    @Test func aBlockOnTheFaceMovesToTheNearestRoomThatFits() throws {
        let spec = try #require(HostedBlockCatalog.bundled.block("cards.versus"))
        let field = try #require(ChirpyBlockFit.heightField(of: spec))
        #expect(field.id == "centerY")
        // Drawn over 0.66...0.80 at centerY 1400; the face takes 0.58...0.89.
        let band = 0.66...0.80
        let value = try #require(ChirpyBlockFit.moved(band: band, occupied: [0.58...0.89], field: field, current: 1400, designHeight: 1920))
        #expect(value < 1400 && value >= field.min ?? 0)
        let landed = band.lowerBound + (value - 1400) / 1920
        #expect(landed + 0.14 <= 0.58, "lands above the face: \(landed)")
        // Clear of everything: left where it is.
        #expect(ChirpyBlockFit.moved(band: band, occupied: [0.1...0.3], field: field, current: 1400, designHeight: 1920) == nil)
        // A face filling the frame leaves nowhere better: the block is taken out.
        #expect(ChirpyBlockFit.moved(band: band, occupied: [0.06...0.87], field: field, current: 1400, designHeight: 1920) == nil)
        #expect(ChirpyBlockFit.placement(band: band, occupied: [0.06...0.87], field: field, current: 1400, designHeight: 1920) == .blocked)
        #expect(ChirpyBlockFit.placement(band: band, occupied: [0.1...0.3], field: field, current: 1400, designHeight: 1920) == .clear)
        #expect(ChirpyBlockFit.placement(band: band, occupied: [0.58...0.89], field: field, current: 1400, designHeight: 1920) == .moved(value))
    }

    @Test func aStepKeepsItsOtherFieldsWhenOneIsRewritten() {
        let call = ChirpyActionCall(action: AppActionID.styleBlockPlace.rawValue, arguments: [
            "styleID": .string("cards.versus"),
            "options": .array([.object(["field": .string("centerY"), "value": .number(1400)]),
                               .object(["field": .string("accent"), "value": .string("#FF0000")])]),
        ])
        let rewritten = ChirpyLookCall.setting(call, content: [StyleBlockFieldInput(field: "leftTitle", value: "Before")],
                                               options: [StyleBlockFieldInput(field: "centerY", value: "900")])
        #expect(rewritten.arguments["styleID"] == .string("cards.versus"))
        #expect(rewritten.arguments["options"] == .array([
            .object(["field": .string("centerY"), "value": .string("900")]),
            .object(["field": .string("accent"), "value": .string("#FF0000")]),
        ]))
        #expect(rewritten.arguments["content"] == .array([.object(["field": .string("leftTitle"), "value": .string("Before")])]))
    }

    // MARK: - The turn

    @Test func aPassingBlockStaysAndTheReviewSeesThreeStills() async throws {
        let (session, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root); session.player.replaceCurrentItem(with: nil) }
        let log = ReviewLog()
        session.chirpyPlanner = { _ in self.plan("cards.card-stack") }
        session.chirpyReviewer = { body in
            log.add(body)
            return [] // Nothing said is a pass.
        }
        await session.runAssistant(instruction: "Use /card-stack from “Hello” to “Bye”.")
        #expect(session.project.placedHostedBlocks.count == 1)
        #expect(log.all.count == 1)
        guard case let .array(blocks)? = log.all.first?["blocks"], let block = blocks.first,
              case let .array(stills)? = block["stills"] else { Issue.record("no block in the review"); return }
        #expect(stills.count == 3)
        #expect(log.all.first?["round"] == .number(1))
        guard case let .string(words)? = block["words"] else { Issue.record("no words"); return }
        #expect(words.contains("workflow."))
        #expect(session.conversation.messages.last?.tone == .done)
    }

    @Test func aFixIsAppliedOnceAndLookedAtAgainInTheSameUndoStep() async throws {
        let (session, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root); session.player.replaceCurrentItem(with: nil) }
        let log = ReviewLog()
        session.chirpyPlanner = { _ in self.plan("cards.card-stack") }
        session.chirpyReviewer = { body in
            log.add(body)
            guard body["round"] == .number(1), case let .array(blocks)? = body["blocks"],
                  case let .string(id)? = blocks.first?["overlayID"], let overlayID = UUID(uuidString: id) else { return [] }
            return [ChirpyLookVerdict(overlayID: overlayID, verdict: .fix, problems: ["The light cards vanish on a bright take."],
                                      content: nil, options: [StyleBlockFieldInput(field: "surface", value: "dark")])]
        }
        await session.runAssistant(instruction: "Use /card-stack from “Hello” to “Bye”.")
        let placed = try #require(session.project.placedHostedBlocks.first)
        #expect(session.project.placedHostedBlocks.count == 1)
        #expect(placed.record.options["surface"] == .text("dark"))
        #expect(log.all.map { $0["round"] } == [.number(1), .number(2)])
        #expect(blockIDs(log.all[1]) == [placed.overlay.id.uuidString])
        #expect(session.conversation.messages.last?.tone == .done)
        await session.undo()
        #expect(session.project.placedHostedBlocks.isEmpty)
    }

    @Test func aBlockThatStillFailsIsTakenOutAndChirpySaysWhy() async throws {
        let (session, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root); session.player.replaceCurrentItem(with: nil) }
        session.chirpyPlanner = { _ in self.plan("cards.card-stack") }
        session.chirpyReviewer = { body in
            guard case let .array(blocks)? = body["blocks"], case let .string(id)? = blocks.first?["overlayID"],
                  let overlayID = UUID(uuidString: id) else { return [] }
            return [ChirpyLookVerdict(overlayID: overlayID, verdict: .fail, problems: ["It shows sample cards, not your words."],
                                      content: nil, options: nil)]
        }
        await session.runAssistant(instruction: "Use /card-stack from “Hello” to “Bye”.")
        #expect(session.project.placedHostedBlocks.isEmpty)
        let answer = try #require(session.conversation.messages.last)
        #expect(answer.tone == .trouble)
        #expect(answer.notes.contains { $0.hasPrefix("I took out") && $0.contains("sample cards") }, "\(answer.notes)")
    }

    @Test func aReviewThatCannotBeReachedLeavesThePlacement() async throws {
        let (session, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root); session.player.replaceCurrentItem(with: nil) }
        session.chirpyPlanner = { _ in self.plan("cards.card-stack") }
        session.chirpyReviewer = { _ in throw ReviewUnavailable() }
        await session.runAssistant(instruction: "Use /card-stack from “Hello” to “Bye”.")
        #expect(session.project.placedHostedBlocks.count == 1)
        #expect(session.conversation.messages.last?.tone == .done)
    }

    @Test func aBlockOverTheCaptionsIsMovedUpBeforeTheReview() async throws {
        let (session, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root); session.player.replaceCurrentItem(with: nil) }
        session.updateProject { $0.captionsEnabled = true }
        session.chirpyPlanner = { _ in self.plan("cards.card-stack", options: ["centerY": "1500"]) }
        session.chirpyReviewer = { _ in [] }
        await session.runAssistant(instruction: "Use /card-stack from “Hello” to “Bye”.")
        let placed = try #require(session.project.placedHostedBlocks.first)
        guard case let .number(centerY)? = placed.record.options["centerY"] else {
            Issue.record("no height: \(placed.record.options)"); return
        }
        #expect(centerY < 1500, "moved up from 1500 to \(centerY)")
        let answer = try #require(session.conversation.messages.last)
        #expect(answer.notes.contains { $0.hasPrefix("Moved") }, "\(answer.notes)")
        await session.undo()
        #expect(session.project.placedHostedBlocks.isEmpty)
    }

    @Test func aReviewNeverMovesABlockTheFitPlaced() async throws {
        let (session, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root); session.player.replaceCurrentItem(with: nil) }
        let log = ReviewLog()
        session.chirpyPlanner = { _ in self.plan("cards.card-stack") }
        session.chirpyReviewer = { body in
            log.add(body)
            guard case let .array(blocks)? = body["blocks"], case let .string(id)? = blocks.first?["overlayID"],
                  let overlayID = UUID(uuidString: id) else { return [] }
            return [ChirpyLookVerdict(overlayID: overlayID, verdict: .fix, problems: ["It covers her eyes."],
                                      content: nil, options: [StyleBlockFieldInput(field: "centerY", value: "600")])]
        }
        await session.runAssistant(instruction: "Use /card-stack from “Hello” to “Bye”.")
        let placed = try #require(session.project.placedHostedBlocks.first)
        #expect(placed.record.options["centerY"] == nil, "\(placed.record.options)")
        #expect(log.all.count == 1, "a height-only fix is a pass, with no second look")
        #expect(session.conversation.messages.last?.tone == .done)
    }
}
