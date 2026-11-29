import Foundation

/// A box in a layout other than the take: a picture or clip, a flat colour,
/// or an empty slot waiting for one. A layout has as many as it needs.
struct LayoutLayer: Codable, Equatable, Identifiable, Sendable {
    enum Content: Codable, Equatable, Sendable {
        /// An overlay on the timeline, kept on this box for as long as the
        /// stretch is on screen. See `fitLayerOverlays`.
        case media(overlayID: UUID)
        case color(StudioColor)
        /// Nothing yet: the background shows through until something is
        /// dropped on it.
        case empty
    }

    var id: UUID = UUID()
    var box: LayoutBox
    var content: Content = .empty
    /// Drawn behind the take rather than in front of it, as a screen
    /// recording under a face cam is.
    var behindTake: Bool? = nil

    var overlayID: UUID? {
        if case let .media(id) = content { return id }
        return nil
    }

    var isBehindTake: Bool { behindTake == true }
}
