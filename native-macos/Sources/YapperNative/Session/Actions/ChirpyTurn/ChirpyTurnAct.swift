import Foundation

/// The project revision a turn's acts may edit. An act carries the revision
/// the model read; the turn's own earlier edits move the project on, so the
/// Mac accepts an act when the project is where this turn last left it and
/// refuses it when anything else changed it in between.
struct ChirpyTurnRevision {
    /// The revision the server saw in the step that asked for these acts.
    let step: Int
    /// The revision after this turn's latest edit.
    var current: Int

    func allows(_ call: Int, now: Int) -> Bool { call == step && now == current }
}

@MainActor
extension EditorSession {
    /// Runs one act call through the same registry as v1 and the controls,
    /// journaled by its first invocation ID so a retried step never edits
    /// twice. Returns the result the server reads: receipts, or why not.
    func runTurnAct(id: String, actions: [ChirpyActionCall], invocationIDs: [UUID], revision: Int,
                    projectID: UUID, turnRevision: inout ChirpyTurnRevision) async -> ActionJSON {
        let journalID = invocationIDs[0]
        let earlier = conversation.results.filter { invocationIDs.contains($0.invocationID) }
        if !earlier.isEmpty { return Self.actResult(id: id, receipts: earlier) }
        guard project.id == projectID else {
            return Self.refused(id: id, "The project was closed during the turn.")
        }
        guard turnRevision.allows(revision, now: actionRevision) else {
            return Self.refused(id: id, "The project changed outside this turn since Chirpy read it. Read the project again before editing.")
        }
        do { try conversation.begin(journalID) } catch { return Self.refused(id: id, error.localizedDescription) }
        let receipts = await appActions.executeBatch(actions, projectID: projectID, revision: actionRevision,
                                                     in: self, invocationIDs: invocationIDs)
        do { try conversation.finish(receipts, invocationID: journalID) } catch {
            return Self.refused(id: id, error.localizedDescription)
        }
        turnRevision.current = actionRevision
        return Self.actResult(id: id, receipts: receipts)
    }

    nonisolated static func actResult(id: String, receipts: [AppActionResult]) -> ActionJSON {
        let ok = receipts.allSatisfy { $0.status == .applied || $0.status == .unchanged }
        var object: [String: ActionJSON] = [
            "id": .string(id), "ok": .bool(ok),
            "receipts": (try? .encoding(receipts)) ?? .array([]),
        ]
        if !ok, let failed = receipts.first(where: { $0.status != .applied && $0.status != .unchanged && $0.message != ChirpyReceiptSummary.rolledBack }) {
            object["error"] = .string(String(failed.message.prefix(1_500)))
        }
        return .object(object)
    }

    nonisolated static func refused(id: String, _ reason: String) -> ActionJSON {
        .object(["id": .string(id), "ok": .bool(false), "error": .string(String(reason.prefix(1_500)))])
    }
}
