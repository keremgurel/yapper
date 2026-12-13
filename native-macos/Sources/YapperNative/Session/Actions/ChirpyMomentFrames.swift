import Foundation
import os

private let log = Logger(subsystem: "com.yapper.studio.native", category: "chirpy-vision")

@MainActor
extension EditorSession {
    /// Stills of the edit at the moments a block is about to go on or be
    /// changed (`ChirpyMoments`), for `context.momentFrames`. `.null` when the
    /// turn places no block or the stills cannot be drawn: Chirpy then plans
    /// from the transcript and layout alone, as it did before.
    func chirpyMomentFrames(for message: String) async -> ActionJSON {
        let times = ChirpyMoments.times(
            message: message, project: project, playhead: currentTime, selectedOverlayID: selectedOverlayID,
            library: RecipeEntry.library(templates: StyleTemplateCatalog.bundled, blocks: .bundled)
        )
        guard !times.isEmpty else { return .null }
        let started = ContinuousClock.now
        do {
            let frames = try await ChirpyStill.frames(of: project, at: times)
            let encoded: [ActionJSON] = frames.compactMap { frame in
                guard let jpeg = ChirpyStill.jpeg(frame.image) else { return nil }
                return ChirpyMomentFrame(frame: frame, jpeg: jpeg, project: project).json
            }
            log.info("drew \(encoded.count) moment still(s) in \(String(describing: ContinuousClock.now - started))")
            return encoded.isEmpty ? .null : .array(encoded)
        } catch {
            log.error("moment stills failed: \(error.localizedDescription, privacy: .public)")
            return .null
        }
    }
}

/// One still as Chirpy is told about it.
struct ChirpyMomentFrame {
    let frame: ChirpyStill.Frame
    let jpeg: Data
    let project: EditorProject

    var json: ActionJSON {
        var object: [String: ActionJSON] = [
            "at": .number((frame.time * 100).rounded() / 100),
            "jpeg": .string(jpeg.base64EncodedString()),
            "width": .number(Double(frame.image.width)), "height": .number(Double(frame.image.height)),
            "faces": .array(frame.faces.map(Self.rect)),
            "freeY": .array(frame.free.map { band in
                .array([band.lowerBound, band.upperBound].map { .number(($0 * designHeight).rounded()) })
            }),
        ]
        if let span = project.layoutSpan(atTimeline: frame.time) { object["layoutSpanID"] = .string(span.id.uuidString) }
        if let caption = project.captionCue(at: frame.time), project.captionsEnabled == true {
            object["captionCenterY"] = .number((caption.style.y * 1000).rounded() / 1000)
        }
        return .object(object)
    }

    /// The height of a block's design frame, which is 1080 wide and scaled
    /// to the frame's width: 1920 on a 9:16 video. Block heights are in it.
    private var designHeight: Double {
        1080 * Double(frame.image.height) / Double(max(1, frame.image.width))
    }

    private static func rect(_ box: CGRect) -> ActionJSON {
        func round(_ value: CGFloat) -> ActionJSON { .number((Double(value) * 1000).rounded() / 1000) }
        return .object(["x": round(box.minX), "y": round(box.minY), "width": round(box.width), "height": round(box.height)])
    }
}
