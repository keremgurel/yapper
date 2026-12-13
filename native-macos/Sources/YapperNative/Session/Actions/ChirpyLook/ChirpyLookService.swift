import Foundation

/// What the look review says about one block (`src/lib/chirpy/look-review.ts`).
struct ChirpyLookVerdict: Codable, Equatable, Sendable {
    enum Kind: String, Codable, Sendable { case pass, fix, fail }

    let overlayID: UUID
    let verdict: Kind
    let problems: [String]
    let content: [StyleBlockFieldInput]?
    let options: [StyleBlockFieldInput]?

    static func pass(_ overlayID: UUID) -> ChirpyLookVerdict {
        ChirpyLookVerdict(overlayID: overlayID, verdict: .pass, problems: [], content: nil, options: nil)
    }

    /// The verdict without any change to where the block sits, which the
    /// measured fit decides. A fix left with nothing to change is a pass:
    /// all it wanted was a move the measurement says is not needed.
    var withoutHeight: ChirpyLookVerdict {
        guard verdict == .fix else { return self }
        let kept = options?.filter { !ChirpyBlockFit.heightFields.contains($0.field) }
        if (content ?? []).isEmpty, (kept ?? []).isEmpty { return .pass(overlayID) }
        return ChirpyLookVerdict(overlayID: overlayID, verdict: .fix, problems: problems, content: content, options: kept)
    }
}

/// One block as the review is shown it: the recipe it comes from, what it
/// shows, the words said around it, and three stills in the frame.
@MainActor
struct ChirpyLookBlock {
    let placed: PlacedHostedBlock
    let words: String
    let stills: [ChirpyStill.Frame]

    /// Stills in the review are a little smaller than the planner's: three a
    /// block, up to three blocks, inside the request limit.
    static let longestSide = 512.0
    static let jpegLimit = 40_000

    var json: ActionJSON? {
        guard let spec = placed.spec, !stills.isEmpty else { return nil }
        let pictures: [ActionJSON] = stills.compactMap { frame in
            ChirpyStill.jpeg(frame.image, limit: Self.jpegLimit).map {
                .object(["at": .number((frame.time * 100).rounded() / 100), "jpeg": .string($0.base64EncodedString())])
            }
        }
        guard pictures.count == stills.count else { return nil }
        let empty = spec.content.map(\.id).filter { (placed.record.content[$0] ?? .text("")) == .text("") }
        return .object([
            "overlayID": .string(placed.overlay.id.uuidString),
            "recipe": (try? .encoding(RecipeContext(spec))) ?? .object(["id": .string(spec.shortID), "name": .string(spec.name)]),
            "content": .object(placed.record.content.mapValues { .string($0.label) }),
            "options": .object(placed.record.options.mapValues { .string($0.label) }),
            "words": .string(String(words.prefix(1200))),
            "limits": .object(Dictionary(uniqueKeysWithValues: spec.options.compactMap { field in
                guard field.kind == .number, !ChirpyBlockFit.heightFields.contains(field.id),
                      let min = field.min, let max = field.max else { return nil }
                return (field.id, ActionJSON.array([.number(min), .number(max)]))
            })),
            "textLimits": .object(Dictionary(uniqueKeysWithValues: spec.content.compactMap { field in
                field.kind == .text ? (field.id, ActionJSON.number(Double(field.maxLength ?? 400))) : nil
            })),
            "showsSample": .bool(empty.count == spec.content.count),
            "emptyFields": .array(empty.map(ActionJSON.string)),
            "stills": .array(pictures),
        ])
    }
}

enum ChirpyLookService {
    /// The most blocks one review request carries.
    static let blocksPerRequest = 3

    static func body(executionID: UUID, request: String, round: Int, blocks: [ActionJSON]) -> [String: ActionJSON] {
        ["protocolVersion": .number(1), "executionID": .string(executionID.uuidString),
         "request": .string(String(request.prefix(6000))), "round": .number(Double(round)), "blocks": .array(blocks)]
    }

    static func review(_ body: [String: ActionJSON]) async throws -> [ChirpyLookVerdict] {
        var request = await YapperAPI.authenticatedRequest(url: YapperAPI.url(path: "api/chirpy/review"))
        request.httpMethod = "POST"
        request.timeoutInterval = 55
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try JSONEncoder().encode(body)
        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse else { throw AppActionError("The look check returned no response.") }
        guard (200..<300).contains(http.statusCode) else {
            throw YapperAPI.failure(status: http.statusCode, body: data, action: "Checking the look")
        }
        struct Reply: Decodable { let blocks: [ChirpyLookVerdict] }
        return try JSONDecoder().decode(Reply.self, from: data).blocks
    }
}
