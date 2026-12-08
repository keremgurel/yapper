import AppKit
import Foundation
import ImageIO
import Testing
import UniformTypeIdentifiers
@testable import YapperNative

/// Draws every look in the style library the way its card in the Styles tab
/// does, one PNG each, so a new look can be checked without scrolling to it
/// in the app. Off unless `YAPPER_SNAPSHOT_DIR` names a folder:
///
///     YAPPER_SNAPSHOT_DIR=/tmp/looks swift test --filter LookSnapshotTests
///
/// The take is a flat grey, so a card shows where the take goes and how big
/// it is, not how a face sits in it.
@MainActor
@Suite(.serialized)
struct LookSnapshotTests {
    @Test func writeEveryLook() async throws {
        guard let folder = ProcessInfo.processInfo.environment["YAPPER_SNAPSHOT_DIR"].map({ URL(filePath: $0) }) else {
            return
        }
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        let session = await SnapshotProject.session()
        let templates = StyleTemplateCatalog.bundled.templates
        let offer = StyleOffer(at: nil, until: nil, start: 0, end: session.duration, templateIDs: templates.map(\.id))
        for (index, plan) in templates.enumerated() {
            let still = try #require(
                await StyleThumbnailRenderer.still(of: plan, offer: offer, project: session.project, playhead: 0),
                "\(plan.id) drew nothing"
            )
            let file = folder.appending(path: String(format: "look-%02d-%@.png", index + 1, plan.id))
            let destination = try #require(
                CGImageDestinationCreateWithURL(file as CFURL, UTType.png.identifier as CFString, 1, nil)
            )
            CGImageDestinationAddImage(destination, still, nil)
            #expect(CGImageDestinationFinalize(destination))
        }
    }

    /// The style browser over a 1,388 by 780 point editor, dark and light.
    /// The playing preview is drawn by a player layer this capture cannot
    /// see, so the large preview shows the card's still or nothing.
    @Test func writeTheBrowser() async throws {
        guard let folder = ProcessInfo.processInfo.environment["YAPPER_SNAPSHOT_DIR"].map({ URL(filePath: $0) }) else {
            return
        }
        let session = await SnapshotProject.session()
        for dark in [true, false] {
            try await ViewSnapshot.write(
                StyleBrowser(session: session),
                size: CGSize(width: 1388, height: 780),
                dark: dark,
                to: folder.appending(path: "browser-\(dark ? "dark" : "light").png")
            )
        }
        // A framing picked, so its side preview shows.
        try await ViewSnapshot.write(
            StyleBrowser(session: session, openOn: "face-cam"),
            size: CGSize(width: 1388, height: 780),
            dark: true,
            to: folder.appending(path: "browser-face-cam.png")
        )
        // Each category the Styles tab's "See all" opens on.
        for category in RecipeCategory.allCases {
            for dark in [true, false] {
                await MainActor.run { session.styleBrowserStart = StyleBrowserStart(browse: .category(category)) }
                try await ViewSnapshot.write(
                    StyleBrowser(session: session),
                    size: CGSize(width: 1388, height: 780),
                    dark: dark,
                    to: folder.appending(path: "browser-\(category.rawValue)-\(dark ? "dark" : "light").png")
                )
            }
        }
    }
}
