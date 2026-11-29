import Foundation

/// How a laid-out stretch and its parts are named in receipts and the
/// inspector.
extension LayoutSpan {
    var templateName: String {
        StyleTemplateCatalog.bundled.template(templateID)?.name ?? templateID
    }
}

extension TopVisualFrame {
    var label: String {
        String(format: "zoom %.2f, focus %.2f %.2f", zoom, focusX, focusY)
    }
}

extension EditorProject {
    /// What the top slot holds: a media name, a colour, or "empty".
    func topSlotLabel(_ span: LayoutSpan) -> String {
        if let overlay = topOverlay(of: span) {
            return media.first { $0.id == overlay.mediaID }?.name ?? "a picture"
        }
        return span.topColor?.hex ?? "empty"
    }

    func backgroundLabel(_ background: LayoutSpanBackground?) -> String {
        guard let background else { return "project backdrop" }
        switch background.kind {
        case .grid: return background.color.map { "grid on \($0.hex)" } ?? "grid"
        case .color: return background.color?.hex ?? "colour"
        case .blurredTake: return "blurred take"
        case .image: return background.mediaID.flatMap { id in media.first { $0.id == id }?.name } ?? "picture"
        }
    }
}
