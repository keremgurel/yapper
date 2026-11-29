import SwiftUI

/// The font, on one row: its name set in itself, and the nine faces in a
/// popover behind it.
///
/// Nine names side by side were wider than a narrow pane and pushed the whole
/// panel off its edge. One row costs the panel one row.
struct InspectorFontPicker: View {
    let selection: TextLayerFont
    let onSelect: (TextLayerFont) -> Void

    @State private var isOpen = false
    @State private var isHovering = false
    @Environment(\.inspectorFillsWidth) private var fillsWidth

    var body: some View {
        Button {
            isOpen.toggle()
        } label: {
            HStack(spacing: 8) {
                Text(selection.title)
                    .font(selection.previewFont(size: 13))
                    .lineLimit(1)
                Spacer(minLength: 4)
                Image(systemName: "chevron.down")
                    .font(.system(size: 8, weight: .bold))
                    .foregroundStyle(Color.studioTextMuted)
            }
            .padding(.horizontal, 9)
            .frame(maxWidth: fillsWidth ? .infinity : 200)
            .frame(height: InspectorMetrics.controlHeight)
            .background(
                isHovering ? Color.studioFaintFill : Color.studioTray,
                in: RoundedRectangle(cornerRadius: StudioRadius.field, style: .continuous)
            )
            .contentShape(Rectangle())
        }
        .buttonStyle(.studioPlain)
        .onHover { isHovering = $0 }
        .accessibilityLabel("Font")
        .accessibilityValue(selection.title)
        .popover(isPresented: $isOpen, arrowEdge: .bottom) {
            InspectorFontGrid(selection: selection) { font in
                onSelect(font)
                isOpen = false
            }
            .padding(12)
            .frame(width: 300)
        }
    }
}

/// The nine faces, each set in itself.
struct InspectorFontGrid: View {
    let selection: TextLayerFont
    let onSelect: (TextLayerFont) -> Void

    var body: some View {
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 3), spacing: 8) {
            ForEach(TextLayerFont.allCases) { font in
                let isOn = font == selection
                Button { onSelect(font) } label: {
                    VStack(spacing: 3) {
                        Text("Aa").font(font.previewFont(size: 17))
                        Text(font.title).font(.studioCaption).foregroundStyle(Color.studioTextMuted)
                    }
                    .frame(maxWidth: .infinity)
                    .frame(height: 52)
                    .background(
                        isOn ? Color.studioSelectedFill : Color.studioFaintFill,
                        in: RoundedRectangle(cornerRadius: StudioRadius.field, style: .continuous)
                    )
                    .overlay {
                        RoundedRectangle(cornerRadius: StudioRadius.field, style: .continuous)
                            .strokeBorder(isOn ? Color.studioAccent : Color.studioLine, lineWidth: isOn ? 1.5 : 0.5)
                    }
                    .contentShape(Rectangle())
                }
                .buttonStyle(.studioPlain)
                .accessibilityLabel(font.title)
                .accessibilityAddTraits(isOn ? .isSelected : [])
            }
        }
    }
}
