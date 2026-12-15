import Foundation

/// Keeps a card's look when the cards themselves are cut again.
///
/// Changing how many words a card holds has to rebuild every card: the
/// grouping is a property of the cards, not something laid over them. That
/// used to hand back a fresh set with the project style on all of them, so a
/// card that had been recoloured or moved lost it for a change that was only
/// ever about where the words break.
///
/// A new card takes the look of the card it came out of. Splitting one in two
/// gives both halves what the whole had; joining two into one takes the look of
/// the earlier of them, because that is the one the eye met first.
enum CaptionStyleInheritance {
    static func inherited(
        _ fresh: [ProjectCaption],
        from previous: [ProjectCaption]
    ) -> [ProjectCaption] {
        guard !previous.isEmpty else { return fresh }
        var byWord: [UUID: [Int]] = [:]
        for (i, card) in previous.enumerated() {
            for word in card.wordIDs ?? [] { byWord[word, default: []].append(i) }
        }
        // Cards grouped by phrase have no word IDs. The earliest card
        // whose end reaches past the new start is the only possible winner
        // in start order. Prefix maxima also handle overlapping ranges.
        let byMedia = Dictionary(grouping: previous.indices, by: { previous[$0].mediaID }).mapValues { indices in
            let sorted = indices.sorted { previous[$0].sourceStart < previous[$1].sourceStart }
            var end = -Double.infinity
            return sorted.map { i in
                end = max(end, previous[i].sourceEnd)
                return (index: i, maxEnd: end)
            }
        }
        return fresh.map { card in
            // A shared ID suppresses the time-only fallback even if the
            // corresponding card was subsequently moved out of range.
            var shared = false
            var winner: Int?
            func consider(_ i: Int) {
                let source = previous[i]
                guard source.sourceStart < card.sourceEnd, card.sourceStart < source.sourceEnd else { return }
                if let j = winner {
                    if source.sourceStart > previous[j].sourceStart { return }
                    if source.sourceStart == previous[j].sourceStart && i >= j { return }
                }
                winner = i
            }
            for word in card.wordIDs ?? [] {
                for i in byWord[word] ?? [] where previous[i].mediaID == card.mediaID {
                    shared = true
                    consider(i)
                }
            }
            if !shared, let candidates = byMedia[card.mediaID] {
                var lo = 0, hi = candidates.count
                while lo < hi {
                    let mid = (lo + hi) / 2
                    if candidates[mid].maxEnd <= card.sourceStart { lo = mid + 1 } else { hi = mid }
                }
                if lo < candidates.count { consider(candidates[lo].index) }
            }
            var result = card
            if let winner { result.overrides = previous[winner].overrides }
            return result
        }
    }
}
