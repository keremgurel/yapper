import Foundation
import Testing
@testable import YapperNative

/// What the style browser's search, categories and favorites leave on screen.
struct StyleBrowserFilterTests {
    private let recipes = StyleRecipe.all()
    private var layouts: [StyleRecipe] { recipes.filter { $0.plan != nil } }

    @Test func threeLayoutsThatDifferInKindAreTheFramings() {
        #expect(layouts.map(\.id) == ["half-and-half", "speaker-card", "face-cam"])
        #expect(layouts.allSatisfy { $0.shelf == .talkingHead && $0.shelf.category == .framings })
        let counts = StyleBrowserFilter().counts(in: recipes, favorites: [])
        #expect(counts[.shelf(.talkingHead)] == 3)
        #expect(counts[.category(.framings)] == 3)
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

    @Test func everyLookIsInOneOfFourCategories() throws {
        let counts = StyleBrowserFilter().counts(in: recipes, favorites: [])
        let total = RecipeCategory.allCases.reduce(0) { $0 + (counts[.category($1)] ?? 0) }
        #expect(total == recipes.count)
        // Text and hooks are overlays; captions are only the word animations.
        let flying = try #require(recipes.first { $0.id == "hooks.flying-words" })
        #expect(flying.shelf.category == .overlays)
        let karaoke = try #require(recipes.first { $0.id == "captions.karaoke" })
        #expect(karaoke.shelf.category == .captions)
        let shift = try #require(recipes.first { $0.id == "overlays.gradient-shift" })
        #expect(shift.shelf == .backgrounds)
        let overlays = StyleBrowserFilter(selection: .category(.overlays)).apply(to: recipes, favorites: [])
        #expect(overlays.contains { $0.id == "cards.card-stack" })
        #expect(!overlays.contains { $0.plan != nil || $0.id == "captions.karaoke" })
    }

    @Test func stillBackgroundsShowOnlyUnderBackgroundsAndCountThere() {
        let stills = GradientCatalog.all
        #expect(StyleBrowserFilter().apply(to: stills).isEmpty)
        #expect(StyleBrowserFilter(selection: .category(.backgrounds)).apply(to: stills).count == stills.count)
        let counts = StyleBrowserFilter().counts(in: recipes, favorites: [], backgrounds: stills)
        #expect(counts[.category(.backgrounds)] == stills.count + 1)
        #expect(counts[.all] == recipes.count)
        let sunset = StyleBrowserFilter(query: "sunset", selection: .category(.backgrounds)).apply(to: stills)
        #expect(sunset.map(\.id) == ["sunset"])
    }

    @Test func aPickNamesARecipeOrAStillBackground() throws {
        let sunset = try #require(GradientCatalog.background(id: "sunset"))
        #expect(StyleBrowserPick.resolve(StyleBrowserPick.backgroundID(sunset), recipes: recipes) == .background(sunset))
        let face = try #require(recipes.first { $0.id == "face-cam" })
        #expect(StyleBrowserPick.resolve("face-cam", recipes: recipes) == .recipe(face))
        #expect(StyleBrowserPick.resolve("background:gone", recipes: recipes) == nil)
        #expect(StyleBrowserPick.resolve(nil, recipes: recipes) == nil)
    }

    @Test func overlayLoopsHaveTheirOwnShapeAndFramingsFillTheFrame() throws {
        let face = try #require(recipes.first { $0.id == "face-cam" })
        #expect(face.previewFillsFrame)
        #expect(abs(face.previewAspect - 9.0 / 16.0) < 0.02)
        let karaoke = try #require(recipes.first { $0.id == "captions.karaoke" })
        #expect(!karaoke.previewFillsFrame)
        #expect(karaoke.previewAspect > 1)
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
