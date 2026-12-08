import Foundation

/// Which part of the style browser is open: every look, the hearted ones, a
/// category, or one shelf inside a category.
enum RecipeBrowse: Hashable, Sendable {
    case all
    case favorites
    case category(RecipeCategory)
    case shelf(RecipeShelf)

    /// The category this row belongs to, for highlighting its parent in the
    /// rail. `nil` for All looks and Favorites.
    var category: RecipeCategory? {
        switch self {
        case .all, .favorites: nil
        case let .category(category): category
        case let .shelf(shelf): shelf.category
        }
    }
}

/// Which looks the style browser shows for a search and a shelf.
///
/// Every word typed has to be found in the look's name, its summary, its id
/// or its shelf's name, in any order and any case, so "clip corner" finds
/// Face cam and "list" finds /step-list.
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
        case let .category(category):
            return matching.filter { $0.shelf.category == category }
        case let .shelf(shelf):
            return matching.filter { $0.shelf == shelf }
        }
    }

    /// The still backgrounds the browser lists next to the moving ones. They
    /// show only under Backgrounds, where they are what the creator came for;
    /// in All looks they would bury the recipes.
    func apply(to backgrounds: [GradientBackground]) -> [GradientBackground] {
        guard selection == .category(.backgrounds) || selection == .shelf(.backgrounds) else { return [] }
        return backgrounds.filter(matches)
    }

    /// How many looks each row of the rail holds for the current search, so
    /// a shelf the search empties says 0 instead of leaving the grid blank.
    func counts(
        in recipes: [StyleRecipe],
        favorites: [String],
        backgrounds: [GradientBackground] = []
    ) -> [RecipeBrowse: Int] {
        var counts: [RecipeBrowse: Int] = [:]
        for recipe in recipes where matches(recipe) {
            counts[.all, default: 0] += 1
            counts[.category(recipe.shelf.category), default: 0] += 1
            counts[.shelf(recipe.shelf), default: 0] += 1
            if favorites.contains(recipe.id) { counts[.favorites, default: 0] += 1 }
        }
        let stills = backgrounds.filter(matches).count
        if stills > 0 {
            counts[.category(.backgrounds), default: 0] += stills
            counts[.shelf(.backgrounds), default: 0] += stills
        }
        return counts
    }

    private func matches(_ recipe: StyleRecipe) -> Bool {
        matches("\(recipe.name) \(recipe.summary) \(recipe.id) \(recipe.shelf.label) \(recipe.shelf.category.label)")
    }

    private func matches(_ background: GradientBackground) -> Bool {
        matches("\(background.name) \(background.mood.title) background gradient")
    }

    private func matches(_ haystack: String) -> Bool {
        let words = query.lowercased().split(whereSeparator: \.isWhitespace)
        guard !words.isEmpty else { return true }
        let text = haystack.lowercased()
        return words.allSatisfy { text.contains($0) }
    }
}
