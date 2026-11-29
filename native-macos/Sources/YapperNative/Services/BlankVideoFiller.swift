@preconcurrency import AVFoundation
import CoreVideo
import Foundation

/// A second of black video, kept in the caches folder, that a still on the
/// main track borrows its time from.
///
/// A composition track only lasts as long as its last real sample. A still
/// used to be an empty stretch of the track, so a picture or a background at
/// the end of the timeline, or a timeline made only of them, came out shorter
/// than the project: the player stopped before it and the export cut it off.
/// Stretching this clip over the still's range gives that range real samples.
/// The compositor paints the still over it, so the black is never seen.
actor BlankVideoFiller {
    static let shared = BlankVideoFiller()

    /// The filler's video track and how long it runs.
    struct Clip: @unchecked Sendable {
        /// Held because a track cannot be inserted once its asset is gone.
        let asset: AVURLAsset
        let track: AVAssetTrack
        let duration: CMTime
    }

    private var loaded: Clip?

    private static var url: URL {
        let caches = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first
            ?? FileManager.default.temporaryDirectory
        return caches
            .appending(path: "com.yapper.studio.native", directoryHint: .isDirectory)
            .appending(path: "blank-filler-v1.mov")
    }

    /// The filler's video track and how long it runs, or nil when it could
    /// not be made, in which case a still falls back to an empty stretch.
    func track() async -> Clip? {
        if let loaded { return loaded }
        let url = Self.url
        if let existing = await Self.load(url) {
            loaded = existing
            return existing
        }
        do {
            try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
            try await Self.write(to: url)
        } catch {
            return nil
        }
        loaded = await Self.load(url)
        return loaded
    }

    private static func load(_ url: URL) async -> Clip? {
        guard FileManager.default.fileExists(atPath: url.path) else { return nil }
        let asset = AVURLAsset(url: url)
        guard
            let track = try? await asset.loadTracks(withMediaType: .video).first,
            let range = try? await track.load(.timeRange),
            range.duration > .zero
        else { return nil }
        return Clip(asset: asset, track: track, duration: range.duration)
    }

    private static func write(to url: URL) async throws {
        try? FileManager.default.removeItem(at: url)
        let side = 64
        let writer = try AVAssetWriter(outputURL: url, fileType: .mov)
        let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
            AVVideoCodecKey: AVVideoCodecType.h264,
            AVVideoWidthKey: side,
            AVVideoHeightKey: side,
        ])
        input.expectsMediaDataInRealTime = false
        let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
            kCVPixelBufferPixelFormatTypeKey as String: Int(kCVPixelFormatType_32ARGB),
            kCVPixelBufferWidthKey as String: side,
            kCVPixelBufferHeightKey as String: side,
        ])
        writer.add(input)
        guard writer.startWriting() else { throw writer.error ?? CocoaError(.fileWriteUnknown) }
        writer.startSession(atSourceTime: .zero)

        let frameRate: Int32 = 30
        for frame in 0 ..< Int(frameRate) {
            while !input.isReadyForMoreMediaData { try await Task.sleep(for: .milliseconds(5)) }
            var buffer: CVPixelBuffer?
            guard
                let pool = adaptor.pixelBufferPool,
                CVPixelBufferPoolCreatePixelBuffer(nil, pool, &buffer) == kCVReturnSuccess,
                let buffer
            else { throw CocoaError(.fileWriteUnknown) }
            CVPixelBufferLockBaseAddress(buffer, [])
            if let base = CVPixelBufferGetBaseAddress(buffer) {
                // Opaque black: alpha first, then three zero channels.
                let rowBytes = CVPixelBufferGetBytesPerRow(buffer)
                memset(base, 0, rowBytes * CVPixelBufferGetHeight(buffer))
                let pixels = base.assumingMemoryBound(to: UInt8.self)
                for offset in stride(from: 0, to: rowBytes * CVPixelBufferGetHeight(buffer), by: 4) { pixels[offset] = 255 }
            }
            CVPixelBufferUnlockBaseAddress(buffer, [])
            adaptor.append(buffer, withPresentationTime: CMTime(value: CMTimeValue(frame), timescale: frameRate))
        }
        input.markAsFinished()
        await writer.finishWriting()
        guard writer.status == .completed else { throw writer.error ?? CocoaError(.fileWriteUnknown) }
    }
}
