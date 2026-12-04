import Foundation
import Testing
@testable import YapperNative

/// What the style browser's search, shelves and favorites leave on screen.
struct StyleBrowserFilterTests {
    private let recipes = StyleRecipe.all()
    private var layouts: [StyleRecipe] { recipes.filter { $0.plan != nil } }

    @Test func everyBundledLookSitsOnAShelf() {
        #expect(layouts.count == 14)
        let counts = StyleBrowserFilter().counts(in: layouts, favorites: [])
        #expect(counts[.shelf(.justYou)] == 2)
        #expect(counts[.shelf(.split)] == 5)
        #expect(counts[.shelf(.speakerCard)] == 3)
        #expect(counts[.shelf(.overClip)] == 2)
        #expect(counts[.shelf(.sideBySide)] == 2)
        #expect(counts[.all] == 14)
    }

    @Test func animatedRecipesSitOnTheirOwnShelves() {
        let blocks = recipes.filter { $0.plan == nil }
        #expect(!blocks.isEmpty)
        #expect(blocks.contains { $0.id == "cards.card-stack" && $0.shelf == .cards })
        #expect(blocks.allSatisfy { $0.loopURL != nil })
    }

    @Test func hostedBlocksArePlaceableAndTypedByTheirShortName() throws {
        let stack = try #require(recipes.first { $0.id == "cards.card-stack" })
        #expect(stack.isPlaceable)
        #expect(stack.slashName == "card-stack")
        // Captions need the transcript, which the host does not get yet.
        let karaoke = try #require(recipes.first { $0.id == "captions.karaoke" })
        #expect(!karaoke.isPlaceable)
        // The / list hearts a block under the same key the browser does.
        let entry = try #require(RecipeEntry.library().first { $0.id == "card-stack" })
        #expect(entry.favoriteKey == "cards.card-stack")
    }

    @Test func aShelfShowsOnlyItsLooks() {
        let filter = StyleBrowserFilter(selection: .shelf(.overClip))
        #expect(filter.apply(to: recipes, favorites: []).map(\.id) == ["face-cam", "face-bubble"])
        #expect(StyleBrowserFilter().apply(to: recipes, favorites: []).count == recipes.count)
    }

    @Test func favoritesShowNewestHeartFirst() {
        let filter = StyleBrowserFilter(selection: .favorites)
        let shown = filter.apply(to: recipes, favorites: ["face-cam", "cards.card-stack", "gone"])
        #expect(shown.map(\.id) == ["face-cam", "cards.card-stack"])
        #expect(filter.counts(in: recipes, favorites: ["face-cam", "gone"])[.favorites] == 1)
    }

    @Test func everyWordHasToMatchSomewhereInAnyOrderAndCase() {
        #expect(StyleBrowserFilter(query: "CORNER clip").apply(to: recipes, favorites: []).map(\.id).contains("face-cam"))
        #expect(StyleBrowserFilter(query: "split screen").apply(to: recipes, favorites: []).count >= 5)
        #expect(StyleBrowserFilter(query: "circle").apply(to: layouts, favorites: []).map(\.id) == ["face-bubble"])
        #expect(StyleBrowserFilter(query: "zebra").apply(to: recipes, favorites: []).isEmpty)
        #expect(StyleBrowserFilter(query: "   ").apply(to: recipes, favorites: []).count == recipes.count)
        // The id counts, so the name typed after a slash finds it.
        #expect(StyleBrowserFilter(query: "card-stack").apply(to: recipes, favorites: []).map(\.id) == ["cards.card-stack"])
    }

    @Test func countsFollowTheSearchSoAnEmptiedShelfSaysZero() {
        let counts = StyleBrowserFilter(query: "circle").counts(in: layouts, favorites: [])
        #expect(counts[.shelf(.overClip)] == 1)
        #expect(counts[.shelf(.split)] == nil)
        #expect(StyleBrowserFilter(query: "circle", selection: .shelf(.split)).apply(to: layouts, favorites: []).isEmpty)
    }
}
