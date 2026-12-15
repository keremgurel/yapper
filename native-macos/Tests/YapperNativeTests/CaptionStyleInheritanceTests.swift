import Foundation
import Testing
@testable import YapperNative

struct CaptionStyleInheritanceTests {
    // Straight scan as a reference for ties, retimed words and Auto cards.
    private func reference(_ fresh: [ProjectCaption], from previous: [ProjectCaption]) -> [ProjectCaption] {
        let byMedia = Dictionary(grouping: previous, by: \.mediaID)
        return fresh.map { card in
            let sameMedia = byMedia[card.mediaID] ?? []
            let wordIDs = Set(card.wordIDs ?? [])
            let sharedWordCandidates = wordIDs.isEmpty ? [] : sameMedia.filter {
                !wordIDs.isDisjoint(with: $0.wordIDs ?? [])
            }
            let candidates = (sharedWordCandidates.isEmpty ? sameMedia : sharedWordCandidates)
                .filter { $0.sourceStart < card.sourceEnd && card.sourceStart < $0.sourceEnd }
            guard let source = candidates.min(by: { $0.sourceStart < $1.sourceStart }) else {
                return card
            }
            var kept = card
            kept.overrides = source.overrides
            return kept
        }
    }
    @Test func compareMixedCards() {
        let media = [UUID(), UUID(), UUID()]
        let words = (0..<30).map { _ in UUID() }
        func cards(_ seed: Int) -> [ProjectCaption] {
            (0..<180).map { i in
                let j = (i * 71 + seed) % 191
                let start = Double(j % 39)
                let ids = j % 4 == 0 ? nil : [words[j % 30], words[(j * 5) % 30]]
                return ProjectCaption(mediaID: media[i % 3], text: "word", sourceStart: start,
                    sourceEnd: start + Double(j % 8 + 1), wordIDs: ids, overrides: TextStylePatch(y: Double(i) / 180))
            }
        }
        let old = cards(3)
        for seed in 0..<12 {
            let fresh = cards(seed)
            #expect(reference(fresh, from: old) == CaptionStyleInheritance.inherited(fresh, from: old))
        }
    }
}
