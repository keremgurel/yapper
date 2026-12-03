@preconcurrency import AVFoundation
import AppKit
import Foundation
import Testing
@testable import YapperNative

private actor StyleSettingsTestStore: ProjectPersisting {
    func load() async throws -> EditorProject? { nil }
    func save(_ project: EditorProject) async throws {}
}

/// A look's switches (a corner, a shape, a background) set before it is
/// applied, from the browser or from Chirpy, and the captions the browser
/// draws over its previews.
@MainActor
@Suite(.serialized)
struct StyleSettingsTests {
    private let catalog = StyleTemplateCatalog.bundled

    private func plan(_ id: String) throws -> StyleTemplatePlan {
        try #require(catalog.template(id))
    }

    /// A 4 s take with a caption every second.
    private func session() async throws -> EditorSession {
        let root = FileManager.default.temporaryDirectory.appending(path: "style-settings-\(UUID())")
        try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
        let takeURL = root.appending(path: "take.mov")
        try await SyntheticVideo.write(color: NSColor.green.cgColor, size: CGSize(width: 180, height: 320), seconds: 4, to: takeURL)
        let take = try await MediaProbe.inspect(url: takeURL)
        let lines = [("Hello", "there."), ("Signups", "flat."), ("Then", "growth."), ("Bye", "now.")]
        var words: [TranscriptWord] = []
        for (index, line) in lines.enumerated() {
            let t = Double(index)
            words.append(TranscriptWord(mediaID: take.id, text: line.0, start: t + 0.1, end: t + 0.4))
            words.append(TranscriptWord(mediaID: take.id, text: line.1, start: t + 0.5, end: t + 0.9))
        }
        let captions = lines.indices.map { index in
            ProjectCaption(mediaID: take.id, text: "\(lines[index].0) \(lines[index].1)",
                           sourceStart: Double(index) + 0.1, sourceEnd: Double(index) + 0.9,
                           wordIDs: [words[index * 2].id, words[index * 2 + 1].id])
        }
        let project = EditorProject(
            media: [take],
            clips: [TimelineClip(mediaID: take.id, sourceStart: 0, sourceEnd: 4)],
            transcript: words, captionsEnabled: true, captions: captions,
            aspectRatio: .source
        )
        let session = EditorSession(store: StyleSettingsTestStore())
        await Task.yield()
        session.updateProject { $0 = project }
        return session
    }

    private func run(_ input: some AppActionInput, in session: EditorSession) async throws -> AppActionResult {
        await session.appActions.execute(try session.actionRequest(input), in: session)
    }

    private func take(of plan: StyleTemplatePlan) throws -> StyleLayoutBoxPlan {
        guard case let .boxes(boxes) = plan.layout else { throw AppActionError("\(plan.id) is not boxes") }
        return boxes.take
    }

    @Test func theCatalogCarriesEachLooksSwitches() throws {
        let faceCam = try plan("face-cam")
        #expect(faceCam.options?.map(\.id) == ["backdrop", "corner", "shape"])
        #expect(faceCam.variants?.count == 24)
        #expect(try plan("talking-head").options == nil)
        #expect(try plan("small-speaker").options?.first?.kind == .toggle)
    }

    @Test func aSwitchMovesTheLook() throws {
        let faceCam = try plan("face-cam")
        #expect(faceCam.with(settings: [:]) == faceCam)
        #expect(faceCam.with(settings: faceCam.defaultSettings) == faceCam)

        let topLeft = faceCam.with(settings: ["corner": "topLeft"])
        #expect(try take(of: topLeft).x < 0.1)
        #expect(try take(of: topLeft).y < 0.2)
        #expect(try take(of: faceCam).x > 0.5)
        // Still the face cam, by name and id.
        #expect(topLeft.id == "face-cam" && topLeft.name == faceCam.name)
        #expect(faceCam.settingsKey(["corner": "topLeft", "shape": "card"]) == "corner=topLeft")
    }

    @Test func aSwitchTheLookDoesNotHaveIsRefused() throws {
        let faceCam = try plan("face-cam")
        #expect(throws: AppActionError.self) { try faceCam.settings(["seam": "on"]) }
        #expect(throws: AppActionError.self) { try faceCam.settings(["corner": "middle"]) }
        #expect(throws: AppActionError.self) { try plan("talking-head").settings(["corner": "topLeft"]) }
        #expect(try faceCam.settings(["corner": "topLeft"])["shape"] == "card")
    }

    @Test func applyingWithASwitchPutsTheLookThereAndRemembersIt() async throws {
        let session = try await session()
        let result = try await run(StyleApplyInput(
            templateID: "face-cam", at: nil, until: nil, topMediaID: nil,
            settings: [StyleSettingInput(option: "corner", value: "topLeft")]
        ), in: session)
        #expect(result.status == .applied, "\(result.message)")
        #expect(result.message.contains("corner: top left"))
        let span = try #require(session.project.resolvedLayoutSpans.first)
        #expect(span.take.frame.x < 0.1 && span.take.frame.y < 0.2)
        #expect(span.templateSettings == ["corner": "topLeft"])

        // Saved and opened again, it still knows.
        let data = try JSONEncoder().encode(span)
        #expect(try JSONDecoder().decode(LayoutSpan.self, from: data).templateSettings == ["corner": "topLeft"])
    }

    @Test func applyingAsItComesRemembersNothing() async throws {
        let session = try await session()
        _ = try await run(StyleApplyInput(templateID: "face-cam", at: nil, until: nil, topMediaID: nil), in: session)
        #expect(session.project.resolvedLayoutSpans.first?.templateSettings == nil)
    }

    @Test func aBadSwitchChangesNothing() async throws {
        let session = try await session()
        let before = session.project
        let result = try await run(StyleApplyInput(
            templateID: "face-cam", at: nil, until: nil, topMediaID: nil,
            settings: [StyleSettingInput(option: "corner", value: "middle")]
        ), in: session)
        #expect(result.status != .applied)
        #expect(result.message.contains("Corner"))
        #expect(session.project.resolvedLayoutSpans == before.resolvedLayoutSpans)
    }

    @Test func theBrowserAppliesTheSwitchesItWasGiven() async throws {
        let session = try await session()
        await session.applyStyleAtPlayhead("face-cam", settings: ["shape": "circle", "corner": "bottomLeft"])
        let span = try #require(session.project.resolvedLayoutSpans.first)
        #expect(span.templateSettings == ["shape": "circle", "corner": "bottomLeft"])
        #expect(span.take.frame.x < 0.1)
    }

    @Test func aPreviewStillCarriesTheLooksCaption() async throws {
        let session = try await session()
        let half = try plan("half-and-half")
        // The still is a second into the stretch: 1.5 s, the second card,
        // moved to the seam by the look.
        let offer = StyleOffer(at: nil, until: nil, start: 0.5, end: session.duration, templateIDs: [half.id])
        let cue = try #require(StyleThumbnailRenderer.caption(
            of: half, offer: offer, project: session.project, playhead: 0
        ))
        #expect(cue.text == "Signups flat.")
        #expect(abs(cue.style.y - (half.captions?.style.y ?? 0)) < 0.001)
        // The project itself is left alone.
        #expect(session.project.resolvedLayoutSpans.isEmpty)
    }

    @Test func aSplitPutsCaptionsWhereTheLookWantsThem() async throws {
        let session = try await session()
        // Camera on top, captions just above the seam rather than where the
        // project has them.
        _ = try await run(StyleApplyInput(templateID: "you-on-top", at: nil, until: nil, topMediaID: nil), in: session)
        let cue = try #require(session.project.captionCue(at: 1.5))
        #expect(abs(cue.style.y - 0.45) < 0.001)
        _ = try await run(StyleApplyInput(templateID: "banner", at: nil, until: nil, topMediaID: nil), in: session)
        #expect(abs((session.project.captionCue(at: 1.5)?.style.y ?? 0) - 0.75) < 0.001)
    }

    @Test func thePreviewClockSaysWhichCardIsOnScreen() async throws {
        let session = try await session()
        let clock = StylePreviewClock()
        let cues = session.project.captionCues
        clock.load(cues, at: 0.5)
        #expect(clock.caption?.text == "Hello there.")
        clock.tick(1.5)
        #expect(clock.caption?.text == "Signups flat.")
        clock.tick(3.99)
        #expect(clock.caption?.text == "Bye now.")
        clock.clear()
        #expect(clock.caption == nil)
    }
}
