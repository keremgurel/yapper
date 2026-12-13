import Foundation

/// An overlay picked for Chirpy and the line Yapper wrote for it. The line is
/// kept as written so letting go of the pick can take out that suggestion and
/// nothing the creator typed, even a line of theirs that names the same look.
struct ChirpyDraftPick: Equatable, Sendable {
    let slashName: String
    let line: String

    /// `draft` without this pick's suggestion, if a line still reads exactly
    /// as Yapper wrote it. A line the creator changed is theirs and stays.
    /// Only one copy goes, so a suggestion pasted twice keeps the other.
    func withdrawn(from draft: String) -> String {
        var lines = draft.components(separatedBy: "\n")
        let written = line.trimmingCharacters(in: .whitespaces)
        guard let index = lines.firstIndex(where: { $0.trimmingCharacters(in: .whitespaces) == written }) else {
            return draft
        }
        lines.remove(at: index)
        return lines.joined(separator: "\n")
    }

    /// `draft` with this pick's suggestion swapped for `better`, and the pick
    /// that now remembers `better` as its line, so letting go of it later
    /// still takes the right line out. Nil when the creator has changed or
    /// removed the line: what they typed is never touched.
    func replacing(with better: String, in draft: String) -> (draft: String, pick: ChirpyDraftPick)? {
        var lines = draft.components(separatedBy: "\n")
        let written = line.trimmingCharacters(in: .whitespaces)
        guard let index = lines.firstIndex(where: { $0.trimmingCharacters(in: .whitespaces) == written }) else {
            return nil
        }
        lines[index] = better
        return (lines.joined(separator: "\n"), ChirpyDraftPick(slashName: slashName, line: better))
    }

    /// The picks `text` still names. One whose look is gone from the message
    /// (sent, cleared, or deleted by hand) is no longer picked.
    static func kept(_ picks: [ChirpyDraftPick], in text: String) -> [ChirpyDraftPick] {
        let names = ChirpyDraftText.names(text)
        return picks.filter { names.contains($0.slashName) }
    }
}
