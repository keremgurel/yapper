import CoreImage
import CoreImage.CIFilterBuiltins
import Foundation

/// What one laid-out stretch paints besides the take and its pictures: the
/// background behind everything, and its colour boxes. Prepared once per
/// composition, like the overlay backdrops.
struct LayoutSpanPaint: @unchecked Sendable {
    var background: OverlayBackdropSpan.Fill?
    /// Frame-sized pictures, clear except for the colour boxes in front of
    /// the take and behind it.
    var colorsInFront: CIImage?
    var colorsBehind: CIImage?
}

enum LayoutSpanPaints {
    static func make(_ project: EditorProject, renderSize: CGSize) -> [UUID: LayoutSpanPaint] {
        var paints: [UUID: LayoutSpanPaint] = [:]
        var pictures: [UUID: CIImage] = [:]
        for span in project.resolvedLayoutSpans {
            let paint = LayoutSpanPaint(
                background: span.background.flatMap {
                    background($0, project: project, renderSize: renderSize, pictures: &pictures)
                },
                colorsInFront: colors(span.layers.filter { !$0.isBehindTake }, renderSize: renderSize),
                colorsBehind: colors(span.layers.filter(\.isBehindTake), renderSize: renderSize)
            )
            if paint.background != nil || paint.colorsInFront != nil || paint.colorsBehind != nil {
                paints[span.id] = paint
            }
        }
        return paints
    }

    private static func background(
        _ background: LayoutSpanBackground,
        project: EditorProject,
        renderSize: CGSize,
        pictures: inout [UUID: CIImage]
    ) -> OverlayBackdropSpan.Fill? {
        let frame = CGRect(origin: .zero, size: renderSize)
        switch background.kind {
        case .grid:
            return BackdropPresetRenderer.image(
                .shapeGrid, width: Int(renderSize.width), height: Int(renderSize.height), colors: background.gridColors
            ).map { .still(CIImage(cgImage: $0)) }
        case .color:
            guard let color = background.color else { return nil }
            return .still(CIImage(color: color.ciColor).cropped(to: frame))
        case .blurredTake:
            return project.isVideoTrackHidden ? nil : .frosted
        case .gradient:
            guard let gradient = background.gradient else { return nil }
            return GradientBackgroundRenderer.image(gradient, width: Int(renderSize.width), height: Int(renderSize.height))
                .map { .still(CIImage(cgImage: $0)) }
        case .image:
            guard let id = background.mediaID, let file = project.media.first(where: { $0.id == id }), file.isImage else {
                return nil
            }
            if pictures[id] == nil {
                pictures[id] = CIImage(contentsOf: file.url).map { OverlayBackdropSpans.filled($0, into: renderSize) }
            }
            return pictures[id].map { .still($0) }
        }
    }

    /// The colour boxes among `layers`, rounded as asked, on a clear frame
    /// so the placement needs no transform.
    private static func colors(_ layers: [LayoutLayer], renderSize: CGSize) -> CIImage? {
        let frame = CGRect(origin: .zero, size: renderSize)
        var image: CIImage?
        for layer in layers {
            guard case let .color(color) = layer.content else { continue }
            let box = layer.box.rect(in: renderSize)
            // Core Image measures from the bottom left.
            let flipped = CGRect(x: box.minX, y: renderSize.height - box.maxY, width: box.width, height: box.height)
            let generator = CIFilter.roundedRectangleGenerator()
            generator.extent = flipped
            generator.radius = Float(layer.box.cornerRadius * renderSize.width)
            generator.color = color.ciColor
            guard let shape = generator.outputImage?.cropped(to: frame) else { continue }
            image = image.map { shape.composited(over: $0) } ?? shape
        }
        return image?.composited(over: CIImage(color: .clear).cropped(to: frame))
    }
}
