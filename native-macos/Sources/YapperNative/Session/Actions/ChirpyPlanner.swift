import Foundation

@MainActor
extension EditorSession {
    /// Snapshot the app's state and discover actions from the same registry
    /// used by controls. File paths and credentials never enter model context.
    func chirpyContext() async throws -> [String: ActionJSON] {
        var maskOverlays: [ActionJSON] = []
        for overlay in overlays where media(for: overlay)?.generated?.revealSourceMediaID != nil {
            guard let media = media(for: overlay) else { continue }
            let regions = try await revealRegions(for: media)
            maskOverlays.append(.object([
                "overlayID": .string(overlay.id.uuidString), "name": .string(media.name),
                "regions": .array(try regions.filter(\.hasMask).map { region in
                    .object(["id": .string(region.id), "label": .string(region.label),
                        "rect": try .encoding(ActionRect(x: region.box.minX, y: region.box.minY, width: region.box.width, height: region.box.height)),
                        "red": .number(region.background.red), "green": .number(region.background.green), "blue": .number(region.background.blue),
                        "opacityKeys": try .encoding(region.opacityKeys), "sourceCueTime": try .encoding(region.cueTime)])
                })
            ]))
        }
        let selectedClips = timelineSelection.compactMap { item -> UUID? in
            if case let .clip(id) = item { return id }; return nil
        }
        return [
            "projectID": .string(project.id.uuidString), "sessionID": .string(actionSessionID.uuidString),
            "revision": .number(Double(actionRevision)), "name": .string(project.name),
            "playhead": .number(currentTime), "duration": .number(duration),
            "selectedClipIDs": try .encoding(selectedClips), "selectedCaptionIDs": try .encoding(Array(selectedCaptionIDs)),
            "selectedOverlayIDs": try .encoding(Array(selectedOverlayIDs)),
            "selectedOverlayID": selectedOverlayID.map { .string($0.uuidString) } ?? .null,
            "clips": try .encoding(project.clips),
            "captionsVisible": .bool(project.captionsEnabled == true),
            "captionStyle": try .encoding(project.captionStyleOrDefault),
            "textLayers": try .encoding(project.textLayers ?? []),
            "backdrop": .string(project.resolvedBackdrop.hex),
            "aspectRatio": .string(project.selectedAspectRatio.rawValue),
            "visualFilter": try .encoding(project.resolvedVisualFilter),
            "videoTrackHidden": .bool(project.isVideoTrackHidden), "videoTrackMuted": .bool(project.isVideoTrackMuted),
            "canUndo": .bool(canUndo), "canRedo": .bool(canRedo),
            "videoTrackVolume": .number(project.resolvedVideoTrackVolume),
            "speechAvailable": .bool(!TimelineCue.words(in: project).isEmpty),
            "layoutSpans": .array(project.layoutSpanContext),
            "media": .array(project.media.map { media in .object(["id": .string(media.id.uuidString), "name": .string(media.name),
                "duration": .number(media.duration), "width": .number(Double(media.width)), "height": .number(Double(media.height)),
                "kind": .string(media.isScene ? "scene" : media.isImage ? "image" : "video"),
                "onMainTrack": .bool(project.clips.contains { $0.mediaID == media.id }),
                "usedAsOverlay": .bool((project.overlays ?? []).contains { $0.mediaID == media.id }),
                // Says a picture is a library background, and which, so "make
                // the background darker" finds its clip and knows what it is.
                "libraryBackground": media.backgroundID.map(ActionJSON.string) ?? .null]) }),
            "selectedOverlayImage": await overlayVisualReference(),
            "overlays": try .encoding(overlays), "masks": .array(maskOverlays),
            "hostedBlocks": try .encoding(project.placedHostedBlocks.map(PlacedHostedBlockContext.init)),
            "animationEvents": try .encoding(try await animationEvents()),
            "sounds": .array((project.audioLayers ?? []).map { .object(["id": .string($0.id.uuidString),
                "name": .string($0.name), "time": .number($0.timelineStart), "volume": .number($0.volume),
                "muted": .bool($0.isMuted),
                "duration": .number($0.duration), "sourceStart": .number($0.sourceStart),
                "sourceDuration": .number($0.sourceDuration ?? $0.sourceEnd), "playbackRate": .number($0.resolvedPlaybackRate),
                "effectID": $0.builtInID.map(ActionJSON.string) ?? .null]) }),
            "savedAudioLibrary": .array(AudioLibraryStore.shared.items.filter { AudioLibraryStore.shared.ownsAvailable($0) }.prefix(500).map {
                .object(["id": .string($0.id.uuidString), "name": .string($0.name), "duration": .number($0.duration)])
            }),
            "soundLibrary": .array(SoundEffectDescriptor.library.map { .object(["id": .string($0.id), "name": .string($0.name)]) }),
            "timelineItems": .array(try timelineItemsForContext()),
            "transcript": .array(project.chirpyTranscript()),
            "recentResults": try .encoding(conversation.results.suffix(16)),
            "activeOperation": .bool(activeOperation != nil),
            "projectLibrary": .array(await projectLibraryForContext()),
            "dictionary": .array(dictionaryEntries.prefix(TranscriptionDictionary.maximumEntries).map {
                .object(["term": .string($0.term), "aliases": .array($0.aliases.map(ActionJSON.string))])
            })
        ]
    }

    /// The newest projects with the IDs the app.projects actions take. Names
    /// only: other projects' contents never enter this project's context.
    private func projectLibraryForContext() async -> [ActionJSON] {
        let listings = (try? await library.listings()) ?? []
        return listings.prefix(50).map { listing in
            .object(["id": .string(listing.summary.id.uuidString), "name": .string(listing.summary.name),
                     "updatedAt": .string(listing.summary.updatedAt.ISO8601Format()),
                     "open": .bool(isOpen(listing))])
        }
    }

    /// Every item on the timeline with its kind and timeline span, in play
    /// order, so a request like "delete the third clip" resolves to an ID.
    /// Captions appear only here: the stored cards add word ID lists the
    /// planner never needs, so only their lock and restyling come along.
    private func timelineItemsForContext() throws -> [ActionJSON] {
        var items: [(start: Double, json: ActionJSON)] = []
        for clip in project.clips {
            let start = project.timelineStart(for: clip.id) ?? 0
            items.append((start, .object(["id": .string(clip.id.uuidString), "kind": .string("clip"),
                "start": .number(start), "end": .number(start + clip.duration), "locked": .bool(clip.locked),
                "media": .string(project.media(for: clip)?.name ?? ""),
                "libraryBackground": project.media(for: clip)?.backgroundID.map(ActionJSON.string) ?? .null])))
        }
        let captions = Dictionary(project.storedCaptions.map { ($0.id, $0) }, uniquingKeysWith: { first, _ in first })
        for cue in project.captionCues {
            var item: [String: ActionJSON] = ["id": .string(cue.id.uuidString), "kind": .string("caption"),
                "start": .number(cue.timelineStart), "end": .number(cue.timelineEnd), "text": .string(String(cue.text.prefix(80)))]
            if let caption = captions[cue.id] {
                if caption.locked { item["locked"] = .bool(true) }
                if caption.hasStyleOverrides { item["styleOverrides"] = try .encoding(caption.overrides) }
            }
            items.append((cue.timelineStart, .object(item)))
        }
        for layer in project.textLayers ?? [] {
            items.append((layer.timelineStart, .object(["id": .string(layer.id.uuidString), "kind": .string("text"),
                "start": .number(layer.timelineStart), "end": .number(layer.timelineStart + layer.duration), "text": .string(String(layer.text.prefix(80)))])))
        }
        for overlay in overlays {
            items.append((overlay.timelineStart, .object(["id": .string(overlay.id.uuidString), "kind": .string("overlay"),
                "start": .number(overlay.timelineStart), "end": .number(overlay.timelineStart + overlay.duration), "media": .string(media(for: overlay)?.name ?? "")])))
        }
        for layer in project.audioLayers ?? [] {
            items.append((layer.timelineStart, .object(["id": .string(layer.id.uuidString), "kind": .string("sound"),
                "start": .number(layer.timelineStart), "end": .number(layer.timelineStart + layer.duration), "name": .string(layer.name)])))
        }
        return items.sorted { $0.start < $1.start }.prefix(2000).map(\.json)
    }

    func runContextualAssistant(_ text: String) async {
        conversation.attach(projectID: project.id, root: projectNavigation.currentPackage?.url)
        conversation.ask(text)
        if let busy = activeOperation {
            conversation.answer(.chirpy(busy.operation.waitMessage + " Then ask again.", tone: .trouble)); return
        }
        let projectID = project.id, revision = actionRevision, executionID = UUID()
        do {
            try Task.checkCancellation()
            var context = try await chirpyContext()
            let recipes = RecipeContext.named(
                in: conversation.messages.filter { $0.author == .you }.map(\.text),
                catalog: StyleTemplateCatalog.bundled
            )
            if !recipes.isEmpty { context["recipes"] = try .encoding(recipes) }
            // "This part", said from the Styles tab, is the look on screen.
            if let span = focusedLayoutSpan { context["focusedLayoutSpanID"] = .string(span.id.uuidString) }
            // Where the face and the free space are at the moment a block goes on.
            let frames = await chirpyMomentFrames(for: text)
            if frames != .null { context["momentFrames"] = frames }
            try Task.checkCancellation()
            guard project.id == projectID, actionRevision == revision else {
                throw AppActionError("The project changed while I was reading it. Ask again using its current state.")
            }
            let payload: [String: ActionJSON] = [
                "protocolVersion": .number(1), "executionID": .string(executionID.uuidString),
                "projectID": .string(projectID.uuidString), "sessionID": .string(actionSessionID.uuidString),
                "revision": .number(Double(revision)), "context": .object(context),
                "catalog": try .encoding(appActions.planningDescriptors),
                "messages": .array(conversation.messages.map { .object([
                    "role": .string($0.author == .you ? "user" : "assistant"),
                    "content": .string(($0.text + ($0.notes.isEmpty ? "" : "\n" + $0.notes.joined(separator: "\n"))).prefixString(6000))
                ]) })
            ]
            setStatus("Chirpy is reading the current edit…")
            let reply = try await (chirpyPlanner ?? ChirpyPlanningService.plan)(payload)
            try ActionSchema.validate(try .encoding(reply), against: ActionSchema.definition("ChirpyPlanReply"))
            try Task.checkCancellation()
            guard project.id == projectID, actionRevision == revision else {
                throw AppActionError("The project changed while I was planning. Ask again using its current state.")
            }
            guard !reply.actions.isEmpty else {
                conversation.answer(.chirpy(reply.message)); return
            }
            try conversation.begin(executionID)
            pendingStyleOffer = nil
            // Text past a field's limit is cut to fit, so the block lands and
            // the look can reword it, instead of the whole turn failing.
            let fitted = fitFieldLengths(reply.actions)
            var receipts = await appActions.executeBatch(fitted.calls, projectID: projectID, revision: revision, in: self)
            let offer = pendingStyleOffer
            var look = ChirpyLookOutcome(receipts: receipts)
            if chirpyLooksBeforeLanding, receipts.allSatisfy({ $0.status == .applied || $0.status == .unchanged }) {
                // Blocks are looked at in the frame before Chirpy says it is done.
                look = await lookBeforeLanding(calls: fitted.calls, receipts: receipts, cut: fitted.cut,
                                               request: text, executionID: executionID)
                receipts = look.receipts
            }
            if !look.reviewed { look.notes += cutNotes(fitted.cut, calls: fitted.calls) }
            pendingStyleOffer = nil
            try conversation.finish(receipts, invocationID: executionID)
            let succeeded = receipts.allSatisfy { $0.status == .applied || $0.status == .unchanged }
            if receipts.isEmpty {
                // Everything the plan placed failed the look and was taken out.
                conversation.answer(.chirpy("I couldn’t place that so it looks right.", notes: look.dropped, tone: .trouble))
                return
            }
            // Only execution receipts can announce success. A model's planned
            // changes are never presented as changes that actually happened.
            let messages = receipts.map(\.message)
            conversation.answer(.chirpy(succeeded ? ChirpyReceiptSummary.success(messages) : "I couldn’t complete that edit.",
                notes: succeeded ? look.notes + look.dropped : ChirpyReceiptSummary.troubleNotes(messages),
                tone: succeeded ? (look.dropped.isEmpty ? .done : .trouble) : .trouble,
                offer: succeeded && look.dropped.isEmpty ? offer : nil))
        } catch {
            if project.id == projectID {
                conversation.answer(.chirpy((error is CancellationError || Task.isCancelled) ? "Request canceled." : error.localizedDescription, tone: .trouble))
            }
        }
    }
}

private extension String {
    func prefixString(_ count: Int) -> String { String(prefix(count)) }
}

enum ChirpyPlanningService {
    /// A plan the server could not produce (502) is asked for once more before
    /// the creator hears about it: about one plan in four failed first time and
    /// went through when the same words were sent again. Nothing is charged
    /// for a plan that failed, and the execution ID keeps a retry from being
    /// charged twice.
    static let attempts = 2

    static func plan(_ body: [String: ActionJSON]) async throws -> ChirpyPlanReply {
        let payload = try ChirpyRequestBudget.encode(body)
        var attempt = 0
        while true {
            attempt += 1
            var request = await YapperAPI.authenticatedRequest(url: YapperAPI.url(path: "api/chirpy/plan"))
            request.httpMethod = "POST"
            request.timeoutInterval = 55
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
            request.httpBody = payload
            let (data, response) = try await URLSession.shared.data(for: request)
            guard let http = response as? HTTPURLResponse else { throw AppActionError("Chirpy returned no response.") }
            if http.statusCode == 502, attempt < attempts {
                try Task.checkCancellation()
                continue
            }
            return try reply(status: http.statusCode, data: data)
        }
    }

    private static func reply(status: Int, data: Data) throws -> ChirpyPlanReply {
        guard (200..<300).contains(status) else { throw YapperAPI.failure(status: status, body: data, action: "Planning the edit") }
        guard data.count <= 64 * 1024 else { throw AppActionError("Chirpy’s response was too large.") }
        return try JSONDecoder().decode(ChirpyPlanReply.self, from: data)
    }
}
