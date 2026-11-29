import AppKit
import SwiftUI

@MainActor
final class YapperNativeAppDelegate: NSObject, NSApplicationDelegate {
    weak var session: EditorSession?
    private var terminationTask: Task<Void, Never>?

    func applicationDidFinishLaunching(_ notification: Notification) {
        // `swift run` launches the executable without an enclosing `.app`
        // bundle. In that form AppKit otherwise leaves it as a background
        // process: the Scene exists, but macOS gives it no visible window or
        // Dock presence. Explicitly promote and activate it so development
        // launches behave like the packaged application.
        NativeAnalytics.shared.start()
        AppUpdater.shared.start()
        Task.detached(priority: .utility) { await PosterProjectRender.shared.removeStaleRenders() }
        Task.detached(priority: .utility) { StaleExportScratchSweeper.sweep() }
        // Taken now, before any export can start and record a file of its own.
        let leftovers = StagedExportLedger.shared.takeLeftovers()
        Task.detached(priority: .utility) { StagedExportLedger.remove(leftovers) }
        NSApp.setActivationPolicy(.regular)
        DispatchQueue.main.async {
            NSApp.activate(ignoringOtherApps: true)
            NSApp.windows.first?.makeKeyAndOrderFront(nil)
        }
    }

    func applicationShouldTerminate(_ sender: NSApplication) -> NSApplication.TerminateReply {
        guard terminationTask == nil else { return .terminateLater }
        guard let session else { return .terminateNow }
        guard ExportQuitConfirmation.allowsQuit(session.exportJobs.runningJobs) else {
            return .terminateCancel
        }

        terminationTask = Task { @MainActor [weak self] in
            // A caption or text layer still being typed into is saved first.
            await session.commitTyping()
            let shouldTerminate = await session.prepareForTermination()
            if shouldTerminate {
                // A canceled export deletes its staged file and intermediate on
                // the way out. Exiting first would leave both on disk.
                await session.exportJobs.cancelAll(waitingAtMost: .seconds(5))
                NativeAnalytics.shared.flush()
            }
            self?.terminationTask = nil
            sender.reply(toApplicationShouldTerminate: shouldTerminate)
        }
        return .terminateLater
    }
}

@main
struct YapperNativeApp: App {
    @NSApplicationDelegateAdaptor(YapperNativeAppDelegate.self) private var appDelegate
    @StateObject private var session: EditorSession
    @AppStorage("studioColorScheme") private var themeRaw = StudioTheme.dark.rawValue
    @AppStorage(PreviewGuides.storageKey) private var showsGuides = false
    @AppStorage(WorkbenchCollapse.storageKey) private var panelsCollapsed = false

    init() {
        OverlayScrollers.enforce()
        let session = EditorSession()
        _session = StateObject(wrappedValue: session)
        appDelegate.session = session
    }

    private var theme: StudioTheme {
        StudioTheme(rawValue: themeRaw) ?? .dark
    }

    var body: some Scene {
        // A single window rather than a group. Sign-in returns through
        // `yapper-studio://auth/callback`, and a WindowGroup answers an incoming
        // URL by opening another window: the creator clicked sign in and got a
        // second copy of the whole editor.
        Window("Yapper Studio", id: "studio") {
            AppShellView(session: session)
                .frame(minWidth: 1_100, minHeight: 700)
                .preferredColorScheme(theme.colorScheme)
                // System controls (sliders, progress bars, pop-up menus) take
                // the app's ink rather than the Mac's accent colour, so they
                // match the controls drawn by hand.
                .tint(Color.studioAccent)
                .onOpenURL { url in
                    // A project double-clicked in Finder, a video, image or
                    // sound opened with Yapper, or the sign-in ticket.
                    if url.isFileURL, ProjectPackage.isPackage(url) {
                        Task { await session.openProject(ProjectPackage(url: url)) }
                    } else if url.isFileURL {
                        OpenedFileImporter.shared.importOpened(url, into: session)
                    } else if let request = StudioEditorRequest(url: url) {
                        StudioWebCommands.shared.openEditor(request)
                        NSApp.activate(ignoringOtherApps: true)
                    } else {
                        NativeAuthHandoff.shared.receive(url)
                    }
                }
        }
        .defaultSize(width: 1_500, height: 950)
        .windowStyle(.hiddenTitleBar)
        .commands {
            CommandGroup(after: .appInfo) {
                CheckForUpdatesCommand(updater: AppUpdater.shared)
            }
            CommandGroup(replacing: .undoRedo) {
                Button("Undo") {
                    // A caption or text field being typed in lets go first, so
                    // what it holds is saved and is what Undo takes back.
                    NSApp.keyWindow?.makeFirstResponder(nil)
                    Task { await session.undo() }
                }
                .keyboardShortcut("z", modifiers: [.command])
                .disabled(!session.canUndo || session.isBusy)

                Button("Redo") {
                    NSApp.keyWindow?.makeFirstResponder(nil)
                    Task { await session.redo() }
                }
                .keyboardShortcut("z", modifiers: [.command, .shift])
                .disabled(!session.canRedo || session.isBusy)
            }
            CommandGroup(after: .toolbar) {
                Toggle("Show guides", isOn: $showsGuides)
                    .keyboardShortcut("'", modifiers: [.command])
                Button(panelsCollapsed ? "Show panels" : "Hide panels") {
                    withAnimation(.easeOut(duration: 0.18)) { panelsCollapsed.toggle() }
                }
                .keyboardShortcut("\\", modifiers: [.command])
                Divider()

                Button("Audio library") {
                    session.pausePlayback()
                    UserDefaults.standard.set(StudioDestination.audio.rawValue, forKey: "studioDestination")
                }
                .keyboardShortcut("a", modifiers: [.command, .shift])

                Divider()
                ForEach(EditorLayoutMode.allCases) { mode in
                    Button(mode.title) {
                        UserDefaults.standard.set(mode.rawValue, forKey: "editorLayoutMode")
                    }
                }
                Divider()

                Button(session.isAssistantOpen ? "Hide Yapper" : "Ask Yapper") {
                    session.toggleAssistant()
                }
                .keyboardShortcut("k", modifiers: [.command])
            }
            CommandGroup(replacing: .newItem) {
                Button("New Project…") { ProjectPanels.newProject(for: session) }
                    .keyboardShortcut("n")
                Button("Open Project…") { ProjectPanels.openProject(for: session) }
                    .keyboardShortcut("o")
                Menu("Open Recent") {
                    ForEach(session.projectNavigation.recentProjects, id: \.self) { url in
                        Button(ProjectPackage(url: url).displayName) {
                            Task { await session.openProject(ProjectPackage(url: url)) }
                        }
                    }
                    if session.projectNavigation.recentProjects.isEmpty {
                        Text("No recent projects")
                    }
                }
                Button("Show All Projects") { session.showProjectsHome() }
                    .keyboardShortcut("o", modifiers: [.command, .shift])
                Divider()
                Button("Rename Project…") { ProjectPanels.renameProject(for: session) }
                    .disabled(session.projectNavigation.currentPackage == nil)
                Button("Duplicate Project") { Task { await session.performAppAction(ProjectDuplicateInput(projectID: session.project.id)) } }
                    .disabled(session.projectNavigation.currentPackage == nil || session.isBusy)
                Button("Save a Copy…") { ProjectPanels.saveCopy(for: session) }
                    .keyboardShortcut("s", modifiers: [.command, .shift])
                    .disabled(session.isBusy)
                Button("Show Project in Finder") {
                    if let package = session.projectNavigation.currentPackage {
                        ProjectPanels.revealInFinder(package)
                    }
                }
                .disabled(session.projectNavigation.currentPackage == nil)
            }
            CommandGroup(after: .newItem) {
                Divider()
                Button("Import Media…") { ImportPanels.openMedia(for: session) }
                    .keyboardShortcut("i")
                    .disabled(session.isBusy)
                Button("Export…") { ImportPanels.saveExport(for: session) }
                    .keyboardShortcut("e")
                    .disabled(session.project.clips.isEmpty || session.isBusy)

            }
            CommandMenu("Timeline") {
                Button("Split at Playhead") {
                    Task { await session.splitAtPlayhead() }
                }
                .disabled(session.isBusy)
                Button("Delete Selected Items") {
                    Task { await session.deleteTimelineSelection() }
                }
                .disabled(session.isBusy)
                Divider()
                Button("Trim Left Edge to Playhead") {
                    Task { await session.trimTimelineSelection(toPlayhead: .leading) }
                }
                .disabled(session.isBusy)
                Button("Trim Right Edge to Playhead") {
                    Task { await session.trimTimelineSelection(toPlayhead: .trailing) }
                }
                .disabled(session.isBusy)
                Divider()
                Button("Auto-trim Silent Gaps") {
                    Task { await session.autoTrimSilences(clipIDs: session.selectedClipIDs.isEmpty ? nil : session.selectedClipIDs) }
                }
                .keyboardShortcut("t", modifiers: [.command, .shift])
                .disabled(session.isBusy)
            }
            CommandMenu("Playback") {
                // No key equivalent on purpose. Space is handled by the
                // timeline's key monitor, which checks what has the keyboard
                // first; a menu shortcut fires whatever is focused, so the two
                // together toggled playback twice and it looked stuck.
                Button(session.isPlaying ? "Pause" : "Play") {
                    session.togglePlayback()
                }
            }
        }
    }
}
