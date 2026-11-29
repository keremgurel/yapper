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
    static func size(aspect: Double) -> (width: Int, height: Int) {
        let ratio = aspect.isFinite && aspect > 0 ? aspect : 9.0 / 16.0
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
}
