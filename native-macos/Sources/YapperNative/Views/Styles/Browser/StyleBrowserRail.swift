import SwiftUI

/// The browser's shelves down the left, each with how many looks the search
/// leaves on it.
struct StyleBrowserRail: View {
    @Binding var selection: StyleCategory?
    let counts: [StyleCategory: Int]

    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            row(nil, title: "All looks", count: counts.values.reduce(0, +))
            ForEach(StyleCategory.allCases, id: \.self) { category in
                row(category, title: category.label, count: counts[category] ?? 0)
            }
            Spacer(minLength: 0)
        }
        .padding(12)
        .frame(width: 208, alignment: .topLeading)
    }

    private func row(_ category: StyleCategory?, title: String, count: Int) -> some View {
        let isChosen = selection == category
        return Button { selection = category } label: {
            HStack(spacing: 8) {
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
