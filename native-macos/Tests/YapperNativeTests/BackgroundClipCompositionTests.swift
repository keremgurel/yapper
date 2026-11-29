@preconcurrency import AVFoundation
import CoreGraphics
import Foundation
import ImageIO
import Testing
import UniformTypeIdentifiers

@testable import YapperNative

/// A background clip is painted into the frame for exactly its stretch of the
/// main track, in preview and in export, even when its picture file is gone.
@Suite(.serialized)
struct BackgroundClipCompositionTests {
    @Test("The take shows on its stretch and the background on its own")
    func backgroundIsPaintedForItsStretch() async throws {
        let directory = FileManager.default.temporaryDirectory.appending(path: "yapper-background-clip-\(UUID())")
        try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
        defer { try? FileManager.default.removeItem(at: directory) }

        let takeURL = directory.appending(path: "take.mov")
        try await SyntheticVideo.write(
            color: CGColor(red: 0, green: 0.6, blue: 0, alpha: 1),
            size: CGSize(width: 360, height: 640),
            seconds: 2,
            to: takeURL
        )
        let take = try await MediaProbe.inspect(url: takeURL)
        let sunset = try #require(GradientCatalog.background(id: "sunset"))
        var project = EditorProject(
            media: [take],
            clips: [TimelineClip(mediaID: take.id, sourceStart: 0, sourceEnd: 2)],
            aspectRatio: .source
        )
        // A file that was never written: the frame has to come from the
        // background's numbers.
        project.insertBackgroundClip(
            sunset,
            file: (directory.appending(path: "missing.png"), 1080, 1920),
            at: 1,
            duration: 2
        )

        let built = try await CompositionBuilder.build(project: project)
        #expect(abs(built.asset.duration.seconds - 4) < 0.05)

        for composition in [built.videoComposition, built.playbackVideoComposition] {
            let generator = AVAssetImageGenerator(asset: built.asset)
            generator.videoComposition = composition
            generator.requestedTimeToleranceBefore = .zero
            generator.requestedTimeToleranceAfter = .zero

            let onTake = try normalized(generator.copyCGImage(at: CMTime(seconds: 1, preferredTimescale: 600), actualTime: nil))
            let green = try #require(onTake.sample(x: onTake.width / 2, y: onTake.height / 2))
            #expect(green.green > green.red + 40 && green.green > green.blue + 40)

            let onBackground = try normalized(generator.copyCGImage(at: CMTime(seconds: 3, preferredTimescale: 600), actualTime: nil))
            // Sunset is pink at the top left and violet at the bottom right.
            let topLeft = try #require(onBackground.sample(x: onBackground.width / 8, y: onBackground.height / 7))
            let bottomRight = try #require(onBackground.sample(x: onBackground.width * 5 / 6, y: onBackground.height * 9 / 10))
            #expect(topLeft.red > 200 && topLeft.red > topLeft.green + 60)
            #expect(bottomRight.blue > bottomRight.green + 40)

            if let folder = ProcessInfo.processInfo.environment["YAPPER_SNAPSHOT_DIR"] {
                let url = URL(filePath: folder).appending(path: "background-clip-frame.png")
                if let destination = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil) {
                    CGImageDestinationAddImage(destination, onBackground, nil)
                    CGImageDestinationFinalize(destination)
                }
            }
        }
    }

    /// Displayed colours, whatever space the renderer encoded them in.
    private func normalized(_ frame: CGImage) throws -> CGImage {
        let context = try #require(CGContext(
            data: nil, width: frame.width, height: frame.height,
            bitsPerComponent: 8, bytesPerRow: frame.width * 4,
            space: CGColorSpace(name: CGColorSpace.sRGB)!,
            bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
        ))
        context.draw(frame, in: CGRect(x: 0, y: 0, width: frame.width, height: frame.height))
        return try #require(context.makeImage())
    }
}
