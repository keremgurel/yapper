import Foundation
import Testing

@testable import YapperNative

private actor TechniqueTestStore: ProjectPersisting {
    func load() async throws -> EditorProject? { nil }
    func save(_ project: EditorProject) async throws {}
}

/// Editing techniques are recipes like the looks: listed in their own
/// category, named with `/`, described to Chirpy through `context.recipes`,
/// and picked for Chirpy with a drafted line instead of editing anything.
@Suite struct TechniqueRecipeTests {
    private let catalog = TechniqueCatalog.bundled

    private func technique(_ name: String) -> TechniqueRecipe {
        catalog.technique(name)!
    }

    private func sentences(_ lines: [String]) -> [TranscriptSentence] {
        lines.enumerated().map { index, line in
            TranscriptSentence(words: line.split(separator: " ").map(String.init), start: Double(index * 6))
        }
    }

    @Test func theBundledCatalogHasEveryTechniqueWithItsSteps() {
        #expect(catalog.techniques.count >= 12)
        #expect(Set(catalog.techniques.map(\.slashName)).count == catalog.techniques.count)
        for technique in catalog.techniques {
            #expect(!technique.steps.isEmpty)
            #expect(technique.steps.allSatisfy { $0.actions.allSatisfy { $0.hasPrefix("editor.") } })
            #expect(technique.rules.allSatisfy { !$0.why.isEmpty })
        }
    }

    @Test func techniquesHaveTheirOwnCategoryAndPlayALoop() {
        let recipes = StyleRecipe.all().filter { $0.technique != nil }
        #expect(recipes.count == catalog.techniques.count)
        #expect(recipes.allSatisfy { $0.shelf == .techniques && $0.shelf.category == .techniques })
        #expect(recipes.allSatisfy { $0.isPlaceable })
        #expect(recipes.allSatisfy { $0.overlay == nil && $0.plan == nil })
        #expect(recipes.first { $0.id == "techniques.punch-in" }?.slashName == "punch-in")
        #expect(RecipeCategory.techniques.shelves == [.techniques])
    }

    @Test func theSlashListNamesTechniques() {
        let library = RecipeEntry.library()
        let named = RecipeSlash.named(in: "Use /punch-in when I say the number, then /cut-filler", recipes: library)
        #expect(named.map(\.id) == ["punch-in", "cut-filler"])
        #expect(named.first?.kind == .technique(techniqueID: "techniques.punch-in"))
        #expect(named.first?.favoriteKey == "techniques.punch-in")
        #expect(RecipeEntry.isPlaceable("techniques.punch-in", in: library))
    }

    @Test func chirpyIsToldHowATechniqueIsDone() throws {
        let contexts = RecipeContext.named(in: ["Use /open-on-payoff when I say the result"], catalog: .bundled)
        let context = try #require(contexts.first)
        #expect(context.id == "open-on-payoff")
        #expect(context.action == nil)
        #expect(context.technique?.plans == 2)
        #expect(context.technique?.steps.flatMap(\.actions).contains("editor.clips.reorder") == true)

        let json = try JSONSerialization.jsonObject(with: JSONEncoder().encode(context)) as? [String: Any]
        let technique = try #require(json?["technique"] as? [String: Any])
        #expect(json?["action"] == nil)
        #expect((technique["rules"] as? [[String: Any]])?.first?["why"] != nil)
        #expect((technique["never"] as? [String])?.isEmpty == false)
        #expect((technique["scope"] as? [String: Any])?["moment"] as? String == "change")
    }

    @Test func aWholeVideoTechniqueAsksForTheWholeVideo() {
        var taken = Set<Int>()
        let line = TechniqueDraftLine.line(for: technique("cut-filler"), in: sentences(["So um I did it."]), taken: &taken)
        #expect(line == "Use /cut-filler on the whole video.")
        #expect(taken.isEmpty)
    }

    @Test func aMomentTechniqueNamesItsLine() {
        let talk = sentences([
            "Meal prep Sundays are ruining your week.",
            "I did that for eight months.",
            "So I stopped cooking five lunches.",
        ])
        var taken = Set<Int>()
        let hook = TechniqueDraftLine.line(for: technique("text-hook"), in: talk, taken: &taken)
        #expect(hook.hasPrefix("Use /text-hook on my opening line, \u{201C}Meal prep Sundays"))
        let beat = TechniqueDraftLine.line(for: technique("beat-before-punchline"), in: talk, taken: &taken)
        #expect(beat.hasPrefix("Use /beat-before-punchline on the cut before \u{201C}So I stopped"))
        #expect(taken == [0, 2])
    }
}

/// Picking a technique goes through the same pick tracking as an overlay:
/// a drafted line, a chip, a ring, and the line taken back out when it is
/// let go of while it still reads as written.
@MainActor
@Suite(.serialized)
struct TechniquePickTests {
    private let cutFiller = TechniqueCatalog.bundled.technique("cut-filler")!
    private let punchIn = TechniqueCatalog.bundled.technique("punch-in")!
    private let versus = BlockRecipeCatalog.bundled.blocks.first { $0.id == "cards.versus" }!

    private func session() async -> EditorSession {
        let session = EditorSession(store: TechniqueTestStore())
        await Task.yield()
        return session
    }

    @Test func pickingOpensChirpyWithALineAndPickingAgainLetsGo() async {
        let session = await session()
        session.pickTechniqueForChirpy(cutFiller)
        #expect(session.isAssistantOpen)
        #expect(session.isPickedForChirpy("cut-filler"))
        #expect(session.chirpyDraftText.contains("/cut-filler"))
        #expect(session.chirpyDraftEdit?.text == session.chirpyDraftText)

        session.pickTechniqueForChirpy(cutFiller)
        #expect(!session.isPickedForChirpy("cut-filler"))
        #expect(session.chirpyDraftText.isEmpty)
    }

    @Test func techniquesAndOverlaysPickTogether() async {
        let session = await session()
        session.pickOverlayForChirpy(versus)
        session.pickTechniqueForChirpy(punchIn)
        #expect(session.chirpyPicks.map(\.slashName) == ["versus", "punch-in"])
        let lines = session.chirpyDraftText.components(separatedBy: "\n")
        #expect(lines.count == 2 && lines[1].contains("/punch-in"))

        session.dropChirpyPick("versus")
        #expect(session.chirpyPicks.map(\.slashName) == ["punch-in"])
        #expect(!session.chirpyDraftText.contains("/versus"))
    }

    @Test func usingATechniqueFromTheBrowserPicksItOnce() async {
        let session = await session()
        let recipe = StyleRecipe(kind: .technique(cutFiller))
        await session.useRecipeAtPlayhead(recipe)
        await session.useRecipeAtPlayhead(recipe)
        #expect(session.chirpyPicks.map(\.slashName) == ["cut-filler"])
    }
}
