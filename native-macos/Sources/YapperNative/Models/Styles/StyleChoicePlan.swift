import Foundation

/// One switch of a look that the style browser offers before the look is
/// applied: a corner, a shape, a side, a background. Compiled from the
/// style library's options (`src/lib/style-library/native/compile-choices.ts`).
/// Values are text, "true" and "false" for a toggle.
struct StyleChoicePlan: Decodable, Equatable, Sendable, Identifiable {
    enum Kind: String, Decodable, Sendable {
        case choice, toggle
    }

    struct Value: Decodable, Equatable, Sendable, Identifiable {
        let value: String
        let label: String
        var id: String { value }
    }

    let id: String
    let label: String
    let kind: Kind
    let `default`: String
    let choices: [Value]
}

/// The look with one value set for each of its switches, compiled whole so
/// the editor never works out a layout itself.
struct StyleVariantPlan: Decodable, Equatable, Sendable {
    let values: [String: String]
    let layout: StyleLayoutPlan
    let backdrop: ProjectBackdropInput?
    let captions: StyleCaptionPlan?
}
