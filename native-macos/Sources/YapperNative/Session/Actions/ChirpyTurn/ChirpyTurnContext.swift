import Foundation

@MainActor
extension EditorSession {
    /// What a turn step sends about the project: v1's snapshot plus the kept
    /// words with timeline times. Sent fresh every step, so the server's
    /// reads always see the edit as it is now. Stills are not sent up front:
    /// the turn asks for them with a look call when it needs them.
    func chirpyTurnContext() async throws -> [String: ActionJSON] {
        var context = try await chirpyContext()
        context["speech"] = .array(project.chirpySpeech)
        let recipes = RecipeContext.named(
            in: conversation.messages.filter { $0.author == .you }.map(\.text),
            catalog: StyleTemplateCatalog.bundled
        )
        if !recipes.isEmpty { context["recipes"] = try .encoding(recipes) }
        if let span = focusedLayoutSpan { context["focusedLayoutSpanID"] = .string(span.id.uuidString) }
        return context
    }
}
