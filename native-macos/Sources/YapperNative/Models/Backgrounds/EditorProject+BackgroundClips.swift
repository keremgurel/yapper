import Foundation

extension EditorProject {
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

    /// Puts a library background on the main track, reusing its media when the
    /// project already has that background at that size. Returns the new clip.
    @discardableResult
    mutating func insertBackgroundClip(
        _ background: GradientBackground,
        file: (url: URL, width: Int, height: Int),
        at index: Int,
        duration: Double
    ) -> TimelineClip {
        let media: ProjectMedia
        if let existing = self.media.first(where: {
            $0.backgroundID == background.id && $0.width == file.width && $0.height == file.height
        }) {
            media = existing
        } else {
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
            self.media.append(created)
            media = created
        }
        let clip = TimelineClip(mediaID: media.id, sourceStart: 0, sourceEnd: duration)
        clips.insert(clip, at: min(max(0, index), clips.count))
        return clip
    }
}
