import Foundation

/// How a laid-out stretch and its parts are named in receipts, Chirpy's
/// context and the inspector.
extension LayoutSpan {
    var templateName: String {
        guard !templateID.isEmpty else { return "Custom layout" }
        return StyleTemplateCatalog.bundled.template(templateID)?.name ?? templateID
    }
}

extension EditorProject {
    /// What a box holds: a media name, a colour, or "empty".
    func contentLabel(_ layer: LayoutLayer) -> String {
        switch layer.content {
        case .media:
            guard let overlay = overlay(of: layer) else { return "a picture" }
            return media.first { $0.id == overlay.mediaID }?.name ?? "a picture"
        case let .color(color):
            return color.hex
        case .empty:
            return "empty"
        }
    }

    func backgroundLabel(_ background: LayoutSpanBackground?) -> String {
        guard let background else { return "project backdrop" }
        switch background.kind {
        case .grid: return background.color.map { "grid on \($0.hex)" } ?? "grid"
        case .color: return background.color?.hex ?? "colour"
        case .blurredTake: return "blurred take"
        case .gradient: return background.gradient.map { "\($0.name) gradient" } ?? "gradient"
        case .image: return background.mediaID.flatMap { id in media.first { $0.id == id }?.name } ?? "picture"
        }
    }
}
