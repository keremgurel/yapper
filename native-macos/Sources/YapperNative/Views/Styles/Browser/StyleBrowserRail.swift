import SwiftUI

/// The browser's shelves down the left with how many looks the search
/// leaves on each: favorites, everything, then a shelf per kind of look.
/// A shelf with nothing on it is left out until something is.
struct StyleBrowserRail: View {
    @Binding var selection: RecipeBrowse
    let counts: [RecipeBrowse: Int]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 2) {
                row(.favorites, title: "Favorites", glyph: "heart")
                row(.all, title: "All looks", glyph: nil)
                Divider().padding(.vertical, 8)
                ForEach(RecipeShelf.allCases, id: \.self) { shelf in
                    if (counts[.shelf(shelf)] ?? 0) > 0 || selection == .shelf(shelf) {
                        row(.shelf(shelf), title: shelf.label, glyph: nil)
                    }
                }
            }
            .padding(12)
        }
        .frame(width: 208, alignment: .topLeading)
    }

    private func row(_ browse: RecipeBrowse, title: String, glyph: String?) -> some View {
        let isChosen = selection == browse
        let count = counts[browse] ?? 0
        return Button { selection = browse } label: {
            HStack(spacing: 8) {
                if let glyph {
                    Image(systemName: isChosen ? glyph + ".fill" : glyph)
                        .font(.studioCaptionStrong)
                        .foregroundStyle(Color.studioTextMuted)
                }
                Text(title)
                    .font(isChosen ? .studioBodyStrong : .studioBody)
                    .foregroundStyle(isChosen ? Color.primary : Color.studioTextMuted)
                Spacer(minLength: 8)
                Text("\(count)")
                    .font(.studioTimecodeMicro)
                    .foregroundStyle(Color.studioTextMuted)
            }
            .padding(.horizontal, 10)
            .frame(height: 30)
            .background {
                RoundedRectangle(cornerRadius: StudioRadius.field, style: .continuous)
                    .fill(isChosen ? Color.studioFaintFill : Color.clear)
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.studioPlain)
        .clickableCursor()
        .accessibilityAddTraits(isChosen ? .isSelected : [])
        .accessibilityLabel("\(title), \(count)")
    }
}
