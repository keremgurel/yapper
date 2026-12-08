import Foundation

/// The size of every bundled recipe loop, written next to them by
/// `style-runner/scripts/render-loops.ts`. A framing loop is the whole 9:16
/// frame; an overlay or caption loop is cropped to what it draws, so each
/// card is laid out at its loop's shape before the video has loaded.
struct RecipeLoopManifest: Sendable {
    struct Size: Decodable, Equatable, Sendable {
        let w: Double
        let h: Double
    }

    let sizes: [String: Size]

    /// Width over height of a loop, `nil` when the manifest does not list it.
    func aspect(of loopName: String) -> Double? {
        guard let size = sizes[loopName], size.w > 0, size.h > 0 else { return nil }
        return size.w / size.h
    }

    static let bundled: RecipeLoopManifest = {
        guard
            let url = AppResources.url(forResource: "loops", withExtension: "json", subdirectory: "StyleLoops"),
            let data = try? Data(contentsOf: url),
            let sizes = try? JSONDecoder().decode([String: Size].self, from: data)
        else { return RecipeLoopManifest(sizes: [:]) }
        return RecipeLoopManifest(sizes: sizes)
    }()
}
