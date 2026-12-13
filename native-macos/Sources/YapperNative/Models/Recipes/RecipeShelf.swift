import Foundation

/// The style browser's shelves, by what a look is for, in the order the rail
/// lists them: every way of framing the creator on camera together, then the
/// animated recipes by what they show. Each shelf sits in one
/// `RecipeCategory`.
enum RecipeShelf: String, CaseIterable, Sendable {
    case talkingHead
    case captions
    case hooks, emphasis, cards, numbers, product, scenes, transitions
    case backgrounds
    case techniques

    var label: String {
        switch self {
        case .talkingHead: "Framings"
        case .captions: "Captions"
        case .hooks: "Text and hooks"
        case .cards: "Cards and lists"
        case .numbers: "Numbers and data"
        case .product: "Product and UI"
        case .scenes: "Scenes"
        case .transitions: "Transitions"
        case .emphasis: "Light and emphasis"
        case .backgrounds: "Backgrounds"
        case .techniques: "Editing techniques"
        }
    }

    var category: RecipeCategory {
        switch self {
        case .talkingHead: .framings
        case .captions: .captions
        case .hooks, .emphasis, .cards, .numbers, .product, .scenes, .transitions: .overlays
        case .backgrounds: .backgrounds
        case .techniques: .techniques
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
        case "backgrounds": self = .backgrounds
        default: return nil
        }
    }
}
