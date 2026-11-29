import AppKit
import UniformTypeIdentifiers

@MainActor
enum ImportPanels {
    static func openMedia(for session: EditorSession) {
        Task { _ = await importFiles(for: session, kind: .media) }
    }

    static func importFiles(for session: EditorSession, kind: ImportKindInput) async -> Bool {
        let panel = NSOpenPanel()
        panel.title = kind == .audio ? "Import audio" : "Import media"
        panel.prompt = "Import"
        panel.allowedContentTypes = kind == .audio ? [.audio, .mp3, .mpeg4Audio, .wav, .aiff] : [.movie, .mpeg4Movie, .quickTimeMovie, .image]
        panel.allowsMultipleSelection = true
        panel.canChooseDirectories = false
        guard await FilePanelPresenter.present(panel) == .OK else { return true }
        if kind == .audio { await session.importAudio(panel.urls) }
        else { await session.importMedia(panel.urls) }
        return Task.isCancelled
    }

    static func saveExport(for session: EditorSession) {
        Task { _ = await exportFile(for: session) }
    }

    static func exportFile(for session: EditorSession) async -> Bool {
        let panel = NSSavePanel()
        panel.title = "Export video"
        panel.prompt = "Export"
        if let clip = session.project.frameSettingClip,
           let source = session.project.media.first(where: { $0.id == clip.mediaID }) {
            let size = CompositionBuilder.renderSize(sourceWidth: source.width, sourceHeight: source.height,
                aspectRatio: session.project.selectedAspectRatio)
            panel.message = "MP4 video · \(Int(size.width)) × \(Int(size.height)) pixels. Change the frame ratio in the preview before exporting."
        }
        panel.allowedContentTypes = [.mpeg4Movie]
        panel.nameFieldStringValue = "\(session.project.name)-export.mp4"
        FilePanelFolder.pointFilePanel(panel, at: .exports)
        guard await FilePanelPresenter.present(panel) == .OK, let url = panel.url else { return true }
        // Returns once the export is running. It finishes in the background.
        await session.export(to: url)
        return false
    }

    /// The fast path: render to an app-owned temporary file, upload that exact
    /// final composition once, and open it in Poster. No save panel and no
    /// second file picker between the edit and the cross-post.
    static func exportAndPost(for session: EditorSession) {
        let url = FileManager.default.temporaryDirectory
            .appending(path: "yapper-poster-\(UUID().uuidString)")
            .appendingPathExtension("mp4")
        Task { await session.exportForPosting(to: url) }
    }

    static func openAudio(for session: EditorSession) {
        Task { _ = await importFiles(for: session, kind: .audio) }
    }

    /// Into the library rather than into the open project: the same panel, a
    /// different destination, and the reason the two are named apart.
    @MainActor
    static func openLibraryAudio(into store: AudioLibraryStore) {
        let panel = NSOpenPanel()
        panel.title = "Add to audio library"
        panel.prompt = "Add"
        panel.allowedContentTypes = [.audio, .mp3, .mpeg4Audio, .wav, .aiff]
        panel.canChooseFiles = true
        panel.allowsMultipleSelection = true
        panel.canChooseDirectories = false
        Task {
            guard await FilePanelPresenter.present(panel) == .OK else { return }
            _ = try? await store.add(panel.urls)
        }
    }
}
