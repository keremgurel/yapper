import Foundation

extension EditorProject {
    /// The clip the video takes its frame from: the first one that is not a
    /// library background, or the first clip when backgrounds are all there
    /// is.
    ///
    /// A background has no shape or size of its own. It is painted to fit
    /// whatever frame the footage sets, so it must never set that frame: one
    /// placed first used to bring 4K footage down to its own 1080.
    var frameSettingClip: TimelineClip? {
        clips.first { clip in media.first { $0.id == clip.mediaID }?.isBackground != true } ?? clips.first
    }

    /// The media on the main track that can have something said in it, each
    /// once, in track order. Pictures and backgrounds are left out: there is
    /// nothing in them to transcribe, and asking failed the whole run.
    var spokenClipMediaIDs: [UUID] {
        var seen = Set<UUID>()
        return clips.map(\.mediaID).filter { id in
            guard seen.insert(id).inserted else { return false }
            return media.first { $0.id == id }?.isImage != true
        }
    }

    /// Where a new background goes on the main track, as an index into
    /// `clips`.
    func backgroundInsertionIndex(_ placement: BackgroundClipPlacement, playhead: Double) -> Int {
        switch placement {
        case .start:
            return 0
        case .end:
            return clips.count
        case .afterCurrentClip:
            var cursor = 0.0
            for (index, clip) in clips.enumerated() {
                cursor += clip.duration
                if playhead < cursor { return index + 1 }
            }
            return clips.count
        }
    }

    /// The project's media for a library background at this size, made if it
    /// is not there yet.
    mutating func backgroundMedia(
        _ background: GradientBackground,
        file: (url: URL, width: Int, height: Int),
        duration: Double
    ) -> ProjectMedia {
        if let existing = media.first(where: {
            $0.backgroundID == background.id && $0.width == file.width && $0.height == file.height
        }) {
            return existing
        }
        var created = ProjectMedia(
            url: file.url,
            name: "\(background.name) background",
            duration: duration,
            width: file.width,
            height: file.height,
            hasAudio: false,
            kind: .image
        )
        created.backgroundID = background.id
        media.append(created)
        return created
    }

    /// Puts a library background on the main track, reusing its media when the
    /// project already has that background at that size. Returns the new clip.
    @discardableResult
    mutating func insertBackgroundClip(
        _ background: GradientBackground,
        file: (url: URL, width: Int, height: Int),
        at index: Int,
        duration: Double
    ) -> TimelineClip {
        let media = backgroundMedia(background, file: file, duration: duration)
        let clip = TimelineClip(mediaID: media.id, sourceStart: 0, sourceEnd: duration)
        let position = min(max(0, index), clips.count)
        makeRoom(of: duration, at: clips.prefix(position).reduce(0) { $0 + $1.duration })
        clips.insert(clip, at: position)
        return clip
    }

    /// Moves everything laid over the video from `time` onward later by
    /// `length`: overlays, text and sounds.
    ///
    /// Those sit at times on the timeline, and a background put in front of
    /// footage pushes the footage later. Left where they were, a cutaway
    /// timed to a sentence would arrive that much before it. Captions and
    /// layouts are tied to the recording, so they move with it on their own.
    /// Something that starts before `time` stays put, even if it runs past it.
    mutating func makeRoom(of length: Double, at time: Double) {
        guard length > 0 else { return }
        let edge = time - 0.0005
        for index in (overlays ?? []).indices where overlays![index].timelineStart >= edge {
            overlays![index].timelineStart += length
        }
        for index in (textLayers ?? []).indices where textLayers![index].timelineStart >= edge {
            textLayers![index].timelineStart += length
        }
        for index in (audioLayers ?? []).indices where audioLayers![index].timelineStart >= edge {
            audioLayers![index].timelineStart += length
        }
    }

    /// Gives a background clip a different background, in place. Its length,
    /// position and anything laid over it stay as they are. False when the
    /// clip is not a background.
    mutating func changeBackground(
        ofClip clipID: UUID,
        to background: GradientBackground,
        file: (url: URL, width: Int, height: Int)
    ) -> Bool {
        guard
            let index = clips.firstIndex(where: { $0.id == clipID }),
            let old = media.first(where: { $0.id == clips[index].mediaID }), old.isBackground
        else { return false }
        let replacement = backgroundMedia(background, file: file, duration: clips[index].duration)
        clips[index].mediaID = replacement.id
        // A background nothing uses any more leaves the bin with it. "Uses"
        // is every way a picture can be on screen: as a clip, as an overlay,
        // behind an overlay card, or behind a layout.
        let stillUsed = clips.contains { $0.mediaID == old.id }
            || (overlays ?? []).contains { $0.mediaID == old.id || $0.backdrop?.mediaID == old.id }
            || resolvedLayoutSpans.contains { $0.background?.mediaID == old.id }
        if !stillUsed { media.removeAll { $0.id == old.id } }
        return true
    }

    /// The background a clip shows, when it is one.
    func background(ofClip clipID: UUID?) -> GradientBackground? {
        guard let clipID, let clip = clips.first(where: { $0.id == clipID }) else { return nil }
        return media.first { $0.id == clip.mediaID }?.backgroundID.flatMap(GradientCatalog.background(id:))
    }
}
