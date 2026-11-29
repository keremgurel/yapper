import SwiftUI

/// Which part of the editor gets the most room, chosen from a popover of
/// small pictures of each layout.
struct EditorLayoutMenuButton: View {
    @AppStorage("editorLayoutMode") private var layoutModeRaw = EditorLayoutMode.tallPreview.rawValue
    @State private var isOpen = false

    private var mode: EditorLayoutMode {
        EditorLayoutMode(rawValue: layoutModeRaw) ?? .tallPreview
    }

    var body: some View {
        Button {
            isOpen.toggle()
        } label: {
            StudioGlyph(mode.glyph, size: 17)
                .frame(width: 30, height: 28)
                .background(
                    isOpen ? Color.studioSelectedFill : Color.clear,
                    in: RoundedRectangle(cornerRadius: StudioRadius.control, style: .continuous)
                )
                .contentShape(Rectangle())
        }
        .buttonStyle(.studioPlain)
        .foregroundStyle(Color.studioTextMuted)
        .studioHoverTip("Layout")
        .accessibilityLabel("Layout")
        .accessibilityValue(mode.title)
        .popover(isPresented: $isOpen, arrowEdge: .bottom) {
            VStack(alignment: .leading, spacing: 4) {
                Text("Give the most room to")
                    .font(.studioCaptionStrong)
                    .foregroundStyle(Color.studioTextMuted)
                    .padding(.horizontal, 8)
                    .padding(.bottom, 2)
                ForEach(EditorLayoutMode.allCases) { option in
                    optionRow(option)
                }
            }
            .padding(10)
            .frame(width: 300)
        }
    }

    private func optionRow(_ option: EditorLayoutMode) -> some View {
        let isSelected = option == mode
        return Button {
            layoutModeRaw = option.rawValue
            isOpen = false
        } label: {
            HStack(spacing: 12) {
                StudioGlyph(option.glyph, size: 30)
                    .foregroundStyle(isSelected ? Color.primary : Color.studioTextMuted)
                    .frame(width: 48, height: 44)
                    .background(Color.studioFaintFill, in: RoundedRectangle(cornerRadius: 8, style: .continuous))
                    .overlay(
                        RoundedRectangle(cornerRadius: 8, style: .continuous)
                            .stroke(isSelected ? Color.primary : Color.clear, lineWidth: 1.5)
                    )
                VStack(alignment: .leading, spacing: 2) {
                    Text(option.title).font(.studioBodyStrong)
                    Text(option.detail)
                        .font(.studioCaption)
                        .foregroundStyle(Color.studioTextMuted)
                }
                Spacer(minLength: 0)
            }
            .padding(6)
            .contentShape(Rectangle())
        }
        .buttonStyle(.studioPlain)
        .accessibilityAddTraits(isSelected ? .isSelected : [])
    }
}
