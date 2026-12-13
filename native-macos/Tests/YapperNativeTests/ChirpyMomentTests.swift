import AppKit
import Foundation
import Testing
@testable import YapperNative

private actor MomentTestStore: ProjectPersisting {
    func load() async throws -> EditorProject? { nil }
    func save(_ project: EditorProject) async throws {}
}

/// Before Chirpy places or changes a drawn block it looks at a still of the
/// edit at that moment, so it knows where the face and the free space are.
@MainActor
@Suite(.serialized)
struct ChirpyMomentTests {
    /// A 4 s green 9:16 take with one sentence a second.
    private func fixture() async throws -> (EditorProject, URL) {
        let root = FileManager.default.temporaryDirectory.appending(path: "chirpy-moments-\(UUID())")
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
        return (project, root)
    }

    private func session(_ project: EditorProject, root: URL) async -> EditorSession {
        let session = EditorSession(store: MomentTestStore(), generatedAssetRoot: root)
        await Task.yield()
        session.updateProject { $0 = project }
        return session
    }

    private var library: [RecipeEntry] { RecipeEntry.library(templates: .bundled, blocks: .bundled) }

    /// Placed with no content, so it draws its sample cards.
    private func place(_ styleID: String, at phrase: String, until: String, in session: EditorSession) async throws {
        let anchor = { (text: String) in TimelineAnchorInput(kind: .phrase, time: nil, phrase: text, occurrence: nil, eventID: nil, offset: nil) }
        let result = await session.appActions.execute(try session.actionRequest(StyleBlockPlaceInput(
            styleID: styleID, at: anchor(phrase), until: anchor(until),
            content: nil, options: nil
        )), in: session)
        #expect(result.status == .applied, "\(result.message)")
    }

    @Test func clockTimesReadMinutesAndHours() {
        #expect(ChirpyMoments.clockTimes(in: "Use /stat-roll when I say “40% more” (0:18).") == [18])
        #expect(ChirpyMoments.clockTimes(in: "at 1:05 and again at 1:02:03") == [65, 3723])
        // Not a time: a ratio with one digit after the colon, or part of a longer number.
        #expect(ChirpyMoments.clockTimes(in: "a 3:1 split, 12:345") == [])
    }

    @Test func theMomentComesFromThePickedLookLine() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        // The time Yapper writes on the line, half a second in.
        #expect(ChirpyMoments.times(message: "Use /card-stack when I say “My workflow” (0:01).", project: project,
                                    playhead: 3, selectedOverlayID: nil, library: library) == [1.5])
        // Only a quote: where those words are said.
        let quoted = ChirpyMoments.times(message: "Put /versus on “Then growth”", project: project,
                                         playhead: 0, selectedOverlayID: nil, library: library)
        #expect(quoted.count == 1 && abs(quoted[0] - 2.1) < 0.01, "\(quoted)")
        // Neither: the playhead.
        #expect(ChirpyMoments.times(message: "add /card-stack here", project: project, playhead: 2.5,
                                    selectedOverlayID: nil, library: library) == [2.5])
        // Two at most, and never two of the same moment.
        let many = ChirpyMoments.times(message: "/versus (0:00) /stat-roll (0:01) /timeline (0:02) /card-stack (0:03)",
                                       project: project, playhead: 0, selectedOverlayID: nil, library: library)
        #expect(many == [0.5, 2.5])
        let close = ChirpyMoments.times(message: "/versus (0:01) and “My workflow”", project: project, playhead: 0,
                                        selectedOverlayID: nil, library: library)
        #expect(close == [1.5])
    }

    @Test func aTurnWithNoBlockSendsNoStill() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        #expect(ChirpyMoments.times(message: "make the captions bigger at 0:02", project: project, playhead: 1,
                                    selectedOverlayID: nil, library: library).isEmpty)
        #expect(ChirpyMoments.times(message: "/half-and-half on the whole video", project: project, playhead: 1,
                                    selectedOverlayID: nil, library: library).isEmpty)
    }

    @Test func changingAPlacedBlockLooksAtIt() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(project, root: root)
        try await place("cards.card-stack", at: "My", until: "Bye", in: session)
        let block = try #require(session.project.placedHostedBlocks.first)
        // Selected, with the playhead elsewhere: its middle.
        let middle = block.overlay.timelineStart + block.overlay.duration / 2
        #expect(ChirpyMoments.times(message: "make it gold", project: session.project, playhead: 0.2,
                                    selectedOverlayID: block.overlay.id, library: library) == [middle])
        // Selected with the playhead on it, or just under the playhead: there.
        #expect(ChirpyMoments.times(message: "make it gold", project: session.project, playhead: 2,
                                    selectedOverlayID: block.overlay.id, library: library) == [2])
        #expect(ChirpyMoments.times(message: "make it gold", project: session.project, playhead: 2,
                                    selectedOverlayID: nil, library: library) == [2])
        #expect(ChirpyMoments.times(message: "make it gold", project: session.project, playhead: 0.2,
                                    selectedOverlayID: nil, library: library).isEmpty)
    }

    /// The still has the take, the caption card and the drawn block, in the
    /// order the export draws them, and says where the caption sits.
    @Test func theStillShowsTheTakeTheCaptionAndTheBlock() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(project, root: root)
        session.updateProject { $0.captionsEnabled = true }
        try await place("cards.card-stack", at: "Hello", until: "Bye", in: session)

        let frames = try await ChirpyStill.frames(of: session.project, at: [0.05, 2.4])
        #expect(frames.count == 2)
        let before = try #require(frames.first), during = try #require(frames.last)
        #expect(max(during.image.width, during.image.height) <= Int(ChirpyStill.longestSide))
        #expect(during.faces.isEmpty)
        func pixel(_ image: CGImage, _ u: Double, _ v: Double) throws -> SampledPixel {
            try #require(image.sample(x: Int(u * Double(image.width)), y: Int(v * Double(image.height))))
        }
        // The take shows where nothing is drawn.
        let top = try pixel(during.image, 0.5, 0.06)
        #expect(top.green > 200 && top.red < 60, "take at the top: \(top)")
        // The card stack covers it where the stack sits, only while it is on.
        let card = try pixel(during.image, 0.5, 1390.0 / 1920.0)
        #expect(!(card.green > card.red + 40 && card.green > card.blue + 40), "card over the take: \(card)")
        if let dir = ProcessInfo.processInfo.environment["CHIRPY_STILL_DEBUG"] {
            for (index, frame) in frames.enumerated() {
                try ChirpyStill.jpeg(frame.image)?.write(to: URL(fileURLWithPath: dir).appending(path: "still-\(index).jpg"))
            }
        }
        let noCard = try pixel(before.image, 0.5, 1390.0 / 1920.0)
        #expect(noCard.green > 200 && noCard.red < 60, "no card before it starts: \(noCard)")

        let json = ChirpyMomentFrame(frame: during, jpeg: try #require(ChirpyStill.jpeg(during.image)), project: session.project).json
        #expect(json["at"] == .number(2.4))
        guard case let .string(jpeg)? = json["jpeg"] else { Issue.record("no jpeg"); return }
        #expect(jpeg.hasPrefix("/9j/") && jpeg.count < 120_000)
        #expect(json["faces"] == .array([]))
        #expect(json["captionCenterY"] != nil)
        // The stack and the caption under it are taken; the top of the frame is free.
        guard case let .array(free)? = json["freeY"], case let .array(first)? = free.first else {
            Issue.record("no free space"); return
        }
        #expect(first.first == .number(0))
        if case let .number(end)? = first.last { #expect(end > 600 && end < 1300, "free down to \(end)") }
    }

    /// The request Chirpy gets carries the still only on a turn that places
    /// or changes a block.
    @Test func thePlanningRequestCarriesTheStill() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(project, root: root)
        var captured: [[String: ActionJSON]] = []
        session.chirpyPlanner = { payload in
            captured.append(payload)
            return .init(message: "Noted.", actions: [])
        }
        await session.runAssistant(instruction: "Use /card-stack when I say “My workflow” (0:01).")
        await session.runAssistant(instruction: "Make the captions bigger")
        #expect(captured.count == 2)
        guard case let .array(frames)? = captured.first?["context"]?["momentFrames"] else {
            Issue.record("no moment frames on the block turn"); return
        }
        #expect(frames.count == 1 && frames[0]["at"] == .number(1.5))
        #expect(captured.last?["context"]?["momentFrames"] == nil)
        session.player.replaceCurrentItem(with: nil)
    }
}

/// The heights a block can take without covering a face, a caption or
/// another block.
struct ChirpyFreeSpaceTests {
    @Test func freeBandsAreWhatIsLeftAroundTheTakenOnes() {
        let free = ChirpyFreeSpace.bands(occupied: [0.6...0.85, 0.5...0.55, 0.53...0.58])
        #expect(free == [0...0.5, 0.85...1])
        // Slivers are not room for a block.
        #expect(ChirpyFreeSpace.bands(occupied: [0.05...0.5, 0.55...0.97]) == [])
        #expect(ChirpyFreeSpace.bands(occupied: []) == [0...1])
    }

    @Test func aFaceKeepsRoomAroundIt() {
        let band = ChirpyFreeSpace.band(face: CGRect(x: 0.3, y: 0.6, width: 0.4, height: 0.2))
        #expect(abs(band.lowerBound - 0.56) < 1e-9 && abs(band.upperBound - 0.84) < 1e-9)
    }
}
