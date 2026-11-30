import Foundation
import Testing
@testable import YapperNative

/// What the style browser's search and shelves leave on screen.
struct StyleBrowserFilterTests {
    private let plans = StyleTemplateCatalog.bundled.templates

    @Test func everyBundledLookSitsOnAShelf() {
        #expect(plans.count == 14)
        #expect(plans.allSatisfy { $0.category != nil })
        let counts = StyleBrowserFilter().counts(in: plans)
        #expect(counts == [.you: 2, .split: 5, .card: 3, .overClip: 2, .sideBySide: 2])
    }

    @Test func aShelfShowsOnlyItsLooks() {
        let filter = StyleBrowserFilter(category: .overClip)
        #expect(filter.apply(to: plans).map(\.id) == ["face-cam", "face-bubble"])
        #expect(StyleBrowserFilter().apply(to: plans).count == plans.count)
    }

    @Test func everyWordHasToMatchSomewhereInAnyOrderAndCase() {
        #expect(StyleBrowserFilter(query: "CORNER clip").apply(to: plans).map(\.id).contains("face-cam"))
        // The shelf's name counts too.
        #expect(StyleBrowserFilter(query: "split screen").apply(to: plans).count >= 5)
        #expect(StyleBrowserFilter(query: "circle").apply(to: plans).map(\.id) == ["face-bubble"])
        #expect(StyleBrowserFilter(query: "zebra").apply(to: plans).isEmpty)
        #expect(StyleBrowserFilter(query: "   ").apply(to: plans).count == plans.count)
    }

    @Test func countsFollowTheSearchSoAnEmptiedShelfSaysZero() {
        let counts = StyleBrowserFilter(query: "circle").counts(in: plans)
        #expect(counts[.overClip] == 1)
        #expect(counts[.split] == nil)
        // A search and a shelf together.
        #expect(StyleBrowserFilter(query: "circle", category: .split).apply(to: plans).isEmpty)
    }
}
