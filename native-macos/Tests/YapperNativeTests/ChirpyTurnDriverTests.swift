@preconcurrency import AVFoundation
import AppKit
import Foundation
import Testing
@testable import YapperNative

private actor TurnTestStore: ProjectPersisting {
    func load() async throws -> EditorProject? { nil }
    func save(_ project: EditorProject) async throws {}
}

/// What the stub server saw, step by step.
@MainActor
private final class TurnServer {
    var bodies: [[String: ActionJSON]] = []
    var replies: [([String: ActionJSON]) throws -> ChirpyTurnReply]

    init(_ replies: [([String: ActionJSON]) throws -> ChirpyTurnReply]) { self.replies = replies }

    func post(_ body: [String: ActionJSON]) throws -> ChirpyTurnReply {
        bodies.append(body)
        guard !replies.isEmpty else { throw AppActionError("no more replies") }
        return try replies.removeFirst()(body)
    }
}

/// Chirpy v2's Mac side: running a turn's act and look calls and posting
/// the results, against a stub server.
@MainActor
@Suite(.serialized)
struct ChirpyTurnDriverTests {
    private func session(_ server: TurnServer) async throws -> (EditorSession, URL) {
        let root = FileManager.default.temporaryDirectory.appending(path: "chirpy-turn-\(UUID())")
        try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
        let url = root.appending(path: "video.mov")
        try await SyntheticVideo.write(color: NSColor.darkGray.cgColor, size: CGSize(width: 180, height: 320), seconds: 4, to: url)
        let media = try await MediaProbe.inspect(url: url)
        let session = EditorSession(store: TurnTestStore())
        await Task.yield()
        session.updateProject {
            $0 = EditorProject(media: [media], clips: [TimelineClip(mediaID: media.id, sourceStart: 0, sourceEnd: 4)])
        }
        session.chirpyTurnPoster = { body in try await MainActor.run { try server.post(body) } }
        return (session, root)
    }

    private static func addText(_ text: String) -> ChirpyActionCall {
        .init(action: AppActionID.textLayerAdd.rawValue, arguments: ["text": .string(text)])
    }

    private static func revision(_ body: [String: ActionJSON]) -> Int {
        if case let .number(value) = body["revision"] { return Int(value) }
        return -1
    }

    private static func results(_ body: [String: ActionJSON]) -> [[String: ActionJSON]] {
        guard case let .array(items) = body["results"] else { return [] }
        return items.compactMap { if case let .object(fields) = $0 { fields } else { nil } }
    }

    @Test func aTurnEditsThenAnswersWithTheServersMessage() async throws {
        let id = UUID()
        let server = TurnServer([
            { body in
                .init(status: .client, step: 1, calls: [.act(id: "a1", actions: [Self.addText("One")],
                    invocationIDs: [id], revision: Self.revision(body))], progress: "Adding the text…")
            },
            { body in
                let result = try #require(Self.results(body).first)
                #expect(result["id"] == .string("a1"))
                #expect(result["ok"] == .bool(true))
                #expect(body["messages"] == nil)
                return .init(status: .done, step: 2, message: "Added the text “One”.", tone: .done)
            },
        ])
        let (session, root) = try await session(server)
        defer { try? FileManager.default.removeItem(at: root); session.player.replaceCurrentItem(with: nil) }

        await session.runAssistant(instruction: "add a text that says One")

        #expect(server.bodies.count == 2)
        #expect(server.bodies[0]["messages"] != nil)
        #expect(server.bodies[0]["context"].map { if case let .object(c) = $0 { c["speech"] != nil } else { false } } == true)
        #expect(session.project.textLayers?.map(\.text) == ["One"])
        let reply = try #require(session.conversation.messages.last)
        #expect(reply.text == "Added the text “One”.")
        #expect(reply.tone == .done)
    }

    @Test func anEditMadeOutsideTheTurnStopsItsNextAct() async throws {
        let server = TurnServer([
            { body in
                .init(status: .client, step: 1, calls: [.act(id: "a1", actions: [Self.addText("Late")],
                    invocationIDs: [UUID()], revision: Self.revision(body) - 1)])
            },
            { body in
                let result = try #require(Self.results(body).first)
                #expect(result["ok"] == .bool(false))
                guard case let .string(error) = result["error"] else { throw AppActionError("no error") }
                #expect(error.contains("changed outside this turn"))
                return .init(status: .done, step: 2, message: "The project changed, so I stopped.", tone: .trouble)
            },
        ])
        let (session, root) = try await session(server)
        defer { try? FileManager.default.removeItem(at: root); session.player.replaceCurrentItem(with: nil) }

        await session.runAssistant(instruction: "add a text")

        #expect(session.project.textLayers?.isEmpty ?? true)
        #expect(session.conversation.messages.last?.tone == .trouble)
    }

    @Test func anActSentAgainReturnsItsReceiptsWithoutEditingTwice() async throws {
        let id = UUID()
        let act = { (body: [String: ActionJSON]) in
            ChirpyTurnReply(status: .client, step: Int(Self.results(body).isEmpty ? 1 : 2), calls: [
                .act(id: "a1", actions: [Self.addText("Once")], invocationIDs: [id], revision: Self.revision(body)),
            ])
        }
        let server = TurnServer([act, act, { _ in .init(status: .done, step: 3, message: "Done.", tone: .done) }])
        let (session, root) = try await session(server)
        defer { try? FileManager.default.removeItem(at: root); session.player.replaceCurrentItem(with: nil) }

        await session.runAssistant(instruction: "add Once")

        #expect(session.project.textLayers?.map(\.text) == ["Once"])
        let second = try #require(Self.results(server.bodies[2]).first)
        #expect(second["ok"] == .bool(true))
    }

    @Test func aLookSendsJPEGStillsOfTheEdit() async throws {
        let server = TurnServer([
            { _ in .init(status: .client, step: 1, calls: [.look(id: "l1", at: [1, 2.5], overlayID: nil)]) },
            { body in
                let result = try #require(Self.results(body).first)
                #expect(result["ok"] == .bool(true))
                guard case let .array(frames) = result["frames"] else { throw AppActionError("no frames") }
                #expect(frames.count == 2)
                for frame in frames {
                    guard case let .object(fields) = frame, case let .string(jpeg) = fields["jpeg"] else {
                        throw AppActionError("no jpeg")
                    }
                    #expect(jpeg.hasPrefix("/9j/"))
                }
                return .init(status: .done, step: 2, message: "It looks clear.", tone: .done)
            },
        ])
        let (session, root) = try await session(server)
        defer { try? FileManager.default.removeItem(at: root); session.player.replaceCurrentItem(with: nil) }

        await session.runAssistant(instruction: "how does it look")

        #expect(session.conversation.messages.last?.text == "It looks clear.")
    }

    @Test func aServerFailureIsReportedWithWhatLanded() async throws {
        let server = TurnServer([
            { body in
                .init(status: .client, step: 1, calls: [.act(id: "a1", actions: [Self.addText("Kept")],
                    invocationIDs: [UUID()], revision: Self.revision(body))])
            },
            { _ in throw AppActionError("Chirpy is busy.") },
        ])
        let (session, root) = try await session(server)
        defer { try? FileManager.default.removeItem(at: root); session.player.replaceCurrentItem(with: nil) }

        await session.runAssistant(instruction: "add Kept")

        let reply = try #require(session.conversation.messages.last)
        #expect(reply.tone == .trouble)
        #expect(reply.text.hasPrefix("Chirpy is busy."))
        #expect(session.project.textLayers?.map(\.text) == ["Kept"])
    }

    @Test func repliesDecodeFromTheServersJSON() throws {
        let json = """
        {"status":"client","step":1,"progress":"Placing the look…","calls":[
          {"id":"a","tool":"act","actions":[{"action":"editor.captions.setVisible","arguments":{"visible":false}}],
           "invocationIDs":["11111111-1111-4111-8111-111111111111"],"revision":3},
          {"id":"l","tool":"look","at":[1.5]}]}
        """
        let reply = try JSONDecoder().decode(ChirpyTurnReply.self, from: Data(json.utf8))
        #expect(reply.calls.map(\.id) == ["a", "l"])
        let done = try JSONDecoder().decode(ChirpyTurnReply.self, from: Data(#"{"status":"done","step":2,"message":"Hi","tone":"question","usage":{}}"#.utf8))
        #expect(done.tone == .question)
        let bad = #"{"status":"client","step":1,"calls":[{"id":"a","tool":"act","actions":[],"invocationIDs":[],"revision":1}]}"#
        #expect(throws: (any Error).self) { try JSONDecoder().decode(ChirpyTurnReply.self, from: Data(bad.utf8)) }
    }
}
