import AppKit
import Foundation
import Testing
@testable import YapperNative

private actor ComposeTestStore: ProjectPersisting {
    func load() async throws -> EditorProject? { nil }
    func save(_ project: EditorProject) async throws {}
}

/// How many times the stub writer was asked, and with what.
private final class ComposeLog: @unchecked Sendable {
    private let lock = NSLock()
    private var bodies: [[String: ActionJSON]] = []
    func add(_ body: [String: ActionJSON]) { lock.withLock { bodies.append(body) } }
    var all: [[String: ActionJSON]] { lock.withLock { bodies } }
}

/// `editor.styles.composeBlock`: a block Chirpy writes is placed with its
/// module, drawn by the sealed style host, saved with the project and looked
/// at before it lands, like a library block.
@MainActor
@Suite(.serialized)
struct ChirpyComposeTests {
    /// The checker's build of `src/lib/style-library/compose/fixtures/written-block.tsx`:
    /// a red bar with its title, centred on centerY.
    private func writtenBlock() throws -> HostedBlockSource {
        let url = URL(fileURLWithPath: #filePath)
            .deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()
            .deletingLastPathComponent()
            .appending(path: "src/lib/style-library/compose/fixtures/written-block.json")
        struct Fixture: Decodable { let hash: String; let script: String; let spec: HostedBlockSpec }
        let fixture = try JSONDecoder().decode(Fixture.self, from: Data(contentsOf: url))
        return HostedBlockSource(hash: fixture.hash, script: fixture.script, spec: fixture.spec)
    }

    /// A 4 s green 9:16 take with one sentence a second.
    private func fixture() async throws -> (EditorSession, URL) {
        let root = FileManager.default.temporaryDirectory.appending(path: "chirpy-compose-\(UUID())")
        try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
        let takeURL = root.appending(path: "take.mov")
        try await SyntheticVideo.write(color: NSColor.green.cgColor, size: CGSize(width: 360, height: 640), seconds: 4, to: takeURL)
        let take = try await MediaProbe.inspect(url: takeURL)
        let lines = [("Hello", "there."), ("My", "offers."), ("The", "course."), ("Bye", "now.")]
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
        let session = EditorSession(store: ComposeTestStore(), generatedAssetRoot: root)
        await Task.yield()
        session.updateProject { $0 = project }
        return (session, root)
    }

    private func composePlan(brief: String, content: [String: String] = [:]) -> ChirpyPlanReply {
        let anchor = { (phrase: String) -> ActionJSON in .object(["kind": .string("phrase"), "phrase": .string(phrase)]) }
        var arguments: [String: ActionJSON] = [
            "brief": .string(brief), "baseStyleID": .string("card-stack"),
            "at": anchor("Hello"), "until": anchor("Bye"),
        ]
        if !content.isEmpty {
            arguments["content"] = .array(content.sorted { $0.key < $1.key }.map {
                .object(["field": .string($0.key), "value": .string($0.value)])
            })
        }
        return ChirpyPlanReply(message: "Wrote it.", actions: [
            ChirpyActionCall(action: AppActionID.styleBlockCompose.rawValue, arguments: arguments),
        ])
    }

    @Test func aWrittenBlockIsPlacedWithItsModuleAndTheHostDrawsIt() async throws {
        let (session, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root); session.player.replaceCurrentItem(with: nil) }
        let source = try writtenBlock()
        let log = ComposeLog()
        session.chirpyLooksBeforeLanding = false
        session.chirpyComposer = { body in log.add(body); return source }
        session.chirpyPlanner = { _ in self.composePlan(brief: "A red bar naming the offer I land on.") }

        await session.runAssistant(instruction: "Make a bar that lands on the course.")

        let placed = try #require(session.project.placedHostedBlocks.first)
        #expect(session.project.placedHostedBlocks.count == 1)
        #expect(placed.record.source == source)
        #expect(placed.record.styleID == "written.\(source.hash)")
        #expect(placed.spec?.name == "Bar")
        // Nothing was sent for the title, so the brief's own example fills it.
        #expect(placed.record.content["title"] == .text("Course"))
        guard case let .string(brief)? = log.all.first?["brief"],
              case let .string(base)? = log.all.first?["baseStyleID"] else { Issue.record("no request"); return }
        #expect(brief.contains("red bar") && base == "cards.card-stack")

        // The sealed host draws it: red where the bar sits, the take elsewhere.
        let frame = try #require(try await ChirpyStill.frames(of: session.project, at: [2.0]).first)
        func pixel(_ u: Double, _ v: Double) throws -> SampledPixel {
            try #require(frame.image.sample(x: Int(u * Double(frame.image.width)), y: Int(v * Double(frame.image.height))))
        }
        let bar = try pixel(0.2, 0.5)
        #expect(bar.isMostlyRed, "the bar: \(bar)")
        let take = try pixel(0.5, 0.1)
        #expect(take.green > 200 && take.red < 60, "the take above it: \(take)")
        #expect(frame.blockRows[placed.overlay.id]?.isEmpty == false)
    }

    @Test func contentTheStepSendsWinsAndUnknownFieldsAreRefused() async throws {
        let (session, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root); session.player.replaceCurrentItem(with: nil) }
        let source = try writtenBlock()
        session.chirpyLooksBeforeLanding = false
        session.chirpyComposer = { _ in source }
        session.chirpyPlanner = { _ in self.composePlan(brief: "A bar.", content: ["title": "Coaching"]) }
        await session.runAssistant(instruction: "A bar that says Coaching.")
        #expect(session.project.placedHostedBlocks.first?.record.content["title"] == .text("Coaching"))

        session.chirpyPlanner = { _ in self.composePlan(brief: "A bar.", content: ["headline": "Coaching"]) }
        let before = session.project
        await session.runAssistant(instruction: "Another bar.")
        #expect(session.project.placedHostedBlocks.count == before.placedHostedBlocks.count)
        #expect(session.conversation.messages.last?.tone == .trouble)
    }

    @Test func aRerunOfTheSameStepReusesTheBlockItWrote() async throws {
        let (session, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root); session.player.replaceCurrentItem(with: nil) }
        let source = try writtenBlock()
        let log = ComposeLog()
        session.chirpyComposer = { body in log.add(body); return source }
        // A fix from the look runs the plan again; the block is not written twice.
        let brief = "A red bar for the rerun test \(UUID())."
        session.chirpyPlanner = { _ in self.composePlan(brief: brief) }
        session.chirpyReviewer = { body in
            guard case let .array(blocks)? = body["blocks"], case let .string(text)? = blocks.first?["overlayID"],
                  let id = UUID(uuidString: text) else { return [] }
            return body["round"] == .number(1)
                ? [ChirpyLookVerdict(overlayID: id, verdict: .fix, problems: ["Say Course."],
                                     content: [StyleBlockFieldInput(field: "title", value: "The course")], options: nil)]
                : []
        }
        await session.runAssistant(instruction: "Make a bar that lands on the course.")
        #expect(log.all.count == 1)
        #expect(session.project.placedHostedBlocks.count == 1)
        #expect(session.project.placedHostedBlocks.first?.record.content["title"] == .text("The course"))
    }

    @Test func aBlockThatIsNotABuiltModuleIsRefused() async throws {
        let (session, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root); session.player.replaceCurrentItem(with: nil) }
        let real = try writtenBlock()
        session.chirpyLooksBeforeLanding = false
        session.chirpyComposer = { _ in HostedBlockSource(hash: "not-hex", script: "alert(1)", spec: real.spec) }
        session.chirpyPlanner = { _ in self.composePlan(brief: "A bar refused \(UUID()).") }
        await session.runAssistant(instruction: "A bar.")
        #expect(session.project.placedHostedBlocks.isEmpty)
        #expect(session.conversation.messages.last?.tone == .trouble)
    }

    @Test func theProjectKeepsTheModuleSoItDrawsAfterReopening() throws {
        let source = try writtenBlock()
        let record = HostedBlockRecord(styleID: source.spec.id, version: 1, options: [:],
                                       content: ["title": .text("Course")], source: source)
        let data = try JSONEncoder().encode(record)
        let reopened = try JSONDecoder().decode(HostedBlockRecord.self, from: data)
        #expect(reopened == record)
        #expect(reopened.spec == source.spec)
        // A library block's file from before written blocks still reads.
        let library = try JSONDecoder().decode(HostedBlockRecord.self, from: Data(
            #"{"styleID":"cards.card-stack","version":1,"options":{},"content":{}}"#.utf8))
        #expect(library.source == nil && library.spec?.id == "cards.card-stack")
    }

    @Test func theFrameDefinesEachModuleOnceAndOnlyAWellFormedOne() throws {
        let source = try writtenBlock()
        let record = HostedBlockRecord(styleID: source.spec.id, version: 1, options: [:], content: [:], source: source)
        let block = StyleHostFrame.Block(record: record, key: "a", time: 1, duration: 3)
        let frame = StyleHostFrame(width: 360, height: 640, fps: 30, blocks: [block, block])
        #expect(frame.sources(skipping: []).count == 1)
        #expect(frame.sources(skipping: [source.hash]).isEmpty)
        let script = frame.script(defining: frame.sources(skipping: []))
        #expect(script.components(separatedBy: "yapperStyleHost.define(").count == 2)
        #expect(frame.script.contains("\"sourceKey\":\"\(source.hash)\""))
        #expect(!frame.script.contains("function (require)"))
        let forged = HostedBlockSource(hash: "\"); alert(1); (\"", script: source.script, spec: source.spec)
        #expect(!frame.script(defining: [forged]).contains("alert"))
    }

    @Test func aWrittenBlockPlacedWithNoSettingsDrawsWithItsDefaults() throws {
        let source = try writtenBlock()
        let bare = HostedBlockRecord(styleID: source.spec.id, version: 1, options: [:], content: [:], source: source)
        let block = StyleHostFrame.Block(record: bare, key: "a", time: 1, duration: 3)
        #expect(block.options["color"] == .text("#FF0000"))
        #expect(block.options["centerY"] == .number(960))
        let moved = HostedBlockRecord(styleID: source.spec.id, version: 1, options: ["centerY": .number(1400)],
                                      content: [:], source: source)
        #expect(StyleHostFrame.Block(record: moved, key: "a", time: 1, duration: 3).options["centerY"] == .number(1400))
        // A library block's defaults stay with its definition in the host.
        let library = HostedBlockRecord(styleID: "cards.card-stack", version: 1, options: [:], content: [:])
        #expect(StyleHostFrame.Block(record: library, key: "b", time: 1, duration: 3).options.isEmpty)
    }

    @Test func aWrittenBlockIsALookTarget() {
        let id = UUID()
        let receipt = AppActionResult(protocolVersion: 1, invocationID: UUID(), projectID: UUID(), revision: 1,
                                      action: AppActionID.styleBlockCompose.rawValue, status: .applied, message: "Wrote Bar",
                                      changes: [AppActionChange(targetID: id, property: "block", before: "none", after: "written.x")],
                                      skippedIDs: [], persisted: true)
        #expect(ChirpyLookTarget.targets(in: [receipt]) == [ChirpyLookTarget(callIndex: 0, overlayID: id)])
    }
}
