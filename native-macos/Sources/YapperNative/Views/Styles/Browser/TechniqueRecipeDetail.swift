import SwiftUI

/// The picked editing technique, large and playing its before and after,
/// with when to use it, what the creator gets, and how Chirpy does it on
/// their take. Use in my video opens Chirpy with a line for it; nothing
/// changes until that message is sent.
struct TechniqueRecipeDetail: View {
    let recipe: StyleRecipe
    let technique: TechniqueRecipe
    let use: () -> Void

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                RecipeLoopTile(recipe: recipe)
                    .aspectRatio(recipe.previewAspect, contentMode: .fit)
                    .frame(maxWidth: .infinity, maxHeight: 420)
                    .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                    .overlay(alignment: .topTrailing) { RecipeHeartButton(id: recipe.id, size: 34).padding(10) }

                VStack(alignment: .leading, spacing: 6) {
                    Text(recipe.shelf.label.uppercased())
                        .font(.studioMicro)
                        .tracking(0.6)
                        .foregroundStyle(Color.studioTextMuted)
                    Text(technique.name).font(.system(size: 20, weight: .semibold))
                    Text("/" + technique.slashName)
                        .font(.studioLabelStrong)
                        .foregroundStyle(Color.studioTextMuted)
                    Text(technique.summary)
                        .font(.studioBody)
                        .foregroundStyle(Color.studioTextMuted)
                        .fixedSize(horizontal: false, vertical: true)
                }

                Button("Use in my video", action: use)
                    .buttonStyle(EditorPrimaryButtonStyle())
                    .keyboardShortcut(.defaultAction)
                Text(useNote)
                    .font(.studioCaption)
                    .foregroundStyle(Color.studioTextMuted)
                    .fixedSize(horizontal: false, vertical: true)

                section("When to use it", [technique.useWhen])
                section("What you get", [technique.gives])
                section("How Chirpy does it", technique.steps.map(\.do))
                section("Rules it keeps", technique.rules.map(\.rule))
            }
            .padding(24)
        }
        .frame(width: 400)
    }

    private var useNote: String {
        let opens = technique.scope.isWhole
            ? "Chirpy opens with a line asking for /\(technique.slashName) on the whole video."
            : "Chirpy opens with a line saying where /\(technique.slashName) goes in your video, picked from what you say."
        let twice = technique.plans > 1 ? " It takes two messages: the first splits the clip, the second finishes the move." : ""
        return opens + twice + " Change the line if you like, then send. Nothing changes until you do."
    }

    @ViewBuilder
    private func section(_ title: String, _ lines: [String]) -> some View {
        if !lines.isEmpty {
            VStack(alignment: .leading, spacing: 6) {
                Text(title)
                    .font(.studioCaptionStrong)
                    .foregroundStyle(Color.studioTextMuted)
                ForEach(Array(lines.enumerated()), id: \.offset) { _, line in
                    Text(line)
                        .font(.studioCaption)
                        .fixedSize(horizontal: false, vertical: true)
                }
            }
        }
    }
}
