import Foundation

/// Keeps a planning request inside what the endpoint accepts. When a request
/// is over, the pictures go first, one kind at a time: the selected overlay's
/// image, which only helps masking and framing requests (without it the
/// planner asks for a manual selection), then the stills of the moment a
/// block goes on (without them it places the block from the transcript and
/// layout alone). Only then is the request refused.
enum ChirpyRequestBudget {
    static let maxBytes = 512 * 1024
    /// What goes, in order, when the request is over.
    static let droppable = ["selectedOverlayImage", "momentFrames"]

    static func encode(_ body: [String: ActionJSON]) throws -> Data {
        var data = try JSONEncoder().encode(body)
        guard data.count > maxBytes else { return data }
        guard case .object(var context)? = body["context"] else { throw tooLarge }
        var trimmed = body
        for key in droppable {
            guard let value = context[key], value != .null else { continue }
            context[key] = .null
            trimmed["context"] = .object(context)
            data = try JSONEncoder().encode(trimmed)
            if data.count <= maxBytes { return data }
        }
        throw tooLarge
    }

    private static let tooLarge = AppActionError("This project is too large for Chirpy’s current context limit.")
}
