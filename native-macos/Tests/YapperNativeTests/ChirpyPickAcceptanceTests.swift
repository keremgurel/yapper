import CoreGraphics
import Foundation
import ImageIO
import Testing
import UniformTypeIdentifiers

@testable import YapperNative

private actor PickAcceptanceStore: ProjectPersisting {
    let url: URL
    init(_ url: URL) { self.url = url }
    func load() async throws -> EditorProject? { nil }
    func save(_ project: EditorProject) async throws {
        let encoder = JSONEncoder(); encoder.dateEncodingStrategy = .iso8601
        try encoder.encode(project).write(to: url, options: .atomic)
    }
}

/// Opt-in check of picked overlays and techniques on a real take. It picks the
/// looks and techniques named in `CHIRPY_PICK_QA_LOOKS` the way the Styles tab does, writes the message
/// Yapper drafts and the request Chirpy would get (`context.json`, for
/// `scripts/chirpy-eval/run.mjs --payload`). Given the planner's reply in
/// `CHIRPY_PICK_QA_PLAN`, it runs that plan and draws each placed block at
/// three moments over the real take, so what reaches the timeline can be
/// looked at. `CHIRPY_PICK_QA_LOOK` picks what happens before it lands:
/// unset or `off`, nothing (the before stills); `fit`, the height fit only;
/// `model`, the fit and the real review through `scripts/chirpy-look/review.mjs`
/// (node from `CHIRPY_PICK_QA_NODE`), with each request, verdict and its
/// latency and cost written next to the stills. `CHIRPY_PICK_QA_COMPOSED`, a
/// `source.json` from `scripts/chirpy-compose/compose.mjs`, answers a plan's
/// `editor.styles.composeBlock` with that block. Only the output folder is
/// written; the project is read, never saved.
@MainActor
struct ChirpyPickAcceptanceTests {
    @Test(.enabled(if: ProcessInfo.processInfo.environment["CHIRPY_PICK_QA_PROJECT"] != nil))
    func pickedOverlaysOnARealTake() async throws {
        let env = ProcessInfo.processInfo.environment
        let source = URL(fileURLWithPath: try #require(env["CHIRPY_PICK_QA_PROJECT"]))
        let output = URL(fileURLWithPath: try #require(env["CHIRPY_PICK_QA_OUTPUT"]))
        try FileManager.default.createDirectory(at: output, withIntermediateDirectories: true)
        let originalBytes = try Data(contentsOf: source)
        let decoder = JSONDecoder(); decoder.dateDecodingStrategy = .iso8601
        let original = try decoder.decode(EditorProject.self, from: originalBytes)

        let session = EditorSession(store: PickAcceptanceStore(output.appending(path: "project-after.json")),
                                    generatedAssetRoot: output)
        await Task.yield()
        session.updateProject { $0 = original }
        // A clone of the package (APFS copies share their bytes), so undo can
        // find the take's media and nothing is written into the original.
        let package = output.appending(path: "take.yapperproj")
        try? FileManager.default.removeItem(at: package)
        try FileManager.default.copyItem(at: source.deletingLastPathComponent(), to: package)
        session.projectNavigation.currentPackage = ProjectPackage(url: package)

        let names = (env["CHIRPY_PICK_QA_LOOKS"] ?? "").split(separator: ",").map(String.init)
        let recipes = names.compactMap { name in BlockRecipeCatalog.bundled.blocks.first { $0.slashName == name } }
        let techniques = names.compactMap { TechniqueCatalog.bundled.technique($0) }
        #expect(recipes.count + techniques.count == names.count, "unknown look in \(names)")
        if !recipes.isEmpty { session.askChirpy(about: recipes) }
        if !techniques.isEmpty { session.askChirpy(aboutTechniques: techniques) }
        let message = env["CHIRPY_PICK_QA_MESSAGE"] ?? session.chirpyDraftText
        try message.write(to: output.appending(path: "message.txt"), atomically: true, encoding: .utf8)

        session.chirpyPlanner = { payload in
            try JSONEncoder().encode(payload).write(to: output.appending(path: "context.json"), options: .atomic)
            guard let plan = env["CHIRPY_PICK_QA_PLAN"] else { return .init(message: "Context captured.", actions: []) }
            return try JSONDecoder().decode(ChirpyPlanReply.self, from: Data(contentsOf: URL(fileURLWithPath: plan)))
        }
        if let written = env["CHIRPY_PICK_QA_COMPOSED"] {
            let block = try JSONDecoder().decode(HostedBlockSource.self, from: Data(contentsOf: URL(fileURLWithPath: written)))
            session.chirpyComposer = { _ in block }
        }
        let look = env["CHIRPY_PICK_QA_LOOK"] ?? "off"
        session.chirpyLooksBeforeLanding = look != "off"
        let node = env["CHIRPY_PICK_QA_NODE"] ?? "/usr/local/bin/node"
        let round = Counter()
        session.chirpyReviewer = { body in
            guard look == "model" else { return [] }
            return try await Self.review(body, number: round.next(), node: node, output: output)
        }
        let started = ContinuousClock.now
        await session.runAssistant(instruction: message)
        let elapsed = ContinuousClock.now - started
        let answer = session.conversation.messages.last
        try JSONSerialization.data(withJSONObject: [
            "seconds": Double(elapsed.components.seconds) + Double(elapsed.components.attoseconds) / 1e18,
            "answer": answer?.text ?? "", "notes": answer?.notes ?? [],
        ], options: [.prettyPrinted, .sortedKeys]).write(to: output.appending(path: "turn.json"))
        if env["CHIRPY_PICK_QA_PLAN"] != nil { try await drawPlaced(session.project, into: output) }
        #expect(try Data(contentsOf: source) == originalBytes)
        session.player.replaceCurrentItem(with: nil)
    }

    /// Each placed block's record, timing and three frames over the real take.
    private func drawPlaced(_ project: EditorProject, into output: URL) async throws {
        var summary: [[String: String]] = []
        for placed in project.placedHostedBlocks {
            let overlay = placed.overlay
            summary.append([
                "name": placed.name,
                "start": String(format: "%.2f", overlay.timelineStart),
                "duration": String(format: "%.2f", overlay.duration),
                "content": placed.record.content.map { "\($0.key)=\($0.value.label)" }.sorted().joined(separator: " | "),
                "options": placed.record.options.map { "\($0.key)=\($0.value.label)" }.sorted().joined(separator: " | "),
            ])
            let times = EditorSession.lookMoments.map { overlay.timelineStart + overlay.duration * $0 }
            let frames = try await ChirpyStill.frames(of: project, at: times, longestSide: 960)
            for (share, frame) in zip(EditorSession.lookMoments, frames) {
                let slug = (placed.record.source.map { _ in "written" } ?? placed.record.styleID)
                    .replacingOccurrences(of: ".", with: "-")
                try writePNG(frame.image, to: output.appending(path: "\(slug)-\(Int(share * 100)).png"))
            }
        }
        let encoder = JSONEncoder(); encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
        try encoder.encode(summary).write(to: output.appending(path: "placed.json"))
    }

    /// Runs the real look review on one request with node, the way the
    /// server would, and keeps the request and what came back.
    nonisolated private static func review(_ body: [String: ActionJSON], number: Int, node: String,
                                           output: URL) async throws -> [ChirpyLookVerdict] {
        let request = output.appending(path: "review-\(number)-request.json")
        try JSONEncoder().encode(body).write(to: request)
        let root = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent()
            .deletingLastPathComponent().deletingLastPathComponent()
        let process = Process()
        process.executableURL = URL(fileURLWithPath: node)
        process.arguments = [root.appending(path: "scripts/chirpy-look/review.mjs").path, request.path]
        process.currentDirectoryURL = root
        let stdout = output.appending(path: "review-\(number).json")
        FileManager.default.createFile(atPath: stdout.path, contents: nil)
        process.standardOutput = try FileHandle(forWritingTo: stdout)
        process.standardError = try FileHandle(forWritingTo: {
            let url = output.appending(path: "review-\(number).log")
            FileManager.default.createFile(atPath: url.path, contents: nil)
            return url
        }())
        try await withCheckedThrowingContinuation { (continuation: CheckedContinuation<Void, Error>) in
            process.terminationHandler = { _ in continuation.resume() }
            do { try process.run() } catch { continuation.resume(throwing: error) }
        }
        guard process.terminationStatus == 0 else { throw AppActionError("review.mjs exited \(process.terminationStatus)") }
        struct Reply: Decodable { let blocks: [ChirpyLookVerdict] }
        return try JSONDecoder().decode(Reply.self, from: Data(contentsOf: stdout)).blocks
    }

    private func writePNG(_ image: CGImage, to url: URL) throws {
        guard let destination = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil) else { return }
        CGImageDestinationAddImage(destination, image, nil)
        CGImageDestinationFinalize(destination)
    }
}

/// Numbers the review rounds a turn makes.
private final class Counter: @unchecked Sendable {
    private let lock = NSLock()
    private var value = 0
    func next() -> Int { lock.withLock { value += 1; return value } }
}
