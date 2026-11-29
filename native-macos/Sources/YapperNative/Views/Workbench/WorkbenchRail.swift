import SwiftUI
import UniformTypeIdentifiers

/// The editor's tabs, down the left edge, always there.
///
/// A click shows the tab in the focused pane; a click on the tab that pane
/// already shows closes it. Dragging a tab onto the panels opens it there or
/// beside, and dragging it up or down the rail reorders it.
struct WorkbenchRail: View {
    @ObservedObject var session: EditorSession
    @ObservedObject var tabs: WorkbenchTabsState

    static let width: CGFloat = 68

    var body: some View {
        ScrollView(.vertical, showsIndicators: false) {
            VStack(spacing: 2) {
                ForEach(tabs.order) { tab in
                    Button {
                        tabs.select(tab)
                    } label: {
                        WorkbenchRailItem(tab: tab, state: state(of: tab))
                    }
                    .buttonStyle(.studioPlain)
                    .help(help(for: tab))
                    .accessibilityLabel(tab.rawValue)
                    .accessibilityAddTraits(tabs.slot(of: tab) != nil ? .isSelected : [])
                    .onDrag {
                        let provider = NSItemProvider(object: tab.rawValue as NSString)
                        provider.suggestedName = tab.rawValue
                        return provider
                    }
                    .onDrop(
                        of: [UTType.utf8PlainText.identifier],
                        delegate: WorkbenchDropDelegate { raw, _ in
                            guard let moving = WorkbenchTab(rawValue: raw) else { return }
                            tabs.move(moving, before: tab)
                        }
                    )
                }
            }
            .padding(.vertical, 8)
        }
        .frame(width: Self.width)
        .frame(maxHeight: .infinity)
        .background(Color.panelBackground)
        .onChange(of: session.inspectorRequest) { _, request in
            guard let request, let tab = WorkbenchTab(rawValue: request.tool) else { return }
            tabs.show(tab)
        }
        .onChange(of: session.project.clips.isEmpty) { wasEmpty, isEmpty in
            // The moment there is footage, Quick Edit is what comes next.
            guard wasEmpty, !isEmpty else { return }
            tabs.show(.quick)
        }
    }

    private func state(of tab: WorkbenchTab) -> WorkbenchRailItem.State {
        guard let slot = tabs.slot(of: tab) else { return .closed }
        return slot == tabs.focused || tabs.secondary == nil ? .focused : .open
    }

    private func help(for tab: WorkbenchTab) -> String {
        tabs.slot(of: tab) == nil ? tab.purpose : "\(tab.purpose). Click again to close."
    }
}

struct WorkbenchRailItem: View {
    enum State { case closed, open, focused }

    let tab: WorkbenchTab
    let state: State
    @SwiftUI.State private var isHovering = false

    var body: some View {
        VStack(spacing: 4) {
            StudioGlyph(tab.glyph, size: 18)
            Text(tab.rawValue)
                .font(.studioCaptionStrong)
                .lineLimit(1)
                .minimumScaleFactor(0.8)
        }
        .foregroundStyle(state == .closed && !isHovering ? Color.studioTextMuted : Color.primary)
        .frame(width: WorkbenchRail.width - 8, height: 50)
        .background(fill, in: RoundedRectangle(cornerRadius: StudioRadius.field, style: .continuous))
        .contentShape(Rectangle())
        .onHover { isHovering = $0 }
    }

    private var fill: Color {
        switch state {
        case .focused: .studioSelectedFill
        case .open: .studioFaintFill
        case .closed: isHovering ? .studioFaintFill : .clear
        }
    }
}
