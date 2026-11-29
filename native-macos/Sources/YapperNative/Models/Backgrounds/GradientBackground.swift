import Foundation

/// A generated background: a base colour with a few soft pools of colour laid
/// into it, bent a little so the pools are not circles, and grain on top.
///
/// Described by numbers rather than stored as a picture, so the library costs
/// no disk space, a background looks the same at any export size, and a new
/// one is a few lines in `GradientCatalog`.
struct GradientBackground: Identifiable, Hashable, Sendable {
    /// Where it sits in the library, and what a creator is choosing between:
    /// loud colour, quiet light surfaces, or dark ones that keep white
    /// captions readable.
    enum Mood: String, CaseIterable, Identifiable, Sendable {
        case vivid, soft, dark

        var id: String { rawValue }

        var title: String {
            switch self {
            case .vivid: "Vivid"
            case .soft: "Soft"
            case .dark: "Dark"
            }
        }
    }

    /// One pool of colour. `x` and `y` are fractions of the frame from its top
    /// left, `radius` a fraction of the frame's shorter side, and `weight` how
    /// strongly it pulls the colour around it toward its own.
    struct Pool: Hashable, Sendable {
        var color: String
        var x: Double
        var y: Double
        var radius: Double
        var weight: Double

        init(_ color: String, x: Double, y: Double, radius: Double = 0.62, weight: Double = 1) {
            self.color = color
            self.x = x
            self.y = y
            self.radius = radius
            self.weight = weight
        }
    }

    /// Saved in projects and sent by Chirpy, so it never changes once shipped.
    let id: String
    let name: String
    let mood: Mood
    /// `#RRGGBB`, what shows wherever no pool reaches.
    let base: String
    let pools: [Pool]
    /// How far the frame is bent before the pools are read, in fractions of
    /// the frame. Zero gives plain round pools.
    var bend: Double = 0.09
    /// Grain, in 0 to 1 of full scale. Stops banding and gives the surface
    /// its tooth.
    var grain: Double = 0.045
}
