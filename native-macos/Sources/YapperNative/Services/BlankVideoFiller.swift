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
    /// The one attempt to make or open the file. An actor lets a second
    /// caller in while the first is waiting on the writer, and two writers on
    /// one file never finish, so everyone waits on this instead.
    private var loading: Task<Clip?, Never>?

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
        if let loading { return await loading.value }
        let attempt = Task<Clip?, Never> { await Self.openOrMake() }
        loading = attempt
        let clip = await attempt.value
        loaded = clip
        // A failure is not remembered, so the next still tries again.
        loading = nil
        return clip
    }

    private static func openOrMake() async -> Clip? {
        let url = Self.url
        if let existing = await load(url) { return existing }
        // Written beside its final name and moved into place whole, so a
        // second copy of the app never opens half a file.
        let scratch = url.deletingLastPathComponent().appending(path: "blank-filler-\(UUID().uuidString).mov")
        defer { try? FileManager.default.removeItem(at: scratch) }
        do {
            try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
            try await write(to: scratch)
            if !FileManager.default.fileExists(atPath: url.path) {
                try FileManager.default.moveItem(at: scratch, to: url)
            }
        } catch {
            return await load(url)
        }
        return await load(url)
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
            // A writer that has failed is never ready again, so the wait
            // gives up with it, and after two seconds whatever the reason.
            var waited = 0
            while !input.isReadyForMoreMediaData {
                guard writer.status == .writing, waited < 400 else { throw writer.error ?? CocoaError(.fileWriteUnknown) }
                try await Task.sleep(for: .milliseconds(5))
                waited += 1
            }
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
