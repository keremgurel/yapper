import Foundation

/// A template that places the take and its clip boxes freely, as compiled
/// from a style library layout drawn from boxes (`compile-boxes.ts`). A face
/// cam over a screen recording, a framed take and two clips side by side are
/// all one of these with different numbers.
struct StyleBoxesPlan: Decodable, Equatable, Sendable {
    let take: StyleLayoutBoxPlan
    /// In the order they are filled: the first clip added goes in the first.
    let layers: [StyleLayoutLayerPlan]
    /// The stretch's own background. `nil` shows the project's backdrop.
    let background: StyleSpanBackgroundPlan?
}

/// One box as a template gives it: where it sits in fractions of the frame
/// and how what it holds is shown. The same properties as `LayoutBox`.
struct StyleLayoutBoxPlan: Decodable, Equatable, Sendable {
    let x: Double
    let y: Double
    let width: Double
    let height: Double
    let fit: LayoutFit
    let zoom: Double
    let focusX: Double
    let focusY: Double
    let cornerRadius: Double

    var box: LayoutBox {
        LayoutBox(
            frame: OverlayBox(x: x, y: y, width: width, height: height),
            fit: fit, zoom: zoom, focusX: focusX, focusY: focusY, cornerRadius: cornerRadius
        ).clamped
    }
}

/// A box for a clip or picture, empty until the creator fills it.
struct StyleLayoutLayerPlan: Decodable, Equatable, Sendable {
    let box: StyleLayoutBoxPlan
    /// Drawn under the take, as a screen recording under a face cam is.
    let behindTake: Bool

    private enum CodingKeys: String, CodingKey { case behindTake }

    init(from decoder: Decoder) throws {
        box = try StyleLayoutBoxPlan(from: decoder)
        behindTake = try decoder.container(keyedBy: CodingKeys.self).decode(Bool.self, forKey: .behindTake)
    }

    var layer: LayoutLayer {
        LayoutLayer(box: box.box, behindTake: behindTake ? true : nil)
    }
}

/// What fills the frame behind a template's stretch.
struct StyleSpanBackgroundPlan: Decodable, Equatable, Sendable {
    enum Kind: String, Decodable, Sendable {
        case blurredTake
        case grid
        case color
        /// A gradient from the background library, by id.
        case gradient
    }

    let kind: Kind
    let color: String?
    let gradientID: String?

    var background: LayoutSpanBackground {
        let tint = color.flatMap(StudioColor.init(hex:))
        switch kind {
        case .blurredTake: return .blurredTake
        case .grid: return LayoutSpanBackground(kind: .grid, color: tint)
        case .color: return tint.map(LayoutSpanBackground.flat) ?? .grid
        case .gradient:
            guard let gradient = gradientID.flatMap(GradientCatalog.background(id:)) else { return .grid }
            return .gradient(gradient)
        }
    }
}
