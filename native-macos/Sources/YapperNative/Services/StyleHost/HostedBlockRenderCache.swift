import Foundation

/// Hosted blocks rendered to alpha movies, kept by `HostedBlockRenderKey` so
/// an unchanged block is rendered once however often the project exports.
/// The project never points at these: they are a cache and can be deleted.
@MainActor
enum HostedBlockRenderCache {
    static var directory: URL = {
        let base = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first
            ?? FileManager.default.temporaryDirectory
        return base
            .appending(path: "com.yapper.studio.native", directoryHint: .isDirectory)
            .appending(path: "HostedBlocks", directoryHint: .isDirectory)
    }()

    /// The movie for a key, rendered now if it is not cached yet.
    static func movie(for key: HostedBlockRenderKey) async throws -> URL {
        try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
        let url = directory.appending(path: key.fileName)
        if MediaAvailability.isRegularReadableFile(url) {
            // Its date is when it was last used; see `HostedBlockCachePruning`.
            try? FileManager.default.setAttributes([.modificationDate: Date()], ofItemAtPath: url.path)
            return url
        }
        let partial = directory.appending(path: "partial-\(UUID().uuidString).mov")
        do {
            try await render(key, to: partial)
            try FileManager.default.moveItem(at: partial, to: url)
        } catch {
            try? FileManager.default.removeItem(at: partial)
            // Another export may have finished the same render meanwhile.
            if MediaAvailability.isRegularReadableFile(url) { return url }
            throw error
        }
        return url
    }

    /// Deletes renders unused for two weeks, then the least recently used past
    /// 2 GB, sparing `keeping`.
    @discardableResult
    static func prune(keeping: Set<URL> = []) -> [URL] {
        HostedBlockCachePruning.prune(directory, keeping: keeping)
    }

    /// Steps the block's clock frame by frame, captures each with its alpha
    /// and writes them out.
    private static func render(_ key: HostedBlockRenderKey, to url: URL) async throws {
        let size = CGSize(width: key.width, height: key.height)
        let capture = StyleHostCapture(pixelSize: size)
        defer { capture.close() }
        let writer = try AlphaMovieWriter(url: url, size: size, fps: Int32(key.fps))
        do {
            let count = max(1, Int((key.duration * Double(key.fps)).rounded()))
            for index in 0 ..< count {
                try Task.checkCancellation()
                let block = StyleHostFrame.Block(record: key.record, key: "render", time: Double(index) / Double(key.fps),
                                                 duration: key.duration)
                let frame = StyleHostFrame(width: size.width, height: size.height, fps: Double(key.fps), blocks: [block])
                try await writer.append(try await capture.capture(frame))
            }
            try await writer.finish()
        } catch {
            writer.cancel()
            throw error
        }
    }
}
