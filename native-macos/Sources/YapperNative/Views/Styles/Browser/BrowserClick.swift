import AppKit

/// A card's click in the style browser. The first click picks at once; the
/// second click of a double click uses the look. One tap handler reading the
/// click count, rather than a double-tap gesture beside a single-tap one,
/// because SwiftUI holds every single click back until a double click can no
/// longer happen, and the buttons inside the card wait along with it.
enum BrowserClick {
    @MainActor
    static func handle(pick: () -> Void, use: (() -> Void)?) {
        if (NSApp.currentEvent?.clickCount ?? 1) >= 2, let use {
            use()
        } else {
            pick()
        }
    }
}
