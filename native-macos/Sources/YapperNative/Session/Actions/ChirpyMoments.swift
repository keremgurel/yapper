import Foundation

/// Which moments of the edit Chirpy looks at before it plans a turn that
/// places or changes a drawn block.
///
/// Chirpy reads the transcript and a description of the layout, which says
/// nothing about where the creator's face is or which part of the frame is
/// free. A still at the moment a block goes on fixes that. The moments come
/// from the message itself: the time Yapper writes on a picked look's line
/// (`(0:18)`), the words it quotes, then the block the creator has selected,
/// then the playhead. Never more than `maximum`, so the request stays small.
enum ChirpyMoments {
    static let maximum = 2
    /// Two moments closer than this would show the same picture.
    static let minimumSpacing = 1.5
    /// A time on a draft line is rounded down to the second the sentence
    /// starts in; half a second on lands inside the words.
    static let clockLead = 0.5

    static func times(
        message: String,
        project: EditorProject,
        playhead: Double,
        selectedOverlayID: UUID?,
        library: [RecipeEntry]
    ) -> [Double] {
        let duration = project.duration
        guard duration > 0 else { return [] }
        let namesBlock = RecipeSlash.named(in: message, recipes: library).contains {
            if case .block = $0.kind { return true }
            return false
        }
        var wanted: [Double] = []
        if namesBlock {
            wanted = clockTimes(in: message).map { $0 + clockLead } + quotedTimes(in: message, project: project)
            if wanted.isEmpty { wanted = [playhead] }
        } else if let block = selectedBlock(selectedOverlayID, in: project) {
            let start = block.overlay.timelineStart, end = start + block.overlay.duration
            wanted = [(start..<end).contains(playhead) ? playhead : start + block.overlay.duration / 2]
        } else if project.placedHostedBlocks.contains(where: { covers($0.overlay, playhead) }) {
            wanted = [playhead]
        }
        var kept: [Double] = []
        for time in wanted.map({ min(max(0, $0), max(0, duration - 0.05)) })
            where !kept.contains(where: { abs($0 - time) < minimumSpacing }) {
            kept.append(time)
            if kept.count == maximum { break }
        }
        return kept
    }

    /// Times written as `m:ss` or `h:mm:ss`, in the order they appear.
    static func clockTimes(in text: String) -> [Double] {
        let pattern = #/(?:^|[^\d:])(\d{1,2}):([0-5]\d)(?::([0-5]\d))?(?![\d:])/#
        return text.matches(of: pattern).compactMap { match in
            guard let first = Double(match.1), let second = Double(match.2) else { return nil }
            if let third = match.3.flatMap({ Double($0) }) { return first * 3600 + second * 60 + third }
            return first * 60 + second
        }
    }

    /// Where each quoted run of the creator's words starts on the timeline.
    /// A quote that is not in the kept speech, or is under two words, is
    /// skipped: it is the creator talking, not a quote of the take.
    static func quotedTimes(in text: String, project: EditorProject) -> [Double] {
        let pattern = #/[\u{201C}"]([^\u{201D}"]{3,240})[\u{201D}"]/#
        return text.matches(of: pattern).compactMap { match in
            let quote = String(match.1).replacingOccurrences(of: "\u{2026}", with: " ")
                .replacingOccurrences(of: "...", with: " ")
            guard TimelineCue.tokens(quote).count >= 2 else { return nil }
            return TimelinePhrase.matches(quote, in: project).first?.start
        }
    }

    private static func selectedBlock(_ id: UUID?, in project: EditorProject) -> PlacedHostedBlock? {
        guard let id else { return nil }
        return project.placedHostedBlocks.first { $0.overlay.id == id }
    }

    private static func covers(_ overlay: ProjectOverlay, _ time: Double) -> Bool {
        overlay.isHidden != true && time >= overlay.timelineStart && time < overlay.timelineStart + overlay.duration
    }
}
