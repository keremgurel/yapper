import Foundation

/// The style library templates the editor can apply, as compiled from the web
/// app's style library (`src/lib/style-library/native/`). The React entries
/// there stay the design source; this file is what they come out as in the
/// editor's own terms, and a test on the web side fails when it is stale.
struct StyleTemplateCatalog: Decodable, Sendable {
    let version: Int
    let templates: [StyleTemplatePlan]

    func template(_ id: String) -> StyleTemplatePlan? {
        templates.first { $0.id == id }
    }

    /// The layouts offered by name: three that differ in kind (a split, a
    /// speaker card, a face cam). Every other layout is reached by saying how
    /// to change one of these ("more padding on the top", "my face in the
    /// bottom right"), so the gallery and the `/` list stay short. Chirpy can
    /// still apply the others by id.
    static let featuredIDs = ["half-and-half", "speaker-card", "face-cam"]

    var featured: [StyleTemplatePlan] {
        Self.featuredIDs.compactMap(template)
    }

    /// The bundled catalog, or an empty one when the app was built without it.
    static let bundled: StyleTemplateCatalog = {
        guard
            let url = AppResources.url(forResource: "templates", withExtension: "json", subdirectory: "StyleTemplates"),
            let data = try? Data(contentsOf: url),
            let catalog = try? JSONDecoder().decode(StyleTemplateCatalog.self, from: data)
        else { return StyleTemplateCatalog(version: 1, templates: []) }
        return catalog
    }()
}

struct StyleTemplatePlan: Decodable, Equatable, Sendable {
    let id: String
    let name: String
    let summary: String
    /// The browser shelf. `nil` in a catalog compiled before shelves existed.
    let category: StyleCategory?
    let layout: StyleLayoutPlan
    /// Applied through the same rules as `editor.project.setBackdrop`.
    let backdrop: ProjectBackdropInput?
    let captions: StyleCaptionPlan?
    let unsupported: [String]
    /// Switches offered before the look is applied, and the look for every
    /// combination of them. `nil` on a look with nothing to switch.
    let options: [StyleChoicePlan]?
    let variants: [StyleVariantPlan]?
}

struct StyleCaptionPlan: Decodable, Equatable, Sendable {
    /// The same shape `editor.captions.setStyle` takes.
    let style: TextStyleInput
    let wordsPerCard: Int
}

struct StyleBoxPlan: Decodable, Equatable, Sendable {
    let x: Double
    let y: Double
    let width: Double
    let height: Double

    var box: OverlayBox { OverlayBox(x: x, y: y, width: width, height: height) }
}

enum StyleLayoutPlan: Decodable, Equatable, Sendable {
    case fullFrame
    case split(camera: StyleBoxPlan, cameraZoom: Double, cameraFocusY: Double, top: StyleBoxPlan)
    /// The take in a rounded card at the bottom, placed by its headroom, with
    /// an optional pop-out, and a box above for a visual shown whole.
    case card(camera: StyleBoxPlan, cameraTop: Double, cornerRadius: Double, popOut: Bool, visual: StyleBoxPlan)
    /// The take and any number of clip boxes placed freely. See `StyleBoxesPlan`.
    case boxes(StyleBoxesPlan)

    private enum CodingKeys: String, CodingKey {
        case kind, camera, cameraZoom, cameraFocusY, top, cameraTop, cornerRadius, popOut, visual
    }

    init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        switch try container.decode(String.self, forKey: .kind) {
        case "fullFrame":
            self = .fullFrame
        case "split":
            self = .split(
                camera: try container.decode(StyleBoxPlan.self, forKey: .camera),
                cameraZoom: try container.decode(Double.self, forKey: .cameraZoom),
                cameraFocusY: try container.decode(Double.self, forKey: .cameraFocusY),
                top: try container.decode(StyleBoxPlan.self, forKey: .top)
            )
        case "card":
            self = .card(
                camera: try container.decode(StyleBoxPlan.self, forKey: .camera),
                cameraTop: try container.decode(Double.self, forKey: .cameraTop),
                cornerRadius: try container.decode(Double.self, forKey: .cornerRadius),
                popOut: try container.decode(Bool.self, forKey: .popOut),
                visual: try container.decode(StyleBoxPlan.self, forKey: .visual)
            )
        case "boxes":
            self = .boxes(try StyleBoxesPlan(from: decoder))
        case let other:
            throw DecodingError.dataCorruptedError(
                forKey: .kind, in: container, debugDescription: "Unknown layout '\(other)'."
            )
        }
    }
}
