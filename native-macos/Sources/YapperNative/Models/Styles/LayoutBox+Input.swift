import Foundation

extension LayoutBox {
    /// This box with whatever an action sent changed, and the rest kept.
    func merging(_ input: LayoutBoxInput?) -> LayoutBox {
        guard let input else { return self }
        var box = self
        box.frame = OverlayBox(
            x: input.x ?? frame.x,
            y: input.y ?? frame.y,
            width: input.width ?? frame.width,
            height: input.height ?? frame.height
        )
        if let fit = input.fit { box.fit = fit == .fit ? .fit : .fill }
        if let zoom = input.zoom { box.zoom = zoom }
        if let x = input.focusX { box.focusX = x }
        if let y = input.focusY { box.focusY = y }
        if let radius = input.cornerRadius { box.cornerRadius = radius }
        return box.clamped
    }

    /// How a box reads in a receipt and in Chirpy's context.
    var label: String {
        String(
            format: "x %.2f y %.2f w %.2f h %.2f, %@, zoom %.2f, focus %.2f %.2f, corners %.3f",
            frame.x, frame.y, frame.width, frame.height, fit.rawValue, zoom, focusX, focusY, cornerRadius
        )
    }
}

extension LayoutBoxInput {
    var isEmpty: Bool {
        x == nil && y == nil && width == nil && height == nil && fit == nil
            && zoom == nil && focusX == nil && focusY == nil && cornerRadius == nil
    }
}
