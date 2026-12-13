import Foundation

/// Asks the server for the lines picked overlays open Chirpy with. Any
/// failure is thrown and dropped by the caller: the quick line is already in
/// the box, so a signed-out, offline or slow call changes nothing.
enum ChirpyDraftService {
    static func suggest(_ body: ChirpyDraftRequest) async throws -> ChirpyDraftReply {
        var request = await YapperAPI.authenticatedRequest(url: YapperAPI.url(path: "api/chirpy/draft"))
        request.httpMethod = "POST"
        request.timeoutInterval = 25
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try JSONEncoder().encode(body)
        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse, (200 ..< 300).contains(http.statusCode) else {
            throw URLError(.badServerResponse)
        }
        guard data.count <= 64 * 1024 else { throw URLError(.dataLengthExceedsMaximum) }
        return try JSONDecoder().decode(ChirpyDraftReply.self, from: data)
    }
}
