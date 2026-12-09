import Foundation

/// An animated recipe from the style library (a React block with a gallery
/// shelf), as compiled into `StyleTemplates/recipes.json` by
/// `src/lib/style-library/native/block-catalog.ts`. The browser lists it and
/// plays its loop; drawing it on a project is the overlay host's job.
struct BlockRecipe: Decodable, Equatable, Sendable {
    struct Setting: Decodable, Equatable, Sendable {
        let id: String
        let label: String
        let kind: String
        let choices: [String]?
    }

    /// Where in a video an overlay belongs. Captions and backgrounds have none.
    struct Cue: Decodable, Equatable, Sendable {
        let moment: CueMoment
        /// Finishes "Use it when I ...", like "say a number worth remembering".
        let when: String
        /// Words that point at this look in particular, lowercased.
        let listen: [String]?
    }

    let id: String
    let version: Int
    let name: String
    let summary: String
    let shelf: String
    let cue: Cue?
    let content: [Setting]
    let options: [Setting]

    /// What is typed after `/` in Chirpy: the id without its shelf.
    var slashName: String { id.split(separator: ".").last.map(String.init) ?? id }
}

struct BlockRecipeCatalog: Decodable, Sendable {
    let version: Int
    let blocks: [BlockRecipe]

    static let bundled: BlockRecipeCatalog = {
        guard
            let url = AppResources.url(forResource: "recipes", withExtension: "json", subdirectory: "StyleTemplates"),
            let data = try? Data(contentsOf: url),
            let catalog = try? JSONDecoder().decode(BlockRecipeCatalog.self, from: data)
        else { return BlockRecipeCatalog(version: 1, blocks: []) }
        return catalog
    }()
}
