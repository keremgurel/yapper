import Combine
import Foundation

/// The looks a creator hearted, kept on this Mac. Favorites get their own
/// shelf in the style browser and come first in Chirpy's `/` list.
@MainActor
final class RecipeFavorites: ObservableObject {
    static let shared = RecipeFavorites()
    static let defaultsKey = "styleRecipeFavorites"

    @Published private(set) var ids: [String]
    private let defaults: UserDefaults

    init(defaults: UserDefaults = .standard) {
        self.defaults = defaults
        ids = defaults.stringArray(forKey: Self.defaultsKey) ?? []
    }

    func contains(_ id: String) -> Bool { ids.contains(id) }

    /// Newest first, so the look just hearted is at the top of the shelf.
    func toggle(_ id: String) {
        if let index = ids.firstIndex(of: id) {
            ids.remove(at: index)
        } else {
            ids.insert(id, at: 0)
        }
        defaults.set(ids, forKey: Self.defaultsKey)
    }

    /// `items` with the hearted ones first, in the order they were hearted,
    /// and the rest in their own order.
    func favoritesFirst<Item>(_ items: [Item], id: (Item) -> String) -> [Item] {
        let hearted = ids.compactMap { favorite in items.first { id($0) == favorite } }
        return hearted + items.filter { !ids.contains(id($0)) }
    }
}
