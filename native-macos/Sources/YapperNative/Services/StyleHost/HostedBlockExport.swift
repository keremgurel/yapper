import Foundation

/// Gets a project's hosted blocks ready for an export: each one on screen is
/// rendered to an alpha movie (or found in the cache) and its overlay is
/// pointed at that movie, so from here on it is a video overlay like any
/// other, composited by `StudioVideoCompositor`.
@MainActor
enum HostedBlockExport {
    /// Frames per second a block is rendered at. The compositor picks the
    /// nearest frame for any output rate.
    static let fps = 30

    static func prepared(_ project: EditorProject) async throws -> EditorProject {
        let blocks = Dictionary(uniqueKeysWithValues: project.media.filter(\.isHostedBlock).map { ($0.id, $0) })
        guard !blocks.isEmpty, let first = project.frameSettingClip ?? project.clips.first,
              let footage = project.media(for: first) else { return project }
        let frame = CompositionBuilder.renderSize(sourceWidth: footage.width, sourceHeight: footage.height,
                                                  aspectRatio: project.selectedAspectRatio)
        var result = project
        var used: Set<URL> = []
        defer { HostedBlockRenderCache.prune(keeping: used) }
        for index in result.overlays?.indices ?? 0 ..< 0 {
            guard let overlay = result.overlays?[index], overlay.isVisible, overlay.duration > 0,
                  let media = blocks[overlay.mediaID], let record = media.hostedBlock,
                  // Only blocks this build hosts; anything else in a project file is left undrawn.
                  HostedBlockCatalog.bundled.block(record.styleID) != nil else { continue }
            let size = pixelSize(of: overlay, media: media, in: frame)
            let key = HostedBlockRenderKey(record: record, width: Int(size.width), height: Int(size.height),
                                           fps: fps, duration: overlay.duration, page: StyleHostPage.fingerprint)
            let movie = try await HostedBlockRenderCache.movie(for: key)
            used.insert(movie)
            var rendered = ProjectMedia(id: UUID(), url: movie, name: media.name, duration: key.duration,
                                        width: key.width, height: key.height, hasAudio: false, kind: .video)
            rendered.hostedBlock = record
            result.media.append(rendered)
            result.overlays?[index].mediaID = rendered.id
            result.overlays?[index].sourceStart = 0
            result.overlays?[index].playbackRate = nil
        }
        return result
    }

    /// The block drawn at the size its box will be seen at, in even pixels.
    static func pixelSize(of overlay: ProjectOverlay, media: ProjectMedia, in frame: CGSize) -> CGSize {
        let width = max(2, frame.width * min(1, max(0.05, overlay.width)))
        let aspect = Double(media.height) / Double(max(1, media.width))
        let even = { (value: Double) in max(2, (value / 2).rounded() * 2) }
        return CGSize(width: even(width), height: even(width * aspect))
    }
}
