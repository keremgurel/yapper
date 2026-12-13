import Foundation

/// The line Chirpy's message opens with when a technique is picked. One that
/// works on a line of the video names that line, found in the transcript the
/// way an overlay's moment is; one that works over the whole video says so.
enum TechniqueDraftLine {
    static func line(for technique: TechniqueRecipe, in sentences: [TranscriptSentence], taken: inout Set<Int>) -> String {
        if technique.scope.isWhole || technique.scope.moment == nil {
            return "Use /\(technique.slashName) on the whole video."
        }
        return ChirpyDraftLine.line(for: technique.draftLook, in: sentences, taken: &taken)
    }
}
