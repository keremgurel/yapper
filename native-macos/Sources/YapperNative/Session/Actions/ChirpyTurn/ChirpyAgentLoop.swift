import Foundation

/// The switch between Chirpy v1 (one plan, run once) and v2 (the turn loop
/// in `ChirpyTurnDriver`, which reads, edits, looks at the result and fixes
/// it). One preference for the whole app, in the View menu.
enum ChirpyAgentLoop {
    static let storageKey = "chirpyAgentLoop"
    /// Off until v2 beats v1 on the eval (docs/chirpy-eval.md).
    static let defaultOn = false

    static var isOn: Bool {
        UserDefaults.standard.object(forKey: storageKey) as? Bool ?? defaultOn
    }
}
