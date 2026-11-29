import SwiftUI

/// An icon-only button the height of every other control in a panel, with its
/// name on hover. For the small actions that sit at the end of a row.
struct InspectorIconButton: View {
    let title: String
    let systemImage: String
    var isOn = false
    let action: () -> Void

    @Environment(\.isEnabled) private var isEnabled
    @State private var isHovering = false

    var body: some View {
        Button(action: action) {
            Image(systemName: systemImage)
                .font(.system(size: 12, weight: .medium))
                .foregroundStyle(isOn ? Color.primary : Color.studioTextMuted)
                .frame(width: InspectorMetrics.controlHeight, height: InspectorMetrics.controlHeight)
                .background(fill, in: RoundedRectangle(cornerRadius: StudioRadius.control, style: .continuous))
                .contentShape(Rectangle())
        }
        .buttonStyle(.studioPlain)
        .opacity(isEnabled ? 1 : 0.4)
        .onHover { isHovering = $0 }
        .studioHoverTip(title)
        .accessibilityLabel(title)
        .accessibilityAddTraits(isOn ? .isSelected : [])
    }

    private var fill: Color {
        if isOn { return .studioSelectedFill }
        return isHovering && isEnabled ? .studioFaintFill : .studioTray
    }
}
