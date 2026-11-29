import SwiftUI

private struct InspectorSectionDepthKey: EnvironmentKey { static let defaultValue = 0 }

extension EnvironmentValues {
    /// How many sections this view sits inside. A section at the top of a pane
    /// gets the larger header; one folded inside another gets the smaller, so
    /// the two never look like siblings.
    var inspectorSectionDepth: Int {
        get { self[InspectorSectionDepthKey.self] }
        set { self[InspectorSectionDepthKey.self] = newValue }
    }
}

/// The folding arrow and name that open every section, at one size per depth.
struct InspectorSectionTitle: View {
    let title: String
    let isOpen: Bool
    @Environment(\.inspectorSectionDepth) private var depth

    var body: some View {
        HStack(spacing: 6) {
            Image(systemName: "chevron.right")
                .font(.system(size: 9, weight: .semibold))
                .foregroundStyle(Color.studioTextMuted)
                .rotationEffect(.degrees(isOpen ? 90 : 0))
                .frame(width: 10)
            Text(title)
                .font(depth == 0 ? .studioBodyStrong : .studioLabelStrong)
                .foregroundStyle(.primary)
                .lineLimit(1)
        }
    }

    static func height(depth: Int) -> CGFloat {
        depth == 0 ? InspectorMetrics.sectionHeaderHeight : InspectorMetrics.nestedSectionHeaderHeight
    }
}
