import SwiftUI

/// The picked animated recipe, large and playing, with what it is for, the
/// slots a creator fills and the parts Chirpy can change by name. Hosted
/// ones are used like a layout; the rest wait for the take, a picture or the
/// transcript to reach the overlay host.
struct BlockRecipeDetail: View {
    let recipe: StyleRecipe
    let block: BlockRecipe
    let use: () -> Void
    let mention: () -> Void

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                RecipeLoopTile(recipe: recipe)
                    .aspectRatio(recipe.previewAspect, contentMode: .fit)
                    // Short enough that the buttons stay in view on a laptop.
                    .frame(maxWidth: .infinity, maxHeight: 460)
                    .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                    .overlay(alignment: .topTrailing) { RecipeHeartButton(id: recipe.id, size: 34).padding(10) }

                VStack(alignment: .leading, spacing: 6) {
                    Text(recipe.shelf.label.uppercased())
                        .font(.studioMicro)
                        .tracking(0.6)
                        .foregroundStyle(Color.studioTextMuted)
                    Text(recipe.name).font(.system(size: 20, weight: .semibold))
                    Text("/" + recipe.slashName)
                        .font(.studioLabelStrong)
                        .foregroundStyle(Color.studioTextMuted)
                    Text(recipe.summary)
                        .font(.studioBody)
                        .foregroundStyle(Color.studioTextMuted)
                        .fixedSize(horizontal: false, vertical: true)
                }

                section("You fill in", block.content.map(\.label))
                section("Change it by saying", block.options.filter { $0.kind == "color" || $0.kind == "enum" }.map(\.label))

                if recipe.isPlaceable, block.cue != nil {
                    Button("Use in my video", action: use)
                        .buttonStyle(EditorPrimaryButtonStyle())
                        .keyboardShortcut(.defaultAction)
                    Text("Chirpy opens with a line saying where /\(recipe.slashName) fits in your video, picked from what you say. Change it if you like, then send. Nothing goes on until you do.")
                        .font(.studioCaption)
                        .foregroundStyle(Color.studioTextMuted)
                        .fixedSize(horizontal: false, vertical: true)
                } else if recipe.isPlaceable {
                    HStack(spacing: 10) {
                        Button("Use this look", action: use)
                            .buttonStyle(EditorPrimaryButtonStyle())
                            .keyboardShortcut(.defaultAction)
                        Button("Ask Chirpy", action: mention)
                            .buttonStyle(EditorSecondaryButtonStyle())
                    }
                    Text("Goes on at the playhead with the sample words. Say what it should show in Chirpy, like \u{201C}/\(recipe.slashName) with my three prices\u{201D}.")
                        .font(.studioCaption)
                        .foregroundStyle(Color.studioTextMuted)
                        .fixedSize(horizontal: false, vertical: true)
                } else {
                    Text("This look needs your take, a picture or your words, which the editor cannot hand it yet. Heart it and it will be first in line when it can.")
                        .font(.studioCaption)
                        .foregroundStyle(Color.studioTextMuted)
                        .fixedSize(horizontal: false, vertical: true)
                }
            }
            .padding(24)
        }
        .frame(width: 400)
    }

    @ViewBuilder
    private func section(_ title: String, _ items: [String]) -> some View {
        if !items.isEmpty {
            VStack(alignment: .leading, spacing: 6) {
                Text(title)
                    .font(.studioCaptionStrong)
                    .foregroundStyle(Color.studioTextMuted)
                Text(items.joined(separator: " · "))
                    .font(.studioCaption)
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
    }
}
