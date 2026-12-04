import Foundation

/// The style browser's shelves, by what a look is for, in the order the rail
/// lists them: the five kinds of layout first, then the animated recipes.
enum RecipeShelf: String, CaseIterable, Sendable {
    case justYou, split, speakerCard, overClip, sideBySide
    case captions, hooks, cards, numbers, transitions, emphasis

    var label: String {
        switch self {
        case .justYou: "Just you"
        case .split: "Split screen"
        case .speakerCard: "Speaker card"
        case .overClip: "Over a clip"
        case .sideBySide: "Side by side"
        case .captions: "Captions"
        case .hooks: "Text hooks"
        case .cards: "Cards and lists"
        case .numbers: "Numbers"
        case .transitions: "Transitions"
        case .emphasis: "Light and emphasis"
        }
    }

    init(_ category: StyleCategory) {
        switch category {
        case .you: self = .justYou
        case .split: self = .split
        case .card: self = .speakerCard
        case .overClip: self = .overClip
        case .sideBySide: self = .sideBySide
        }
    }

    /// A block's shelf from the catalog, `nil` for one this build does not know.
    init?(blockShelf: String) {
        switch blockShelf {
        case "captions": self = .captions
        case "hooks": self = .hooks
        case "cards": self = .cards
        case "numbers": self = .numbers
        case "transitions": self = .transitions
        case "emphasis": self = .emphasis
        default: return nil
        }
    }
}
