import CoreImage
import Foundation

/// What one laid-out stretch paints outside its camera: the background behind
/// everything, and a flat colour in an empty top slot. Prepared once per
/// composition, like the overlay backdrops.
struct LayoutSpanPaint: @unchecked Sendable {
    var background: OverlayBackdropSpan.Fill?
    /// A frame-sized picture, clear except for the top slot.
    var topFill: CIImage?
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
                topFill: topFill(span, project: project, renderSize: renderSize)
            )
            if paint.background != nil || paint.topFill != nil { paints[span.id] = paint }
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

    /// The top slot in its colour, on a clear frame so the placement needs no
    /// transform. Only while the slot holds no picture.
    private static func topFill(_ span: LayoutSpan, project: EditorProject, renderSize: CGSize) -> CIImage? {
        guard let color = span.topColor, project.topOverlay(of: span) == nil, let box = project.topBox(of: span) else {
            return nil
        }
        let frame = CGRect(origin: .zero, size: renderSize)
        // Core Image measures from the bottom left.
        let slot = CGRect(
            x: box.x * renderSize.width,
            y: (1 - box.y - box.height) * renderSize.height,
            width: box.width * renderSize.width,
            height: box.height * renderSize.height
        )
        return CIImage(color: color.ciColor).cropped(to: slot)
            .composited(over: CIImage(color: .clear).cropped(to: frame))
    }
}
