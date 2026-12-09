@preconcurrency import AVFoundation
import AppKit
import Foundation
import Testing
@testable import YapperNative

private actor StyleLaneTestStore: ProjectPersisting {
    func load() async throws -> EditorProject? { nil }
    func save(_ project: EditorProject) async throws {}
}

/// A clip a style holds is part of the style's block, not a cell on an
/// overlay lane: lanes do not count it, make room for it, hide it or delete
/// it. And where a look clicked in the Styles tab lands, with no scope to
/// choose first.
@MainActor
@Suite(.serialized)
struct StylePictureLaneTests {
    /// A 6 s green take and a wide red clip.
    private func session() async throws -> (EditorSession, clip: ProjectMedia) {
        let root = FileManager.default.temporaryDirectory.appending(path: "style-lane-\(UUID())")
        try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
        let takeURL = root.appending(path: "take.mov")
        let clipURL = root.appending(path: "clip.mov")
        try await SyntheticVideo.write(color: NSColor.green.cgColor, size: CGSize(width: 180, height: 320), seconds: 6, to: takeURL)
        try await SyntheticVideo.write(color: NSColor.red.cgColor, size: CGSize(width: 320, height: 180), seconds: 6, to: clipURL)
        let take = try await MediaProbe.inspect(url: takeURL)
        let clip = try await MediaProbe.inspect(url: clipURL)
        let project = EditorProject(
            media: [take, clip],
            clips: [TimelineClip(mediaID: take.id, sourceStart: 0, sourceEnd: 6)],
            aspectRatio: .source
        )
        let session = EditorSession(store: StyleLaneTestStore())
        await Task.yield()
        session.updateProject { $0 = project }
        return (session, clip)
    }

    private func run(_ input: some AppActionInput, in session: EditorSession) async throws -> AppActionResult {
        await session.appActions.execute(try session.actionRequest(input), in: session)
    }

    private func style(_ templateID: String, from start: Double, to end: Double, holding media: UUID?,
                       in session: EditorSession) async throws -> LayoutSpan {
        let result = try await run(StyleApplyInput(
            templateID: templateID, at: .timeAnchor(start), until: .timeAnchor(end), topMediaID: media
        ), in: session)
        #expect(result.status == .applied, "\(result.message)")
        return try #require(session.project.layoutSpan(atTimeline: start + 0.05))
    }

    private func extent(_ span: LayoutSpan?, in session: EditorSession) throws -> ClosedRange<Double> {
        try #require(span.flatMap { session.project.timelineExtent(of: $0) })
    }

    @Test func aStylesClipIsOnNoLane() async throws {
        let (session, clip) = try await session()
        let span = try await style("half-and-half", from: 1, to: 4, holding: clip.id, in: session)
        let box = try #require(span.layers.first)
        let held = try #require(session.project.overlay(of: box))

        #expect(held.isInLayout && held.lane == OverlayTracks.none)
        // No lane is drawn for it, and none is busy because of it.
        #expect(session.overlayTrackCount == 0)
        #expect(!session.timelineRowLayout.hasOverlays)
        #expect(OverlayTracks.firstFreeTrack(for: (UUID(), 1.5, 1), in: session.overlays) == 0)
        #expect(OverlayTracks.on(0, in: session.overlays).isEmpty)

        // A cutaway laid over the styled stretch takes the first lane and
        // draws over the style's clip.
        await session.addOverlay(clip.id)
        let cutaway = try #require(session.overlays.first { !$0.isInLayout })
        #expect(cutaway.lane == 0)
        #expect(session.overlayTrackCount == 1)
        #expect(OverlayTracks.backToFront(session.overlays).map(\.id) == [held.id, cutaway.id])
        #expect(!ApplyToAll.OverlayScope.project.covers(held, from: cutaway))
        #expect(!ApplyToAll.OverlayScope.lane.covers(held, from: cutaway))
    }

    @Test func hidingOrDeletingALaneLeavesTheStylesClipAlone() async throws {
        let (session, clip) = try await session()
        let span = try await style("half-and-half", from: 1, to: 4, holding: clip.id, in: session)
        let box = try #require(span.layers.first)
        let held = try #require(session.project.overlay(of: box))
        await session.addOverlay(clip.id)

        let hidden = try await run(OverlayTrackInput(track: 0, operation: .setHidden, hidden: true), in: session)
        #expect(hidden.status == .applied, "\(hidden.message)")
        #expect(session.overlays.first { $0.id == held.id }?.isVisible == true)

        let deleted = try await run(OverlayTrackInput(track: 0, operation: .remove, hidden: nil), in: session)
        #expect(deleted.status == .applied, "\(deleted.message)")
        #expect(session.overlays.map(\.id) == [held.id])
        #expect(session.project.layoutSpan(span.id)?.layers.first?.overlayID == held.id)
        #expect(session.overlayTrackCount == 0)
    }

    @Test func closingUpTheLanesSkipsAStylesClip() {
        let media = UUID()
        var held = ProjectOverlay(mediaID: media, timelineStart: 0, duration: 2)
        held.inLayout = true
        let high = ProjectOverlay(mediaID: media, timelineStart: 0, duration: 2, track: 3)
        let compacted = OverlayTracks.compacted([held, high])
        #expect(compacted[0].lane == OverlayTracks.none)
        #expect(compacted[1].lane == 0)
        #expect(OverlayTracks.count([held]) == 1 && OverlayTracks.top([held]) == -1)
    }

    /// Projects saved before this kept a style's clip on a lane like any
    /// other overlay. Opening one takes it off.
    @Test func anOlderProjectHasItsStylesClipsMarkedWhenOpened() async throws {
        let (session, clip) = try await session()
        let span = try await style("half-and-half", from: 1, to: 4, holding: clip.id, in: session)
        var older = session.project
        let index = try #require(older.overlays?.firstIndex { $0.id == span.layers.first?.overlayID })
        older.overlays?[index].inLayout = nil
        older.overlays?[index].track = 2
        #expect(older.overlays?[index].lane == 2)

        let data = try JSONEncoder().encode(older)
        let decoded = try JSONDecoder().decode(EditorProject.self, from: data)
        let opened = PackagedMediaLayout.relocated(decoded, to: FileManager.default.temporaryDirectory)
        #expect(opened.overlays?[index].isInLayout == true)
        #expect(opened.overlays?[index].lane == OverlayTracks.none)
    }

    @Test func aLookStartsAtThePlayheadAndStopsAtTheNextStyle() async throws {
        let (session, _) = try await session()
        // Nothing styled, playhead at the start: the whole video.
        #expect(session.project.openStyleStretch(from: 0) == 0 ... 6)
        let whole = try #require(session.styleOfferAtPlayhead(templateIDs: []))
        #expect(whole.at == nil && whole.until == nil)

        // Part way in: from there to the end.
        #expect(session.project.openStyleStretch(from: 2.5) == 2.5 ... 6)
        // Too near the end to be meant: the whole free stretch.
        #expect(session.project.openStyleStretch(from: 5.6) == 0 ... 6)

        _ = try await style("half-and-half", from: 3, to: 5, holding: nil, in: session)
        let before = try #require(session.project.openStyleStretch(from: 1))
        #expect(abs(before.lowerBound - 1) < 0.001 && abs(before.upperBound - 3) < 0.01)
        let after = try #require(session.project.openStyleStretch(from: 5.2))
        #expect(abs(after.lowerBound - 5) < 0.01 && after.upperBound == 6)
    }

    @Test func clickingALookWithNoStyleOnScreenStartsItAtThePlayhead() async throws {
        let (session, _) = try await session()
        // A seek needs the player to have the video.
        try await session.rebuildComposition(preserveTime: false)
        session.seekToTimelineTime(2)
        await session.applyStyleAtPlayhead("half-and-half")
        let placed = try #require(session.project.resolvedLayoutSpans.first)
        let range = try extent(placed, in: session)
        #expect(abs(range.lowerBound - 2) < 0.05 && abs(range.upperBound - 6) < 0.05, "\(range)")
        // The new style is the one the next click changes.
        #expect(session.selectedLayoutSpanID == placed.id)
        // The playhead is on the look's first whole frame, so the preview
        // shows the look and not the frame before it.
        #expect(session.currentTime > range.lowerBound && session.currentTime < range.lowerBound + 0.1)
    }

    /// The Styles tab is about what the playhead is on. A picked style is
    /// let go when the playhead moves off it, and kept when its own edge is
    /// dragged past a playhead that is standing still.
    @Test func aPickedStyleIsLetGoWhenThePlayheadLeavesIt() async throws {
        let (session, _) = try await session()
        let span = try await style("half-and-half", from: 1, to: 4, holding: nil, in: session)
        try await session.rebuildComposition(preserveTime: false)
        session.selectLayoutSpan(span.id, near: 1.5)
        #expect(session.selectedLayoutSpanID == span.id)

        await session.retimeSpan(span.id, from: 2.5, to: 5)
        #expect(session.selectedLayoutSpanID == span.id)
        #expect(session.focusedLayoutSpan?.id == span.id)

        session.seekToTimelineTime(0.5)
        #expect(session.selectedLayoutSpanID == nil && session.focusedLayoutSpan == nil)
        // A look clicked now starts here and stops at the style further on.
        let offer = try #require(session.styleOfferAtPlayhead(templateIDs: []))
        #expect(abs(offer.start - 0.5) < 0.05 && abs(offer.end - 2.5) < 0.05, "\(offer.start) \(offer.end)")
    }

    /// The looks drawn from boxes: where the take goes, how many clip boxes
    /// there are, and the stretch's own background.
    @Test func theBoxLooksPlaceTheTakeAndTheirClipBoxes() async throws {
        let ids = StyleTemplateCatalog.bundled.templates.map(\.id)
        #expect(ids.count == 14)
        #expect(ids.suffix(6) == ["face-cam", "face-bubble", "you-on-top", "framed", "two-up", "side-by-side"])

        let (session, clip) = try await session()
        let projectBackdrop = session.project.backdropPreset

        let cam = try await style("face-cam", from: 0, to: 2, holding: clip.id, in: session)
        #expect(cam.take.frame.x > 0.5 && cam.take.frame.y > 0.5 && cam.take.cornerRadius > 0)
        #expect(cam.layers.count == 1 && cam.layers[0].isBehindTake)
        #expect(cam.layers[0].box.frame == OverlayBox(x: 0, y: 0, width: 1, height: 1))
        // Empty, the clip box sits on a lit stage, not a flat grid.
        #expect(cam.background?.kind == .gradient && cam.background?.gradient?.id == "midnight")
        // The look brings its own background and leaves the project's alone.
        #expect(session.project.backdropPreset == projectBackdrop)
        let screen = try #require(session.project.overlay(of: cam.layers[0]))
        #expect(screen.mediaID == clip.id && screen.isInLayout)

        let bubble = try await style("face-bubble", from: 0, to: 2, holding: nil, in: session)
        #expect(bubble.take.frame.x < 0.1)
        // A circle: as tall as it is wide on a 9:16 frame, rounded by half its width.
        #expect(abs(bubble.take.frame.width * 9 - bubble.take.frame.height * 16) < 0.01)
        #expect(abs(bubble.take.cornerRadius - bubble.take.frame.width / 2) < 0.001)
        // The clip from the look it replaced came along.
        #expect(session.project.overlay(of: bubble.layers[0])?.mediaID == clip.id)

        let framed = try await style("framed", from: 2, to: 4, holding: nil, in: session)
        #expect(framed.layers.isEmpty && framed.background?.kind == .blurredTake)
        #expect(framed.take.frame.x > 0 && framed.take.cornerRadius > 0)

        let two = try await style("two-up", from: 4, to: 6, holding: nil, in: session)
        #expect(two.layers.count == 2)
        #expect(session.project.styleBlockParts(of: two).map(\.title) == ["You", "Add clip", "Add clip", "Midnight"])

        let top = try await style("you-on-top", from: 4, to: 6, holding: nil, in: session)
        #expect(top.take.frame.y == 0 && abs(top.take.frame.height - 0.5) < 0.001)
        #expect(abs((top.layers.first?.box.frame.y ?? 0) - 0.5) < 0.001)
    }

    /// Clicking another look on a style changes its arrangement. The clip
    /// that was put in it goes into the new look's box, and its timing stays.
    @Test func clickingAnotherLookKeepsTheStylesTimingAndItsClip() async throws {
        let (session, clip) = try await session()
        let span = try await style("half-and-half", from: 1, to: 4, holding: clip.id, in: session)
        session.selectLayoutSpan(span.id, near: 1.5)

        await session.applyStyleAtPlayhead("speaker-below")
        #expect(session.project.resolvedLayoutSpans.count == 1)
        let swapped = try #require(session.project.resolvedLayoutSpans.first)
        #expect(swapped.templateID == "speaker-below")
        let range = try extent(swapped, in: session)
        #expect(abs(range.lowerBound - 1) < 0.05 && abs(range.upperBound - 4) < 0.05, "\(range)")
        let held = try #require(swapped.layers.compactMap { session.project.overlay(of: $0) }.first)
        #expect(held.mediaID == clip.id && held.isInLayout)
        #expect(session.overlays.count == 1)
        #expect(abs(held.timelineStart - range.lowerBound) < 0.001)

        // Back to the plain frame: the style and its clip both go.
        await session.applyStyleAtPlayhead("talking-head")
        #expect(session.project.resolvedLayoutSpans.isEmpty && session.overlays.isEmpty)
    }
}
