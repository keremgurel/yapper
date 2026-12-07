import SwiftUI

/// The browser's categories down the left with how many looks the search
/// leaves in each: everything, the hearted ones, then a shelf per kind of
/// look. A shelf with nothing on it is left out until something is.
struct StyleBrowserRail: View {
    @Binding var selection: RecipeBrowse
    let counts: [RecipeBrowse: Int]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 4) {
                Text("CATEGORIES")
                    .font(.studioMicro)
                    .tracking(1.2)
                    .foregroundStyle(Color.studioTextMuted)
                    .padding(.horizontal, 14)
                    .padding(.bottom, 8)
                row(.all, title: "All looks", glyph: nil)
                row(.favorites, title: "Favorites", glyph: "heart")
                ForEach(RecipeShelf.allCases, id: \.self) { shelf in
                    if (counts[.shelf(shelf)] ?? 0) > 0 || selection == .shelf(shelf) {
                        row(.shelf(shelf), title: shelf.label, glyph: nil)
                    }
                }
            }
            .padding(.vertical, 28)
            .padding(.horizontal, 16)
        }
        .frame(width: 284, alignment: .topLeading)
    }

    private func row(_ browse: RecipeBrowse, title: String, glyph: String?) -> some View {
        let isChosen = selection == browse
        let count = counts[browse] ?? 0
        return Button { selection = browse } label: {
            HStack(spacing: 8) {
                if let glyph {
                    Image(systemName: isChosen ? glyph + ".fill" : glyph)
                        .font(.studioCaptionStrong)
                }
                Text(title)
                    .font(isChosen ? .studioBodyStrong : .studioBody)
                Spacer(minLength: 8)
                Text("\(count)")
                    .font(.studioTimecodeMicro)
                    .opacity(0.7)
            }
            .foregroundStyle(isChosen ? Color.black : Color.studioTextMuted)
            .padding(.horizontal, 14)
            .frame(height: 38)
            .background {
                Capsule().fill(isChosen ? Color.white.opacity(0.92) : Color.clear)
            }
            .contentShape(Capsule())
        }
        .buttonStyle(.studioPlain)
        .clickableCursor()
        .accessibilityAddTraits(isChosen ? .isSelected : [])
        .accessibilityLabel("\(title), \(count)")
    }
}
