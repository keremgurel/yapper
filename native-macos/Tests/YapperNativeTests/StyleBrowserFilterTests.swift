import Foundation
import Testing
@testable import YapperNative

/// What the style browser's search, categories and favorites leave on screen.
struct StyleBrowserFilterTests {
    private let recipes = StyleRecipe.all()
    private var layouts: [StyleRecipe] { recipes.filter { $0.plan != nil } }

    @Test func threeLayoutsThatDifferInKindAreOfferedOnTalkingHead() {
        #expect(layouts.map(\.id) == ["half-and-half", "speaker-card", "face-cam"])
        #expect(layouts.allSatisfy { $0.shelf == .talkingHead })
        let counts = StyleBrowserFilter().counts(in: recipes, favorites: [])
        #expect(counts[.shelf(.talkingHead)] == 3)
        #expect(counts[.all] == recipes.count)
        // The rest stay reachable for Chirpy by id.
        #expect(StyleTemplateCatalog.bundled.template("banner") != nil)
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
        let karaoke = try #require(recipes.first { $0.id == "captions.karaoke" })
        #expect(!karaoke.isPlaceable)
        let entry = try #require(RecipeEntry.library().first { $0.id == "card-stack" })
        #expect(entry.favoriteKey == "cards.card-stack")
    }

    @Test func aShelfShowsOnlyItsLooks() {
        let filter = StyleBrowserFilter(selection: .shelf(.talkingHead))
        #expect(filter.apply(to: recipes, favorites: []).map(\.id) == ["half-and-half", "speaker-card", "face-cam"])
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
        #expect(StyleBrowserFilter(query: "zebra").apply(to: recipes, favorites: []).isEmpty)
        #expect(StyleBrowserFilter(query: "   ").apply(to: recipes, favorites: []).count == recipes.count)
        #expect(StyleBrowserFilter(query: "card-stack").apply(to: recipes, favorites: []).map(\.id) == ["cards.card-stack"])
    }

    @Test func selectedLooksCopyAsSlashNamesInTheOrderPicked() throws {
        let face = try #require(recipes.first { $0.id == "face-cam" })
        let stack = try #require(recipes.first { $0.id == "cards.card-stack" })
        #expect(RecipeClipboard.text([stack, face]) == "/card-stack /face-cam")
    }
}
