import SwiftUI

/// The browser's bar: what it is, how many looks the search leaves, the
/// search field and the way out.
struct StyleBrowserTopBar: View {
    @Binding var query: String
    let count: Int
    let close: () -> Void

    var body: some View {
        HStack(spacing: 16) {
            VStack(alignment: .leading, spacing: 2) {
                Text("Styles").font(.studioSectionTitle)
                Text(count == 1 ? "1 look. Type its / name in Chirpy to use it" : "\(count) looks. Type a / name in Chirpy to use one")
                    .font(.studioCaption)
                    .foregroundStyle(Color.studioTextMuted)
            }
            Spacer(minLength: 16)
            AudioSearchField(search: $query, prompt: "Search looks", focusOnAppear: true)
                .frame(width: 280)
            Button(action: close) {
                Image(systemName: "xmark")
                    .font(.system(size: 13, weight: .semibold))
                    .frame(width: 30, height: 30)
                    .contentShape(Rectangle())
            }
            .buttonStyle(EditorGhostButtonStyle())
            .keyboardShortcut(.cancelAction)
            .studioHoverTip("Close", shortcut: "Esc")
            .accessibilityLabel("Close the style browser")
        }
        .padding(.horizontal, 24)
        .frame(height: 64)
    }
}
