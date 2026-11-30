@preconcurrency import AVFoundation
import AppKit
import Foundation
import Testing
@testable import YapperNative

private actor BoxTestStore: ProjectPersisting {
    func load() async throws -> EditorProject? { nil }
    func save(_ project: EditorProject) async throws {}
}

/// Layouts as boxes: the take and every picture, clip and colour placed,
/// cropped and stacked the same way, changed through the actions Chirpy uses,
/// and drawn the same in the player and the export.
@MainActor
@Suite(.serialized)
struct LayoutBoxTests {
    /// A 4 s green take with one sentence a second, and a wide red clip.
    private func fixture() async throws -> (EditorProject, URL) {
        let root = FileManager.default.temporaryDirectory.appending(path: "layout-box-\(UUID())")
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
        let session = EditorSession(store: BoxTestStore())
        await Task.yield()
        session.updateProject { $0 = project }
        return session
    }

    private func run(_ input: some AppActionInput, in session: EditorSession) async throws -> AppActionResult {
        let result = await session.appActions.execute(try session.actionRequest(input), in: session)
        return result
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

    private func setLayer(_ span: LayoutSpan, _ layer: UUID, box: LayoutBoxInput? = nil, mediaID: UUID? = nil,
                          color: String? = nil, empty: Bool? = nil, behind: Bool? = nil) -> LayoutSetLayerInput {
        LayoutSetLayerInput(spanID: span.id, layerID: layer, box: box, mediaID: mediaID, color: color, empty: empty, behindTake: behind)
    }

    /// Frames from the player and from a real export of `project`, captions
    /// off and a blue backdrop, sampled at fractions of the frame.
    private func renders(_ project: EditorProject, root: URL) async throws -> [(Double, Double, Double) throws -> SampledPixel] {
        var project = project
        project.captionsEnabled = false
        project.applyStyleBackdrop(ProjectBackdropInput(color: "#0000FF", preset: nil, presetColors: nil))
        let outputURL = root.appending(path: "boxes-\(UUID()).mp4")
        let built = try await CompositionBuilder.build(project: project)
        let preview = AVAssetImageGenerator(asset: built.asset)
        preview.videoComposition = built.playbackVideoComposition
        try await ExportService.export(project: project, to: outputURL)
        let exported = AVAssetImageGenerator(asset: AVURLAsset(url: outputURL))
        return [preview, exported].map { generator in
            generator.requestedTimeToleranceBefore = .zero
            generator.requestedTimeToleranceAfter = .zero
            return { seconds, u, v in
                let frame = try generator.copyCGImage(at: CMTime(seconds: seconds, preferredTimescale: 600), actualTime: nil)
                return try #require(frame.sample(x: Int(u * Double(frame.width)), y: Int(v * Double(frame.height))))
            }
        }
    }

    /// The preview's box outlines follow the playback cursor, which has to
    /// name the layout under the playhead and let go of it once the playhead
    /// leaves. It used to keep showing the boxes after the layout had ended.
    @Test func thePlaybackCursorNamesTheLayoutOnlyWhileThePlayheadIsInsideIt() async throws {
        let (project, _) = try await fixture()
        let session = await session(project)
        let span = try await split(at: "Signups flat", in: session)
        let extent = try #require(session.project.timelineExtent(of: span))
        #expect(extent.upperBound < session.project.duration, "the layout has to end before the video does")

        session.seekToTimelineTime((extent.lowerBound + extent.upperBound) / 2)
        #expect(session.playbackCursor.canvasItems.layoutSpanID == span.id)

        session.seekToTimelineTime(min(session.project.duration - 0.05, extent.upperBound + 0.3))
        #expect(session.playbackCursor.canvasItems.layoutSpanID == nil)

        if extent.lowerBound > 0.2 {
            session.seekToTimelineTime(extent.lowerBound - 0.15)
            #expect(session.playbackCursor.canvasItems.layoutSpanID == nil)
        }

        // Removing the layout with the playhead parked on it lets go as well.
        session.seekToTimelineTime((extent.lowerBound + extent.upperBound) / 2)
        #expect(session.playbackCursor.canvasItems.layoutSpanID == span.id)
        session.updateProject { $0.layoutSpans = [] }
        #expect(session.playbackCursor.canvasItems.layoutSpanID == nil)
    }

    @Test func fillCropsFitShowsItWholeAndZoomAndFocusPan() {
        let size = CGSize(width: 9, height: 16)
        let box = LayoutBox(frame: OverlayBox(x: 0, y: 0, width: 1, height: 0.5))
        let wide = 16.0 / 9.0
        let filled = LayoutPlacement.place(box, mediaAspect: wide, in: size)
        #expect(filled.visible == box.rect(in: size))
        #expect(filled.crop.width < 1 && abs(filled.crop.height - 1) < 0.0001)

        var whole = box
        whole.fit = .fit
        let fitted = LayoutPlacement.place(whole, mediaAspect: wide, in: size)
        #expect(fitted.crop == .full)
        #expect(fitted.visible.height < box.rect(in: size).height && abs(fitted.visible.width - 9) < 0.0001)

        var closer = box
        closer.zoom = 2
        closer.focusX = 0
        let zoomed = LayoutPlacement.place(closer, mediaAspect: wide, in: size)
        #expect(zoomed.crop.x == 0 && abs(zoomed.crop.width - filled.crop.width / 2) < 0.0001)
    }

    @Test func aBoxHoldsMediaAColourOrNothing() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(project)
        let span = try await split(at: "Signups", in: session, top: project.media[1].id)
        let layer = try #require(span.layers.first)
        #expect(session.project.overlay(of: layer) != nil)

        var result = try await run(setLayer(span, layer.id, color: "#FFFF00"), in: session)
        #expect(result.status == .applied, "\(result.message)")
        #expect(session.project.layoutSpan(span.id)?.layer(layer.id)?.content == .color(StudioColor(hex: "#FFFF00")!))
        #expect((session.project.overlays ?? []).isEmpty, "the picture goes with the content it was")

        result = try await run(setLayer(span, layer.id, empty: true), in: session)
        #expect(result.status == .applied && session.project.layoutSpan(span.id)?.layer(layer.id)?.content == .empty)

        result = try await run(setLayer(span, layer.id, mediaID: project.media[1].id, color: "#FFFFFF"), in: session)
        #expect(result.status == .rejected)
    }

    /// A file dropped from Finder on an empty box is imported and fills it;
    /// a file the editor cannot open leaves the box as it was.
    @Test func aFileDroppedOnABoxFillsIt() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(project)
        let span = try await split(at: "Signups", in: session)
        let layer = try #require(span.layers.first)
        #expect(layer.content == .empty)

        let notes = root.appending(path: "notes.txt")
        try Data("not a picture".utf8).write(to: notes)
        await session.dropOnLayoutBox([notes], spanID: span.id, layerID: layer.id)
        #expect(session.project.layoutSpan(span.id)?.layer(layer.id)?.content == .empty)

        let dropped = root.appending(path: "dropped.mov")
        try await SyntheticVideo.write(color: NSColor.blue.cgColor, size: CGSize(width: 320, height: 180), seconds: 2, to: dropped)
        await session.dropOnLayoutBox([dropped], spanID: span.id, layerID: layer.id)
        let filled = try #require(session.project.layoutSpan(span.id)?.layer(layer.id))
        let overlay = try #require(session.project.overlay(of: filled))
        #expect(session.project.media.count == project.media.count + 1)
        #expect(overlay.mediaID == session.project.media.last?.id)
    }

    /// "Don't crop my chart": the box shows its picture whole.
    @Test func showingThePictureWholeStopsCroppingIt() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(project)
        let span = try await split(at: "Signups", in: session, top: project.media[1].id)
        let layer = try #require(span.layers.first)
        let before = try #require(session.project.overlay(of: layer))
        #expect(before.crop != nil)

        let result = try await run(setLayer(span, layer.id, box: .change(fit: .fit)), in: session)
        #expect(result.status == .applied, "\(result.message)")
        let after = try #require(session.project.overlay(of: layer))
        #expect(after.crop == nil)
        #expect(after.height < layer.box.frame.height, "letterboxed inside its box")
    }

    /// "Make me bigger and centred for the first sentence": a layout on those
    /// words from nothing, with a take box that is not the whole frame.
    @Test func aLayoutFromNothingPutsTheTakeWhereItIsAsked() async throws {
        let (base, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(base)
        let take = LayoutBoxInput.change(x: 0.15, y: 0.2, width: 0.7, height: 0.5, cornerRadius: 0.04)
        let result = try await run(LayoutCreateInput(at: phrase("Hello"), until: nil, take: take), in: session)
        #expect(result.status == .applied, "\(result.message)")
        let span = try #require(session.project.resolvedLayoutSpans.first)
        #expect(span.templateName == "Custom style" && span.layers.isEmpty)
        #expect(abs(span.sourceStart - 0.1) < 0.01 && abs(span.sourceEnd - 0.9) < 0.01)

        for pixel in try await renders(session.project, root: root) {
            let centre = try pixel(0.5, 0.5, 0.45)
            #expect(centre.green > 200 && centre.blue < 60, "the take in its box: \(centre)")
            let outside = try pixel(0.5, 0.05, 0.1)
            #expect(outside.blue > 200 && outside.green < 60, "the backdrop around it: \(outside)")
            let later = try pixel(2.5, 0.05, 0.1)
            #expect(later.green > 200 && later.blue < 60, "the whole frame again after: \(later)")
        }
    }

    /// Picking a backdrop for a cutaway card is remembered for the next card.
    /// A box in a layout must not take it: it would cover the take.
    @Test func aLayoutBoxIgnoresTheBackdropRememberedFromCards() async throws {
        let (base, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let remembered = OverlayBackdropDefault.current
        defer { OverlayBackdropDefault.remember(remembered) }
        OverlayBackdropDefault.remember(.preset(.aurora))

        let session = await session(base)
        _ = try await run(LayoutCreateInput(at: nil, until: nil, take: .change(x: 0.6, y: 0.7, width: 0.35, height: 0.25)), in: session)
        let span = try #require(session.project.resolvedLayoutSpans.first)
        let added = try await run(LayoutAddLayerInput(spanID: span.id, box: .change(x: 0, y: 0, width: 1, height: 1),
                                                      mediaID: base.media[1].id, color: nil, behindTake: true), in: session)
        #expect(added.status == .applied, "\(added.message)")
        let layer = try #require(session.project.layoutSpan(span.id)?.layers.first)
        #expect(session.project.overlay(of: layer)?.backdrop == nil)
    }

    /// "Put a sunset behind this one": a gradient from the background library
    /// fills the frame around the take, in preview and export.
    @Test func aLibraryGradientFillsTheFrameAroundTheTake() async throws {
        let (base, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(base)
        _ = try await run(LayoutCreateInput(at: nil, until: nil, take: .change(x: 0.3, y: 0.4, width: 0.4, height: 0.3)), in: session)
        let span = try #require(session.project.resolvedLayoutSpans.first)

        let result = try await run(StyleBackgroundInput(spanID: span.id, kind: .gradient, color: nil, mediaID: nil, gradientID: "sunset"), in: session)
        #expect(result.status == .applied, "\(result.message)")
        #expect(session.project.layoutSpan(span.id)?.background?.gradient?.id == "sunset")
        #expect(session.project.backgroundLabel(session.project.layoutSpan(span.id)?.background) == "Sunset gradient")

        for pixel in try await renders(session.project, root: root) {
            // Sunset is pink at the top left; the take is green in its box.
            let corner = try pixel(1.5, 0.12, 0.12)
            #expect(corner.red > 200 && corner.red > corner.green + 60, "the gradient around the take: \(corner)")
            let take = try pixel(1.5, 0.5, 0.55)
            #expect(take.green > 200 && take.red < 60, "the take in its box: \(take)")
        }

        let missing = try await run(StyleBackgroundInput(spanID: span.id, kind: .gradient, color: nil, mediaID: nil, gradientID: nil), in: session)
        #expect(missing.status != .applied)
    }

    /// A chart dropped into the top half is wider than the half is tall, and
    /// filling the box would cut its sides off. It goes in whole unless the
    /// request says how it should sit. Footage keeps filling.
    @Test func aPictureThatWouldBeCroppedGoesInWhole() async throws {
        let (base, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        var project = base
        // A wide chart: three times as wide as it is tall.
        let chart = ProjectMedia(url: root.appending(path: "chart.png"), name: "chart.png", duration: 4,
                                 width: 1800, height: 600, hasAudio: false, kind: .image)
        project.media.append(chart)
        let session = await session(project)
        let span = try await split(at: "Signups", in: session, top: nil)
        let layer = try #require(span.layers.first)
        #expect(layer.content == .empty)

        var result = try await run(setLayer(span, layer.id, mediaID: chart.id), in: session)
        #expect(result.status == .applied, "\(result.message)")
        #expect(result.message.contains("chart.png is in the box, shown whole"))
        #expect(session.project.layoutSpan(span.id)?.layer(layer.id)?.box.fit == .fit)

        // Asked to fill, it fills.
        result = try await run(setLayer(span, layer.id, box: .change(fit: .fill)), in: session)
        #expect(session.project.layoutSpan(span.id)?.layer(layer.id)?.box.fit == .fill)
        // And swapping the picture later leaves that choice alone.
        result = try await run(setLayer(span, layer.id, mediaID: chart.id), in: session)
        #expect(session.project.layoutSpan(span.id)?.layer(layer.id)?.box.fit == .fill)

        // A clip keeps filling its box.
        _ = try await run(setLayer(span, layer.id, empty: true), in: session)
        _ = try await run(setLayer(span, layer.id, mediaID: base.media[1].id), in: session)
        #expect(session.project.layoutSpan(span.id)?.layer(layer.id)?.box.fit == .fill)
    }

    /// A face cam: a small take box over a clip that fills the frame behind it.
    @Test func aBoxBehindTheTakeIsDrawnUnderIt() async throws {
        let (base, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(base)
        _ = try await run(LayoutCreateInput(at: nil, until: nil, take: .change(x: 0.6, y: 0.7, width: 0.35, height: 0.25)), in: session)
        let span = try #require(session.project.resolvedLayoutSpans.first)
        let added = try await run(LayoutAddLayerInput(spanID: span.id, box: .change(x: 0, y: 0, width: 1, height: 1),
                                                      mediaID: base.media[1].id, color: nil, behindTake: true), in: session)
        #expect(added.status == .applied, "\(added.message)")
        #expect(session.project.layoutSpan(span.id)?.layers.first?.isBehindTake == true)

        for pixel in try await renders(session.project, root: root) {
            let clip = try pixel(1.5, 0.3, 0.3)
            #expect(clip.red > 200 && clip.green < 60, "the clip behind: \(clip)")
            let face = try pixel(1.5, 0.78, 0.82)
            #expect(face.green > 200 && face.red < 60, "the take on top of it: \(face)")
        }
    }

    @Test func eachLayoutKeepsItsOwnBackgroundAndColours() async throws {
        let (base, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(base)
        let first = try await split(at: "Signups", in: session)
        let second = try await split(at: "Bye", in: session)

        var result = try await run(StyleBackgroundInput(spanID: first.id, kind: .color, color: "#FF00FF", mediaID: nil, gradientID: nil), in: session)
        #expect(result.status == .applied, "\(result.message)")
        let colourBox = try #require(second.layers.first)
        result = try await run(setLayer(second, colourBox.id, color: "#FFFF00"), in: session)
        #expect(result.status == .applied, "\(result.message)")
        result = try await run(StyleBackgroundInput(spanID: second.id, kind: .color, color: nil, mediaID: nil, gradientID: nil), in: session)
        #expect(result.status == .rejected)

        for pixel in try await renders(session.project, root: root) {
            let magenta = try pixel(1.5, 0.5, 0.25)
            #expect(magenta.red > 200 && magenta.blue > 200 && magenta.green < 60, "first layout's background: \(magenta)")
            let yellow = try pixel(3.5, 0.5, 0.25)
            #expect(yellow.red > 200 && yellow.green > 200 && yellow.blue < 60, "second layout's colour box: \(yellow)")
            let take = try pixel(1.5, 0.5, 0.75)
            #expect(take.green > 200 && take.blue < 60, "the take below: \(take)")
        }
    }

    @Test func blurredTakeFillsAroundTheTake() async throws {
        let (base, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(base)
        let span = try await split(at: "Signups", in: session)
        _ = try await run(StyleBackgroundInput(spanID: span.id, kind: .blurredTake, color: nil, mediaID: nil, gradientID: nil), in: session)
        #expect(session.project.layoutSpan(span.id)?.background == .blurredTake)
        let refused = try await run(StyleBackgroundInput(spanID: span.id, kind: .image, color: nil, mediaID: base.media[1].id, gradientID: nil), in: session)
        #expect(refused.status == .rejected, "a clip is not a picture")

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
        #expect(above.green > 40 && above.blue < 60 && above.green > above.blue, "blurred take above the take: \(above)")
    }

    @Test func timingMovesTheLayoutItsPictureAndItsCaptions() async throws {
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
        let movedBox = try #require(moved.layers.first)
        let picture = try #require(session.project.overlay(of: movedBox))
        #expect(abs(picture.timelineStart - 2.1) < 0.01)

        let removed = try await run(StyleRemoveInput(spanID: span.id), in: session)
        #expect(removed.status == .applied)
        #expect(session.project.layoutSpans == nil && (session.project.overlays ?? []).isEmpty)
        #expect(captionY(session.project, 2) == captionY(project, 2))
    }

    /// The timeline's style block lists what a style is made of: you, every
    /// box with what it holds, an empty one as the part still to fill, and the
    /// style's own background.
    @Test func theStyleBlockListsEveryPartIncludingAnEmptyBox() async throws {
        let (project, _) = try await fixture()
        let session = await session(project)
        var span = try await split(at: "Signups flat", in: session)
        let layer = try #require(span.layers.first)

        var parts = session.project.styleBlockParts(of: span)
        #expect(parts.map(\.kind) == [.you, .empty])
        #expect(parts[1].layerID == layer.id && parts[1].title == "Add picture")

        let clip = project.media[1]
        let filled = try await run(setLayer(span, layer.id, mediaID: clip.id), in: session)
        #expect(filled.status == .applied, "\(filled.message)")
        await session.changeSpanBackground(span.id, .gradient, gradientID: "midnight")
        span = try #require(session.project.layoutSpan(span.id))
        parts = session.project.styleBlockParts(of: span)
        #expect(parts.count == 3)
        #expect(parts[1].kind == .picture(mediaID: clip.id) && parts[1].title == clip.name)
        #expect(parts[2].title == "Midnight" && parts[2].layerID == nil)
        #expect(Set(parts.map(\.id)).count == parts.count)
    }

    /// A style's picture is part of the style. Sliding or trimming its cell on
    /// the overlay lane moves the style with it, where it used to snap back.
    @Test func slidingAStylesPictureOnTheTimelineMovesTheStyle() async throws {
        let (project, _) = try await fixture()
        let session = await session(project)
        let applied = try await run(StyleApplyInput(
            templateID: "half-and-half", at: .timeAnchor(0.5), until: .timeAnchor(3), topMediaID: project.media[1].id
        ), in: session)
        #expect(applied.status == .applied, "\(applied.message)")
        let span = try #require(session.project.resolvedLayoutSpans.last)
        let before = try #require(session.project.timelineExtent(of: span))
        let overlay = try #require(session.project.overlays?.first)
        #expect(abs(overlay.timelineStart - before.lowerBound) < 0.001)

        // Trim the end in by half a second.
        var trimmed = overlay
        trimmed.duration -= 0.5
        _ = await session.commitOverlayEdit(trimmed).value
        var after = try #require(session.project.layoutSpan(span.id).flatMap { session.project.timelineExtent(of: $0) })
        #expect(abs(after.upperBound - (before.upperBound - 0.5)) < 0.05, "\(after)")
        #expect(abs(after.lowerBound - before.lowerBound) < 0.05)
        var picture = try #require(session.project.overlays?.first)
        #expect(abs(picture.timelineStart - after.lowerBound) < 0.001)
        #expect(abs(picture.duration - (after.upperBound - after.lowerBound)) < 0.001)

        // What moved was the style, so its box is what is left picked, not
        // the cell as a cutaway.
        #expect(session.timelineSelection.isEmpty)
        #expect(session.selectedLayoutSpanID == span.id)
        #expect(session.isPickedLayoutBox(showing: overlay.id))
        #expect(session.inspectorRequest?.tool == WorkbenchTab.styles.rawValue)

        // Slide the whole thing later.
        var slid = picture
        slid.timelineStart += 0.4
        _ = await session.commitOverlayEdit(slid).value
        let moved = try #require(session.project.layoutSpan(span.id).flatMap { session.project.timelineExtent(of: $0) })
        #expect(moved.lowerBound > after.lowerBound + 0.2, "\(moved)")
        picture = try #require(session.project.overlays?.first)
        #expect(abs(picture.timelineStart - moved.lowerBound) < 0.001)
        after = moved

        // A picture that did not move in time still moves as its box.
        var nudged = picture
        nudged.x += 0.05
        _ = await session.commitOverlayEdit(nudged).value
        #expect(session.project.layoutSpan(span.id).flatMap { session.project.timelineExtent(of: $0) } == after)
    }

    /// Clicking a style's picture on the overlay lane picks its box in the
    /// style. A cutaway that belongs to no style is left to the usual pick.
    @Test func clickingAStylesPictureCellPicksItsBox() async throws {
        let (project, _) = try await fixture()
        let session = await session(project)
        let span = try await split(at: "Signups flat", in: session, top: project.media[1].id)
        let overlay = try #require(session.project.overlays?.first)
        let layer = try #require(session.project.layoutSpan(span.id)?.layers.first)

        #expect(!session.isPickedLayoutBox(showing: overlay.id))
        #expect(session.selectLayoutBox(showing: overlay.id))
        #expect(session.selectedLayoutSpanID == span.id && session.selectedLayoutLayerID == layer.id)
        #expect(session.isPickedLayoutBox(showing: overlay.id))
        #expect(session.project.layoutSpan(atTimeline: session.currentTime)?.id == span.id)

        #expect(!session.selectLayoutBox(showing: UUID()))
    }

    @Test func addingAndRemovingBoxes() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(project)
        let span = try await split(at: "Signups", in: session)
        let added = try await run(LayoutAddLayerInput(spanID: span.id, box: .change(x: 0.05, y: 0.05, width: 0.3, height: 0.1),
                                                      mediaID: nil, color: "#FFFFFF", behindTake: nil), in: session)
        #expect(added.status == .applied, "\(added.message)")
        let now = try #require(session.project.layoutSpan(span.id))
        #expect(now.layers.count == 2)
        let removed = try await run(LayoutRemoveLayerInput(spanID: span.id, layerID: now.layers[1].id), in: session)
        #expect(removed.status == .applied && session.project.layoutSpan(span.id)?.layers.count == 1)
    }

    /// A picture moved by its own handles on the canvas moves its box, so the
    /// layout does not put it back.
    @Test func movingALayoutPictureOnTheCanvasMovesItsBox() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(project)
        let span = try await split(at: "Signups", in: session, top: project.media[1].id)
        let layer = try #require(span.layers.first)
        var overlay = try #require(session.project.overlay(of: layer))
        overlay.x = 0.2
        overlay.y = 0.1
        overlay.width = 0.6
        overlay.height = 0.3
        _ = await session.commitOverlayEdit(overlay).value
        let box = try #require(session.project.layoutSpan(span.id)?.layer(layer.id)?.box.frame)
        #expect(box == OverlayBox(x: 0.2, y: 0.1, width: 0.6, height: 0.3))
        let refitted = try #require(session.project.overlay(of: layer))
        #expect(abs(refitted.x - 0.2) < 0.0001 && abs(refitted.width - 0.6) < 0.0001)
    }

    @Test func boxesMoveAndResizeWithinTheFrame() {
        let frame = OverlayBox(x: 0.1, y: 0.5, width: 0.8, height: 0.5)
        let moved = LayoutBoxDrag.moved(frame, dx: 2, dy: -0.2)
        #expect(moved.x == 1 - LayoutBox.minimumSide && abs(moved.y - 0.3) < 0.0001)
        let resized = LayoutBoxDrag.resized(frame, corner: .topLeading, dx: 0.1, dy: 0.1)
        #expect(abs(resized.x - 0.2) < 0.0001 && abs(resized.width - 0.7) < 0.0001 && abs(resized.height - 0.4) < 0.0001)
        let squashed = LayoutBoxDrag.resized(frame, corner: .bottomTrailing, dx: -5, dy: -5)
        #expect(abs(squashed.width - LayoutBox.minimumSide) < 0.0001 && abs(squashed.height - LayoutBox.minimumSide) < 0.0001)
    }

    /// A project saved before layouts were boxes opens looking the same.
    @Test func anOlderSplitReadsAsATakeBoxAndOneLayer() throws {
        let media = UUID(), overlay = UUID()
        let json = """
        {"id":"\(UUID().uuidString)","templateID":"half-and-half","mediaID":"\(media.uuidString)",
         "sourceStart":1,"sourceEnd":2,"region":{"x":0,"y":0.5,"width":1,"height":0.5},
         "cameraZoom":1.2,"cameraFocusY":0.3,"visualInset":0,"topOverlayID":"\(overlay.uuidString)"}
        """
        let span = try JSONDecoder().decode(LayoutSpan.self, from: Data(json.utf8))
        #expect(span.take.frame == OverlayBox(x: 0, y: 0.5, width: 1, height: 0.5))
        #expect(span.take.zoom == 1.2 && span.take.focusY == 0.3)
        #expect(span.layers.count == 1 && span.layers[0].overlayID == overlay)
        #expect(span.layers[0].box.frame == OverlayBox(x: 0, y: 0, width: 1, height: 0.5))
        // And it saves in the new shape.
        let again = try JSONDecoder().decode(LayoutSpan.self, from: try JSONEncoder().encode(span))
        #expect(again == span)
    }
}
