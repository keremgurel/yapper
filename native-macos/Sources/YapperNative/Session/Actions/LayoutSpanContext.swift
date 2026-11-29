import Foundation

/// The laid-out stretches as Chirpy sees them: when each is on screen, where
/// the take sits, and every box with what it holds, in the units the
/// editor.layout actions take.
extension EditorProject {
    var layoutSpanContext: [ActionJSON] {
        resolvedLayoutSpans.compactMap { span in
            guard let extent = timelineExtent(of: span) else { return nil }
            return .object([
                "id": .string(span.id.uuidString),
                "template": .string(span.templateName),
                "start": .number(extent.lowerBound),
                "end": .number(extent.upperBound),
                "take": .string(span.take.label),
                "popOut": .bool(span.popOut == true),
                "layers": .array(span.layers.map { layer in
                    .object([
                        "id": .string(layer.id.uuidString),
                        "holds": .string(contentLabel(layer)),
                        "box": .string(layer.box.label),
                        "behindTake": .bool(layer.isBehindTake),
                    ])
                }),
                "background": .string(backgroundLabel(span.background)),
            ])
        }
    }
}
