import Foundation
import Testing

@testable import YapperNative

/// A background from the library, as a clip of its own on the main track.
@MainActor
@Suite(.serialized)
struct BackgroundClipTests {
    /// An editor on the parity project that writes its pictures into the
    /// test's own folder, never the app's.
    private func session(_ h: ControlParityHarness) async throws -> EditorSession {
        let session = EditorSession(store: ControlParityStore(), generatedAssetRoot: h.root)
        await Task.yield()
        session.updateProject { $0 = h.project }
        try await session.rebuildComposition(preserveTime: false)
        return session
    }

    @Test("The gallery's click and Chirpy's plan put the same background in the same place")
    func galleryMatchesTheAction() async throws {
        let h = try await ControlParityHarness.make()
        let ui = try await session(h), chat = try await session(h)
        defer { h.cleanUp(ui, chat) }
        let sunset = try #require(GradientCatalog.background(id: "sunset"))
        let before = ui.duration

        // The playhead is at the very start, so the background opens the video.
        await ui.addBackgroundClip(sunset)
        try await chat.chirpy(BackgroundClipAddInput(backgroundID: "sunset", placement: .start, duration: nil, replacingClipID: nil))

        #expect(ui.lastReceipt?.action == "editor.media.addBackground" && ui.lastReceipt?.status == .applied)
        #expect(ui.project.clips.count == 3 && chat.project.clips.count == 3)
        let clip = try #require(ui.project.clips.first)
        let media = try #require(ui.project.media.first { $0.id == clip.mediaID })
        #expect(media.backgroundID == "sunset")
        #expect(media.isPicture && !media.hasAudio)
        #expect(media.name == "Sunset background")
        #expect(FileManager.default.fileExists(atPath: media.url.path))
        #expect(abs(ui.duration - before - EditorSession.imageClipDefaultDuration) < 0.001)
        #expect(chat.project.media.first { $0.id == chat.project.clips[0].mediaID }?.backgroundID == "sunset")
        // The footage that was there is untouched and now comes after it.
        #expect(Array(ui.project.clips.dropFirst()) == h.project.clips)

        await ui.undo()
        #expect(ui.project.clips == h.project.clips)
    }

    @Test("A second clip of the same background reuses its picture")
    func sameBackgroundTwiceSharesMedia() async throws {
        let h = try await ControlParityHarness.make()
        let ui = try await session(h)
        defer { h.cleanUp(ui) }
        try await ui.chirpy(BackgroundClipAddInput(backgroundID: "midnight", placement: .end, duration: 2, replacingClipID: nil))
        try await ui.chirpy(BackgroundClipAddInput(backgroundID: "midnight", placement: .end, duration: 6, replacingClipID: nil))
        let backgrounds = ui.project.media.filter(\.isBackground)
        #expect(backgrounds.count == 1)
        #expect(ui.project.clips.suffix(2).map(\.duration) == [2, 6])
        #expect(ui.project.clips.suffix(2).allSatisfy { $0.mediaID == backgrounds[0].id })
    }

    @Test("With a background picked on the timeline, the gallery changes it in place")
    func galleryChangesThePickedBackground() async throws {
        let h = try await ControlParityHarness.make()
        let ui = try await session(h), chat = try await session(h)
        defer { h.cleanUp(ui, chat) }
        let sunset = try #require(GradientCatalog.background(id: "sunset"))
        let midnight = try #require(GradientCatalog.background(id: "midnight"))

        for editor in [ui, chat] {
            try await editor.chirpy(BackgroundClipAddInput(backgroundID: "sunset", placement: .end, duration: 3, replacingClipID: nil))
        }
        let clip = try #require(ui.project.clips.last)
        let planned = try #require(chat.project.clips.last)
        #expect(ui.selectedBackgroundClipID == clip.id)

        await ui.addBackgroundClip(midnight)
        try await chat.chirpy(BackgroundClipAddInput(backgroundID: "midnight", placement: nil, duration: nil, replacingClipID: planned.id))

        #expect(ui.lastReceipt?.action == "editor.media.addBackground" && ui.lastReceipt?.status == .applied)
        // Same clip, same place, same length; only the background moved on.
        #expect(ui.project.clips.count == 3)
        #expect(ui.project.clips.last?.id == clip.id)
        #expect(ui.project.clips.last?.duration == 3)
        #expect(ui.project.background(ofClip: clip.id)?.id == "midnight")
        #expect(chat.project.background(ofClip: planned.id)?.id == "midnight")
        // The sunset picture nothing uses any more has left the bin.
        #expect(!ui.project.media.contains { $0.backgroundID == "sunset" })

        // Picking the one it already has changes nothing and saves nothing.
        let receipts = ui.appActions.recentResults.count
        await ui.addBackgroundClip(midnight)
        #expect(ui.appActions.recentResults.count == receipts)

        await ui.undo()
        #expect(ui.project.background(ofClip: clip.id)?.id == sunset.id)
    }

    @Test("Footage cannot be turned into a background")
    func footageIsNotReplaced() async throws {
        let h = try await ControlParityHarness.make()
        let ui = try await session(h)
        defer { h.cleanUp(ui) }
        let result = try await ui.chirpy(BackgroundClipAddInput(
            backgroundID: "sunset", placement: nil, duration: nil, replacingClipID: h.project.clips[0].id
        ))
        #expect(result.status != .applied)
        #expect(ui.project.clips == h.project.clips)
    }

    @Test("Typing a length is the same edit as dragging the clip's edge")
    func lengthMatchesTheSourceRangeAction() async throws {
        let h = try await ControlParityHarness.make()
        let ui = try await session(h), chat = try await session(h)
        defer { h.cleanUp(ui, chat) }
        for editor in [ui, chat] {
            try await editor.chirpy(BackgroundClipAddInput(backgroundID: "cloud", placement: .end, duration: nil, replacingClipID: nil))
        }
        let clip = try #require(ui.project.clips.last), planned = try #require(chat.project.clips.last)

        await ui.setStillLength(7.5, of: clip)
        try await chat.chirpy(ClipSourceRangeInput(clipID: planned.id, sourceStart: 0, sourceEnd: 7.5))

        #expect(ui.lastReceipt?.action == "editor.clips.setSourceRange" && ui.lastReceipt?.status == .applied)
        #expect(ui.project.clips.last?.duration == 7.5)
        #expect(chat.project.clips.last?.duration == 7.5)
        // Footage is left alone: its length is its recording.
        let footage = h.project.clips[0]
        await ui.setStillLength(9, of: footage)
        #expect(ui.project.clips.first?.duration == footage.duration)
    }

    @Test("A background put in front of footage carries the overlays and text along with it")
    func insertingMakesRoomForWhatIsLaidOver() async throws {
        let h = try await ControlParityHarness.make()
        let ui = try await session(h)
        defer { h.cleanUp(ui) }
        // The harness has a cutaway and a text layer at 0.5 s, over the first clip.
        try await ui.chirpy(BackgroundClipAddInput(backgroundID: "wine", placement: .start, duration: 3, replacingClipID: nil))
        #expect(ui.project.overlays?.first?.timelineStart == 3.5)
        #expect(ui.project.textLayers?.first?.timelineStart == 3.5)
        // One undo puts the clip and everything it moved back.
        await ui.undo()
        #expect(ui.project.overlays?.first?.timelineStart == 0.5)
        #expect(ui.project.textLayers?.first?.timelineStart == 0.5)

        // After the first clip (it ends at 2 s): what starts before that stays.
        try await ui.chirpy(BackgroundClipAddInput(backgroundID: "wine", placement: .afterCurrentClip, duration: 3, replacingClipID: nil))
        #expect(ui.project.overlays?.first?.timelineStart == 0.5)
        #expect(ui.project.textLayers?.first?.timelineStart == 0.5)
        await ui.undo()

        // At the end nothing has to move.
        try await ui.chirpy(BackgroundClipAddInput(backgroundID: "wine", placement: .end, duration: 3, replacingClipID: nil))
        #expect(ui.project.overlays?.first?.timelineStart == 0.5)
    }

    @Test("A background whose picture has gone missing gets it back when the project is opened")
    func aMissingPictureIsWrittenAgain() throws {
        let folder = FileManager.default.temporaryDirectory.appending(path: "yapper-background-heal-\(UUID())")
        defer { try? FileManager.default.removeItem(at: folder) }
        let mint = try #require(GradientCatalog.background(id: "mint"))
        var project = EditorProject(media: [], clips: [], aspectRatio: .source)
        // As after a rename: the picture was inside a package that has moved.
        project.insertBackgroundClip(
            mint,
            file: (folder.appending(path: "Old name.yapper/Backgrounds/mint-1080x1920.png"), 1080, 1920),
            at: 0,
            duration: 4
        )
        project.media[0].packagedSource = true
        #expect(!FileManager.default.fileExists(atPath: project.media[0].url.path))

        let healed = BackgroundClipFile.healed(project, into: folder)
        #expect(FileManager.default.isReadableFile(atPath: healed.media[0].url.path))
        #expect(healed.media[0].packagedSource == nil)
        #expect(healed.media[0].backgroundID == "mint")
        // Nothing is offline, so export is not refused.
        #expect(MediaAvailability.offlineAssets(in: healed).isEmpty)
        #expect(!MediaAvailability.offlineAssets(in: project).isEmpty)

        // One that is already there is left alone.
        #expect(BackgroundClipFile.healed(healed, into: folder) == healed)
    }

    @Test("Changing a background keeps its picture when something else still shows it")
    func aPictureStillInUseIsKept() throws {
        let folder = FileManager.default.temporaryDirectory.appending(path: "yapper-background-kept-\(UUID())")
        defer { try? FileManager.default.removeItem(at: folder) }
        let sunset = try #require(GradientCatalog.background(id: "sunset"))
        let wine = try #require(GradientCatalog.background(id: "wine"))
        var project = EditorProject(media: [], clips: [], aspectRatio: .source)
        let first = try BackgroundClipFile.write(sunset, aspect: 9.0 / 16.0, into: folder)
        let second = try BackgroundClipFile.write(wine, aspect: 9.0 / 16.0, into: folder)
        let clip = project.insertBackgroundClip(sunset, file: first, at: 0, duration: 4)
        let picture = project.media[0]

        // The same picture is also the backdrop behind a cutaway card.
        var card = ProjectOverlay(mediaID: UUID(), timelineStart: 0, duration: 2)
        card.backdrop = .image(picture.id)
        project.overlays = [card]

        let changed = project.changeBackground(ofClip: clip.id, to: wine, file: second)
        #expect(changed)
        #expect(project.media.contains { $0.id == picture.id })

        // With nothing left showing it, the next change lets it go.
        project.overlays = []
        let changedBack = project.changeBackground(ofClip: clip.id, to: sunset, file: first)
        #expect(changedBack)
        #expect(!project.media.contains { $0.backgroundID == "wine" })
    }

    @Test("A caption whose words sit either side of a background ends where the background begins")
    func aCaptionDoesNotRunAcrossABackground() throws {
        let folder = FileManager.default.temporaryDirectory.appending(path: "yapper-background-caption-\(UUID())")
        defer { try? FileManager.default.removeItem(at: folder) }
        let take = ProjectMedia(url: folder.appending(path: "take.mov"), name: "take.mov", duration: 6, width: 1080, height: 1920, hasAudio: true)
        // "so" is said just before a cut and "here" just after it, on one card.
        let words = [
            TranscriptWord(mediaID: take.id, text: "so", start: 1.6, end: 1.9),
            TranscriptWord(mediaID: take.id, text: "here", start: 3.1, end: 3.4),
        ]
        var project = EditorProject(
            media: [take],
            clips: [TimelineClip(mediaID: take.id, sourceStart: 0, sourceEnd: 2),
                    TimelineClip(mediaID: take.id, sourceStart: 3, sourceEnd: 5)],
            transcript: words,
            captionsEnabled: true,
            captions: [ProjectCaption(mediaID: take.id, text: "so here", sourceStart: 1.6, sourceEnd: 3.4,
                                      wordIDs: words.map(\.id))]
        )
        let before = try #require(project.captionCues.first)
        #expect(before.timelineEnd > 2.3, "the card covers both words across the cut")

        let cloud = try #require(GradientCatalog.background(id: "cloud"))
        let file = try BackgroundClipFile.write(cloud, aspect: 9.0 / 16.0, into: folder)
        project.insertBackgroundClip(cloud, file: file, at: 1, duration: 4)

        #expect(project.stillClipRanges == [2.0 ... 6.0])
        let after = try #require(project.captionCues.first)
        #expect(abs(after.timelineStart - before.timelineStart) < 0.001)
        #expect(abs(after.timelineEnd - 2.0) < 0.001, "it ends where the background begins, not four seconds later")
        // Nothing is shown over the background.
        #expect(project.captionCue(at: 4) == nil)
    }

    @Test("After the clip under the playhead means between the two clips")
    func placementFollowsThePlayhead() async throws {
        let h = try await ControlParityHarness.make()
        // Two clips of two seconds each.
        #expect(h.project.backgroundInsertionIndex(.start, playhead: 3) == 0)
        #expect(h.project.backgroundInsertionIndex(.afterCurrentClip, playhead: 0.5) == 1)
        #expect(h.project.backgroundInsertionIndex(.afterCurrentClip, playhead: 2.5) == 2)
        #expect(h.project.backgroundInsertionIndex(.afterCurrentClip, playhead: 99) == 2)
        #expect(h.project.backgroundInsertionIndex(.end, playhead: 0) == 2)
        try? FileManager.default.removeItem(at: h.root)
    }

    @Test("Backgrounds and pictures are never sent to be transcribed")
    func backgroundsAreNotTranscribed() async throws {
        let h = try await ControlParityHarness.make()
        let ui = try await session(h)
        defer { h.cleanUp(ui) }
        try await ui.chirpy(BackgroundClipAddInput(backgroundID: "cloud", placement: .afterCurrentClip, duration: nil, replacingClipID: nil))
        #expect(ui.project.clips.count == 3)
        #expect(ui.project.spokenClipMediaIDs == [h.video.id])
    }

    @Test("A background fills a frame of any shape")
    func pictureMatchesTheVideoShape() {
        #expect(BackgroundClipFile.size(aspect: 9.0 / 16.0) == (1080, 1920))
        #expect(BackgroundClipFile.size(aspect: 16.0 / 9.0) == (1920, 1080))
        #expect(BackgroundClipFile.size(aspect: 1) == (1080, 1080))
        #expect(BackgroundClipFile.size(aspect: .nan) == (1080, 1920))
        // A saved project cannot ask for an absurd picture.
        #expect(BackgroundClipFile.size(aspect: 1.0 / 1_000_000) == (1080, 4320))
        #expect(BackgroundClipFile.size(aspect: 1_000_000) == (4320, 1080))
        #expect(BackgroundClipFile.size(aspect: -3) == (1080, 1920))
        #expect(BackgroundClipFile.size(aspect: .infinity) == (1080, 1920))
    }

    @Test("An unknown background is refused with a reason")
    func unknownBackgroundIsRefused() async throws {
        let h = try await ControlParityHarness.make()
        let ui = try await session(h)
        defer { h.cleanUp(ui) }
        let result = try await ui.chirpy(BackgroundClipAddInput(backgroundID: "no-such", placement: nil, duration: nil, replacingClipID: nil))
        #expect(result.status != .applied)
        #expect(ui.project.clips == h.project.clips)
    }
}
