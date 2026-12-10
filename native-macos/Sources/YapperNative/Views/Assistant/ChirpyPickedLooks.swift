import SwiftUI

/// The overlays picked for Chirpy, as chips over the box in pick order. Each
/// one can be let go of the same way its tile can (`dropChirpyPick`).
struct ChirpyPickedLooks: View {
    @ObservedObject var session: EditorSession

    private var picked: [BlockRecipe] {
        let blocks = BlockRecipeCatalog.bundled.blocks
        return session.chirpyPicks.compactMap { pick in blocks.first { $0.slashName == pick.slashName } }
    }

    var body: some View {
        let picked = picked
        if !picked.isEmpty {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 6) {
                    ForEach(picked, id: \.id) { recipe in
                        chip(recipe)
                    }
                }
                .padding(.horizontal, 12)
            }
            .padding(.top, 8)
        }
    }

    private func chip(_ recipe: BlockRecipe) -> some View {
        HStack(spacing: 4) {
            Text(recipe.name)
                .font(.studioCaption)
                .lineLimit(1)
            Button {
                session.dropChirpyPick(recipe.slashName)
            } label: {
                Image(systemName: "xmark")
                    .font(.system(size: 9, weight: .semibold))
                    .frame(width: 14, height: 14)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .studioHoverTip("Unpick /\(recipe.slashName). Lines you wrote or changed stay")
            .accessibilityLabel("Remove \(recipe.name)")
        }
        .padding(.leading, 9)
        .padding(.trailing, 5)
        .padding(.vertical, 4)
        .background(Capsule().fill(Color.raisedBackground))
        .overlay(Capsule().strokeBorder(Color.studioLineStrong, lineWidth: 1))
    }
}
