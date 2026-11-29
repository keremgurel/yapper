import Foundation

/// What fills a laid-out stretch behind and around its boxes.
extension AppActionRegistry {
    func registerStyleBackground() {
        register(StyleBackgroundInput.self, availability: Self.needsLayoutSpan) { session, input in
            guard let span = session.project.layoutSpan(input.spanID) else { throw AppActionError("That laid-out stretch no longer exists.") }
            let color = try input.color.map(StudioColor.parsing)
            let background: LayoutSpanBackground?
            switch input.kind {
            case .project:
                background = nil
            case .grid:
                background = LayoutSpanBackground(kind: .grid, color: color)
            case .color:
                guard let color else { throw AppActionError("Send color with kind color, for example #101828.") }
                background = .flat(color)
            case .blurredTake:
                background = .blurredTake
            case .gradient:
                guard let id = input.gradientID, let gradient = GradientCatalog.background(id: id) else {
                    throw AppActionError("Send gradientID with kind gradient, for example midnight.")
                }
                background = .gradient(gradient)
            case .image:
                guard let id = input.mediaID else { throw AppActionError("Send mediaID with kind image.") }
                guard let media = session.project.media.first(where: { $0.id == id }) else {
                    throw AppActionError("That media is not in this project. Import it first.")
                }
                guard media.isImage else { throw AppActionError("\(media.name) is not a picture. Choose an image for the background.") }
                background = .image(id)
            }
            let before = session.project.backgroundLabel(span.background)
            session.updateProject { $0.setSpanBackground(span.id, background) }
            let after = session.project.backgroundLabel(background)
            return AppActionMutation(
                message: before == after && span.background == background ? "The background already looks like that." : "Background · \(after)",
                changes: span.background == background ? [] : [.init(targetID: span.id, property: "background", before: before, after: after)]
            )
        }
    }
}

extension StudioColor {
    /// A colour sent to an action, or an error that says what to send.
    static func parsing(_ hex: String) throws -> StudioColor {
        guard let color = StudioColor(hex: hex) else {
            throw AppActionError("\(hex) is not a colour. Send a hex colour like #101828.")
        }
        return color
    }
}
