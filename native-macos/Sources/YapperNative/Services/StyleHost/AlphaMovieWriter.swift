@preconcurrency import AVFoundation
import CoreGraphics
import CoreVideo

/// Writes frames with transparency to a ProRes 4444 movie, which keeps the
/// alpha channel and which AVFoundation decodes back into BGRA with it.
final class AlphaMovieWriter {
    private let writer: AVAssetWriter
    private let input: AVAssetWriterInput
    private let adaptor: AVAssetWriterInputPixelBufferAdaptor
    private let size: CGSize
    private let fps: Int32
    private var frames: Int64 = 0

    init(url: URL, size: CGSize, fps: Int32) throws {
        try? FileManager.default.removeItem(at: url)
        writer = try AVAssetWriter(outputURL: url, fileType: .mov)
        input = AVAssetWriterInput(mediaType: .video, outputSettings: [
            AVVideoCodecKey: AVVideoCodecType.proRes4444,
            AVVideoWidthKey: Int(size.width),
            AVVideoHeightKey: Int(size.height),
        ])
        input.expectsMediaDataInRealTime = false
        adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
            kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
            kCVPixelBufferWidthKey as String: Int(size.width),
            kCVPixelBufferHeightKey as String: Int(size.height),
        ])
        self.size = size
        self.fps = fps
        guard writer.canAdd(input) else { throw NativeEditorError.exportFailed("The block movie could not be started.") }
        writer.add(input)
        guard writer.startWriting() else {
            throw NativeEditorError.exportFailed(writer.error?.localizedDescription ?? "The block movie could not be started.")
        }
        writer.startSession(atSourceTime: .zero)
    }

    func append(_ image: CGImage) async throws {
        while !input.isReadyForMoreMediaData {
            try await Task.sleep(nanoseconds: 2_000_000)
        }
        guard let pool = adaptor.pixelBufferPool else {
            throw NativeEditorError.exportFailed("The block movie has no frames to write into.")
        }
        var made: CVPixelBuffer?
        CVPixelBufferPoolCreatePixelBuffer(nil, pool, &made)
        guard let buffer = made else { throw NativeEditorError.exportFailed("The block movie ran out of frames.") }
        CVPixelBufferLockBaseAddress(buffer, [])
        let context = CGContext(
            data: CVPixelBufferGetBaseAddress(buffer),
            width: Int(size.width), height: Int(size.height), bitsPerComponent: 8,
            bytesPerRow: CVPixelBufferGetBytesPerRow(buffer),
            space: CGColorSpace(name: CGColorSpace.sRGB) ?? CGColorSpaceCreateDeviceRGB(),
            bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue
        )
        context?.clear(CGRect(origin: .zero, size: size))
        context?.draw(image, in: CGRect(origin: .zero, size: size))
        CVPixelBufferUnlockBaseAddress(buffer, [])
        guard context != nil, adaptor.append(buffer, withPresentationTime: CMTime(value: frames, timescale: fps)) else {
            throw NativeEditorError.exportFailed(writer.error?.localizedDescription ?? "A block frame could not be written.")
        }
        frames += 1
    }

    func finish() async throws {
        input.markAsFinished()
        await writer.finishWriting()
        guard writer.status == .completed else {
            throw NativeEditorError.exportFailed(writer.error?.localizedDescription ?? "The block movie could not be finished.")
        }
    }

    func cancel() {
        writer.cancelWriting()
    }
}
