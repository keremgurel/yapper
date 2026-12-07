import Foundation

/// The style browser's shelves, by what a look is for, in the order the rail
/// lists them: every layout of the creator on camera together under Talking
/// head, then the animated recipes by what they show.
enum RecipeShelf: String, CaseIterable, Sendable {
    case talkingHead
    case captions, hooks, cards, numbers, product, scenes, transitions, emphasis

    var label: String {
        switch self {
        case .talkingHead: "Talking head"
        case .captions: "Captions"
        case .hooks: "Text and hooks"
        case .cards: "Cards and lists"
        case .numbers: "Numbers and data"
        case .product: "Product and UI"
        case .scenes: "Scenes"
        case .transitions: "Transitions and backgrounds"
        case .emphasis: "Light and emphasis"
        }
    }

    /// Every layout is a way of showing the creator on camera; the browser
    /// keeps them on one shelf and the cards say which kind each is.
    init(_ category: StyleCategory) { self = .talkingHead }

    /// A block's shelf from the catalog, `nil` for one this build does not know.
    init?(blockShelf: String) {
        switch blockShelf {
        case "captions": self = .captions
        case "hooks": self = .hooks
        case "cards": self = .cards
        case "numbers": self = .numbers
        case "product": self = .product
        case "scenes": self = .scenes
        case "transitions": self = .transitions
        case "emphasis": self = .emphasis
        default: return nil
        }
    }
}
