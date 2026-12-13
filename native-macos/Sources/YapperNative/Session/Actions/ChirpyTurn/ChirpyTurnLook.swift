import Foundation
import os

private let log = Logger(subsystem: "com.yapper.studio.native", category: "chirpy-turn")

@MainActor
extension EditorSession {
    /// Draws the stills a look call asks for, as the editor would play them,
    /// with each frame's faces and free heights (`ChirpyMomentFrame`). A
    /// still that cannot be drawn is reported, never invented.
    func runTurnLook(id: String, at times: [Double], overlayID: UUID?) async -> ActionJSON {
        let clamped = times.map { min(max(0, $0), max(0, duration - 0.05)) }
        do {
            let frames = try await ChirpyStill.frames(
                of: project, at: clamped, longestSide: Self.lookLongestSide,
                blocks: overlayID.map { wanted in { $0.overlay.id == wanted } }
            )
            let encoded: [ActionJSON] = frames.compactMap { frame in
                guard let jpeg = ChirpyStill.jpeg(frame.image, limit: Self.lookJPEGLimit) else { return nil }
                return ChirpyMomentFrame(frame: frame, jpeg: jpeg, project: project).json
            }
            guard !encoded.isEmpty else { return Self.refused(id: id, "The stills could not be drawn.") }
            return .object(["id": .string(id), "ok": .bool(true), "frames": .array(encoded)])
        } catch {
            log.error("look failed: \(error.localizedDescription, privacy: .public)")
            return Self.refused(id: id, "The stills could not be drawn: \(error.localizedDescription)")
        }
    }

    /// Big enough to read a block's words, small enough for four in a step.
    static let lookLongestSide = 768.0
    static let lookJPEGLimit = 150_000
}
