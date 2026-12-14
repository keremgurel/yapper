import Foundation
import os

private let log = Logger(subsystem: "com.yapper.studio.native", category: "chirpy-look")

/// What the look did to a turn: the receipts that now stand, and what to tell
/// the creator about blocks it moved or took out.
struct ChirpyLookOutcome {
    var receipts: [AppActionResult]
    var notes: [String] = []
    /// Blocks taken out because they still failed, with why.
    var dropped: [String] = []
    /// The review answered, so any text cut to fit was shown to it.
    var reviewed = false
}

@MainActor
extension EditorSession {
    /// Where in a block's time on screen the stills are taken: coming in,
    /// settled, and late, the same moments the acceptance test draws.
    static let lookMoments = [0.25, 0.55, 0.9]
    /// Seconds of speech before a block appears that the review also reads.
    static let lookWordsLead = 4.0

    /// Look before it lands. After a plan placed or changed drawn blocks:
    ///
    /// 1. Each block's rows are read off the style host and compared with the
    ///    face, captions, text and other blocks at three moments. One that
    ///    covers any of them moves by its height setting (`ChirpyBlockFit`),
    ///    and one with no free room left is taken out.
    /// 2. Three stills of each block in the frame go to one vision review
    ///    with what the creator asked: does it show their point, unclipped,
    ///    in the recipe's style. A block it can fix gets the fix once and a
    ///    second look. Where a block sits stays the measurement's call: on a
    ///    stand-in take the review called a block clear of the face "on the
    ///    eyes" and moved it onto her mouth.
    /// 3. A block that still fails is taken out, and Chirpy says why.
    ///
    /// Every change runs the plan again with its steps rewritten, after
    /// undoing it, so the turn stays one step for ⌘Z. A review that cannot be
    /// reached (an older server, no network) leaves the placement as it is.
    func lookBeforeLanding(
        calls original: [ChirpyActionCall],
        receipts: [AppActionResult],
        cut: [Int: [String]] = [:],
        request: String,
        executionID: UUID
    ) async -> ChirpyLookOutcome {
        var outcome = ChirpyLookOutcome(receipts: receipts)
        var calls = original
        guard !ChirpyLookTarget.targets(in: receipts).isEmpty else { return outcome }
        let started = ContinuousClock.now
        var reviewTime = Duration.zero
        var moved = 0, fixed = 0
        setStatus("Chirpy is checking how it looks…")
        defer {
            let total = ContinuousClock.now - started
            log.info("look: \(moved) moved, \(fixed) fixed, \(outcome.dropped.count) dropped in \(String(describing: total)) (review \(String(describing: reviewTime)))")
            NativeAnalytics.shared.capture("chirpy_look_finished", [
                "blocks": ChirpyLookTarget.targets(in: outcome.receipts).count + outcome.dropped.count,
                "moved": moved, "fixed": fixed, "dropped": outcome.dropped.count,
                "duration_ms": Int(total.milliseconds), "review_ms": Int(reviewTime.milliseconds),
            ])
        }

        // 1. Fit.
        var targets = ChirpyLookTarget.targets(in: outcome.receipts)
        var measured = await lookStills(for: targets)
        let fitted = fitBlocks(calls, targets: targets, measured: measured)
        var movedNotes: [Int: String] = [:]
        if !fitted.notes.isEmpty, let rerun = await rerunPlan(fitted.calls, replacing: original) {
            calls = fitted.calls
            outcome.receipts = rerun
            movedNotes = fitted.notes
            moved = fitted.notes.count
            targets = ChirpyLookTarget.targets(in: rerun)
            measured = await lookStills(for: targets)
        }
        var dropped: [Int: [String]] = fitted.blocked.mapValues {
            [$0, "there’s no free part of the frame for it there without covering your face or the captions."]
        }

        // 2. Review, once, and once more for what it fixed.
        var round = 1
        var earlier: [Int: [String]] = [:]
        targets = targets.filter { dropped[$0.callIndex] == nil }
        while round <= 2, !targets.isEmpty {
            let reviewStarted = ContinuousClock.now
            guard let verdicts = await reviewBlocks(targets, measured: measured, earlier: earlier,
                                                    cut: round == 1 ? cut : [:], request: request,
                                                    round: round, executionID: executionID) else { break }
            reviewTime += ContinuousClock.now - reviewStarted
            outcome.reviewed = true
            var fixedCalls = calls
            var fixedIndices: [Int] = []
            for target in targets {
                let verdict = (verdicts[target.overlayID] ?? .pass(target.overlayID)).withoutHeight
                let placed = project.placedHostedBlocks.first { $0.overlay.id == target.overlayID }
                let name = placed?.name ?? "The block"
                switch verdict.verdict {
                case .pass:
                    continue
                case .fix where round == 1:
                    fixedCalls[target.callIndex] = ChirpyLookCall.setting(
                        calls[target.callIndex], content: ChirpyLookCall.fitted(verdict.content ?? [], to: placed?.spec),
                        options: ChirpyLookCall.clamped(verdict.options ?? [], to: placed?.spec))
                    fixedIndices.append(target.callIndex)
                    earlier[target.callIndex] = verdict.problems
                case .fix, .fail:
                    dropped[target.callIndex] = [name] + verdict.problems
                }
            }
            guard !fixedIndices.isEmpty, let rerun = await rerunPlan(fixedCalls, replacing: calls) else { break }
            calls = fixedCalls
            outcome.receipts = rerun
            fixed = fixedIndices.count
            targets = ChirpyLookTarget.targets(in: rerun).filter { fixedIndices.contains($0.callIndex) }
            measured = await lookStills(for: targets)
            round += 1
        }

        // 3. Out with what still fails.
        if !dropped.isEmpty {
            let kept = calls.indices.filter { dropped[$0] == nil }.map { calls[$0] }
            if let rerun = await rerunPlan(kept, replacing: calls) {
                outcome.receipts = rerun
                outcome.dropped = dropped.keys.sorted().compactMap { dropped[$0] }.map { reasons in
                    let problems = reasons.dropFirst().joined(separator: " ")
                    return "I took out \(reasons[0]): " + (problems.isEmpty ? "it did not look right on the frame." : problems)
                }
            } else {
                dropped = [:]
            }
        }
        outcome.notes = movedNotes.keys.sorted().filter { dropped[$0] == nil }.compactMap { movedNotes[$0] }
        return outcome
    }

    // MARK: - Steps

    /// The plan's steps with each block that covers something moved off it,
    /// with a note for each move, and the steps (by index, with the block's
    /// name) whose block covers something with nowhere free to go.
    private func fitBlocks(_ calls: [ChirpyActionCall], targets: [ChirpyLookTarget], measured: [UUID: ChirpyLookBlock])
        -> (calls: [ChirpyActionCall], notes: [Int: String], blocked: [Int: String]) {
        var calls = calls
        var notes: [Int: String] = [:]
        var blocked: [Int: String] = [:]
        for target in targets {
            guard let look = measured[target.overlayID], let fit = chirpyFit(look) else { continue }
            switch fit.placement {
            case .clear: continue
            case .blocked: blocked[target.callIndex] = look.placed.name
            case let .moved(value):
                calls[target.callIndex] = ChirpyLookCall.setting(
                    calls[target.callIndex], options: [StyleBlockFieldInput(field: fit.field.id, value: String(Int(value)))])
                let way = value < fit.current ? "up" : "down"
                notes[target.callIndex] = "Moved \(look.placed.name) \(way) so it doesn’t cover your face, the captions or another block."
            }
        }
        return (calls, notes, blocked)
    }

    /// The verdicts for these blocks, by overlay, or nil when the review
    /// could not be had. Blocks past what one request carries are sent in a
    /// second request alongside.
    private func reviewBlocks(_ targets: [ChirpyLookTarget], measured: [UUID: ChirpyLookBlock], earlier: [Int: [String]],
                              cut: [Int: [String]] = [:], request: String, round: Int,
                              executionID: UUID) async -> [UUID: ChirpyLookVerdict]? {
        let blocks = targets.compactMap { target in
            measured[target.overlayID]?.json.map { json in
                guard case var .object(fields) = json else { return json }
                if let problems = earlier[target.callIndex], !problems.isEmpty {
                    fields["fixedProblems"] = .array(problems.map(ActionJSON.string))
                }
                if let ids = cut[target.callIndex], !ids.isEmpty { fields["cut"] = .array(ids.map(ActionJSON.string)) }
                return .object(fields)
            }
        }
        return await chirpyReview(blocks, request: request, round: round, executionID: executionID)
    }

    /// Undoes the turn's edit and runs `calls` in its place, as one edit.
    /// When the new steps do not all apply, the old ones are put back, and
    /// nil says the look changed nothing.
    private func rerunPlan(_ calls: [ChirpyActionCall], replacing previous: [ChirpyActionCall]) async -> [AppActionResult]? {
        let projectID = project.id, before = project
        let undone = await performAppAction(HistoryInput(direction: .undo))
        // History can refuse (busy, nothing to undo, a failed save) and still
        // answer; the project not changing is the sign. Then the turn stays.
        guard undone.status == .applied, project != before else {
            log.error("look rerun: undo did not apply: \(undone.message, privacy: .public)")
            return nil
        }
        guard !calls.isEmpty else { return [] }
        let receipts = await appActions.executeBatch(calls, projectID: projectID, revision: actionRevision, in: self)
        if receipts.allSatisfy({ $0.status == .applied || $0.status == .unchanged }) { return receipts }
        log.error("look rerun refused: \(receipts.map(\.message).joined(separator: " | "), privacy: .public)")
        _ = await appActions.executeBatch(previous, projectID: projectID, revision: actionRevision, in: self)
        return nil
    }

    /// Three stills of each target block, drawn in one pass over the take
    /// (one composition, one style host), with the words said around it.
    private func lookStills(for targets: [ChirpyLookTarget]) async -> [UUID: ChirpyLookBlock] {
        await chirpyLookBlocks(targets.map(\.overlayID))
    }
}

private extension Duration {
    var milliseconds: Double {
        Double(components.seconds) * 1000 + Double(components.attoseconds) / 1e15
    }
}
