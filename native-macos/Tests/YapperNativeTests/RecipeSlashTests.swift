import Foundation
import Testing

@testable import YapperNative

/// Typing `/` to name a look from the style library, the way a slash command
/// names a skill.
@Suite struct RecipeSlashTests {
    private var recipes: [StyleTemplatePlan] { StyleTemplateCatalog.bundled.templates }

    @Test func theQueryIsWhateverFollowsTheSlash() {
        let span = RecipeSlash.slash(in: "make it /half", caret: 13)
        #expect(span?.query == "half")
        #expect(span?.from == 8)
    }

    @Test func aSlashInsideAWordIsNotARecipe() {
        #expect(RecipeSlash.slash(in: "and/or", caret: 6) == nil)
        #expect(RecipeSlash.slash(in: "see https://ypr.app", caret: 19) == nil)
    }

    @Test func aSpaceEndsIt() {
        #expect(RecipeSlash.slash(in: "/half-and-half then", caret: 19) == nil)
    }

    @Test func aLoneSlashOffersEveryLook() throws {
        let query = RecipeQuery(text: "/", caret: 1, in: recipes, isDismissed: false)
        #expect(query.recipes.count == recipes.count)
        #expect(!recipes.isEmpty)
    }

    @Test func idsThatStartWithTheQueryComeFirst() throws {
        let found = RecipeSlash.suggestions(recipes, query: "face")
        let first = try #require(found.first)
        #expect(first.id.hasPrefix("face"))
    }

    @Test func acceptingWritesTheIdAndASpace() throws {
        let span = try #require(RecipeSlash.slash(in: "make it /hal please", caret: 12))
        let result = RecipeSlash.applying("half-and-half", to: "make it /hal please", span: span)
        #expect(result.value == "make it /half-and-half please")
        #expect(result.caret == "make it /half-and-half ".count)
    }

    @Test func aFinishedRecipeStopsOffering() {
        let text = "/half-and-half "
        let query = RecipeQuery(text: text, caret: text.count, in: recipes, isDismissed: false)
        #expect(!query.isActive)
    }

    @Test func theMessageNamesOnlyRealLooksOnceEach() {
        let text = "/half-and-half for pricing, then /nope and /half-and-half. Also /face-cam!"
        let named = RecipeSlash.named(in: text, recipes: recipes).map(\.id)
        #expect(named == ["half-and-half", "face-cam"])
    }

    @Test func chirpyIsToldEachNamedLookWithItsSwitches() throws {
        let context = RecipeContext.named(
            in: ["make it /face-cam", "actually /half-and-half", "/face-cam on the left"],
            catalog: StyleTemplateCatalog.bundled
        )
        #expect(context.map(\.id) == ["face-cam", "half-and-half"])
        let faceCam = try #require(context.first)
        #expect(!faceCam.summary.isEmpty)
        #expect(!faceCam.switches.isEmpty)
    }
}
