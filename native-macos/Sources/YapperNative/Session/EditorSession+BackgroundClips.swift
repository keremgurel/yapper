import Foundation

/// Backgrounds from the library, as clips on the main track.
@MainActor
extension EditorSession {
    /// Where background pictures are written: with the project when it has a
    /// package, otherwise beside the app's own projects.
    var backgroundFolder: URL {
        generatedAssetRoot ?? projectNavigation.currentPackage?.url ?? ProjectStore.directory
    }

    /// Where a background picked in the gallery goes: after the clip under
    /// the playhead, first when the playhead is at the very start, and simply
    /// on the track when the track is empty.
    var backgroundPlacement: BackgroundClipPlacement {
        guard !project.clips.isEmpty else { return .end }
        return currentTime <= 0.001 ? .start : .afterCurrentClip
    }

    /// The background clip picked on the timeline, if the picked clip is one.
    var selectedBackgroundClipID: UUID? {
        guard let id = selectedClipID, project.background(ofClip: id) != nil else { return nil }
        return id
    }

    /// The gallery's click: change the background that is picked, or add one
    /// when none is.
    func addBackgroundClip(_ background: GradientBackground) async {
        if let picked = selectedBackgroundClipID {
            guard project.background(ofClip: picked)?.id != background.id else { return }
            await performAppAction(BackgroundClipAddInput(
                backgroundID: background.id, placement: nil, duration: nil, replacingClipID: picked
            ))
            return
        }
        await performAppAction(BackgroundClipAddInput(
            backgroundID: background.id,
            placement: backgroundPlacement,
            duration: nil,
            replacingClipID: nil
        ))
    }

    /// How long a still or a background stays on screen, typed as a number.
    /// The same edit as dragging its edge on the timeline.
    func setStillLength(_ seconds: Double, of clip: TimelineClip) async {
        guard project.media(for: clip)?.isImage == true, abs(seconds - clip.duration) > 0.001 else { return }
        await performAppAction(ClipSourceRangeInput(clipID: clip.id, sourceStart: 0, sourceEnd: seconds))
    }

    /// Opens the Media tab on its Backgrounds shelf.
    func showBackgroundLibrary() {
        UserDefaults.standard.set(MediaShelf.backgrounds.rawValue, forKey: "mediaPaneShelf")
        requestInspector(WorkbenchTab.media.rawValue)
    }
}
