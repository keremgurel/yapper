import Foundation

/// A shelf of the style browser, by what a look puts on screen. Compiled
/// from the style library's `TemplateCategory`.
enum StyleCategory: String, Decodable, CaseIterable, Sendable {
    case you
    case split
    case card
    case overClip
    case sideBySide

    var label: String {
        switch self {
        case .you: "Just you"
        case .split: "Split screen"
        case .card: "Speaker card"
        case .overClip: "Over a clip"
        case .sideBySide: "Side by side"
        }
    }
}

extension StyleTemplatePlan {
    /// A plan from a catalog that had no shelves is about you alone.
    var shelf: StyleCategory { category ?? .you }
}
