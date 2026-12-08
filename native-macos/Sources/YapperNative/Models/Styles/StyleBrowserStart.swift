import Foundation

/// Where the style browser opens when something outside it asks: the part of
/// the rail to show, and the look to have picked in the side preview.
struct StyleBrowserStart: Equatable, Sendable {
    var browse: RecipeBrowse
    var pick: String?
}
