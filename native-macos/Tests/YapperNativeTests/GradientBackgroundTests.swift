import CoreGraphics
import Foundation
import ImageIO
import Testing
import UniformTypeIdentifiers

@testable import YapperNative

/// The generated backgrounds: every one draws, draws the same twice, and
/// keeps an id a saved project can rely on.
@Suite struct GradientBackgroundTests {
    @Test("Ids are unique, lowercase and never empty")
    func idsAreStable() {
        let ids = GradientCatalog.all.map(\.id)
        #expect(Set(ids).count == ids.count)
        #expect(ids.allSatisfy { !$0.isEmpty && $0 == $0.lowercased() && !$0.contains(" ") })
    }

    @Test("Every mood has backgrounds, and every colour is a hex")
    func catalogIsWellFormed() {
        for mood in GradientBackground.Mood.allCases {
            #expect(!GradientCatalog.backgrounds(in: mood).isEmpty)
        }
        for background in GradientCatalog.all {
            #expect(BackdropPreset.isHex(background.base))
            #expect(background.pools.allSatisfy { BackdropPreset.isHex($0.color) })
            // Only a plain colour has nothing laid into it.
            #expect(background.pools.isEmpty == (background.mood == .plain))
        }
    }

    @Test("A background paints the same pixels every time")
    func paintingIsDeterministic() throws {
        let background = try #require(GradientCatalog.background(id: "sunset"))
        let shader = GradientBackgroundShader(background, aspect: 9.0 / 16.0)
        let again = GradientBackgroundShader(background, aspect: 9.0 / 16.0)
        for (u, v) in [(0.1, 0.1), (0.5, 0.5), (0.9, 0.8)] {
            #expect(shader.color(u, v) == again.color(u, v))
        }
    }

    @Test("Colours stay inside the range a pixel can hold")
    func coloursStayInRange() {
        for background in GradientCatalog.all {
            let shader = GradientBackgroundShader(background, aspect: 16.0 / 9.0)
            for step in 0 ... 20 {
                let c = shader.color(Double(step) / 20, 1 - Double(step) / 20)
                #expect((0 ... 1).contains(c.r) && (0 ... 1).contains(c.g) && (0 ... 1).contains(c.b))
            }
        }
    }

    @Test("Dark backgrounds stay dark where white captions sit")
    func darkOnesKeepCaptionsReadable() {
        for background in GradientCatalog.backgrounds(in: .dark) {
            let shader = GradientBackgroundShader(background, aspect: 9.0 / 16.0)
            for step in 0 ... 10 {
                let c = shader.color(Double(step) / 10, 0.8)
                let luminance = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b
                #expect(luminance < 0.32, "\(background.id) is too bright behind captions")
            }
        }
    }

    @Test("A frame of absurd size is painted at a size memory can hold")
    func hugeFramesAreCapped() throws {
        let background = try #require(GradientCatalog.background(id: "plain-navy"))
        let image = try #require(GradientBackgroundRenderer.image(background, width: 2_000_000, height: 1_000_000))
        #expect(image.width == GradientBackgroundRenderer.longestSide)
        #expect(image.height == GradientBackgroundRenderer.longestSide / 2)
        #expect(GradientBackgroundRenderer.image(background, width: 0, height: 10) == nil)
    }

    @Test("A plain background is exactly its colour")
    func plainIsFlat() throws {
        let white = try #require(GradientCatalog.background(id: "plain-white"))
        let shader = GradientBackgroundShader(white, aspect: 9.0 / 16.0)
        for (u, v) in [(0.0, 0.0), (0.5, 0.5), (1.0, 1.0)] {
            #expect(shader.color(u, v) == ShadeColor(unit: 1, 1, 1))
        }
        #expect(shader.grain == 0)
    }

    @Test("Every background draws at export size and at swatch size")
    func everyBackgroundDraws() {
        for background in GradientCatalog.all {
            #expect(GradientBackgroundRenderer.image(background, width: 54, height: 96) != nil)
        }
        let first = GradientCatalog.all[0]
        let full = GradientBackgroundRenderer.image(first, width: 1080, height: 1920)
        #expect(full?.width == 1080)
        #expect(full?.height == 1920)
    }

    /// Writes one picture of each background when `YAPPER_SNAPSHOT_DIR` is
    /// set, so the set can be looked at. Does nothing otherwise.
    @Test func writeTheLibrary() throws {
        guard let folder = ProcessInfo.processInfo.environment["YAPPER_SNAPSHOT_DIR"] else { return }
        let directory = URL(filePath: folder).appending(path: "gradients")
        try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
        for (index, background) in GradientCatalog.all.enumerated() {
            guard let image = GradientBackgroundRenderer.image(background, width: 270, height: 480) else { continue }
            let url = directory.appending(path: String(format: "%02d-%@.png", index, background.id))
            guard let destination = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil) else { continue }
            CGImageDestinationAddImage(destination, image, nil)
            CGImageDestinationFinalize(destination)
        }
    }
}
