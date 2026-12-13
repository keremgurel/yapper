import Foundation

/// An editing technique from the style library: a cutting, pacing or
/// structure move (cut the ums, punch in on the point, open on the payoff)
/// that Chirpy does on the creator's take with the editor's own actions.
/// Compiled into `StyleTemplates/techniques.json` by
/// `src/lib/style-library/techniques/native-catalog.ts`. Nothing is drawn:
/// the gallery plays a before and after loop, and picking one starts a
/// message to Chirpy.
struct TechniqueRecipe: Decodable, Equatable, Sendable {
    struct Scope: Decodable, Equatable, Sendable {
        /// `whole` works over the whole video, `moment` on one line.
        let kind: String
        let moment: CueMoment?
        /// Finishes "Use it when I ...".
        let when: String?
        let listen: [String]?

        var isWhole: Bool { kind == "whole" }
    }

    struct Step: Codable, Equatable, Sendable {
        let `do`: String
        let actions: [String]
    }

    struct Rule: Codable, Equatable, Sendable {
        let rule: String
        let why: String
    }

    let id: String
    let slashName: String
    let version: Int
    let name: String
    let summary: String
    let useWhen: String
    let gives: String
    let scope: Scope
    let read: [String]
    let steps: [Step]
    let rules: [Rule]
    let never: [String]
    /// Two when part of a clip has to be split off before the next plan can
    /// move or speed it up.
    let plans: Int

    /// The technique as the pick path sees a look: a name and the kind of
    /// moment it belongs on, so its line is found in the transcript the same
    /// way an overlay's is.
    var draftLook: BlockRecipe {
        let cue = scope.moment.map { BlockRecipe.Cue(moment: $0, when: scope.when ?? "", listen: scope.listen) }
        return BlockRecipe(
            id: id, version: version, name: name, summary: summary, shelf: "techniques", cue: cue,
            content: [], options: []
        )
    }
}

struct TechniqueCatalog: Decodable, Sendable {
    let version: Int
    let techniques: [TechniqueRecipe]

    func technique(_ id: String) -> TechniqueRecipe? {
        techniques.first { $0.id == id || $0.slashName == id }
    }

    static let bundled: TechniqueCatalog = {
        guard
            let url = AppResources.url(forResource: "techniques", withExtension: "json", subdirectory: "StyleTemplates"),
            let data = try? Data(contentsOf: url),
            let catalog = try? JSONDecoder().decode(TechniqueCatalog.self, from: data)
        else { return TechniqueCatalog(version: 1, techniques: []) }
        return catalog
    }()
}
