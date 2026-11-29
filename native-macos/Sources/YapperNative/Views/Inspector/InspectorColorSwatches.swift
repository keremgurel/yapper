import SwiftUI

/// A few colours text is actually set in, and the full picker after them.
struct InspectorColorSwatches: View {
    let color: StudioColor
    let onChange: (StudioColor, Bool) -> Void

    private static let swatches = ["#FFFFFF", "#FFD93D", "#B8F34A", "#FF7A21", "#FF5A5F", "#000000"]

    var body: some View {
        HStack(spacing: 4) {
            ForEach(Self.swatches, id: \.self) { hex in
                let swatch = StudioColor(hex: hex) ?? .white
                let isOn = swatch.hex.uppercased() == color.withOpacity(1).hex.uppercased()
                Button { onChange(swatch, false) } label: {
                    Circle()
                        .fill(swatch.swiftUIColor)
                        .frame(width: 20, height: 20)
                        .overlay { Circle().strokeBorder(Color.studioLineStrong, lineWidth: 0.7) }
                        .overlay {
                            if isOn { Circle().inset(by: -3).strokeBorder(Color.studioAccent, lineWidth: 1.5) }
                        }
                        .padding(3)
                        .contentShape(Circle())
                }
                .buttonStyle(.studioPlain)
                .help(hex)
                .accessibilityLabel("Colour \(hex)")
                .accessibilityAddTraits(isOn ? .isSelected : [])
            }
            Spacer(minLength: 4)
            // The swatch alone: its hex is in the picker it opens, and the
            // readout beside it pushed this row under its label.
            InspectorColorWell(color: color, showsHex: false, onChange: onChange)
        }
    }
}
