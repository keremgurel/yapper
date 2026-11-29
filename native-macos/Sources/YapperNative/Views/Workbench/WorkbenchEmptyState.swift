import SwiftUI

/// What a pane shows when it has nothing in it yet: what is missing, what to
/// do about it, and the button that does it.
///
/// One shape for every tab. Each used to have its own: a card here, a bare
/// line there, a headline the size of a page title in the Transcript.
struct WorkbenchEmptyState<Action: View>: View {
    let glyph: StudioGlyphKind
    let title: String
    let detail: String
    @ViewBuilder var action: Action

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack(alignment: .top, spacing: 12) {
                StudioGlyph(glyph, size: 22)
                    .foregroundStyle(Color.studioTextMuted)
                    .frame(width: 28)
                VStack(alignment: .leading, spacing: 4) {
                    Text(title)
                        .font(.studioBodyStrong)
                    Text(detail)
                        .font(.studioCaption)
                        .foregroundStyle(Color.studioTextMuted)
                        .fixedSize(horizontal: false, vertical: true)
                }
            }
            action
        }
        .padding(16)
        .frame(maxWidth: 440, alignment: .leading)
        // A faint fill, not the raised surface: in light mode that one is
        // the panel's own white and the card disappeared.
        .background(
            Color.studioFaintFill,
            in: RoundedRectangle(cornerRadius: StudioRadius.field, style: .continuous)
        )
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .contain)
    }
}

extension WorkbenchEmptyState where Action == EmptyView {
    init(glyph: StudioGlyphKind, title: String, detail: String) {
        self.init(glyph: glyph, title: title, detail: detail) { EmptyView() }
    }
}

/// The way out of every empty pane in a project with no footage.
struct ImportMediaButton: View {
    @ObservedObject var session: EditorSession
    var title = "Import media"

    var body: some View {
        Button {
            ImportPanels.openMedia(for: session)
        } label: {
            StudioGlyphLabel(title, glyph: .plus, size: 13)
        }
        .buttonStyle(EditorPrimaryButtonStyle(size: .small))
        .disabled(session.isBusy)
        .help("Choose videos, pictures or audio to add to this project")
    }
}
