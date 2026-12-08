import Foundation

/// The four kinds of look the Styles tab and the recipe browser are sorted
/// into, by what a look does to the video: how the creator is framed, how the
/// words animate, what goes over the picture, and what sits behind it.
enum RecipeCategory: String, CaseIterable, Sendable {
    case framings, captions, overlays, backgrounds

    var label: String {
        switch self {
        case .framings: "Framings"
        case .captions: "Captions"
        case .overlays: "Overlays"
        case .backgrounds: "Backgrounds"
        }
    }

    /// The shelves under this category, in rail order. Only Overlays has more
    /// than one.
    var shelves: [RecipeShelf] {
        RecipeShelf.allCases.filter { $0.category == self }
    }
}
