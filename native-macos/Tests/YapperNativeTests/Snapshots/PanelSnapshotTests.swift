import CoreGraphics
import Foundation
import ImageIO
import SwiftUI
import Testing
import UniformTypeIdentifiers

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
                    try await ViewSnapshot.write(
                        view,
                        size: CGSize(width: width, height: Double(ProcessInfo.processInfo.environment["YAPPER_SNAPSHOT_HEIGHT"] ?? "") ?? 760),
                        dark: dark,
                        to: folder.appending(path: file)
                    )
                }
            }
        }
    }
}

extension PanelSnapshotTests {
    /// The whole editor in one picture: rail, panes, preview and timeline.
    /// The video itself is drawn by a player layer this capture cannot see,
    /// so the preview's picture is blank; everything around it is real.
    @Test func writeTheEditor() async throws {
        guard let folder = Self.folder else { return }
        let defaults = UserDefaults.standard
        let keys = ["workbenchPrimaryTab", "workbenchSecondaryTab", "editorLayoutMode", "mediaPaneShelf"]
        let saved = keys.map { defaults.object(forKey: $0) }
        defer { for (key, value) in zip(keys, saved) { defaults.set(value, forKey: key) } }
        let environment = ProcessInfo.processInfo.environment
        defaults.set(environment["YAPPER_SNAPSHOT_PRIMARY"] ?? WorkbenchTab.media.rawValue, forKey: "workbenchPrimaryTab")
        defaults.set(environment["YAPPER_SNAPSHOT_SECONDARY"] ?? WorkbenchTab.quick.rawValue, forKey: "workbenchSecondaryTab")
        defaults.set(environment["YAPPER_SNAPSHOT_LAYOUT"] ?? EditorLayoutMode.standard.rawValue, forKey: "editorLayoutMode")
        if let shelf = environment["YAPPER_SNAPSHOT_SHELF"] { defaults.set(shelf, forKey: "mediaPaneShelf") }

        let session = await SnapshotProject.session()
        for dark in [true, false] {
            try await ViewSnapshot.write(
                EditorRootView(session: session, embedded: true).background(Color.panelBackground),
                size: CGSize(width: 1440, height: 860),
                dark: dark,
                to: folder.appending(path: "editor-\(dark ? "dark" : "light").png")
            )
        }
    }
}

/// A small stand-in project: one take, a spoken sentence, captions made from it
/// and one of them picked.
@MainActor
enum SnapshotProject {
    static func session() async -> EditorSession {
        let scratch = FileManager.default.temporaryDirectory.appending(path: "yapper-panel-snapshots")
        let session = EditorSession(store: SnapshotStore(), generatedAssetRoot: scratch)
        for _ in 0 ..< 500 where session.isBusy { await Task.yield() }
        // A project nobody has put anything in yet.
        if ProcessInfo.processInfo.environment["YAPPER_SNAPSHOT_SELECT"] == "empty" { return session }
        // A real file, so actions that rebuild the composition can run.
        try? FileManager.default.createDirectory(at: scratch, withIntermediateDirectories: true)
        let takeURL = scratch.appending(path: "Take 1.mov")
        var take = ProjectMedia(url: takeURL, name: "Take 1.mov", duration: 12, width: 1080, height: 1920, hasAudio: true)
        if (try? await SyntheticVideo.write(
            color: CGColor(red: 0.22, green: 0.24, blue: 0.3, alpha: 1),
            size: CGSize(width: 180, height: 320), seconds: 12, to: takeURL
        )) != nil, let probed = try? await MediaProbe.inspect(url: takeURL) {
            take = probed
        }
        let mediaID = take.id
        let words = "Most people film ten takes and still post the first one because editing takes too long so here is the faster way"
            .split(separator: " ").map(String.init)
        session.updateProject { project in
            project.media = [take]
            project.clips = [TimelineClip(mediaID: mediaID, sourceStart: 0, sourceEnd: 12)]
            project.transcript = words.enumerated().map { index, word in
                TranscriptWord(mediaID: mediaID, text: word, start: Double(index) * 0.5, end: Double(index) * 0.5 + 0.4)
            }
            project.captionWordsPerCard = 2
            project.regenerateCaptions()
        }
        try? await session.rebuildComposition(preserveTime: false)
        await session.insertTextLayer(asHook: true)
        switch ProcessInfo.processInfo.environment["YAPPER_SNAPSHOT_SELECT"] {
        case "text":
            break
        case "background":
            // A library background at the end of the track, picked.
            await session.performAppAction(BackgroundClipAddInput(
                backgroundID: "sunset", placement: .end, duration: nil, replacingClipID: nil
            ))
        case "overlay":
            // A chart-like picture as a cutaway card over the take, picked.
            let pictureURL = scratch.appending(path: "Chart.png")
            if let background = GradientCatalog.background(id: "cloud"),
               let image = GradientBackgroundRenderer.image(background, width: 480, height: 300),
               let destination = CGImageDestinationCreateWithURL(pictureURL as CFURL, UTType.png.identifier as CFString, 1, nil) {
                CGImageDestinationAddImage(destination, image, nil)
                CGImageDestinationFinalize(destination)
            }
            if let picture = try? await MediaProbe.inspect(url: pictureURL) {
                session.updateProject { $0.media.append(picture) }
                let added = await session.performAppAction(OverlayAddInput(
                    mediaID: picture.id, at: .playhead, duration: 3, until: nil, sourceStart: nil
                ))
                if added.status != .applied { print("Snapshot overlay not added:", added.message) }
                if let overlay = session.project.overlays?.last { session.selectTimelineItem(.overlay(overlay.id)) }
            }
        case "styled":
            // A style over the middle of the video with its picture in, so
            // the timeline shows the block, its parts and the picture's cell.
            let pictureURL = scratch.appending(path: "Chart.png")
            if let background = GradientCatalog.background(id: "cloud"),
               let image = GradientBackgroundRenderer.image(background, width: 480, height: 300),
               let destination = CGImageDestinationCreateWithURL(pictureURL as CFURL, UTType.png.identifier as CFString, 1, nil) {
                CGImageDestinationAddImage(destination, image, nil)
                CGImageDestinationFinalize(destination)
            }
            if let picture = try? await MediaProbe.inspect(url: pictureURL) {
                session.updateProject { $0.media.append(picture) }
                let applied = await session.performAppAction(StyleApplyInput(
                    templateID: "small-speaker", at: .timeAnchor(2), until: .timeAnchor(8), topMediaID: picture.id
                ))
                if applied.status != .applied { print("Snapshot style not applied:", applied.message) }
                if let span = session.project.resolvedLayoutSpans.first {
                    session.selectLayoutSpan(span.id, near: 3)
                }
            }
        case "layout":
            // The split screen over the whole video, picked, on a gradient.
            let applied = await session.performAppAction(StyleApplyInput(templateID: "half-and-half", at: nil, until: nil, topMediaID: nil))
            if applied.status != .applied { print("Snapshot layout not applied:", applied.message) }
            if let span = session.project.resolvedLayoutSpans.first {
                await session.changeSpanBackground(span.id, .gradient, gradientID: "midnight")
                session.selectedLayoutSpanID = span.id
            }
        default:
            if let first = session.captions.first { session.setTimelineSelection([.caption(first.id)]) }
        }
        return session
    }
}

private actor SnapshotStore: ProjectPersisting {
    func load() async throws -> EditorProject? { nil }
    func save(_: EditorProject) async throws {}
}

extension PanelSnapshotTests {
    /// The list a `/` opens in Chirpy's box: every look, the first one picked.
    @Test func writeTheRecipeList() async throws {
        guard let folder = Self.folder else { return }
        let recipes = RecipeSlash.suggestions(StyleTemplateCatalog.bundled.templates, query: "")
        for dark in [true, false] {
            try await ViewSnapshot.write(
                RecipeSuggestionList(recipes: recipes, active: 1, availableHeight: 420, onPick: { _ in }, onHover: { _ in })
                    .padding(10)
                    .background(Color.panelBackground),
                size: CGSize(width: 420, height: 440),
                dark: dark,
                to: folder.appending(path: "recipe-list-\(dark ? "dark" : "light").png")
            )
        }
    }
}
