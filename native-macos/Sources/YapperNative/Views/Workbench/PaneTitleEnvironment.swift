import SwiftUI

/// Whether a workbench view draws its own title. A pane's header already
/// names the tab, so inside a pane the view's own heading would say it twice.
private struct ShowsPaneTitleKey: EnvironmentKey {
    static let defaultValue = true
}

extension EnvironmentValues {
    var showsPaneTitle: Bool {
        get { self[ShowsPaneTitleKey.self] }
        set { self[ShowsPaneTitleKey.self] = newValue }
    }
}
