import Foundation

/// The file a hosted block's media points at, inside the project package
/// beside the generated scenes (`generated/<mediaID>/`).
///
/// The project document already holds the record; the file is there so a
/// hosted block is media like any other: it exists on disk, travels when the
/// package is copied or renamed, and is never reported offline. Every edit
/// writes a new file, so undo, which restores the document, never reads one
/// that was overwritten.
enum HostedBlockFile {
    static func write(_ record: HostedBlockRecord, mediaID: UUID, root: URL) throws -> URL {
        let folder = GeneratedAssetLayout.folder(for: mediaID, in: root)
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        let url = folder.appending(path: "block-\(UUID().uuidString).json")
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
        try encoder.encode(record).write(to: url, options: .atomic)
        return url
    }

    /// Hosted block media for a record: drawn at the library's 1080 x 1920
    /// design frame, held like a still.
    static func media(_ record: HostedBlockRecord, id: UUID, name: String, duration: Double, root: URL) throws -> ProjectMedia {
        var media = ProjectMedia(
            id: id,
            url: try write(record, mediaID: id, root: root),
            name: name,
            duration: duration,
            width: 1080,
            height: 1920,
            hasAudio: false,
            kind: .hostedBlock
        )
        media.hostedBlock = record
        return media
    }
}
