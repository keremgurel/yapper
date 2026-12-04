import SwiftUI

/// The picked animated recipe, large and playing, with what it is for, the
/// slots a creator fills and the parts Chirpy can change by name. The editor
/// cannot place these yet, so the way in is a favorite for now.
struct BlockRecipeDetail: View {
    let recipe: StyleRecipe
    let block: BlockRecipe

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                ZStack {
                    Color.black
                    if let url = recipe.loopURL { RecipeLoopView(url: url).id(url) }
                }
                .aspectRatio(9.0 / 16.0, contentMode: .fit)
                .frame(maxWidth: .infinity)
                .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                .overlay(alignment: .topTrailing) { RecipeHeartButton(id: recipe.id, size: 34).padding(10) }

                VStack(alignment: .leading, spacing: 6) {
                    Text(recipe.shelf.label.uppercased())
                        .font(.studioMicro)
                        .tracking(0.6)
                        .foregroundStyle(Color.studioTextMuted)
                    Text(recipe.name).font(.system(size: 20, weight: .semibold))
                    Text("/" + recipe.id)
                        .font(.studioLabelStrong)
                        .foregroundStyle(Color.studioTextMuted)
                    Text(recipe.summary)
                        .font(.studioBody)
                        .foregroundStyle(Color.studioTextMuted)
                        .fixedSize(horizontal: false, vertical: true)
                }

                section("You fill in", block.content.map(\.label))
                section("Change it by saying", block.options.filter { $0.kind == "color" || $0.kind == "enum" }.map(\.label))

                Text("Animated looks are coming to the editor. Heart this one and it will be first in line when you type / in Chirpy.")
                    .font(.studioCaption)
                    .foregroundStyle(Color.studioTextMuted)
                    .fixedSize(horizontal: false, vertical: true)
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
