import SwiftUI

/// One category in the Styles tab: its name and count, a "See all" that opens
/// the recipe browser on it, and its looks on a line that scrolls sideways
/// and fades at the right edge to say there is more.
struct StylesTabSection<Row: View>: View {
    let category: RecipeCategory
    let count: Int
    let seeAll: () -> Void
    @ViewBuilder let row: () -> Row

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(alignment: .firstTextBaseline, spacing: 6) {
                Text(category.label)
                    .font(.studioLabelStrong)
                Text("\(count)")
                    .font(.studioTimecodeMicro)
                    .foregroundStyle(Color.studioTextMuted)
                Spacer(minLength: 8)
                Button("See all", action: seeAll)
                    .buttonStyle(EditorGhostButtonStyle())
                    .font(.studioCaption)
                    .studioHoverTip("Open \(category.label.lowercased()) in the recipe browser")
            }
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(alignment: .top, spacing: 10) {
                    row()
                }
                .padding(.vertical, 4)
                .padding(.leading, 4)
                .padding(.trailing, 32)
            }
            .padding(.leading, -4)
            .mask {
                HStack(spacing: 0) {
                    Rectangle()
                    LinearGradient(colors: [.black, .clear], startPoint: .leading, endPoint: .trailing)
                        .frame(width: 32)
                }
            }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(category.label)
    }
}
