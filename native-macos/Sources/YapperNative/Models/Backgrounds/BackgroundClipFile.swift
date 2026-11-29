import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

/// The picture file behind a background clip.
///
/// The frame itself is painted from the background's numbers, so this file is
/// only what the media bin and the timeline show. It is still a real picture
/// at the video's size, so the clip keeps working if a project is opened by a
/// build that does not know the library.
enum BackgroundClipFile {
    /// The frame a background is painted at for a video of this shape: 1080
    /// on the shorter side.
    ///
    /// The shape is held between 1:4 and 4:1. It can come from a saved
    /// project's stored width and height, and a file edited to say one pixel
    /// by a million would otherwise ask for a picture of a billion pixels.
    static func size(aspect: Double) -> (width: Int, height: Int) {
        let asked = aspect.isFinite && aspect > 0 ? aspect : 9.0 / 16.0
        let ratio = min(max(asked, 0.25), 4)
        if ratio >= 1 { return (even(1080 * ratio), 1080) }
        return (1080, even(1080 / ratio))
    }

    private static func even(_ value: Double) -> Int {
        let rounded = Int(value.rounded())
        return rounded + rounded % 2
    }

    /// Writes the picture into `folder` unless it is already there, and
    /// returns where it is.
    static func write(_ background: GradientBackground, aspect: Double, into folder: URL) throws -> (url: URL, width: Int, height: Int) {
        let size = size(aspect: aspect)
        let directory = folder.appending(path: "Backgrounds", directoryHint: .isDirectory)
        let url = directory.appending(path: "\(background.id)-\(size.width)x\(size.height).png")
        if FileManager.default.fileExists(atPath: url.path) { return (url, size.width, size.height) }
        try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
        guard
            let image = GradientBackgroundRenderer.image(background, width: size.width, height: size.height),
            let destination = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil)
        else { throw CocoaError(.fileWriteUnknown) }
        CGImageDestinationAddImage(destination, image, nil)
        guard CGImageDestinationFinalize(destination) else { throw CocoaError(.fileWriteUnknown) }
        return (url, size.width, size.height)
    }

    /// Where background pictures are kept: the app's own folder, shared by
    /// every project. Not inside a project's package, whose path changes when
    /// the project is renamed and would leave the picture behind.
    static var sharedFolder: URL { ProjectStore.directory }

    /// `project` with every library background pointing at a picture that
    /// exists, written again where it has gone missing.
    ///
    /// The frame never needs the file, but the media bin, an overlay made
    /// from the background and the export's copy of the sources all read it.
    /// A project renamed, duplicated or opened on another Mac would otherwise
    /// show its background as offline and refuse to export.
    static func healed(_ project: EditorProject, into folder: URL = sharedFolder) -> EditorProject {
        var result = project
        for index in result.media.indices {
            let media = result.media[index]
            guard
                let id = media.backgroundID,
                let background = GradientCatalog.background(id: id),
                !FileManager.default.isReadableFile(atPath: media.url.path),
                media.width > 0, media.height > 0,
                let file = try? write(background, aspect: Double(media.width) / Double(media.height), into: folder)
            else { continue }
            result.media[index].url = file.url
            // It is the app's copy again, not one the package owns.
            result.media[index].packagedSource = nil
        }
        return result
    }
}
