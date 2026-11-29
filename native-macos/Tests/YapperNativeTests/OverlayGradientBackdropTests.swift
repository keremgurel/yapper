import CoreImage
import Foundation
import Testing

@testable import YapperNative

/// A library gradient behind a single overlay card.
@MainActor
@Suite(.serialized)
struct OverlayGradientBackdropTests {
    @Test("A gradient round-trips through the token Chirpy and the saved default use")
    func tokenRoundTrips() throws {
        let lagoon = try #require(GradientCatalog.background(id: "lagoon"))
        let backdrop = OverlayBackdrop.gradient(lagoon)
        #expect(backdrop.token == "lagoon")
        #expect(OverlayBackdrop(token: "lagoon") == backdrop)
        #expect(backdrop.isDrawable)
        #expect(backdrop.isSameLook(as: .gradient(lagoon)))
        #expect(!backdrop.isSameLook(as: .preset(.aurora)))
        // A gradient that has left the catalog draws nothing rather than black.
        #expect(!OverlayBackdrop(kind: .gradient, gradientID: "gone").isDrawable)
        // Presets still win their own names.
        #expect(OverlayBackdrop(token: "grainient") == .preset(.grainient))
    }

    @Test("Saved projects from before gradients still read")
    func olderBackdropsDecode() throws {
        let json = #"{"kind":"preset","preset":"aurora"}"#
        let decoded = try JSONDecoder().decode(OverlayBackdrop.self, from: Data(json.utf8))
        #expect(decoded == .preset(.aurora))
    }

    @Test("The gradient is painted for the card's stretch of the timeline")
    func gradientMakesASpan() throws {
        let wine = try #require(GradientCatalog.background(id: "wine"))
        var overlay = ProjectOverlay(mediaID: UUID(), timelineStart: 1, duration: 2)
        overlay.backdrop = .gradient(wine)
        let spans = OverlayBackdropSpans.make([overlay], isMainTrackHidden: false, renderSize: CGSize(width: 90, height: 160))
        let span = try #require(spans.first)
        #expect(span.start == 1 && span.end == 3)
        guard case .still(let image) = span.fill else {
            Issue.record("A gradient should be a still, painted once")
            return
        }
        #expect(image.extent.size == CGSize(width: 90, height: 160))
    }

    @Test("The swatch and Chirpy's plan save the same backdrop")
    func swatchMatchesThePropertiesAction() async throws {
        let h = try await ControlParityHarness.make()
        let (ui, _) = try await h.session(), (chat, _) = try await h.session()
        defer { h.cleanUp(ui, chat) }
        let overlay = h.project.overlays![0]
        let remembered = OverlayBackdropDefault.current
        defer { OverlayBackdropDefault.remember(remembered) }
        let candy = try #require(GradientCatalog.background(id: "candy"))

        ui.setOverlayBackdrop(overlay, to: .gradient(candy))
        await ui.settleActions(until: 1)
        try await chat.chirpy(OverlayPropertiesInput(backdrop: .gradient(candy), on: overlay.id))

        #expect(ui.lastReceipt?.action == "editor.overlays.setProperties" && ui.lastReceipt?.status == .applied)
        #expect(ui.project.overlays?.first?.backdrop == .gradient(candy))
        #expect(parity(ui.project) == parity(chat.project))
    }
}
