import SwiftUI

/// The browser's categories down the left with how many looks the search
/// leaves in each: everything, the hearted ones, then the four categories.
/// Overlays, the only one with several shelves, lists them under it,
/// indented. A shelf with nothing on it is left out until something is.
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
                Divider().overlay(Color.studioLine).padding(.vertical, 8).padding(.horizontal, 14)
                ForEach(RecipeCategory.allCases, id: \.self) { category in
                    row(.category(category), title: category.label, glyph: nil)
                    let shelves = category.shelves
                    if shelves.count > 1 {
                        ForEach(shelves, id: \.self) { shelf in
                            if (counts[.shelf(shelf)] ?? 0) > 0 || selection == .shelf(shelf) {
                                row(.shelf(shelf), title: shelf.label, glyph: nil, indent: true)
                            }
                        }
                    }
                }
            }
            .padding(.vertical, 28)
            .padding(.horizontal, 16)
        }
        .frame(width: 284, alignment: .topLeading)
    }

    private func row(_ browse: RecipeBrowse, title: String, glyph: String?, indent: Bool = false) -> some View {
        let isChosen = selection == browse
        let count = counts[browse] ?? 0
        return Button { selection = browse } label: {
            HStack(spacing: 8) {
                if let glyph {
                    Image(systemName: isChosen ? glyph + ".fill" : glyph)
                        .font(.studioCaptionStrong)
                }
                Text(title)
                    .font(isChosen ? .studioBodyStrong : (indent ? .studioCaption : .studioBody))
                Spacer(minLength: 8)
                Text("\(count)")
                    .font(.studioTimecodeMicro)
                    .opacity(0.7)
            }
            .foregroundStyle(isChosen ? Color.editorBackground : (indent ? Color.studioTextMuted : Color.primary.opacity(0.82)))
            .padding(.horizontal, 14)
            .frame(height: indent ? 32 : 38)
            .background {
                // The text color's opposite: white on the dark theme, near black on
                // the light one.
                Capsule().fill(isChosen ? Color.primary.opacity(0.92) : Color.clear)
            }
            .contentShape(Capsule())
        }
        .buttonStyle(.studioPlain)
        .clickableCursor()
        .padding(.leading, indent ? 18 : 0)
        .accessibilityAddTraits(isChosen ? .isSelected : [])
        .accessibilityLabel("\(title), \(count)")
    }
}
