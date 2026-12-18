import Foundation

/// The switch between Chirpy v1 (one plan, run once) and v2 (the turn loop
/// in `ChirpyTurnDriver`, which reads, edits, looks at the result and fixes
/// it). One preference for the whole app, in the View menu.
enum ChirpyAgentLoop {
    static let storageKey = "chirpyAgentLoop"
    /// On since v2 cleared the eval bar on 2026-12-14 (docs/chirpy-eval.md).
    /// The View menu still turns it off.
    static let defaultOn = true

    static var isOn: Bool {
        UserDefaults.standard.object(forKey: storageKey) as? Bool ?? defaultOn
    }
}
