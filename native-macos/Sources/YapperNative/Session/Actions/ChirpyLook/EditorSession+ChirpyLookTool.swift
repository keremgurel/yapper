import Foundation
import os

private let log = Logger(subsystem: "com.yapper.studio.native", category: "chirpy-look")

/// The look's parts on their own, for anything that wants to see, fit or
/// review placed blocks: the v1 plan's look before it lands, and the v2
/// agent loop's look tool (`docs/chirpy-v2.md`). Each takes placed blocks by
/// overlay id and changes nothing.
@MainActor
extension EditorSession {
    /// Where one block should sit: the height setting that moves it, its
    /// value now, and whether it is clear, should move, or has nowhere free.
    struct ChirpyFit {
        let field: HostedBlockField
        let current: Double
        let placement: ChirpyBlockFit.Placement
    }

    /// Three stills of each placed block (25, 55 and 90 percent of its time
    /// on screen) over the real frame, with the words said from a little
    /// before it appears until it leaves. Blocks that are not on the
    /// timeline are left out; an empty answer means the frame could not be
    /// drawn.
    func chirpyLookBlocks(_ overlayIDs: [UUID]) async -> [UUID: ChirpyLookBlock] {
        let placed = overlayIDs.compactMap { id in project.placedHostedBlocks.first { $0.overlay.id == id } }
        let times = placed.flatMap { block in Self.lookMoments.map { block.overlay.timelineStart + block.overlay.duration * $0 } }
        guard !placed.isEmpty, let frames = try? await ChirpyStill.frames(of: project, at: times, longestSide: ChirpyLookBlock.longestSide),
              frames.count == times.count else { return [:] }
        let words = TimelineCue.words(in: project)
        var result: [UUID: ChirpyLookBlock] = [:]
        for (index, block) in placed.enumerated() {
            let stills = Array(frames[index * Self.lookMoments.count ..< (index + 1) * Self.lookMoments.count])
            // From a little before it appears: the point it shows is often said just ahead of it.
            let start = block.overlay.timelineStart - Self.lookWordsLead, end = block.overlay.timelineStart + block.overlay.duration
            let said = words.filter { $0.time < end && $0.end > start }.map(\.text).joined(separator: " ")
            result[block.overlay.id] = ChirpyLookBlock(placed: block, words: said, stills: stills)
        }
        return result
    }

    /// Whether the block's drawn rows cover a face, the captions, text or
    /// another block in any of its stills, and where its height setting
    /// should go if so. Nil for a block with no height setting or no rows.
    func chirpyFit(_ look: ChirpyLookBlock) -> ChirpyFit? {
        let placed = look.placed, stills = look.stills
        guard let spec = placed.spec, let field = ChirpyBlockFit.heightField(of: spec), let first = stills.first,
              let band = ChirpyBlockFit.extent(stills.flatMap { $0.blockRows[placed.overlay.id] ?? [] })
        else { return nil }
        let current = placed.record.options[field.id].flatMap { if case let .number(n) = $0 { n } else { nil } }
            ?? (field.default.label as NSString).doubleValue
        let designHeight = 1080 * Double(first.image.height) / Double(max(1, first.image.width))
        let placement = ChirpyBlockFit.placement(band: band, occupied: stills.flatMap { $0.occupied(except: placed.overlay.id) },
                                                 field: field, current: current, designHeight: designHeight)
        return ChirpyFit(field: field, current: current, placement: placement)
    }

    /// The vision review of these blocks (each `ChirpyLookBlock.json`, with
    /// any `cut` or `fixedProblems` added), by overlay, or nil when it could
    /// not be had. More blocks than one request carries go in parallel
    /// requests.
    func chirpyReview(_ blocks: [ActionJSON], request: String, round: Int,
                      executionID: UUID) async -> [UUID: ChirpyLookVerdict]? {
        guard !blocks.isEmpty else { return [:] }
        let reviewer = chirpyReviewer ?? ChirpyLookService.review
        let chunks = stride(from: 0, to: blocks.count, by: ChirpyLookService.blocksPerRequest).map {
            Array(blocks[$0..<min($0 + ChirpyLookService.blocksPerRequest, blocks.count)])
        }
        do {
            var verdicts: [UUID: ChirpyLookVerdict] = [:]
            try await withThrowingTaskGroup(of: [ChirpyLookVerdict].self) { group in
                for chunk in chunks {
                    let body = ChirpyLookService.body(executionID: executionID, request: request, round: round, blocks: chunk)
                    group.addTask { try await reviewer(body) }
                }
                for try await answer in group {
                    for verdict in answer { verdicts[verdict.overlayID] = verdict }
                }
            }
            return verdicts
        } catch {
            log.error("look review unavailable: \(error.localizedDescription, privacy: .public)")
            return nil
        }
    }
}
