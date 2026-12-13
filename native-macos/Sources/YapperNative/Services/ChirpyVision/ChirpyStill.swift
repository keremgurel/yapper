@preconcurrency import AVFoundation
import AppKit
import Vision

/// A small picture of the edit at one moment, for Chirpy to look at: the take
/// with its layout from the same composition the player uses, the captions
/// and text on screen, and the drawn blocks over it from the style host.
/// Picture overlays are not drawn.
@MainActor
enum ChirpyStill {
    struct Frame {
        let time: Double
        let image: CGImage
        /// Faces in the frame as fractions from the top left, found before
        /// anything was drawn over the take.
        let faces: [CGRect]
        /// Heights taken by a face, a caption or a text card, as fractions
        /// from the top.
        let takeOccupied: [ClosedRange<Double>]
        /// The rows each drawn block covers on its own, by overlay.
        let blockRows: [UUID: [ClosedRange<Double>]]

        /// Heights taken by anything: the take's and every block's.
        var occupied: [ClosedRange<Double>] { takeOccupied + blockRows.values.flatMap { $0 } }

        /// Heights taken by everything except one block.
        func occupied(except overlayID: UUID) -> [ClosedRange<Double>] {
            takeOccupied + blockRows.filter { $0.key != overlayID }.values.flatMap { $0 }
        }

        /// Heights a block can go without covering any of that.
        var free: [ClosedRange<Double>] { ChirpyFreeSpace.bands(occupied: occupied) }
    }

    /// The longest side of a still. Enough to see a face and free space,
    /// small enough that two fit the planning request many times over.
    static let longestSide = 640.0

    /// - Parameters:
    ///   - blocks: which drawn blocks to draw over the take, by overlay. All
    ///     placed blocks by default; the review passes one to look at it alone.
    static func frames(
        of project: EditorProject,
        at times: [Double],
        longestSide: Double = longestSide,
        blocks: ((PlacedHostedBlock) -> Bool)? = nil
    ) async throws -> [Frame] {
        guard !times.isEmpty else { return [] }
        let built = try await CompositionBuilder.build(project: project, for: .preview, maximumRenderDimension: longestSide)
        let generator = AVAssetImageGenerator(asset: built.asset)
        generator.videoComposition = built.playbackVideoComposition
        generator.requestedTimeToleranceBefore = .zero
        generator.requestedTimeToleranceAfter = .zero
        let size = CGSize(width: built.renderSize.width.rounded(), height: built.renderSize.height.rounded())
        let placed = project.placedHostedBlocks.filter { $0.overlay.isHidden != true && (blocks?($0) ?? true) }
        var capture: StyleHostCapture?
        defer { capture?.close() }

        var frames: [Frame] = []
        for time in times {
            let take = try await generator.image(at: CompositionBuilder.tick(time)).image
            let faces = Self.faces(in: take)
            let visible = placed.filter { time >= $0.overlay.timelineStart && time < $0.overlay.timelineStart + $0.overlay.duration }
            var drawnBlocks: CGImage?
            var blockRows: [UUID: [ClosedRange<Double>]] = [:]
            if !visible.isEmpty {
                if capture == nil { capture = StyleHostCapture(pixelSize: size) }
                func draw(_ blocks: [PlacedHostedBlock]) async throws -> CGImage? {
                    try await capture?.capture(StyleHostFrame(width: size.width, height: size.height, fps: 30,
                        blocks: blocks.map { .init(record: $0.record, key: $0.overlay.id.uuidString,
                                                   time: time - $0.overlay.timelineStart, duration: $0.overlay.duration) }))
                }
                drawnBlocks = try await draw(visible)
                // Each block alone as well, to know which rows are whose. One
                // block on screen is its own picture already.
                for block in visible {
                    let alone = visible.count == 1 ? drawnBlocks : try await draw([block])
                    blockRows[block.overlay.id] = alone.map { ChirpyFreeSpace.drawnRows(in: $0) } ?? []
                }
            }
            let text = textLayers(project: project, time: time, size: size)
            guard let image = compose(take: take, text: text, blocks: drawnBlocks, size: size) else {
                throw NativeEditorError.exportFailed("The still for Chirpy could not be drawn.")
            }
            // Core Animation counts from the bottom; the bands count from the top.
            let textBands = text.map { 1 - Double($0.frame.maxY / size.height)...1 - Double($0.frame.minY / size.height) }
            frames.append(Frame(time: time, image: image, faces: faces,
                                takeOccupied: faces.map(ChirpyFreeSpace.band(face:)) + textBands, blockRows: blockRows))
        }
        return frames
    }

    /// The take, then text and the caption card, then the drawn blocks on top,
    /// the order the export lays them down in.
    static func compose(take: CGImage, text: [CALayer], blocks: CGImage?, size: CGSize) -> CGImage? {
        guard let context = CGContext(
            data: nil, width: Int(size.width), height: Int(size.height), bitsPerComponent: 8, bytesPerRow: 0,
            space: CGColorSpace(name: CGColorSpace.sRGB) ?? CGColorSpaceCreateDeviceRGB(),
            bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
        ) else { return nil }
        let bounds = CGRect(origin: .zero, size: size)
        context.setFillColor(CGColor(gray: 0, alpha: 1))
        context.fill(bounds)
        context.interpolationQuality = .high
        context.draw(take, in: bounds)
        for layer in text {
            context.saveGState()
            context.translateBy(x: layer.frame.minX, y: layer.frame.minY)
            layer.render(in: context)
            context.restoreGState()
        }
        if let blocks { context.draw(blocks, in: bounds) }
        return context.makeImage()
    }

    /// The text cards and caption on screen at `time`, built the way the
    /// export builds them.
    private static func textLayers(project: EditorProject, time: Double, size: CGSize) -> [CALayer] {
        var layers: [CALayer] = []
        for text in project.textLayers ?? []
            where time >= text.timelineStart && time < text.timelineStart + text.duration
            && !text.text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            layers.append(TextAppearanceLayer.make(text: text.text, appearance: text.appearance, renderSize: size,
                centerX: text.x, centerY: text.y, maximumWidth: min(0.94, text.width), maximumHeight: 0.46,
                rotation: text.rotation))
        }
        if project.captionsEnabled == true, let caption = project.captionCue(at: time), !caption.text.isEmpty {
            layers.append(TextAppearanceLayer.make(text: caption.text, appearance: caption.style.appearance, renderSize: size,
                centerX: caption.style.x, centerY: caption.style.y, maximumWidth: caption.style.width, maximumHeight: 0.4,
                rotation: caption.style.rotation))
        }
        return layers
    }

    /// Face boxes as fractions from the top left.
    static func faces(in image: CGImage) -> [CGRect] {
        let request = VNDetectFaceRectanglesRequest()
        guard (try? VNImageRequestHandler(cgImage: image, options: [:]).perform([request])) != nil else { return [] }
        return (request.results ?? []).map {
            CGRect(x: $0.boundingBox.minX, y: 1 - $0.boundingBox.maxY, width: $0.boundingBox.width, height: $0.boundingBox.height)
        }
    }

    /// A JPEG of at most `limit` bytes, lowering the quality until it fits.
    static func jpeg(_ image: CGImage, limit: Int = 90_000) -> Data? {
        let rep = NSBitmapImageRep(cgImage: image)
        for quality in [0.6, 0.45, 0.3] {
            if let data = rep.representation(using: .jpeg, properties: [.compressionFactor: quality]), data.count <= limit {
                return data
            }
        }
        return nil
    }
}
