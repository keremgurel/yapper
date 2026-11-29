import Foundation

/// What fills a laid-out stretch outside the camera: its top slot (a picture,
/// a colour or nothing, cropped and panned) and its background.
extension AppActionRegistry {
    func registerStyleTopVisual() {
        register(StyleTopVisualInput.self, availability: Self.needsLayoutSpan) { session, input in
            guard let span = session.project.layoutSpan(input.spanID), session.project.topBox(of: span) != nil else {
                throw AppActionError("That stretch has no top area. Lay a split over it first.")
            }
            let fills = [input.mediaID != nil, input.color != nil, input.empty == true].filter { $0 }.count
            let reframes = input.zoom != nil || input.focusX != nil || input.focusY != nil
            guard fills <= 1 else { throw AppActionError("Send one of mediaID, color or empty, not several.") }
            guard fills == 1 || reframes else { throw AppActionError("Include mediaID, color, empty, zoom, focusX or focusY.") }
            let color = try input.color.map(StudioColor.parsing)
            let media = try input.mediaID.map { try session.styleTopMedia($0) }
            let before = session.project.topSlotLabel(span)

            if let media {
                session.placeStyleTopVisual(media, in: span.id)
            } else if let color {
                session.updateProject { $0.setTopColor(span.id, color) }
            } else if input.empty == true {
                session.updateProject { $0.clearTopSlot(span.id) }
            }
            if reframes, let current = session.project.layoutSpan(span.id) {
                var frame = current.topFrame ?? .centred
                if let zoom = input.zoom { frame.zoom = zoom }
                if let x = input.focusX { frame.focusX = x }
                if let y = input.focusY { frame.focusY = y }
                session.updateProject { $0.setTopFrame(span.id, frame) }
            }

            guard let after = session.project.layoutSpan(span.id) else { throw AppActionError("That laid-out stretch no longer exists.") }
            var changes: [AppActionChange] = []
            let afterLabel = session.project.topSlotLabel(after)
            if afterLabel != before {
                changes.append(.init(targetID: span.id, property: "topVisual", before: before, after: afterLabel))
            }
            if after.topFrame != span.topFrame {
                changes.append(.init(targetID: span.id, property: "topFrame",
                                     before: (span.topFrame ?? .centred).label, after: (after.topFrame ?? .centred).label))
            }
            return AppActionMutation(
                message: changes.isEmpty ? "The top slot already looks like that." : "Top slot · \(afterLabel)",
                changes: changes
            )
        }
    }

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

    static func needsLayoutSpan(_ session: EditorSession) -> AppActionAvailability {
        session.project.resolvedLayoutSpans.isEmpty ? .init(reason: "Lay a split over part of the video first.") : .available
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
