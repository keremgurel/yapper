@preconcurrency import AVFoundation
import AppKit
import Foundation
import Testing
@testable import YapperNative

private actor LaneTestStore: ProjectPersisting {
    func load() async throws -> EditorProject? { nil }
    func save(_ project: EditorProject) async throws {}
}

/// The timeline's layout lane: where its bars sit, how a drag lands on words,
/// and what clicking, retiming, swapping and deleting a bar do.
@MainActor
@Suite(.serialized)
struct LayoutLaneTests {
    private let words = [
        TimelineCueWord(text: "Hello", time: 0.1, end: 0.4),
        TimelineCueWord(text: "there.", time: 0.5, end: 0.9),
        TimelineCueWord(text: "Signups", time: 1.1, end: 1.4),
        TimelineCueWord(text: "flat.", time: 1.5, end: 1.9),
        TimelineCueWord(text: "Then", time: 2.1, end: 2.4),
        TimelineCueWord(text: "growth.", time: 2.5, end: 2.9),
    ]

    @Test func startSnapsToWhereAWordBegins() {
        let result = LayoutLaneDrag.drag(.start, from: 1.1 ... 1.9, by: -0.55, duration: 4, words: words, snaps: true)
        #expect(result.extent == 0.5 ... 1.9)
        #expect(result.snappedTime == 0.5)
    }

    @Test func endSnapsToWhereAWordFinishes() {
        let result = LayoutLaneDrag.drag(.end, from: 1.1 ... 1.9, by: 0.9, duration: 4, words: words, snaps: true)
        #expect(result.extent == 1.1 ... 2.9)
    }

    @Test func movingKeepsTheLengthAndLandsEitherEndOnAWord() {
        let result = LayoutLaneDrag.drag(.move, from: 1.1 ... 1.9, by: 0.95, duration: 4, words: words, snaps: true)
        #expect(abs(result.extent.upperBound - result.extent.lowerBound - 0.8) < 0.0001)
        #expect(result.extent.lowerBound == 2.1)
    }

    @Test func optionDragsFreelyAndStopsShortOfNothing() {
        let free = LayoutLaneDrag.drag(.start, from: 1.1 ... 1.9, by: -0.33, duration: 4, words: words, snaps: false)
        #expect(abs(free.extent.lowerBound - 0.77) < 0.0001)
        #expect(free.snappedTime == nil)
        let squeezed = LayoutLaneDrag.drag(.end, from: 1.1 ... 1.9, by: -5, duration: 4, words: [], snaps: true)
        #expect(squeezed.extent == 1.1 ... 1.6)
        let pastTheEnd = LayoutLaneDrag.drag(.move, from: 1.1 ... 1.9, by: 10, duration: 4, words: [], snaps: true)
        #expect(abs(pastTheEnd.extent.upperBound - 4) < 0.0001)
    }

    @Test func anotherClipInTheMiddleSplitsAStretchIntoTwoBars() {
        let take = UUID()
        var project = EditorProject(clips: [
            TimelineClip(mediaID: take, sourceStart: 0, sourceEnd: 1.5),
            TimelineClip(mediaID: UUID(), sourceStart: 0, sourceEnd: 1),
            TimelineClip(mediaID: take, sourceStart: 2.5, sourceEnd: 4),
        ])
        project.layoutSpans = [LayoutSpan(
            templateID: "half-and-half", mediaID: take, sourceStart: 1, sourceEnd: 3, take: .fullFrame
        )]
        let bars = LayoutLaneBar.bars(in: project)
        #expect(bars.count == 2)
        #expect(bars.map(\.isFirst) == [true, false])
        #expect(bars.map(\.isLast) == [false, true])
        #expect(abs(bars[0].range.lowerBound - 1) < 0.0001 && abs(bars[0].range.upperBound - 1.5) < 0.0001)
        #expect(abs(bars[1].range.lowerBound - 2.5) < 0.0001 && abs(bars[1].range.upperBound - 3) < 0.0001)

        // Moving the span keeps each bar's identity, so a bar being dragged
        // is never rebuilt under the pointer.
        project.layoutSpans?[0].sourceStart = 0.5
        #expect(LayoutLaneBar.bars(in: project).map(\.id) == bars.map(\.id))
    }

    @Test func theLaneSitsRightAboveTheSpeakersRow() {
        let without = TimelineRowLayout(hasCaptions: true)
        let with = TimelineRowLayout(hasCaptions: true, hasLayout: true)
        #expect(with.clipRowY - without.clipRowY == TimelineRowLayout.layoutRowHeight)
        #expect(with.layoutRowY > with.captionRowY)
        #expect(with.layoutRowY + TimelineLayoutBar.height <= with.clipRowY)
        // The head sits on the clip, a sliver above it, so the two read as
        // one block.
        #expect(with.clipRowY - (with.layoutRowY + TimelineLayoutBar.height) == TimelineRowLayout.layoutHeadGap)
        #expect(TimelineStyleBlockReach.height == TimelineRowLayout.layoutHeadGap + TimelineLayoutBar.height + TimelineRowLayout.videoRowHeight)
    }

    @Test func clickingRetimingSwappingAndDeletingABar() async throws {
        let session = try await laidOutSession()
        let span = try #require(session.project.resolvedLayoutSpans.first)

        // Click: picked, the playhead brought onto it, the Styles tab asked for.
        session.selectLayoutSpan(span.id, near: 1.2)
        #expect(session.selectedLayoutSpanID == span.id)
        #expect(session.project.layoutSpan(atTimeline: session.currentTime)?.id == span.id)
        #expect(session.inspectorRequest?.tool == WorkbenchTab.styles.rawValue)

        // Moving the playhead off it lets go, so the Styles tab is about
        // what the playhead is on.
        session.seekToTimelineTime(3.5)
        #expect(session.selectedLayoutSpanID == nil && session.focusedLayoutSpan == nil)
        // Back on it, it is the one shown again without being picked.
        session.seekToTimelineTime(1.5)
        #expect(session.focusedLayoutSpan?.id == span.id)
        session.seekToTimelineTime(3.5)

        // A drag lands through the timing action.
        await session.retimeSpan(span.id, from: 0.5, to: 2.9)
        let moved = try #require(session.project.layoutSpan(span.id))
        let extent = try #require(session.project.timelineExtent(of: moved))
        #expect(abs(extent.lowerBound - 0.5) < 0.01 && abs(extent.upperBound - 2.9) < 0.01)

        // Another template on the same stretch keeps its timing.
        await session.replaceLayoutTemplate(span.id, with: "speaker-below")
        let swapped = try #require(session.project.resolvedLayoutSpans.first)
        #expect(swapped.templateID == "speaker-below")
        let swappedExtent = try #require(session.project.timelineExtent(of: swapped))
        #expect(abs(swappedExtent.lowerBound - 0.5) < 0.01 && abs(swappedExtent.upperBound - 2.9) < 0.01)

        // Delete with nothing else picked gives the frame back.
        session.selectedLayoutSpanID = swapped.id
        #expect(await session.deleteSelectedLayoutSpan())
        #expect(session.project.resolvedLayoutSpans.isEmpty)
        #expect(session.selectedLayoutSpanID == nil)
        #expect(await !session.deleteSelectedLayoutSpan())
    }

    /// A 4 s take with two words a second and half-and-half on "Signups flat."
    private func laidOutSession() async throws -> EditorSession {
        let root = FileManager.default.temporaryDirectory.appending(path: "layout-lane-\(UUID())")
        try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
        let url = root.appending(path: "take.mov")
        try await SyntheticVideo.write(color: NSColor.green.cgColor, size: CGSize(width: 180, height: 320), seconds: 4, to: url)
        let take = try await MediaProbe.inspect(url: url)
        let transcript = words.map { TranscriptWord(mediaID: take.id, text: $0.text, start: $0.time, end: $0.end) }
        let project = EditorProject(
            media: [take],
            clips: [TimelineClip(mediaID: take.id, sourceStart: 0, sourceEnd: 4)],
            transcript: transcript,
            aspectRatio: .source
        )
        let session = EditorSession(store: LaneTestStore())
        await Task.yield()
        session.updateProject { $0 = project }
        let phrase = TimelineAnchorInput(kind: .phrase, time: nil, phrase: "Signups flat.", occurrence: nil, eventID: nil, offset: nil)
        let result = await session.appActions.execute(
            try session.actionRequest(StyleApplyInput(templateID: "half-and-half", at: phrase, until: nil, topMediaID: nil)),
            in: session
        )
        #expect(result.status == .applied, "\(result.message)")
        return session
    }
}
