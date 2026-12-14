import Foundation

@MainActor
extension EditorSession {
    /// Chirpy v2: one turn of the agent loop. The server runs the model and
    /// answers reads itself; the Mac runs what only it can (act: edits through
    /// the action registry; look: stills of the result) and posts the results
    /// as the next step, until the server sends the final message. The answer
    /// comes from the server, which writes it from these receipts.
    func runChirpyTurn(_ text: String) async {
        conversation.attach(projectID: project.id, root: projectNavigation.currentPackage?.url)
        conversation.ask(text)
        if let busy = activeOperation {
            conversation.answer(.chirpy(busy.operation.waitMessage + " Then ask again.", tone: .trouble)); return
        }
        let projectID = project.id, executionID = UUID()
        var step = 0
        var results: [ActionJSON] = []
        var receipts: [AppActionResult] = []
        var offer: StyleOffer?
        pendingStyleOffer = nil
        setStatus("Chirpy is reading the current edit…")
        do {
            let messages = turnMessages()
            let catalog = try ActionJSON.encoding(appActions.planningDescriptors)
            for _ in 0..<Self.turnStepLimit {
                try Task.checkCancellation()
                guard project.id == projectID else { throw AppActionError("The project was closed during the turn.") }
                var body: [String: ActionJSON] = [
                    "protocolVersion": .number(2), "executionID": .string(executionID.uuidString),
                    "projectID": .string(projectID.uuidString), "sessionID": .string(actionSessionID.uuidString),
                    "revision": .number(Double(actionRevision)), "step": .number(Double(step)),
                    "context": .object(try await chirpyTurnContext()), "catalog": catalog,
                ]
                if step == 0 { body["messages"] = messages }
                if !results.isEmpty { body["results"] = .array(results) }
                let reply = try await (chirpyTurnPoster ?? ChirpyTurnService.post)(body)
                if reply.status == .done {
                    answerTurn(reply, receipts: receipts, offer: offer); return
                }
                if let progress = reply.progress { setStatus(progress) }
                results = []
                var revision = ChirpyTurnRevision(step: actionRevision, current: actionRevision)
                for call in reply.calls {
                    try Task.checkCancellation()
                    switch call {
                    case let .act(id, actions, invocationIDs, callRevision):
                        let result = await runTurnAct(id: id, actions: actions, invocationIDs: invocationIDs,
                                                      revision: callRevision, projectID: projectID, turnRevision: &revision)
                        receipts += conversation.results.filter { invocationIDs.contains($0.invocationID) }
                        if let made = pendingStyleOffer { offer = made; pendingStyleOffer = nil }
                        results.append(result)
                    case let .look(id, times, overlayID):
                        results.append(await runTurnLook(id: id, at: times, overlayID: overlayID))
                    }
                }
                step = reply.step
            }
            throw AppActionError("Chirpy took too many steps and stopped.")
        } catch {
            guard project.id == projectID else { return }
            let canceled = error is CancellationError || Task.isCancelled
            let applied = receipts.filter { $0.status == .applied }.map(\.message)
            let lead = canceled ? "Stopped." : error.localizedDescription
            let text = applied.isEmpty ? lead : "\(lead) \(ChirpyReceiptSummary.success(applied))"
            conversation.answer(.chirpy(text, tone: .trouble))
        }
    }

    /// The conversation as the server wants it on step 0, latest last.
    private func turnMessages() -> ActionJSON {
        .array(conversation.messages.suffix(20).map { message in
            let notes = message.notes.isEmpty ? "" : "\n" + message.notes.joined(separator: "\n")
            return .object([
                "role": .string(message.author == .you ? "user" : "assistant"),
                "content": .string(String((message.text + notes).prefix(6000))),
            ])
        })
    }

    private func answerTurn(_ reply: ChirpyTurnReply, receipts: [AppActionResult], offer: StyleOffer?) {
        let refused = receipts.filter { $0.status != .applied && $0.status != .unchanged }.map(\.message)
        let tone: AssistantMessage.Tone = reply.tone == .trouble ? .trouble : .done
        conversation.answer(.chirpy(
            reply.message ?? "Done.",
            notes: tone == .trouble ? ChirpyReceiptSummary.troubleNotes(refused) : [],
            tone: tone,
            offer: tone == .done ? offer : nil
        ))
        if receipts.contains(where: { $0.status == .applied }) { setStatus("Chirpy edit saved · ⌘Z to undo") }
    }

    /// The server ends a turn long before this; it only stops a runaway client.
    static let turnStepLimit = 40
}
