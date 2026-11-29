import SwiftUI

/// Turns the platform guides on the preview on and off.
struct PreviewGuidesToggle: View {
    @AppStorage(PreviewGuides.storageKey) private var showsGuides = false

    var body: some View {
        Button {
            showsGuides.toggle()
        } label: {
            StudioGlyph(.guides, size: 15)
                .foregroundStyle(showsGuides ? Color.primary : Color.studioTextMuted)
        }
        .buttonStyle(StudioBarButtonStyle(isProminent: false))
        .background(
            showsGuides ? Color.studioSelectedFill : Color.clear,
            in: RoundedRectangle(cornerRadius: StudioRadius.control, style: .continuous)
        )
        .help(showsGuides ? "Hide guides · ⌘'" : "Show where an app's buttons and caption cover the video · ⌘'")
        .accessibilityLabel("Show guides")
        .accessibilityAddTraits(showsGuides ? .isSelected : [])
    }
}
