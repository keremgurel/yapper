import Foundation

/// What Chirpy is told about a technique named with a slash, beside its name
/// and summary in `RecipeContext`: when it fits, what to read in the take to
/// find where it applies, the steps with the actions each is made of, the
/// rules with their reasons, and what must never happen.
struct TechniqueContext: Encodable, Equatable {
    struct Scope: Encodable, Equatable {
        let kind: String
        let moment: String?
        let when: String?
    }

    let useWhen: String
    let scope: Scope
    let read: [String]
    let steps: [TechniqueRecipe.Step]
    let rules: [TechniqueRecipe.Rule]
    let never: [String]
    /// Two when the first plan splits clips the next one moves or speeds up.
    let plans: Int

    init(_ technique: TechniqueRecipe) {
        useWhen = technique.useWhen
        scope = Scope(kind: technique.scope.kind, moment: technique.scope.moment?.rawValue, when: technique.scope.when)
        read = technique.read
        steps = technique.steps
        rules = technique.rules
        never = technique.never
        plans = technique.plans
    }
}
