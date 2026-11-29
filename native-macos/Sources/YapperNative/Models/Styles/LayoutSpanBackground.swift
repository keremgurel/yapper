import Foundation

/// What fills the frame behind one laid-out stretch: around the camera and
/// under the top visual. A span without one shows the project backdrop.
///
/// Per span, so a video can alternate the way Ep. 15 does: the blurred take
/// behind one split, the dotted grid behind the next.
struct LayoutSpanBackground: Codable, Equatable, Sendable {
    enum Kind: String, Codable, CaseIterable, Sendable {
        /// The faint grid, on `color` when one is set.
        case grid
        /// One flat colour.
        case color
        /// The take itself, enlarged, blurred and dimmed to fill the frame.
        case blurredTake
        /// A picture from the project, cropped to fill the frame.
        case image
    }

    var kind: Kind
    var color: StudioColor?
    var mediaID: UUID?

    static let grid = LayoutSpanBackground(kind: .grid)
    static let blurredTake = LayoutSpanBackground(kind: .blurredTake)
    static func flat(_ color: StudioColor) -> LayoutSpanBackground { .init(kind: .color, color: color) }
    static func image(_ mediaID: UUID) -> LayoutSpanBackground { .init(kind: .image, mediaID: mediaID) }

    /// The grid's colours with `color` as its background, in the order
    /// `BackdropPreset.shapeGrid` takes them.
    var gridColors: [String]? {
        guard let color else { return nil }
        var colors = BackdropPreset.shapeGrid.defaultColors
        colors[0] = color.hex
        return colors
    }
}
