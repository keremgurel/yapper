import Foundation
import SwiftUI

/// Which tabs are open in the editor's panels, the way tabs work anywhere
/// else: one or two panes, each showing one tab, one of them in focus.
///
/// Clicking a tab shows it in the focused pane and touches nothing else.
/// Clicking the tab that pane already shows closes it, as does the pane's
/// close button. With no pane open the panels are closed and the preview and
/// timeline take the room. All of it is remembered across launches.
@MainActor
final class WorkbenchTabsState: ObservableObject {
    enum Slot { case primary, secondary }

    @Published private(set) var primary: WorkbenchTab?
    @Published private(set) var secondary: WorkbenchTab?
    @Published private(set) var focused: Slot = .primary
    @Published private(set) var order: [WorkbenchTab]

    private let defaults: UserDefaults

    private enum Key {
        static let primary = "workbenchPrimaryTab"
        static let secondary = "workbenchSecondaryTab"
        /// A new key: the order dragged into the old tab strip is not carried
        /// over, so everyone starts from the order built for talking heads.
        static let order = "workbenchRailOrder"
    }

    init(defaults: UserDefaults = .standard) {
        self.defaults = defaults
        let stored = (defaults.string(forKey: Key.order) ?? "")
            .split(separator: "|")
            .compactMap { WorkbenchTab(rawValue: String($0)) }
        var seen = Set<WorkbenchTab>()
        let unique = stored.filter { seen.insert($0).inserted }
        order = unique + WorkbenchTab.allCases.filter { !unique.contains($0) }

        if defaults.object(forKey: Key.primary) != nil {
            primary = defaults.string(forKey: Key.primary).flatMap(WorkbenchTab.init(rawValue:))
            secondary = defaults.string(forKey: Key.secondary).flatMap(WorkbenchTab.init(rawValue:))
        } else {
            // The talking-head path: the footage, and the one click that
            // edits it.
            primary = .media
            secondary = .quick
        }
        if primary == nil || secondary == primary { secondary = nil }
    }

    var isOpen: Bool { primary != nil }

    func tab(in slot: Slot) -> WorkbenchTab? {
        slot == .primary ? primary : secondary
    }

    func slot(of tab: WorkbenchTab) -> Slot? {
        if primary == tab { return .primary }
        if secondary == tab { return .secondary }
        return nil
    }

    /// The tab whose pane has the focus, which is the one a click replaces.
    var focusedTab: WorkbenchTab? { tab(in: focused) ?? primary }

    /// A click on a tab in the rail: like a browser, it shows the tab in the
    /// pane you last clicked in. A tab already open somewhere is focused
    /// where it is rather than opened twice.
    func select(_ tab: WorkbenchTab) {
        if let slot = slot(of: tab) {
            focused = slot
            return
        }
        place(tab, in: primary == nil ? .primary : focused)
    }

    /// Brings a tab forward without ever closing it: for Chirpy and the
    /// editor asking for a panel.
    func show(_ tab: WorkbenchTab) {
        if let slot = slot(of: tab) {
            focused = slot
        } else {
            place(tab, in: primary == nil ? .primary : focused)
        }
    }

    func focus(_ slot: Slot) {
        guard tab(in: slot) != nil else { return }
        focused = slot
    }

    func close(_ slot: Slot) {
        switch slot {
        case .secondary:
            secondary = nil
        case .primary:
            primary = secondary
            secondary = nil
        }
        focused = .primary
        persist()
    }

    /// Dropped on the left half of the panels, or on the only pane.
    func openHere(_ tab: WorkbenchTab) {
        if secondary == tab { secondary = nil }
        primary = tab
        focused = .primary
        persist()
    }

    /// Dropped on the right half: a second pane beside the first.
    func openBeside(_ tab: WorkbenchTab) {
        guard let primary else {
            openHere(tab)
            return
        }
        guard primary != tab else { return }
        secondary = tab
        focused = .secondary
        persist()
    }

    func move(_ tab: WorkbenchTab, before target: WorkbenchTab) {
        guard tab != target,
              let source = order.firstIndex(of: tab),
              let destination = order.firstIndex(of: target)
        else { return }
        order.remove(at: source)
        order.insert(tab, at: source < destination ? destination - 1 : destination)
        defaults.set(order.map(\.rawValue).joined(separator: "|"), forKey: Key.order)
    }

    private func place(_ tab: WorkbenchTab, in slot: Slot) {
        switch slot {
        case .primary: primary = tab
        case .secondary: secondary = tab
        }
        focused = slot
        persist()
    }

    private func persist() {
        defaults.set(primary?.rawValue ?? "", forKey: Key.primary)
        defaults.set(secondary?.rawValue ?? "", forKey: Key.secondary)
    }
}
