import Foundation
import Testing
@testable import YapperNative

/// A planning request over the endpoint's limit loses the overlay image
/// before Chirpy refuses it.
struct ChirpyRequestBudgetTests {
    @Test func oversizedRequestsDropTheOverlayImageBeforeRefusing() throws {
        let small: [String: ActionJSON] = ["context": .object(["name": .string("Edit"), "selectedOverlayImage": .object(["jpeg": .string("/9j/")])])]
        #expect(try JSONDecoder().decode(ActionJSON.self, from: ChirpyRequestBudget.encode(small)) == .object(small))

        let image: ActionJSON = .object(["jpeg": .string(String(repeating: "A", count: ChirpyRequestBudget.maxBytes))])
        let large: [String: ActionJSON] = ["context": .object(["name": .string("Edit"), "selectedOverlayImage": image])]
        let sent = try JSONDecoder().decode(ActionJSON.self, from: ChirpyRequestBudget.encode(large))
        #expect(sent["context"]?["selectedOverlayImage"] == .null)
        #expect(sent["context"]?["name"] == .string("Edit"))

        let huge: [String: ActionJSON] = ["context": .object(["transcript": .string(String(repeating: "A", count: ChirpyRequestBudget.maxBytes))])]
        #expect(throws: AppActionError.self) { try ChirpyRequestBudget.encode(huge) }
    }

    /// The overlay image goes first; the stills of the moment go only when
    /// the request is still over without it.
    @Test func momentStillsGoAfterTheOverlayImage() throws {
        let half = String(repeating: "A", count: ChirpyRequestBudget.maxBytes)
        let both: [String: ActionJSON] = ["context": .object([
            "selectedOverlayImage": .object(["jpeg": .string(half)]),
            "momentFrames": .array([.object(["at": .number(1), "jpeg": .string("/9j/")])]),
        ])]
        let first = try JSONDecoder().decode(ActionJSON.self, from: ChirpyRequestBudget.encode(both))
        #expect(first["context"]?["selectedOverlayImage"] == .null)
        #expect(first["context"]?["momentFrames"] != .null)

        let bigFrames: [String: ActionJSON] = ["context": .object([
            "name": .string("Edit"),
            "momentFrames": .array([.object(["jpeg": .string(String(repeating: "A", count: ChirpyRequestBudget.maxBytes))])]),
        ])]
        let second = try JSONDecoder().decode(ActionJSON.self, from: ChirpyRequestBudget.encode(bigFrames))
        #expect(second["context"]?["momentFrames"] == .null)
        #expect(second["context"]?["name"] == .string("Edit"))
    }
}
