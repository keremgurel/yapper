import SwiftUI

/// What the panel says before anything has been imported.
struct MediaEmptyState: View {
    @ObservedObject var session: EditorSession

    var body: some View {
        WorkbenchEmptyState(
            glyph: .media,
            title: "No media yet",
            detail: "Drag videos or images in from Finder, or import them. They stay local on this Mac."
        ) {
            ImportMediaButton(session: session)
        }
    }
}
