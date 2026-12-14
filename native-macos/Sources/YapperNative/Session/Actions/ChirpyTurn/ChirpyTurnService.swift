import Foundation

/// Posts one step of a Chirpy turn. A step is idempotent on the server (the
/// same step number returns the saved answer), so a dropped connection or a
/// busy provider is sent again with the same body, never re-run locally.
enum ChirpyTurnService {
    static let attempts = 3

    static func post(_ body: [String: ActionJSON]) async throws -> ChirpyTurnReply {
        let payload = try JSONEncoder().encode(ActionJSON.object(body))
        var attempt = 0
        while true {
            attempt += 1
            try Task.checkCancellation()
            var request = await YapperAPI.authenticatedRequest(url: YapperAPI.url(path: "api/chirpy/turn"))
            request.httpMethod = "POST"
            // The server stops a step after about 50 seconds of model time.
            request.timeoutInterval = 80
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
            request.httpBody = payload
            do {
                let (data, response) = try await URLSession.shared.data(for: request)
                guard let http = response as? HTTPURLResponse else { throw AppActionError("Chirpy returned no response.") }
                if [502, 503, 504].contains(http.statusCode), attempt < attempts { continue }
                return try reply(status: http.statusCode, data: data)
            } catch let error as URLError where attempt < attempts && error.code != .cancelled {
                continue
            }
        }
    }

    static func reply(status: Int, data: Data) throws -> ChirpyTurnReply {
        guard (200..<300).contains(status) else { throw YapperAPI.failure(status: status, body: data, action: "Working on the edit") }
        guard data.count <= 256 * 1024 else { throw AppActionError("Chirpy’s response was too large.") }
        return try JSONDecoder().decode(ChirpyTurnReply.self, from: data)
    }
}
