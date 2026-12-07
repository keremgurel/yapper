import SwiftUI

/// The library and editor use the same search control and matching rules.
struct AudioSearchField: View {
    @Binding var search: String
    var prompt = "Search sounds"
    /// Puts the cursor in the field when it appears, for a page whose first
    /// job is finding something.
    var focusOnAppear = false
    /// Taller where search is the page's main control, as on the recipes page.
    var height: CGFloat = 28
    @FocusState private var isFocused: Bool

    var body: some View {
        HStack(spacing: 6) {
            Image(systemName: "magnifyingglass")
                .font(.studioCaptionStrong)
                .foregroundStyle(.secondary)
                .accessibilityHidden(true)
            TextField(prompt, text: $search)
                .textFieldStyle(.plain)
                .font(.studioBody)
                .focused($isFocused)
                .accessibilityLabel(prompt)
            if !search.isEmpty {
                Button {
                    search = ""
                    isFocused = true
                } label: {
                    Image(systemName: "xmark.circle.fill")
                        .font(.studioCaption)
                        .foregroundStyle(.secondary)
                }
                .buttonStyle(.studioPlain)
                .clickableCursor()
                .accessibilityLabel("Clear search")
                .help("Clear search")
            }
        }
        .padding(.horizontal, height > 28 ? 16 : 9)
        .frame(height: height)
        .onAppear { if focusOnAppear { isFocused = true } }
        .background {
            Capsule().fill(Color.studioInputBackground)
                .overlay {
                    Capsule().strokeBorder(
                        isFocused ? Color.studioLineStrong : Color.studioLine,
                        lineWidth: 1
                    )
                }
        }
    }
}
