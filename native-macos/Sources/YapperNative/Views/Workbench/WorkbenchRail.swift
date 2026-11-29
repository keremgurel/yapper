import SwiftUI
import UniformTypeIdentifiers

/// The editor's tabs, down the left edge, always there.
///
/// Like a browser: a click shows the tab in the pane you last clicked in.
/// ⌘-click, the right-click menu or dragging onto the right half opens it in a
/// second pane beside the first. Dragging up or down the rail reorders.
struct WorkbenchRail: View {
    @ObservedObject var session: EditorSession
    @ObservedObject var tabs: WorkbenchTabsState

    static let width: CGFloat = 52

    var body: some View {
        ScrollView(.vertical, showsIndicators: false) {
            VStack(spacing: 4) {
                ForEach(tabs.order) { tab in
                    WorkbenchRailItem(tab: tab, state: state(of: tab)) {
                        if NSEvent.modifierFlags.contains(.command) {
                            tabs.openBeside(tab)
                        } else {
                            tabs.select(tab)
                        }
                    }
                    .studioHoverTip(tab.rawValue, edge: .trailing)
                    .contextMenu {
                        Button("Open") { tabs.select(tab) }
                        Button("Open beside") { tabs.openBeside(tab) }
                            .disabled(tabs.primary == tab && tabs.secondary == nil)
                        if let slot = tabs.slot(of: tab) {
                            Divider()
                            Button("Close") { tabs.close(slot) }
                        }
                    }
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
            .frame(maxWidth: .infinity)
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
}

/// One tab on the rail: the icon on its own, its name on hover.
struct WorkbenchRailItem: View {
    enum State { case closed, open, focused }

    let tab: WorkbenchTab
    let state: State
    let action: () -> Void
    @SwiftUI.State private var isHovering = false

    var body: some View {
        Button(action: action) {
            StudioGlyph(tab.glyph, size: 20, weight: 1.2)
                .foregroundStyle(state == .closed && !isHovering ? Color.studioTextMuted : Color.primary)
                .frame(width: 40, height: 36)
                .background(fill, in: RoundedRectangle(cornerRadius: StudioRadius.field, style: .continuous))
                .contentShape(Rectangle())
        }
        .buttonStyle(.studioPlain)
        .onHover { isHovering = $0 }
        .accessibilityLabel(tab.rawValue)
        .accessibilityAddTraits(state == .closed ? [] : .isSelected)
    }

    private var fill: Color {
        switch state {
        case .focused: .studioSelectedFill
        case .open: isHovering ? .studioSelectedFill : .studioFaintFill
        case .closed: isHovering ? .studioFaintFill : .clear
        }
    }
}
