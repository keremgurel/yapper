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
/// three moments, so what reaches the timeline can be looked at. Only the
/// output folder is written; the project is read, never saved.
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
        session.projectNavigation.currentPackage = ProjectPackage(url: output)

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
        await session.runAssistant(instruction: message)
        if env["CHIRPY_PICK_QA_PLAN"] != nil { try await drawPlaced(session.project, into: output) }
        #expect(try Data(contentsOf: source) == originalBytes)
        session.player.replaceCurrentItem(with: nil)
    }

    /// Each placed block's record, timing and three frames over a dark stage.
    private func drawPlaced(_ project: EditorProject, into output: URL) async throws {
        let size = CGSize(width: 540, height: 960)
        let capture = StyleHostCapture(pixelSize: size)
        defer { capture.close() }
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
            for share in [0.25, 0.55, 0.9] {
                let frame = StyleHostFrame(width: size.width, height: size.height, fps: 30, blocks: [
                    .init(record: placed.record, key: overlay.id.uuidString, time: overlay.duration * share, duration: overlay.duration),
                ])
                let image = try await capture.capture(frame)
                let slug = placed.record.styleID.replacingOccurrences(of: ".", with: "-")
                try writePNG(image, to: output.appending(path: "\(slug)-\(Int(share * 100)).png"))
            }
        }
        let encoder = JSONEncoder(); encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
        try encoder.encode(summary).write(to: output.appending(path: "placed.json"))
    }

    private func writePNG(_ image: CGImage, to url: URL) throws {
        guard let destination = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil) else { return }
        CGImageDestinationAddImage(destination, image, nil)
        CGImageDestinationFinalize(destination)
    }
}
