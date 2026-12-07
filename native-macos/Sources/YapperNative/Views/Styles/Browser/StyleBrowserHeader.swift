import SwiftUI

/// The top of the style browser: what this is, how much is in it, the
/// search, and the way out.
struct StyleBrowserHeader: View {
    @Binding var query: String
    let lookCount: Int
    let favoriteCount: Int
    let close: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 18) {
            HStack(alignment: .top, spacing: 24) {
                VStack(alignment: .leading, spacing: 8) {
                    Text("Recipes")
                        .font(.system(size: 40, weight: .heavy))
                        .tracking(-1)
                    Text("Every look Yapper can make. Watch them play, heart the ones you like, then name them in Chirpy with / and say what to change.")
                        .font(.studioBody)
                        .foregroundStyle(Color.studioTextMuted)
                        .fixedSize(horizontal: false, vertical: true)
                        .frame(maxWidth: 620, alignment: .leading)
                }
                Spacer(minLength: 16)
                HStack(spacing: 22) {
                    stat("Looks", lookCount)
                    stat("Favorites", favoriteCount)
                }
                .padding(.horizontal, 18)
                .padding(.vertical, 12)
                .background(RoundedRectangle(cornerRadius: 14).strokeBorder(Color.studioLineStrong, lineWidth: 1))
                Button(action: close) {
                    Image(systemName: "xmark")
                        .font(.system(size: 13, weight: .semibold))
                        .frame(width: 32, height: 32)
                        .contentShape(Rectangle())
                }
                .buttonStyle(EditorGhostButtonStyle())
                .keyboardShortcut(.cancelAction)
                .studioHoverTip("Close", shortcut: "Esc")
                .accessibilityLabel("Close the recipes")
            }
            AudioSearchField(search: $query, prompt: "Search names, uses and looks", focusOnAppear: true)
                .padding(.horizontal, 14)
                .frame(height: 44)
                .background(RoundedRectangle(cornerRadius: 12).fill(Color.studioInputBackground))
                .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(Color.studioLineStrong, lineWidth: 1))
        }
    }

    private func stat(_ label: String, _ value: Int) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(label)
                .font(.studioCaption)
                .foregroundStyle(Color.studioTextMuted)
            Text("\(value)")
                .font(.system(size: 22, weight: .bold, design: .monospaced))
        }
    }
}
