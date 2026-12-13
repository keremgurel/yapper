import Foundation

/// The kinds of recipe the Styles tab and the recipe browser are sorted
/// into, by what each does to the video: how the creator is framed, how the
/// words animate, what goes over the picture, what sits behind it, and how
/// the take itself is cut and paced.
enum RecipeCategory: String, CaseIterable, Sendable {
    case framings, captions, overlays, backgrounds, techniques

    var label: String {
        switch self {
        case .framings: "Framings"
        case .captions: "Captions"
        case .overlays: "Overlays"
        case .backgrounds: "Backgrounds"
        case .techniques: "Techniques"
        }
    }

    /// The shelves under this category, in rail order. Only Overlays has more
    /// than one.
    var shelves: [RecipeShelf] {
        RecipeShelf.allCases.filter { $0.category == self }
    }
}
