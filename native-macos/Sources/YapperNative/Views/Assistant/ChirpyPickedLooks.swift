import SwiftUI

/// The overlays the message to Chirpy names, as chips over the box. Each one
/// can be let go of, which takes its line out of the message.
struct ChirpyPickedLooks: View {
    @ObservedObject var session: EditorSession
    let remove: (BlockRecipe) -> Void

    /// In the order the message names them, which is the order they were picked.
    private var picked: [BlockRecipe] {
        let text = session.chirpyDraftText
        return BlockRecipeCatalog.bundled.blocks
            .filter { $0.cue != nil && session.chirpyDraftNames.contains($0.slashName) }
            .sorted { first, second in
                let a = text.range(of: "/" + first.slashName)?.lowerBound ?? text.endIndex
                let b = text.range(of: "/" + second.slashName)?.lowerBound ?? text.endIndex
                return a < b
            }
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
                remove(recipe)
            } label: {
                Image(systemName: "xmark")
                    .font(.system(size: 9, weight: .semibold))
                    .frame(width: 14, height: 14)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .studioHoverTip("Take /\(recipe.slashName) out of the message")
            .accessibilityLabel("Remove \(recipe.name)")
        }
        .padding(.leading, 9)
        .padding(.trailing, 5)
        .padding(.vertical, 4)
        .background(Capsule().fill(Color.raisedBackground))
        .overlay(Capsule().strokeBorder(Color.studioLineStrong, lineWidth: 1))
    }
}
