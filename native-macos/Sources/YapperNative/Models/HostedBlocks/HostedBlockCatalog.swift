import Foundation

/// The style library blocks the web view host can draw, as listed by the web
/// app (`src/lib/style-library/native-host/hosted-blocks.ts`). A test on the
/// web side fails when the bundled file is stale.
struct HostedBlockCatalog: Decodable, Sendable {
    let version: Int
    let blocks: [HostedBlockSpec]

    func block(_ id: String) -> HostedBlockSpec? {
        blocks.first { $0.id == id }
    }

    /// The bundled catalog, or an empty one when the app was built without it.
    static let bundled: HostedBlockCatalog = {
        guard
            let url = AppResources.url(forResource: "blocks", withExtension: "json", subdirectory: "StyleHost"),
            let data = try? Data(contentsOf: url),
            let catalog = try? JSONDecoder().decode(HostedBlockCatalog.self, from: data)
        else { return HostedBlockCatalog(version: 1, blocks: []) }
        return catalog
    }()
}

struct HostedBlockSpec: Codable, Equatable, Hashable, Sendable {
    let id: String
    let version: Int
    let name: String
    let summary: String
    let category: String
    let categoryLabel: String
    /// How long it plays when nothing says otherwise.
    let durationS: Double
    let options: [HostedBlockField]
    let content: [HostedBlockField]
    /// Shown when the creator gave no content, so a placed block never draws empty.
    let sampleContent: [String: String]

    /// The id without its shelf, the way it is typed after `/`: `card-stack`.
    var shortID: String { id.split(separator: ".").last.map(String.init) ?? id }
}

struct HostedBlockField: Codable, Equatable, Hashable, Sendable {
    enum Kind: String, Codable, Hashable, Sendable { case number, `enum`, color, boolean, text }

    struct Choice: Codable, Equatable, Hashable, Sendable {
        let value: String
        let label: String
    }

    let id: String
    let label: String
    let help: String?
    let kind: Kind
    let `default`: HostedBlockValue
    let min: Double?
    let max: Double?
    let maxLength: Int?
    let choices: [Choice]?
}
