import Foundation

/// The boxes around the take: adding one, changing it, taking it out.
extension AppActionRegistry {
    func registerLayoutLayers() {
        registerLayoutAddLayer()
        registerLayoutSetLayer()
        registerLayoutRemoveLayer()
    }

    private func registerLayoutAddLayer() {
        register(LayoutAddLayerInput.self, availability: Self.needsLayoutSpan) { session, input in
            guard let span = session.project.layoutSpan(input.spanID) else { throw AppActionError("That laid-out stretch no longer exists.") }
            guard input.mediaID == nil || input.color == nil else { throw AppActionError("Send mediaID or color, not both.") }
            let media = try input.mediaID.map { try session.layoutMedia($0) }
            let color = try input.color.map(StudioColor.parsing)
            let start = LayoutBox(frame: OverlayBox(x: 0.1, y: 0.1, width: 0.8, height: 0.4))
            var layer = LayoutLayer(box: start.merging(input.box), behindTake: input.behindTake == true ? true : nil)
            if let color { layer.content = .color(color) }
            session.updateProject { $0.editLayout(span.id) { $0.layers.append(layer) } }
            if let media {
                session.placeLayoutMedia(media, in: span.id, layerID: layer.id)
                if input.box.fit == nil { session.showWholePictureIfCropped(media, spanID: span.id, layerID: layer.id) }
            }
            let added = session.project.layoutSpan(span.id)?.layer(layer.id) ?? layer
            let holds = session.project.contentLabel(added)
            // Words for the person, numbers for Chirpy: the message is what
            // the status line shows, and the changes carry the box's id and
            // where it sits.
            return AppActionMutation(
                message: (media == nil && color == nil ? "Box added" : "Box added with \(holds)") + " · ⌘Z to undo",
                changes: [
                    .init(targetID: layer.id, property: "layer", before: "", after: holds),
                    .init(targetID: layer.id, property: "box", before: "", after: added.box.label),
                ]
            )
        }
    }

    private func registerLayoutSetLayer() {
        register(LayoutSetLayerInput.self, availability: Self.needsLayoutSpan) { session, input in
            guard let span = session.project.layoutSpan(input.spanID) else { throw AppActionError("That laid-out stretch no longer exists.") }
            guard let layer = span.layer(input.layerID) else { throw AppActionError("That box is not in this layout. Read its layers in layoutSpans.") }
            let fills = [input.mediaID != nil, input.color != nil, input.empty == true].filter { $0 }.count
            guard fills <= 1 else { throw AppActionError("Send one of mediaID, color or empty, not several.") }
            guard fills == 1 || input.box.map({ !$0.isEmpty }) == true || input.behindTake != nil else {
                throw AppActionError("Send box, mediaID, color, empty or behindTake.")
            }
            let media = try input.mediaID.map { try session.layoutMedia($0) }
            let color = try input.color.map(StudioColor.parsing)
            let beforeHolds = session.project.contentLabel(layer)

            session.updateProject { project in
                project.editLayout(span.id) { span in
                    guard let index = span.layers.firstIndex(where: { $0.id == layer.id }) else { return }
                    span.layers[index].box = span.layers[index].box.merging(input.box)
                    if let behind = input.behindTake { span.layers[index].behindTake = behind ? true : nil }
                    if let color { span.layers[index].content = .color(color) }
                    if input.empty == true { span.layers[index].content = .empty }
                }
            }
            if let media {
                session.placeLayoutMedia(media, in: span.id, layerID: layer.id)
                // Only when the box was waiting for its first picture and
                // nobody said how it should sit.
                if layer.content == .empty, input.box?.fit == nil {
                    session.showWholePictureIfCropped(media, spanID: span.id, layerID: layer.id)
                }
            }

            guard let after = session.project.layoutSpan(span.id)?.layer(layer.id) else {
                throw AppActionError("That box no longer exists.")
            }
            var changes: [AppActionChange] = []
            let afterHolds = session.project.contentLabel(after)
            if afterHolds != beforeHolds {
                changes.append(.init(targetID: layer.id, property: "content", before: beforeHolds, after: afterHolds))
            }
            if after.box != layer.box {
                changes.append(.init(targetID: layer.id, property: "box", before: layer.box.label, after: after.box.label))
            }
            if after.isBehindTake != layer.isBehindTake {
                changes.append(.init(targetID: layer.id, property: "behindTake", before: String(layer.isBehindTake), after: String(after.isBehindTake)))
            }
            let message: String
            if changes.isEmpty {
                message = "That box already looks like that."
            } else if afterHolds != beforeHolds {
                switch after.content {
                case .empty: message = "Box emptied · ⌘Z to undo"
                case .color: message = "Box is \(afterHolds) now · ⌘Z to undo"
                case .media: message = "\(afterHolds) is in the box\(after.box.fit == .fit ? ", shown whole" : "") · ⌘Z to undo"
                }
            } else if after.isBehindTake != layer.isBehindTake {
                message = (after.isBehindTake ? "Box is behind you now" : "Box is in front of you now") + " · ⌘Z to undo"
            } else {
                message = "Box changed · ⌘Z to undo"
            }
            return AppActionMutation(message: message, changes: changes)
        }
    }

    private func registerLayoutRemoveLayer() {
        register(LayoutRemoveLayerInput.self, availability: Self.needsLayoutSpan) { session, input in
            guard let span = session.project.layoutSpan(input.spanID) else { throw AppActionError("That laid-out stretch no longer exists.") }
            guard let layer = span.layer(input.layerID) else { throw AppActionError("That box is not in this layout.") }
            let holds = session.project.contentLabel(layer)
            session.updateProject { $0.editLayout(span.id) { $0.layers.removeAll { $0.id == layer.id } } }
            return AppActionMutation(
                message: "Box removed · ⌘Z to undo",
                changes: [.init(targetID: layer.id, property: "layer", before: holds, after: "")]
            )
        }
    }
}
