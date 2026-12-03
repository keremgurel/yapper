import Foundation

/// `/half-and-half` in a message to Chirpy: naming a look from the style
/// library the way a slash command names a skill in Claude.
///
/// A look is named by its id, which never has a space, so unlike an `@` file
/// a slash ends at the first space. The `/` has to start the text or follow a
/// space, so a path, a URL or "and/or" is never read as a recipe.
enum RecipeSlash {
    /// The recipe the caret is inside, as a slice of the text.
    struct Span: Equatable, Sendable {
        /// Offset of the `/`.
        let from: Int
        /// Offset of the caret.
        let to: Int
        /// What has been typed after the `/`.
        let query: String
    }

    /// The recipe being typed at `caret`, or nil.
    static func slash(in value: String, caret: Int) -> Span? {
        let characters = Array(value)
        let caret = min(max(0, caret), characters.count)
        let before = characters[..<caret]
        guard let slash = before.lastIndex(of: "/") else { return nil }
        if slash > 0, !characters[slash - 1].isWhitespace { return nil }
        let query = String(characters[(slash + 1) ..< caret])
        guard !query.contains(where: \.isWhitespace) else { return nil }
        return Span(from: slash, to: caret, query: query)
    }

    /// Looks whose id or name holds the query, ids that start with it first.
    static func suggestions(_ recipes: [StyleTemplatePlan], query: String) -> [StyleTemplatePlan] {
        let wanted = query.lowercased()
        guard !wanted.isEmpty else { return recipes }
        let matching = recipes.filter {
            $0.id.lowercased().contains(wanted) || $0.name.lowercased().contains(wanted)
        }
        return matching.filter { $0.id.hasPrefix(wanted) } + matching.filter { !$0.id.hasPrefix(wanted) }
    }

    /// Puts `/id ` where the recipe was being typed, and says where the caret goes.
    static func applying(_ id: String, to value: String, span: Span) -> (value: String, caret: Int) {
        let characters = Array(value)
        let head = String(characters[..<span.from]) + "/" + id + " "
        var tail = String(characters[min(span.to, characters.count)...])
        if tail.first == " " { tail.removeFirst() }
        return (head + tail, head.count)
    }

    /// Every look the text names with a slash, in the order first named.
    static func named(in text: String, recipes: [StyleTemplatePlan]) -> [StyleTemplatePlan] {
        let characters = Array(text)
        var found: [StyleTemplatePlan] = []
        for index in characters.indices where characters[index] == "/" {
            if index > 0, !characters[index - 1].isWhitespace { continue }
            let word = String(characters[(index + 1)...].prefix { !$0.isWhitespace })
                .trimmingCharacters(in: .punctuationCharacters.subtracting(CharacterSet(charactersIn: "-")))
                .lowercased()
            guard let recipe = recipes.first(where: { $0.id == word }),
                  !found.contains(where: { $0.id == recipe.id }) else { continue }
            found.append(recipe)
        }
        return found
    }
}
