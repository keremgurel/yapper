@preconcurrency import AVFoundation
import AppKit
import Foundation
import Testing
@testable import YapperNative

private actor SpanTestStore: ProjectPersisting {
    func load() async throws -> EditorProject? { nil }
    func save(_ project: EditorProject) async throws {}
}

/// Tailoring a laid-out stretch after picking a template: what fills its top
/// slot and how it is cropped, what is behind it, its card settings, and when
/// it is on screen. Each through the action Chirpy uses.
@MainActor
@Suite(.serialized)
struct StyleSpanTailoringTests {
    /// A 4 s green take with one sentence a second, a wide red clip and a
    /// tall picture.
    private func fixture() async throws -> (EditorProject, URL) {
        let root = FileManager.default.temporaryDirectory.appending(path: "style-span-\(UUID())")
        try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
        let takeURL = root.appending(path: "take.mov")
        let clipURL = root.appending(path: "clip.mov")
        try await SyntheticVideo.write(color: NSColor.green.cgColor, size: CGSize(width: 180, height: 320), seconds: 4, to: takeURL)
        try await SyntheticVideo.write(color: NSColor.red.cgColor, size: CGSize(width: 320, height: 180), seconds: 4, to: clipURL)
        let take = try await MediaProbe.inspect(url: takeURL)
        let clip = try await MediaProbe.inspect(url: clipURL)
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
            media: [take, clip],
            clips: [TimelineClip(mediaID: take.id, sourceStart: 0, sourceEnd: 4)],
            transcript: words, captionsEnabled: true, captions: captions,
            aspectRatio: .source
        )
        return (project, root)
    }

    private func session(_ project: EditorProject) async -> EditorSession {
        let session = EditorSession(store: SpanTestStore())
        await Task.yield()
        session.updateProject { $0 = project }
        return session
    }

    private func run(_ input: some AppActionInput, in session: EditorSession) async throws -> AppActionResult {
        await session.appActions.execute(try session.actionRequest(input), in: session)
    }

    private func phrase(_ text: String) -> TimelineAnchorInput {
        TimelineAnchorInput(kind: .phrase, time: nil, phrase: text, occurrence: nil, eventID: nil, offset: nil)
    }

    private func captionY(_ project: EditorProject, _ index: Int) -> Double {
        project.storedCaptions[index].resolvedStyle(base: project.captionStyleOrDefault).y
    }

    private func split(at words: String, in session: EditorSession, top: UUID? = nil) async throws -> LayoutSpan {
        let result = try await run(StyleApplyInput(templateID: "half-and-half", at: phrase(words), until: nil, topMediaID: top), in: session)
        #expect(result.status == .applied, "\(result.message)")
        return try #require(session.project.resolvedLayoutSpans.last)
    }

    private func topSlot(_ span: UUID, mediaID: UUID? = nil, color: String? = nil, empty: Bool? = nil,
                         zoom: Double? = nil, focusX: Double? = nil) -> StyleTopVisualInput {
        StyleTopVisualInput(spanID: span, mediaID: mediaID, color: color, empty: empty, zoom: zoom, focusX: focusX, focusY: nil)
    }

    @Test func centredFrameIsTheCoverCrop() {
        let base = StyleTopVisual.coverCrop(mediaAspect: 16.0 / 9.0, boxAspect: 1)
        #expect(TopVisualFrame.centred.crop(sizedLike: base) == base)
        let left = TopVisualFrame(zoom: 2, focusX: 0, focusY: 0.5).crop(sizedLike: base)
        #expect(abs(left.width - base.width / 2) < 0.0001 && left.x == 0)
    }

    @Test func topSlotTakesMediaAColourOrNothing() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(project)
        let span = try await split(at: "Signups", in: session, top: project.media[1].id)
        #expect(session.project.topOverlay(of: span) != nil)

        var result = try await run(topSlot(span.id, color: "#FFFF00"), in: session)
        #expect(result.status == .applied, "\(result.message)")
        var now = try #require(session.project.layoutSpan(span.id))
        #expect(now.topColor?.hex.hasPrefix("#FFFF00") == true && now.topOverlayID == nil)
        #expect((session.project.overlays ?? []).isEmpty)

        result = try await run(topSlot(span.id, empty: true), in: session)
        now = try #require(session.project.layoutSpan(span.id))
        #expect(result.status == .applied && now.topColor == nil && now.topOverlayID == nil)

        result = try await run(topSlot(span.id, mediaID: project.media[1].id), in: session)
        now = try #require(session.project.layoutSpan(span.id))
        #expect(result.status == .applied && now.topOverlayID != nil && now.topColor == nil)

        result = try await run(topSlot(span.id, mediaID: project.media[1].id, color: "#FFFFFF"), in: session)
        #expect(result.status == .rejected)
    }

    @Test func zoomAndPanCropTheTopVisual() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(project)
        let span = try await split(at: "Signups", in: session, top: project.media[1].id)
        let before = try #require(session.project.topOverlay(of: span)?.crop)

        let result = try await run(topSlot(span.id, zoom: 2, focusX: 0), in: session)
        #expect(result.status == .applied, "\(result.message)")
        let after = try #require(session.project.topOverlay(of: span)?.crop)
        #expect(abs(after.width - before.width / 2) < 0.001)
        #expect(after.x == 0)
        // A different picture starts centred again.
        _ = try await run(topSlot(span.id, mediaID: project.media[1].id), in: session)
        #expect(session.project.layoutSpan(span.id)?.topFrame == nil)
    }

    @Test func eachSplitKeepsItsOwnBackgroundInPreviewAndExport() async throws {
        let (base, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(base)
        let first = try await split(at: "Signups", in: session)
        let second = try await split(at: "Bye", in: session)
        #expect(session.project.resolvedLayoutSpans.count == 2)

        var result = try await run(StyleBackgroundInput(spanID: first.id, kind: .color, color: "#FF00FF", mediaID: nil), in: session)
        #expect(result.status == .applied, "\(result.message)")
        result = try await run(StyleTopVisualInput(spanID: second.id, mediaID: nil, color: "#FFFF00", empty: nil,
                                                   zoom: nil, focusX: nil, focusY: nil), in: session)
        #expect(result.status == .applied, "\(result.message)")
        result = try await run(StyleBackgroundInput(spanID: second.id, kind: .color, color: nil, mediaID: nil), in: session)
        #expect(result.status == .rejected)

        var project = session.project
        project.captionsEnabled = false
        project.applyStyleBackdrop(ProjectBackdropInput(color: "#0000FF", preset: nil, presetColors: nil))
        let outputURL = root.appending(path: "spans.mp4")
        let built = try await CompositionBuilder.build(project: project)
        let preview = AVAssetImageGenerator(asset: built.asset)
        preview.videoComposition = built.playbackVideoComposition
        try await ExportService.export(project: project, to: outputURL)
        let exported = AVAssetImageGenerator(asset: AVURLAsset(url: outputURL))
        for generator in [preview, exported] {
            generator.requestedTimeToleranceBefore = .zero
            generator.requestedTimeToleranceAfter = .zero
            func pixel(_ seconds: Double, _ u: Double, _ v: Double) throws -> SampledPixel {
                let frame = try generator.copyCGImage(at: CMTime(seconds: seconds, preferredTimescale: 600), actualTime: nil)
                return try #require(frame.sample(x: Int(u * Double(frame.width)), y: Int(v * Double(frame.height))))
            }
            let magenta = try pixel(1.5, 0.5, 0.25)
            #expect(magenta.red > 200 && magenta.blue > 200 && magenta.green < 60, "first split's own background: \(magenta)")
            let yellow = try pixel(3.5, 0.5, 0.25)
            #expect(yellow.red > 200 && yellow.green > 200 && yellow.blue < 60, "second split's top colour: \(yellow)")
            let camera = try pixel(1.5, 0.5, 0.75)
            #expect(camera.green > 200 && camera.blue < 60, "the camera below the seam: \(camera)")
        }

        result = try await run(StyleBackgroundInput(spanID: first.id, kind: .project, color: nil, mediaID: nil), in: session)
        #expect(result.status == .applied && session.project.layoutSpan(first.id)?.background == nil)
    }

    @Test func blurredTakeAndGridBackgroundsAreStored() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(project)
        let span = try await split(at: "Signups", in: session)
        _ = try await run(StyleBackgroundInput(spanID: span.id, kind: .blurredTake, color: nil, mediaID: nil), in: session)
        #expect(session.project.layoutSpan(span.id)?.background == .blurredTake)
        _ = try await run(StyleBackgroundInput(spanID: span.id, kind: .grid, color: "#112233", mediaID: nil), in: session)
        #expect(session.project.layoutSpan(span.id)?.background?.gridColors?.first?.hasPrefix("#112233") == true)
        let refused = try await run(StyleBackgroundInput(spanID: span.id, kind: .image, color: nil, mediaID: project.media[1].id), in: session)
        #expect(refused.status == .rejected, "a clip is not a picture")
        _ = try await CompositionBuilder.build(project: session.project)
    }

    @Test func blurredTakeFillsAroundTheCamera() async throws {
        let (base, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(base)
        let span = try await split(at: "Signups", in: session)
        _ = try await run(StyleBackgroundInput(spanID: span.id, kind: .blurredTake, color: nil, mediaID: nil), in: session)

        var project = session.project
        project.captionsEnabled = false
        project.applyStyleBackdrop(ProjectBackdropInput(color: "#0000FF", preset: nil, presetColors: nil))
        let built = try await CompositionBuilder.build(project: project)
        let generator = AVAssetImageGenerator(asset: built.asset)
        generator.videoComposition = built.playbackVideoComposition
        generator.requestedTimeToleranceBefore = .zero
        generator.requestedTimeToleranceAfter = .zero
        let frame = try generator.copyCGImage(at: CMTime(seconds: 1.5, preferredTimescale: 600), actualTime: nil)
        let above = try #require(frame.sample(x: frame.width / 2, y: frame.height / 4))
        // The green take, dimmed, where the blue backdrop would otherwise be.
        #expect(above.green > 40 && above.blue < 60 && above.green > above.blue, "blurred take above the seam: \(above)")
    }

    @Test func timingMovesTheSplitAndItsCaptions() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(project)
        let span = try await split(at: "Signups", in: session, top: project.media[1].id)
        #expect(captionY(session.project, 1) != captionY(project, 1))

        let result = try await run(StyleTimingInput(spanID: span.id, at: phrase("Then"), until: nil), in: session)
        #expect(result.status == .applied, "\(result.message)")
        let moved = try #require(session.project.layoutSpan(span.id))
        #expect(abs(moved.sourceStart - 2.1) < 0.01 && abs(moved.sourceEnd - 2.9) < 0.01)
        #expect(captionY(session.project, 1) == captionY(project, 1))
        #expect(captionY(session.project, 2) != captionY(project, 2))
        let top = try #require(session.project.topOverlay(of: moved))
        #expect(abs(top.timelineStart - 2.1) < 0.01)

        let removed = try await run(StyleRemoveInput(spanID: span.id), in: session)
        #expect(removed.status == .applied)
        #expect(session.project.layoutSpans == nil && (session.project.overlays ?? []).isEmpty)
        #expect(captionY(session.project, 2) == captionY(project, 2))
    }

    @Test func cardCornersAndHeightAreAdjustable() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(project)
        _ = try await run(StyleApplyInput(templateID: "speaker-below", at: nil, until: nil, topMediaID: nil), in: session)
        let span = try #require(session.project.resolvedLayoutSpans.first)
        let result = try await run(StyleSplitInput(spanID: span.id, seam: nil, cameraZoom: nil, cameraFocusY: nil,
                                                   visualInset: nil, cornerRadius: 0.01, cameraTop: 0.1), in: session)
        #expect(result.status == .applied, "\(result.message)")
        let now = try #require(session.project.layoutSpan(span.id))
        #expect(now.cornerRadius == 0.01 && now.cameraTop == 0.1)
    }
}
