import Foundation

/// Whether the editor's panels are folded down to a rail of icons, and which
/// panel was open last, so unfolding brings back the one you were using.
enum WorkbenchCollapse {
    static let storageKey = "workbenchCollapsed"
    static let selectedTabKey = "workbenchSelectedTab"
    static let tabOrderKey = "workbenchTabOrder"
}
