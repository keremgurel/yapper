import Foundation

/// Which shelf of the style browser is open: every look, the hearted ones,
/// or one shelf.
enum RecipeBrowse: Hashable, Sendable {
    case all
    case favorites
    case shelf(RecipeShelf)
}

/// Which looks the style browser shows for a search and a shelf.
///
/// Every word typed has to be found in the look's name, its summary, its id
/// or its shelf's name, in any order and any case, so "clip corner" finds
/// Face cam and "list" finds /list-reveal.
struct StyleBrowserFilter: Equatable, Sendable {
    var query = ""
    var selection: RecipeBrowse = .all

    /// Favorites are listed newest heart first; every other shelf keeps the
    /// library's order.
    func apply(to recipes: [StyleRecipe], favorites: [String]) -> [StyleRecipe] {
        let matching = recipes.filter(matches)
        switch selection {
        case .all:
            return matching
        case .favorites:
            return favorites.compactMap { id in matching.first { $0.id == id } }
        case let .shelf(shelf):
            return matching.filter { $0.shelf == shelf }
        }
    }

    /// How many looks each row of the rail holds for the current search, so
    /// a shelf the search empties says 0 instead of leaving the grid blank.
    func counts(in recipes: [StyleRecipe], favorites: [String]) -> [RecipeBrowse: Int] {
        var counts: [RecipeBrowse: Int] = [:]
        for recipe in recipes where matches(recipe) {
            counts[.all, default: 0] += 1
            counts[.shelf(recipe.shelf), default: 0] += 1
            if favorites.contains(recipe.id) { counts[.favorites, default: 0] += 1 }
        }
        return counts
    }

    private func matches(_ recipe: StyleRecipe) -> Bool {
        let words = query.lowercased().split(whereSeparator: \.isWhitespace)
        guard !words.isEmpty else { return true }
        let haystack = "\(recipe.name) \(recipe.summary) \(recipe.id) \(recipe.shelf.label)".lowercased()
        return words.allSatisfy { haystack.contains($0) }
    }
}
