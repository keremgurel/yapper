import Foundation

extension AppActionRegistry {
    /// `editor.media.addBackground`: a library background as a clip of its
    /// own on the main track, or a different background for one already there.
    func registerBackgroundClipActions() {
        register(BackgroundClipAddInput.self, availability: { _ in .available }) { session, input in
            guard let background = GradientCatalog.background(id: input.backgroundID) else {
                throw AppActionError("There is no background called \(input.backgroundID).")
            }
            var project = session.project
            let length = input.duration ?? EditorSession.imageClipDefaultDuration
            let file: (url: URL, width: Int, height: Int)
            do {
                file = try BackgroundClipFile.write(background, aspect: project.resolvedAspectRatio, into: session.backgroundFolder)
            } catch {
                throw AppActionError("The background could not be saved to this project.")
            }
            if let replacing = input.replacingClipID {
                guard let clip = project.clips.first(where: { $0.id == replacing }), !clip.locked else {
                    throw AppActionError("Choose an unlocked background clip to change.")
                }
                let before = project.background(ofClip: replacing)?.name ?? "none"
                guard project.changeBackground(ofClip: replacing, to: background, file: file) else {
                    throw AppActionError("That clip is not a background. Add a new one instead.")
                }
                project.updatedAt = Date()
                session.updateProject { $0 = project }
                return .init(
                    message: "Background changed to \(background.name) · ⌘Z to undo",
                    changes: [.init(targetID: replacing, property: "background", before: before, after: background.name)]
                )
            }
            let index = project.backgroundInsertionIndex(input.placement ?? .end, playhead: session.currentTime)
            let clip = project.insertBackgroundClip(background, file: file, at: index, duration: length)
            project.updatedAt = Date()
            session.updateProject { $0 = project }
            return .init(
                message: "\(background.name) background added · ⌘Z to undo",
                changes: [.init(targetID: clip.id, property: "clip", before: "none", after: "\(background.name) background")],
                afterCommit: {
                    session.selectTimelineItem(.clip(clip.id))
                    if let start = session.project.timelineStart(for: clip.id) {
                        session.seekToTimelineTime(start)
                    }
                }
            )
        }
    }
}
