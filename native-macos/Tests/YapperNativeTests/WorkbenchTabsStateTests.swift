import Foundation
import Testing
@testable import YapperNative

/// The editor's tabs behave like a browser's: a click goes to the pane in
/// use, and nothing else moves.
@MainActor
struct WorkbenchTabsStateTests {
    private func fresh() -> WorkbenchTabsState {
        let suite = "WorkbenchTabsStateTests-\(UUID().uuidString)"
        return WorkbenchTabsState(defaults: UserDefaults(suiteName: suite)!)
    }

    @Test("A new project opens Media and Quick Edit, then Transcript and Captions")
    func talkingHeadDefault() {
        let tabs = fresh()
        #expect(tabs.primary == .media)
        #expect(tabs.secondary == .quick)
        #expect(Array(tabs.order.prefix(4)) == [.media, .quick, .transcript, .captions])
    }

    @Test("A click replaces the tab in the pane last used, not always the right one")
    func clickReplacesFocusedPane() {
        let tabs = fresh()
        tabs.focus(.primary)
        tabs.select(.transcript)
        #expect(tabs.primary == .transcript)
        #expect(tabs.secondary == .quick)

        tabs.focus(.secondary)
        tabs.select(.captions)
        #expect(tabs.primary == .transcript)
        #expect(tabs.secondary == .captions)
    }

    @Test("Clicking a tab that is already open focuses it rather than closing it or opening it twice")
    func clickOnOpenTabFocuses() {
        let tabs = fresh()
        tabs.focus(.primary)
        tabs.select(.quick)
        #expect(tabs.focused == .secondary)
        #expect(tabs.primary == .media)
        #expect(tabs.secondary == .quick)
    }

    @Test("After closing every pane, a second pane can be opened beside the first again")
    func reopenBesideAfterClosingAll() {
        let tabs = fresh()
        tabs.close(.secondary)
        tabs.close(.primary)
        #expect(!tabs.isOpen)

        tabs.openBeside(.styles)
        #expect(tabs.primary == .styles)
        #expect(tabs.secondary == nil)

        tabs.openBeside(.video)
        #expect(tabs.primary == .styles)
        #expect(tabs.secondary == .video)
        #expect(tabs.focused == .secondary)
    }

    @Test("Closing the left pane moves the right one over")
    func closingPrimaryPromotesSecondary() {
        let tabs = fresh()
        tabs.close(.primary)
        #expect(tabs.primary == .quick)
        #expect(tabs.secondary == nil)
    }

    @Test("Open panes and the rail order survive a relaunch")
    func persists() {
        let suite = "WorkbenchTabsStateTests-\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: suite)!
        let first = WorkbenchTabsState(defaults: defaults)
        first.focus(.primary)
        first.select(.styles)
        first.move(.filters, before: .media)

        let second = WorkbenchTabsState(defaults: defaults)
        #expect(second.primary == .styles)
        #expect(second.secondary == .quick)
        #expect(second.order.first == .filters)
    }
}
