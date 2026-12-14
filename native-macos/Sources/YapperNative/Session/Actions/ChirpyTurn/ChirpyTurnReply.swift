import Foundation

/// One answer from `api/chirpy/turn`: either work for the Mac (act and look
/// calls, possibly none when the server only needs another step) or the
/// turn's final message.
struct ChirpyTurnReply: Decodable, Equatable, Sendable {
    enum Status: String, Decodable, Sendable { case client, done }
    enum Tone: String, Decodable, Sendable { case done, trouble, question }

    let status: Status
    /// The step number to send next.
    let step: Int
    var calls: [ChirpyTurnCall] = []
    var progress: String?
    var message: String?
    var tone: Tone?

    private enum CodingKeys: String, CodingKey { case status, step, calls, progress, message, tone }

    init(status: Status, step: Int, calls: [ChirpyTurnCall] = [], progress: String? = nil,
         message: String? = nil, tone: Tone? = nil) {
        self.status = status; self.step = step; self.calls = calls
        self.progress = progress; self.message = message; self.tone = tone
    }

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        status = try c.decode(Status.self, forKey: .status)
        step = try c.decode(Int.self, forKey: .step)
        calls = try c.decodeIfPresent([ChirpyTurnCall].self, forKey: .calls) ?? []
        progress = try c.decodeIfPresent(String.self, forKey: .progress)
        message = try c.decodeIfPresent(String.self, forKey: .message)
        tone = try c.decodeIfPresent(Tone.self, forKey: .tone)
    }
}

/// Work the server hands the Mac in a step.
enum ChirpyTurnCall: Decodable, Equatable, Sendable {
    /// Run these actions as one batch, with these invocation IDs, if the
    /// project is still at `revision`.
    case act(id: String, actions: [ChirpyActionCall], invocationIDs: [UUID], revision: Int)
    /// Draw stills of the edit at these timeline seconds; with an overlay,
    /// only that block over the take.
    case look(id: String, at: [Double], overlayID: UUID?)

    var id: String {
        switch self {
        case let .act(id, _, _, _), let .look(id, _, _): id
        }
    }

    private enum CodingKeys: String, CodingKey { case id, tool, actions, invocationIDs, revision, at, overlayID }

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        let id = try c.decode(String.self, forKey: .id)
        switch try c.decode(String.self, forKey: .tool) {
        case "act":
            let actions = try c.decode([ChirpyActionCall].self, forKey: .actions)
            let ids = try c.decode([UUID].self, forKey: .invocationIDs)
            guard !actions.isEmpty, actions.count <= 8, ids.count == actions.count else {
                throw DecodingError.dataCorruptedError(forKey: .actions, in: c, debugDescription: "act needs 1 to 8 actions, one ID each")
            }
            self = .act(id: id, actions: actions, invocationIDs: ids, revision: try c.decode(Int.self, forKey: .revision))
        case "look":
            let times = try c.decode([Double].self, forKey: .at)
            guard !times.isEmpty, times.count <= 4 else {
                throw DecodingError.dataCorruptedError(forKey: .at, in: c, debugDescription: "look needs 1 to 4 times")
            }
            self = .look(id: id, at: times, overlayID: try c.decodeIfPresent(UUID.self, forKey: .overlayID))
        case let tool:
            throw DecodingError.dataCorruptedError(forKey: .tool, in: c, debugDescription: "unknown tool \(tool)")
        }
    }
}
