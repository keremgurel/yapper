import CoreGraphics
import Foundation
import ImageIO
import Testing
import UniformTypeIdentifiers

@testable import YapperNative

/// The still each template card shows. Checked on every run, and written to
/// `YAPPER_SNAPSHOT_DIR/templates` when that is set, so the set can be looked
/// at.
@MainActor
@Suite struct TemplateStillSnapshotTests {
    /// Runs everywhere: a layout that cannot be drawn leaves its card on a
    /// spinner for good. The pictures are written only when asked for.
    @Test("Every layout in the gallery draws a card, and every card with a picture box marks it")
    func writeEveryTemplateStill() async throws {
        let folder = ProcessInfo.processInfo.environment["YAPPER_SNAPSHOT_DIR"]
        let directory = folder.map { URL(filePath: $0).appending(path: "templates") }
        if let directory { try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true) }
        let session = await SnapshotProject.session()
        #expect(StyleTemplateCatalog.bundled.templates.count >= 8)
        // Talking head and Framed are you alone, with no box for a clip.
        for plan in StyleTemplateCatalog.bundled.templates where !["talking-head", "framed"].contains(plan.id) {
            #expect(!plan.layout.pictureBoxes.isEmpty, "\(plan.id) has nowhere for a picture")
        }
        let anchor = { (time: Double) in
            TimelineAnchorInput(kind: .time, time: time, phrase: nil, occurrence: nil, eventID: nil, offset: nil)
        }
        let templates = StyleTemplateCatalog.bundled.templates
        let offer = StyleOffer(
            at: anchor(0), until: anchor(session.duration), start: 0, end: session.duration,
            templateIDs: templates.map(\.id), chosen: nil
        )
        for (index, plan) in templates.enumerated() {
            let still = await StyleThumbnailRenderer.still(
                of: plan, offer: offer, project: session.project, playhead: session.currentTime
            )
            guard let still else {
                Issue.record("No still for \(plan.id)")
                continue
            }
            #expect(still.width > 0 && still.height > still.width, "\(plan.id) should be a portrait frame")
            guard let directory else { continue }
            let url = directory.appending(path: String(format: "%02d-%@.png", index, plan.id))
            guard let destination = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil) else { continue }
            CGImageDestinationAddImage(destination, still, nil)
            CGImageDestinationFinalize(destination)
        }
    }
}
