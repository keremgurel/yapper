import Foundation

/// Which looks the style browser shows for a search and a shelf.
///
/// Every word typed has to be found in the look's name, its summary or its
/// shelf's name, in any order and any case, so "clip corner" finds Face cam.
/// `nil` for the shelf is every shelf.
struct StyleBrowserFilter: Equatable, Sendable {
    var query = ""
    var category: StyleCategory?

    func apply(to plans: [StyleTemplatePlan]) -> [StyleTemplatePlan] {
        plans.filter { plan in
            (category == nil || plan.shelf == category) && matches(plan)
        }
    }

    /// How many looks each shelf holds for the current search, so a shelf
    /// the search empties says 0 instead of leaving the grid blank.
    func counts(in plans: [StyleTemplatePlan]) -> [StyleCategory: Int] {
        var counts: [StyleCategory: Int] = [:]
        for plan in plans where matches(plan) { counts[plan.shelf, default: 0] += 1 }
        return counts
    }

    private func matches(_ plan: StyleTemplatePlan) -> Bool {
        let words = query.lowercased().split(whereSeparator: \.isWhitespace)
        guard !words.isEmpty else { return true }
        let haystack = "\(plan.name) \(plan.summary) \(plan.shelf.label)".lowercased()
        return words.allSatisfy { haystack.contains($0) }
    }
}
