import SwiftUI

/// Floats over the grid while looks are selected: how many, copy their
/// `/names`, or start a message to Chirpy with all of them named.
struct RecipeSelectionBar: View {
    let count: Int
    let copy: () -> Void
    let useInChirpy: () -> Void
    let clear: () -> Void
    @State private var copied = false

    var body: some View {
        HStack(spacing: 10) {
            Text(count == 1 ? "1 selected" : "\(count) selected")
                .font(.studioBodyStrong)
                .padding(.leading, 8)
            Button(copied ? "Copied" : "Copy selected") {
                copy()
                copied = true
                Task {
                    try? await Task.sleep(for: .seconds(1.4))
                    copied = false
                }
            }
            .buttonStyle(EditorSecondaryButtonStyle(size: .small))
            Button("Use in Chirpy", action: useInChirpy)
                .buttonStyle(EditorPrimaryButtonStyle(size: .small))
            Button("Clear", action: clear)
                .buttonStyle(EditorGhostButtonStyle())
                .keyboardShortcut(.cancelAction)
        }
        .padding(8)
        .background(Capsule().fill(Color.raisedBackground))
        .overlay(Capsule().strokeBorder(Color.studioLineStrong, lineWidth: 1))
        .shadow(color: .black.opacity(0.45), radius: 22, y: 10)
    }
}
