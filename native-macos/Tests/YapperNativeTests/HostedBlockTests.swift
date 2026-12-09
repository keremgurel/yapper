@preconcurrency import AVFoundation
import AppKit
import Foundation
import SwiftUI
import Testing
import WebKit
@testable import YapperNative

private actor HostedBlockTestStore: ProjectPersisting {
    func load() async throws -> EditorProject? { nil }
    func save(_ project: EditorProject) async throws {}
}

/// Style library blocks drawn by the web view overlay host: placed on words
/// by Chirpy's action, offered after `/`, and rendered with their alpha into
/// an export.
@MainActor
@Suite(.serialized)
struct HostedBlockTests {
    /// A 4 s green 9:16 take with one sentence a second.
    private func fixture() async throws -> (EditorProject, URL) {
        let root = FileManager.default.temporaryDirectory.appending(path: "hosted-blocks-\(UUID())")
        try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
        let takeURL = root.appending(path: "take.mov")
        try await SyntheticVideo.write(color: NSColor.green.cgColor, size: CGSize(width: 360, height: 640), seconds: 4, to: takeURL)
        let take = try await MediaProbe.inspect(url: takeURL)
        let lines = [("Hello", "there."), ("My", "workflow."), ("Then", "growth."), ("Bye", "now.")]
        var words: [TranscriptWord] = []
        for (index, line) in lines.enumerated() {
            let t = Double(index)
            words.append(TranscriptWord(mediaID: take.id, text: line.0, start: t + 0.1, end: t + 0.4))
            words.append(TranscriptWord(mediaID: take.id, text: line.1, start: t + 0.5, end: t + 0.9))
        }
        let project = EditorProject(
            media: [take],
            clips: [TimelineClip(mediaID: take.id, sourceStart: 0, sourceEnd: 4)],
            transcript: words,
            aspectRatio: .source
        )
        HostedBlockRenderCache.directory = root.appending(path: "cache", directoryHint: .isDirectory)
        return (project, root)
    }

    private func session(_ project: EditorProject, root: URL) async -> EditorSession {
        let session = EditorSession(store: HostedBlockTestStore(), generatedAssetRoot: root)
        await Task.yield()
        session.updateProject { $0 = project }
        return session
    }

    private func run(_ input: some AppActionInput, in session: EditorSession) async throws -> AppActionResult {
        await session.appActions.execute(try session.actionRequest(input), in: session)
    }

    private func phrase(_ text: String) -> TimelineAnchorInput {
        TimelineAnchorInput(kind: .phrase, time: nil, phrase: text, occurrence: nil, eventID: nil, offset: nil)
    }

    private func field(_ field: String, _ value: String) -> StyleBlockFieldInput {
        StyleBlockFieldInput(field: field, value: value)
    }

    private func blockMedia(_ session: EditorSession) throws -> (ProjectOverlay, ProjectMedia) {
        let overlay = try #require(session.project.overlays?.last)
        let media = try #require(session.project.media.first { $0.id == overlay.mediaID })
        return (overlay, media)
    }

    @Test func theAppBundlesTheHostPageAndItsBlocks() throws {
        #expect(StyleHostPage.html?.contains("yapperStyleHost") == true)
        #expect(StyleHostPage.html?.contains("default-src 'none'") == true)
        let catalog = HostedBlockCatalog.bundled
        #expect(catalog.blocks.count >= 30)
        #expect(Array(catalog.blocks.map(\.id).prefix(2)) == ["cards.card-stack", "hooks.flying-words"])
        // Every hosted block offered as a recipe is placeable from the browser
        // and has a loop to play. A retired one (pill slot) only keeps drawing.
        let recipes = StyleRecipe.all()
        let offered = Set(BlockRecipeCatalog.bundled.blocks.map(\.id))
        #expect(!offered.contains("hooks.pill-slot") && catalog.block("hooks.pill-slot") != nil)
        for block in catalog.blocks where offered.contains(block.id) {
            let recipe = recipes.first { $0.id == block.id }
            #expect(recipe?.isPlaceable == true, "\(block.id) is not in the browser")
            #expect(recipe?.loopURL != nil, "\(block.id) has no loop")
        }
        let stack = try #require(catalog.block("cards.card-stack"))
        #expect(stack.content.map(\.id) == ["cards", "title"])
        #expect(stack.shortID == "card-stack")
    }

    @Test func chirpyPlacesACardStackOnTheWordsWithItsContent() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(project, root: root)

        let result = try await run(StyleBlockPlaceInput(
            styleID: "cards.card-stack", at: phrase("My"), until: phrase("Bye"),
            content: [field("cards", "Script | one page\nRecord | three takes\nPost | daily"), field("title", "My workflow")],
            options: [field("surface", "Dark"), field("pick", "off"), field("centerY", "9000")]
        ), in: session)
        #expect(result.status == .applied, "\(result.message)")

        let (overlay, media) = try blockMedia(session)
        #expect(media.isHostedBlock && media.isImage && !media.isPicture)
        // From "My" until "Bye" is said.
        #expect(abs(overlay.timelineStart - 1.1) < 0.01 && abs(overlay.timelineStart + overlay.duration - 3.1) < 0.01,
                "\(overlay.timelineStart) + \(overlay.duration)")
        #expect(overlay.x == 0 && overlay.y == 0 && overlay.width == 1 && overlay.height == 1)
        #expect(!OverlayFrame.drawsAsCard(overlay) && overlay.backdrop == nil)
        let record = try #require(media.hostedBlock)
        #expect(record.styleID == "cards.card-stack" && record.version == 1)
        #expect(record.content["title"] == .text("My workflow"))
        // Choices are matched by label, switches read as words, numbers clamped.
        #expect(record.options["surface"] == .text("dark"))
        #expect(record.options["pick"] == .flag(false))
        #expect(record.options["centerY"] == .number(1500))
        // The block lives in the package like a generated scene, so it is never offline.
        #expect(MediaAvailability.isRegularReadableFile(media.url))
        #expect(media.url.path.hasPrefix(root.path))

        // Undo takes it away in one step.
        await session.undo()
        #expect(session.project.overlays?.isEmpty != false)
    }

    /// "Make the cards gold" after the block is on: Chirpy changes it in
    /// place, keeping everything it was not told to change, and undo brings
    /// the old look back.
    @Test func aPlacedBlockChangesInPlace() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(project, root: root)
        _ = try await run(StyleBlockPlaceInput(
            styleID: "cards.step-list", at: phrase("My"), until: nil,
            content: [field("items", "Script\nRecord\nCut\nPost")], options: nil
        ), in: session)
        let (overlay, before) = try blockMedia(session)

        // Chirpy is told what is on the timeline and every setting it has.
        let context = try #require(session.project.placedHostedBlocks.first.map(PlacedHostedBlockContext.init))
        #expect(context.overlayID == overlay.id.uuidString && context.styleID == "cards.step-list")
        #expect(context.settings.contains { $0.id == "rowColor" && $0.kind == "color" })

        let changed = try await run(StyleBlockSetInput(
            overlayID: overlay.id, content: [field("items", "Script\nRecord\nEdit\nPost")],
            options: [field("rowColor", "#1E3A8A")]
        ), in: session)
        #expect(changed.status == .applied, "\(changed.message)")
        let (_, after) = try blockMedia(session)
        let record = try #require(after.hostedBlock)
        #expect(record.options["rowColor"] == .text("#1E3A8A"))
        #expect(record.content["items"] == .text("Script\nRecord\nEdit\nPost"))
        #expect(after.url != before.url && MediaAvailability.isRegularReadableFile(after.url))
        // The overlay and its timing are untouched.
        #expect(session.project.overlays?.count == 1 && session.project.overlays?.first?.timelineStart == overlay.timelineStart)

        // A setting the block does not have is refused with the ones it has.
        let refused = try await run(StyleBlockSetInput(
            overlayID: overlay.id, content: nil, options: [field("cardColor", "#FFD700")]
        ), in: session)
        #expect(refused.status != .applied && refused.message.contains("rowColor"))

        await session.undo()
        #expect(try blockMedia(session).1.hostedBlock == before.hostedBlock)
    }

    @Test func theShortIdAndTheBlocksOwnLengthWork() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(project, root: root)
        let result = try await run(StyleBlockPlaceInput(styleID: "flying-words", at: phrase("Hello"), until: nil,
                                                        content: [field("title", "Stop editing like 2019")], options: nil), in: session)
        #expect(result.status == .applied, "\(result.message)")
        let (overlay, media) = try blockMedia(session)
        #expect(media.hostedBlock?.styleID == "hooks.flying-words")
        #expect(abs(overlay.duration - 3.9) < 0.01, "runs from Hello to the end of the video, short of its own 4 s")
    }

    @Test func refusalsSayWhatWouldHaveWorked() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(project, root: root)

        let unknown = try await run(StyleBlockPlaceInput(styleID: "cards.nope", at: phrase("My"), until: nil, content: nil, options: nil), in: session)
        #expect(unknown.status != .applied && unknown.message.contains("cards.card-stack"))

        let badField = try await run(StyleBlockPlaceInput(styleID: "cards.card-stack", at: phrase("My"), until: nil,
                                                          content: [field("headline", "Hi")], options: nil), in: session)
        #expect(badField.status != .applied && badField.message.contains("cards, title"))

        let badChoice = try await run(StyleBlockPlaceInput(styleID: "cards.card-stack", at: phrase("My"), until: nil,
                                                           content: nil, options: [field("surface", "glass")]), in: session)
        #expect(badChoice.status != .applied && badChoice.message.contains("light, dark"))
        #expect(session.project.overlays?.isEmpty != false)
    }

    @Test func slashOffersTheBlocksAndChirpyIsToldHowToPlaceThem() throws {
        let library = RecipeEntry.library()
        #expect(library.contains { $0.id == "card-stack" && $0.kind == .block(styleID: "cards.card-stack") })
        #expect(library.contains { $0.id == "half-and-half" && $0.kind == .template })
        #expect(RecipeSlash.suggestions(library, query: "card").first?.id == "card-stack")

        let context = RecipeContext.named(in: ["put a /card-stack on my workflow", "/half-and-half after"],
                                          catalog: StyleTemplateCatalog.bundled)
        #expect(context.map(\.id) == ["card-stack", "half-and-half"])
        let stack = try #require(context.first)
        #expect(stack.action == "editor.styles.placeBlock" && stack.styleID == "cards.card-stack")
        #expect(stack.fields?.map(\.id) == ["cards", "title"])
        #expect(stack.switches.map(\.id) == ["surface", "pick"])
        #expect(context.last?.action == "editor.styles.apply")

        // A field that takes one of a few values says which, so Chirpy writes
        // "left" for the winner rather than the winning side's title.
        let versus = try #require(RecipeContext.named(in: ["/versus"], catalog: StyleTemplateCatalog.bundled).first)
        #expect(versus.fields?.first { $0.id == "winner" }?.choices == ["left", "right", "none"])
        #expect(versus.fields?.first { $0.id == "leftTitle" }?.choices == nil)
    }

    /// A block placed with no end stays up for the creator's whole sentence,
    /// not for the length of its demo loop, and never stops before its own
    /// motion has played out.
    @Test func aBlockWithNoEndCoversTheSentenceItStartsIn() async throws {
        let root = FileManager.default.temporaryDirectory.appending(path: "hosted-blocks-\(UUID())")
        try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
        defer { try? FileManager.default.removeItem(at: root) }
        let takeURL = root.appending(path: "take.mov")
        try await SyntheticVideo.write(color: NSColor.green.cgColor, size: CGSize(width: 360, height: 640), seconds: 10, to: takeURL)
        let take = try await MediaProbe.inspect(url: takeURL)
        // "Index funds win" runs from 0.1 s to 7.4 s; "Short." is the next sentence.
        let long = ["Index", "funds", "beat", "picking", "stocks", "for", "almost", "everyone", "who", "has", "a", "job", "win."]
        var words = long.enumerated().map { index, text in
            TranscriptWord(mediaID: take.id, text: text, start: 0.1 + Double(index) * 0.55, end: 0.5 + Double(index) * 0.55)
        }
        words.append(TranscriptWord(mediaID: take.id, text: "Short.", start: 8, end: 8.4))
        let project = EditorProject(media: [take], clips: [TimelineClip(mediaID: take.id, sourceStart: 0, sourceEnd: 10)],
                                    transcript: words, aspectRatio: .source)
        HostedBlockRenderCache.directory = root.appending(path: "cache", directoryHint: .isDirectory)
        let session = await session(project, root: root)

        let content = [field("leftTitle", "Index funds"), field("rightTitle", "Stock picking")]
        let result = try await run(StyleBlockPlaceInput(styleID: "versus", at: phrase("Index"), until: nil,
                                                        content: content, options: nil), in: session)
        #expect(result.status == .applied, "\(result.message)")
        let (overlay, _) = try blockMedia(session)
        #expect(abs(overlay.timelineStart + overlay.duration - 7.1) < 0.01, "to the end of the sentence, past its 4.5 s loop")

        // On a short sentence it keeps its own length.
        _ = try await run(StyleBlockPlaceInput(styleID: "versus", at: phrase("Short"), until: nil,
                                               content: content, options: nil), in: session)
        let (short, _) = try blockMedia(session)
        #expect(abs(short.duration - 2) < 0.01, "4.5 s cut only by the end of the video")
    }

    @Test func theHostDrawsOnATransparentPage() async throws {
        let capture = StyleHostCapture(pixelSize: CGSize(width: 180, height: 320))
        defer { capture.close() }
        let record = HostedBlockRecord(styleID: "cards.card-stack", version: 1, options: [:], content: [:])
        let frame = StyleHostFrame(width: 180, height: 320, fps: 30,
                                   blocks: [.init(record: record, key: "a", time: 3.5, duration: 4.5)])
        let image = try await capture.capture(frame)
        #expect(image.width == 180 && image.height == 320)
        let alpha = try #require(image.alphaAt(x: 90, y: 20))
        #expect(alpha == 0, "nothing is drawn high above the stack")
        let card = try #require(image.alphaAt(x: 90, y: Int(320 * 1390.0 / 1920.0)))
        #expect(card > 240, "the sample cards are drawn where the stack sits")
    }

    /// The preview path the canvas uses: the overlay's view follows the
    /// player's clock, drawing nothing before the block starts and the
    /// fanned cards once the clock reaches them.
    @Test func thePreviewFollowsThePlayerClock() async throws {
        let clock = PlaybackClock()
        let record = HostedBlockRecord(styleID: "cards.card-stack", version: 1, options: [:], content: [:])
        let overlay = ProjectOverlay(mediaID: UUID(), timelineStart: 2, duration: 4.5, x: 0, y: 0, width: 1, height: 1)
        let size = CGSize(width: 180, height: 320)
        let window = NSWindow(contentRect: CGRect(origin: CGPoint(x: -20_000, y: -20_000), size: size),
                              styleMask: [.borderless], backing: .buffered, defer: false)
        window.isReleasedWhenClosed = false
        window.contentView = NSHostingView(rootView: HostedBlockCanvasPreview(record: record, overlay: overlay, size: size, clock: clock))
        window.orderBack(nil)
        defer { window.orderOut(nil) }

        func host() -> StyleHostWebView? {
            var queue: [NSView] = window.contentView.map { [$0] } ?? []
            while !queue.isEmpty {
                let view = queue.removeFirst()
                if let host = view as? StyleHostWebView { return host }
                queue += view.subviews
            }
            return nil
        }
        var found: StyleHostWebView?
        for _ in 0 ..< 50 where found == nil {
            window.contentView?.layoutSubtreeIfNeeded()
            found = host()
            if found == nil { try await Task.sleep(nanoseconds: 20_000_000) }
        }
        let view = try #require(found)
        try await view.loaded()

        func stackAlpha(at time: Double) async throws -> UInt8 {
            clock.set(time)
            // SwiftUI hands the new frame to the view on its next update.
            for _ in 0 ..< 20 { try await Task.sleep(nanoseconds: 20_000_000) }
            let web = try #require(view.webView)
            let configuration = WKSnapshotConfiguration()
            configuration.afterScreenUpdates = true
            let snapshot = try await web.takeSnapshot(configuration: configuration)
            var rect = CGRect(origin: .zero, size: snapshot.size)
            let image = try #require(snapshot.cgImage(forProposedRect: &rect, context: nil, hints: nil))
            let context = try #require(CGContext(data: nil, width: 180, height: 320, bitsPerComponent: 8, bytesPerRow: 720,
                space: CGColorSpaceCreateDeviceRGB(),
                bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue))
            context.draw(image, in: CGRect(origin: .zero, size: size))
            let normalized = try #require(context.makeImage())
            return try #require(normalized.alphaAt(x: 90, y: Int(320 * 1390.0 / 1920.0)))
        }

        #expect(try await stackAlpha(at: 1) == 0, "nothing before the block starts")
        #expect(try await stackAlpha(at: 5.5) > 240, "the fanned cards 3.5 s in")
        #expect(try await stackAlpha(at: 0.5) == 0, "scrubbing back clears it again")
    }

    /// The editor's canvas with a placed card stack, played and scrubbed back
    /// the way Kerem saw two stacks: one web view, one stack on its page, the
    /// page kept rendering while the window is not key, a fresh drawing after
    /// the scrub back, and no clicks taken from the canvas.
    @Test func theCanvasDrawsOneStackAfterAScrubBack() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(project, root: root)
        _ = try await run(StyleBlockPlaceInput(styleID: "cards.card-stack", at: phrase("Hello"), until: nil,
                                               content: nil, options: nil), in: session)
        session.scrub(to: 1.0)
        let size = CGSize(width: 270, height: 480)
        let window = NSWindow(contentRect: CGRect(origin: CGPoint(x: -20_000, y: -20_000), size: size),
                              styleMask: [.borderless], backing: .buffered, defer: false)
        window.isReleasedWhenClosed = false
        window.contentView = NSHostingView(rootView: OverlayCanvasLayer(session: session, clock: session.playbackClock,
                                                                        cursor: session.playbackCursor)
            .frame(width: size.width, height: size.height))
        window.orderBack(nil)
        defer { window.orderOut(nil) }

        func hosts() -> [StyleHostWebView] {
            var found: [StyleHostWebView] = []
            var queue: [NSView] = window.contentView.map { [$0] } ?? []
            while !queue.isEmpty {
                let view = queue.removeFirst()
                if let host = view as? StyleHostWebView { found.append(host) }
                queue += view.subviews
            }
            return found
        }
        func settle() async throws {
            for _ in 0 ..< 15 {
                window.contentView?.layoutSubtreeIfNeeded()
                try await Task.sleep(nanoseconds: 30_000_000)
            }
        }
        try await settle()
        let host = try #require(hosts().first)
        try await host.loaded()
        let web = try #require(host.webView)
        #expect(web.configuration.preferences.inactiveSchedulingPolicy == .none)
        #expect(host.hitTest(CGPoint(x: 100, y: 100)) == nil, "clicks go through to the overlay's handles")

        // Mark the drawing on screen, play on to the settled fan, then scrub back.
        _ = try await web.evaluateJavaScript("document.querySelector('#stage > div > div').dataset.seen = '1'; true")
        for time in [2.0, 3.9] {
            session.scrub(to: time)
            try await settle()
        }
        let stillSame = try await web.evaluateJavaScript("document.querySelector('#stage > div > div').dataset.seen === '1'")
        #expect((stillSame as? Bool) == true, "playing forward keeps the same drawing")
        session.scrub(to: 0.9)
        try await settle()

        #expect(hosts().count == 1)
        let layers = try await web.evaluateJavaScript("document.querySelectorAll('#stage > div > div').length")
        #expect((layers as? Int) == 1, "one stack on the page")
        let fresh = try await web.evaluateJavaScript("document.querySelector('#stage > div > div').dataset.seen === undefined")
        #expect((fresh as? Bool) == true, "the scrub back drew the stack again from nothing")
    }

    /// The whole path: placed by the action, rendered off screen to HEVC
    /// with alpha, composited by the editor's compositor over the take.
    @Test func exportCompositesTheBlockWithItsAlpha() async throws {
        let (project, root) = try await fixture()
        defer { try? FileManager.default.removeItem(at: root) }
        let session = await session(project, root: root)
        let stack = try await run(StyleBlockPlaceInput(styleID: "cards.card-stack", at: phrase("Hello"), until: phrase("Bye"),
                                                       content: nil, options: nil), in: session)
        #expect(stack.status == .applied, "\(stack.message)")
        let hook = try await run(StyleBlockPlaceInput(styleID: "hooks.flying-words", at: phrase("Bye"), until: nil,
                                                      content: [field("title", "Stop editing")], options: nil), in: session)
        #expect(hook.status == .applied, "\(hook.message)")

        let prepared = try await HostedBlockExport.prepared(session.project)
        #expect(prepared.needsStudioCompositor)
        let rendered = prepared.media.filter { $0.hostedBlock != nil && !$0.isHostedBlock }
        #expect(rendered.count == 2)
        for movie in rendered {
            let track = try #require(try await AVURLAsset(url: movie.url).loadTracks(withMediaType: .video).first)
            let formats = try await track.load(.formatDescriptions)
            let format = try #require(formats.first)
            #expect(CMFormatDescriptionGetMediaSubType(format) == kCMVideoCodecType_HEVC)
            let alpha = CMFormatDescriptionGetExtension(format, extensionKey: kCMFormatDescriptionExtension_ContainsAlphaChannel)
            #expect((alpha as? Bool) == true, "HEVC with its alpha channel")
        }
        // A second export finds both in the cache.
        let again = try await HostedBlockExport.prepared(session.project)
        #expect(Set(again.media.filter { $0.hostedBlock != nil && !$0.isHostedBlock }.map(\.url)) == Set(rendered.map(\.url)))

        let outputURL = root.appending(path: "blocks.mp4")
        try await ExportService.export(project: session.project, to: outputURL)
        let generator = AVAssetImageGenerator(asset: AVURLAsset(url: outputURL))
        generator.requestedTimeToleranceBefore = .zero
        generator.requestedTimeToleranceAfter = .zero
        func pixel(_ seconds: Double, _ u: Double, _ v: Double) throws -> SampledPixel {
            let frame = try generator.copyCGImage(at: CMTime(seconds: seconds, preferredTimescale: 600), actualTime: nil)
            return try #require(frame.sample(x: Int(u * Double(frame.width)), y: Int(v * Double(frame.height))))
        }

        // Card stack: the cards are drawn where the stack sits, and the take
        // shows untouched through the transparent rest of the frame.
        let card = try pixel(2.4, 0.5, 1390.0 / 1920.0)
        // Fully covered: no green comes through a card, as it would if the
        // movie's alpha were lost or halved.
        #expect(!(card.green > card.red + 40 && card.green > card.blue + 40), "a card covers the take: \(card)")
        let clear = try pixel(2.4, 0.5, 0.12)
        #expect(clear.green > 200 && clear.red < 60 && clear.blue < 60, "transparent above the stack: \(clear)")

        // Flying words: its scrim is partly transparent, so the take shows
        // through darkened rather than covered or untouched.
        let dimmed = try pixel(3.6, 0.04, 0.97)
        #expect(dimmed.green > 15 && dimmed.green < 150 && dimmed.red < 60, "darkened take: \(dimmed)")

        // Before the stack starts, the take alone where the cards will be.
        let between = try pixel(0.04, 0.5, 1390.0 / 1920.0)
        #expect(between.green > 200 && between.red < 60, "before the stack: \(between)")
    }
}

private extension CGImage {
    func alphaAt(x: Int, y: Int) -> UInt8? {
        guard let data = dataProvider?.data, let bytes = CFDataGetBytePtr(data),
              x >= 0, y >= 0, x < width, y < height else { return nil }
        let offset = y * bytesPerRow + x * (bitsPerPixel / 8)
        // Premultiplied BGRA, little-endian: alpha is the last byte.
        return bytes[offset + 3]
    }
}
