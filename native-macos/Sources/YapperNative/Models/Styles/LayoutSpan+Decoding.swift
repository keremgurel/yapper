import Foundation

/// Reads a span saved by any version. Spans saved before November 30, 2026
/// described a split with template-specific fields (a camera region, a seam
/// inset, a card's headroom, one top slot); those become a take box and one
/// layer, so a project opened in this version looks the way it did.
extension LayoutSpan {
    init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        id = try container.decodeIfPresent(UUID.self, forKey: .id) ?? UUID()
        templateID = try container.decodeIfPresent(String.self, forKey: .templateID) ?? ""
        templateSettings = try container.decodeIfPresent([String: String].self, forKey: .templateSettings)
        mediaID = try container.decode(UUID.self, forKey: .mediaID)
        sourceStart = try container.decode(Double.self, forKey: .sourceStart)
        sourceEnd = try container.decode(Double.self, forKey: .sourceEnd)
        popOut = try container.decodeIfPresent(Bool.self, forKey: .popOut)
        captionY = try container.decodeIfPresent(Double.self, forKey: .captionY)
        background = try container.decodeIfPresent(LayoutSpanBackground.self, forKey: .background)
        if let take = try container.decodeIfPresent(LayoutBox.self, forKey: .take) {
            self.take = take.clamped
            layers = try container.decodeIfPresent([LayoutLayer].self, forKey: .layers) ?? []
        } else {
            let legacy = try LegacyLayoutSpan(from: decoder)
            take = legacy.take
            layers = legacy.layers
        }
    }
}

/// The fields a span had before layouts were boxes.
private struct LegacyLayoutSpan: Decodable {
    struct Region: Decodable { var x, y, width, height: Double }
    struct Frame: Decodable { var zoom: Double?; var focusX: Double?; var focusY: Double? }

    var region: Region
    var cameraZoom: Double?
    var cameraFocusY: Double?
    var visualInset: Double?
    var topOverlayID: UUID?
    var cameraTop: Double?
    var cornerRadius: Double?
    var visualBox: OverlayBox?
    var topColor: StudioColor?
    var topFrame: Frame?

    /// Old projects were all portrait; the conversion only needs to be close.
    private static let frameAspect = 9.0 / 16.0

    var take: LayoutBox {
        var box = LayoutBox(frame: OverlayBox(x: region.x, y: region.y, width: region.width, height: region.height))
        box.zoom = cameraZoom ?? 1
        box.focusY = cameraFocusY ?? 0.5
        box.cornerRadius = cornerRadius ?? 0
        if let cameraTop {
            // A card placed the take by its headroom. With a portrait take the
            // picture is as tall as the wider of the card's width and height;
            // the headroom is how far its top sits from the card's.
            let drawnHeight = max(region.width, region.height)
            let excess = drawnHeight - region.height
            box.focusY = excess > 0.001 ? min(1, max(0, -cameraTop / excess)) : 0.5
        }
        return box.clamped
    }

    var layers: [LayoutLayer] {
        let frame: OverlayBox
        if let visualBox {
            frame = visualBox
        } else if region.y > 0.05 {
            let insetX = visualInset ?? 0
            let insetY = insetX * Self.frameAspect
            frame = OverlayBox(x: insetX, y: insetY, width: max(0.1, 1 - insetX * 2), height: max(0.05, region.y - insetY * 2))
        } else {
            return []
        }
        var box = LayoutBox(frame: frame, fit: visualBox == nil ? .fill : .fit)
        box.zoom = topFrame?.zoom ?? 1
        box.focusX = topFrame?.focusX ?? 0.5
        box.focusY = topFrame?.focusY ?? 0.5
        if visualBox != nil { box.cornerRadius = 0.018 }
        let content: LayoutLayer.Content
        if let topOverlayID {
            content = .media(overlayID: topOverlayID)
        } else if let topColor {
            content = .color(topColor)
        } else {
            content = .empty
        }
        return [LayoutLayer(box: box.clamped, content: content)]
    }
}
