import Foundation

/// Asks the server to write a block from a recipe and a brief
/// (`/api/chirpy/compose`). The server checks the module (only the block kit,
/// no network, timers or page) before it answers; the style host page, which
/// has no network and no way out, is the wall behind that check.
enum ChirpyComposeService {
    static func body(brief: String, base: HostedBlockSpec) -> [String: ActionJSON] {
        ["brief": .string(String(brief.prefix(2000))), "baseStyleID": .string(base.id),
         "recipe": (try? .encoding(RecipeContext(base))) ?? .object([:])]
    }

    static func compose(_ body: [String: ActionJSON]) async throws -> HostedBlockSource {
        var request = await YapperAPI.authenticatedRequest(url: YapperAPI.url(path: "api/chirpy/compose"))
        request.httpMethod = "POST"
        request.timeoutInterval = 230
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try JSONEncoder().encode(body)
        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse else { throw AppActionError("Writing the block returned no response.") }
        if http.statusCode == 422, let refused = try? JSONDecoder().decode(Refused.self, from: data) {
            throw AppActionError("I couldn’t write a block that passes the checks: \(refused.problems.prefix(2).joined(separator: " "))")
        }
        guard (200..<300).contains(http.statusCode) else {
            throw YapperAPI.failure(status: http.statusCode, body: data, action: "Writing the block")
        }
        let reply = try JSONDecoder().decode(Reply.self, from: data)
        return HostedBlockSource(hash: reply.hash, script: reply.script, spec: reply.spec, code: reply.source)
    }

    private struct Reply: Decodable {
        let hash: String
        let script: String
        let source: String?
        let spec: HostedBlockSpec
    }

    private struct Refused: Decodable { let problems: [String] }
}

/// Blocks written in this run of the app, by request. Chirpy's look runs a
/// plan again to apply a fix, and the second run must place the same block
/// rather than pay for a new one.
@MainActor
enum ChirpyComposeCache {
    private static var written: [String: HostedBlockSource] = [:]

    static func source(for body: [String: ActionJSON],
                       write: (@Sendable ([String: ActionJSON]) async throws -> HostedBlockSource)?) async throws -> HostedBlockSource {
        let encoder = JSONEncoder()
        encoder.outputFormatting = .sortedKeys
        let key = String(decoding: try encoder.encode(body), as: UTF8.self)
        if let cached = written[key] { return cached }
        let source = try await (write ?? ChirpyComposeService.compose)(body)
        guard source.hash.count == 16, source.hash.allSatisfy(\.isHexDigit),
              source.script.hasPrefix("(function (require) {") else {
            throw AppActionError("The block that came back is not one the editor can draw.")
        }
        written[key] = source
        return source
    }
}
