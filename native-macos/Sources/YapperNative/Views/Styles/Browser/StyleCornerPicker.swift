import SwiftUI

/// Which corner of the frame something sits in, chosen on four small frames
/// that each show it there. "Bottom left" in a row of words was slower to
/// read than the picture of it.
struct StyleCornerPicker: View {
    let option: StyleChoicePlan
    let selection: String
    let select: (String) -> Void

    private static let corners = ["topLeft", "topRight", "bottomLeft", "bottomRight"]

    /// Whether `option` is a choice of corners.
    static func fits(_ option: StyleChoicePlan) -> Bool {
        !option.choices.isEmpty && option.choices.allSatisfy { corners.contains($0.value) }
    }

    var body: some View {
        HStack(spacing: 8) {
            // In reading order, top left first, whatever order the catalog
            // lists them in.
            ForEach(option.choices.sorted { Self.corners.firstIndex(of: $0.value) ?? 0 < Self.corners.firstIndex(of: $1.value) ?? 0 }) { choice in
                tile(choice)
            }
        }
    }

    private func tile(_ choice: StyleChoicePlan.Value) -> some View {
        let isSelected = choice.value == selection
        let frame = RoundedRectangle(cornerRadius: 5, style: .continuous)
        return Button {
            select(choice.value)
        } label: {
            frame
                .fill(Color.studioTray)
                .overlay(alignment: alignment(choice.value)) {
                    RoundedRectangle(cornerRadius: 2.5, style: .continuous)
                        .fill(isSelected ? Color.studioAccent : Color.studioTextMuted.opacity(0.7))
                        .frame(width: 12, height: 16)
                        .padding(4)
                }
                .overlay {
                    frame.strokeBorder(isSelected ? Color.studioAccent : Color.studioLine, lineWidth: isSelected ? 1.5 : 1)
                }
                .frame(width: 40, height: 56)
                .contentShape(frame)
        }
        .buttonStyle(.studioPlain)
        .clickableCursor()
        .studioHoverTip(choice.label)
        .accessibilityLabel(choice.label)
        .accessibilityAddTraits(isSelected ? [.isButton, .isSelected] : .isButton)
    }

    private func alignment(_ corner: String) -> Alignment {
        switch corner {
        case "topLeft": .topLeading
        case "topRight": .topTrailing
        case "bottomLeft": .bottomLeading
        default: .bottomTrailing
        }
    }
}
