import Foundation
import SwiftUI
import Testing

@testable import YapperNative

/// Writes every editor panel to a PNG, light and dark, narrow and wide.
///
/// Off unless `YAPPER_SNAPSHOT_DIR` names a folder, so CI never runs it:
///
///     YAPPER_SNAPSHOT_DIR=/tmp/panels swift test --filter PanelSnapshotTests
@MainActor
@Suite struct PanelSnapshotTests {
    private static var folder: URL? {
        ProcessInfo.processInfo.environment["YAPPER_SNAPSHOT_DIR"].map { URL(filePath: $0) }
    }

    private static var onlyTabs: Set<String>? {
        ProcessInfo.processInfo.environment["YAPPER_SNAPSHOT_TABS"]
            .map { Set($0.split(separator: ",").map { String($0).lowercased() }) }
    }

    @Test func writeEveryPanel() async throws {
        guard let folder = Self.folder else { return }
        // The Media tab opens on the shelf it was last on. `backgrounds`
        // shows the library; the setting is put back afterwards.
        let shelf = UserDefaults.standard.string(forKey: "mediaPaneShelf")
        if let wanted = ProcessInfo.processInfo.environment["YAPPER_SNAPSHOT_SHELF"] {
            UserDefaults.standard.set(wanted, forKey: "mediaPaneShelf")
        }
        defer { UserDefaults.standard.set(shelf, forKey: "mediaPaneShelf") }
        let session = await SnapshotProject.session()
        for tab in WorkbenchTab.allCases {
            if let only = Self.onlyTabs, !only.contains(tab.rawValue.lowercased()) { continue }
            for (name, width) in [("narrow", 380.0), ("wide", 900.0)] {
                for dark in [true, false] {
                    let view = WorkbenchTabContent(session: session, tab: tab)
                        .environment(\.showsPaneTitle, false)
                        .background(Color.panelBackground)
                    let file = "\(tab.rawValue.lowercased().replacingOccurrences(of: " ", with: "-"))-\(name)-\(dark ? "dark" : "light").png"
                    try ViewSnapshot.write(
                        view,
                        size: CGSize(width: width, height: 760),
                        dark: dark,
                        to: folder.appending(path: file)
                    )
                }
            }
        }
    }
}

/// A small stand-in project: one take, a spoken sentence, captions made from it
/// and one of them picked.
@MainActor
enum SnapshotProject {
    static func session() async -> EditorSession {
        let session = EditorSession(store: SnapshotStore())
        for _ in 0 ..< 500 where session.isBusy { await Task.yield() }
        let mediaID = UUID()
        let words = "Most people film ten takes and still post the first one because editing takes too long so here is the faster way"
            .split(separator: " ").map(String.init)
        session.updateProject { project in
            project.media = [ProjectMedia(
                id: mediaID,
                url: URL(filePath: "/tmp/snapshot-take.mov"),
                name: "Take 1.mov",
                duration: 12,
                width: 1080,
                height: 1920,
                hasAudio: true
            )]
            project.clips = [TimelineClip(mediaID: mediaID, sourceStart: 0, sourceEnd: 12)]
            project.transcript = words.enumerated().map { index, word in
                TranscriptWord(mediaID: mediaID, text: word, start: Double(index) * 0.5, end: Double(index) * 0.5 + 0.4)
            }
            project.captionWordsPerCard = 2
            project.regenerateCaptions()
        }
        await session.insertTextLayer(asHook: true)
        if let first = session.captions.first, ProcessInfo.processInfo.environment["YAPPER_SNAPSHOT_SELECT"] != "text" {
            session.setTimelineSelection([.caption(first.id)])
        }
        return session
    }
}

private actor SnapshotStore: ProjectPersisting {
    func load() async throws -> EditorProject? { nil }
    func save(_: EditorProject) async throws {}
}
