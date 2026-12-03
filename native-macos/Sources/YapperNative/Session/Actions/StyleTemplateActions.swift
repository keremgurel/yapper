import Foundation

/// Style library templates: offering them and laying one over a stretch of
/// the video, plus the actions on a laid-out stretch as a whole. The boxes
/// inside one are the editor.layout actions. Everything else a template sets
/// (caption style, backdrop) is an ordinary project value with its own
/// action, so those are not repeated here.
extension AppActionRegistry {
    func registerStyleTemplateActions() {
        registerStyleOffer()
        registerStyleApply()
        registerStyleBackground()
        registerStyleTiming()
        registerStyleRemove()
        registerLayoutCreate()
        registerLayoutTake()
        registerLayoutLayers()
    }

    private func registerStyleOffer() {
        register(StyleOfferInput.self, availability: { session in
            session.project.clips.isEmpty ? .init(reason: "Add a clip to the main track first.") : .available
        }) { session, input in
            let catalog = StyleTemplateCatalog.bundled
            let wanted = input.templateIDs ?? catalog.templates.map(\.id)
            let plans = wanted.compactMap(catalog.template)
            guard !plans.isEmpty else {
                throw AppActionError("None of those templates exist. Choose from: \(catalog.templates.map(\.id).joined(separator: ", ")).")
            }
            let ranges = try StyleRange.resolve(at: input.at, until: input.until, project: session.project, playhead: session.currentTime)
            let extent = session.project.timelineExtent(of: ranges)
            let offer = StyleOffer(at: input.at, until: input.until, start: extent.lowerBound, end: extent.upperBound,
                                   templateIDs: plans.map(\.id))
            session.pendingStyleOffer = offer
            let choices = plans.map { "\($0.name) (\($0.id))" }.joined(separator: ", ")
            return AppActionMutation(message: "Pick a look for \(StyleOfferLabel.range(offer)): \(choices).")
        }
    }

    private func registerStyleApply() {
        register(StyleApplyInput.self, availability: { session in
            session.project.clips.isEmpty ? .init(reason: "Add a clip to the main track before applying a template.") : .available
        }) { session, input in
            let catalog = StyleTemplateCatalog.bundled
            guard let base = catalog.template(input.templateID) else {
                throw AppActionError("There is no template called \(input.templateID). Choose one of: \(catalog.templates.map(\.id).joined(separator: ", ")).")
            }
            let asked = Dictionary((input.settings ?? []).map { ($0.option, $0.value) }) { _, last in last }
            let settings = try base.settings(asked)
            let plan = base.with(settings: settings)
            let changed = settings.filter { base.defaultSettings[$0.key] != $0.value }
            let ranges = try StyleRange.resolve(at: input.at, until: input.until, project: session.project, playhead: session.currentTime)
            guard !ranges.isEmpty else { throw AppActionError("There is no recorded take on the main track to lay out.") }
            let topMedia = try input.topMediaID.map { try session.layoutMedia($0) }
            if let captions = plan.captions { _ = try TextStylePatch(captions.style) }

            // Read before the old styles go: swapping a look keeps the
            // clips that were put in it.
            let carried = session.project.layoutMedia(replacedBy: ranges)
            // Re-laying the same look to flip a switch keeps the background
            // the creator chose for it, unless the switch is the backdrop.
            let keptBackgrounds = asked["backdrop"] == nil
                ? session.project.backgrounds(keptBy: plan.id, over: ranges)
                : ranges.map { _ in nil }
            var placed: [LayoutSpan] = []
            session.updateProject { project in
                placed = project.applyStyleTemplate(plan, over: ranges)
                for (span, kept) in zip(placed, keptBackgrounds) {
                    if let kept { project.setSpanBackground(span.id, kept) }
                }
                guard !changed.isEmpty else { return }
                for span in placed {
                    project.editLayout(span.id) { $0.templateSettings = changed }
                }
            }
            if let topMedia, let first = placed.first, let box = session.firstPictureBox(of: first.id) {
                session.placeLayoutMedia(topMedia, in: first.id, layerID: box)
            } else {
                for (span, mediaIDs) in zip(placed, carried) {
                    session.carryLayoutMedia(mediaIDs, into: span.id)
                }
            }
            let changes = placed.map { AppActionChange(targetID: $0.id, property: "layout", before: "full frame", after: plan.id) }
                + [AppActionChange(targetID: session.project.id, property: "style", before: "", after: plan.id)]
            let gaps = plan.unsupported.isEmpty ? "" : " · " + plan.unsupported.joined(separator: " ")
            let switched = (plan.options ?? []).compactMap { option -> String? in
                guard let value = changed[option.id] else { return nil }
                return option.choices.first { $0.value == value }.map { "\(option.label.lowercased()): \($0.label.lowercased())" }
            }
            let detail = switched.isEmpty ? "" : " (\(switched.joined(separator: ", ")))"
            return AppActionMutation(message: "\(plan.name)\(detail) applied\(gaps)", changes: changes)
        }
    }
}
