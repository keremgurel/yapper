import AppKit
import SwiftUI

/// One look in the browser's grid, always playing, laid out like a shot
/// gallery card: the loop, its `/name` as the title, one line on what it is
/// for, and Select, Copy and a heart along the bottom. A click picks it for
/// the side preview; a double click uses it.
struct StyleBrowserCard: View {
    let recipe: StyleRecipe
    let isPicked: Bool
    let isSelected: Bool
    let pick: () -> Void
    let use: () -> Void
    let toggleSelect: () -> Void

    @State private var copied = false
    @ObservedObject private var favorites = RecipeFavorites.shared
    private let shape = RoundedRectangle(cornerRadius: 14, style: .continuous)

    /// A framing is shown as the tall frame it is; every other look is the
    /// thing alone, fitted in a square, so a row of them lines up.
    private var tileAspect: Double { recipe.previewFillsFrame ? 9.0 / 16.0 : 1 }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            RecipeLoopTile(recipe: recipe)
                .aspectRatio(tileAspect, contentMode: .fit)
                .frame(maxWidth: .infinity)
                .clipped()
            VStack(alignment: .leading, spacing: 6) {
                Text("/" + recipe.slashName)
                    .font(.system(size: 15, weight: .bold))
                    .lineLimit(1)
                Text(recipe.summary)
                    .font(.studioCaption)
                    .foregroundStyle(Color.studioTextMuted)
                    .lineLimit(3)
                    .fixedSize(horizontal: false, vertical: true)
                    .frame(maxWidth: .infinity, minHeight: 46, alignment: .topLeading)
                Divider().overlay(Color.studioLine).padding(.vertical, 4)
                // Words when the card is wide enough, icons when the side
                // preview leaves the grid narrow.
                ViewThatFits(in: .horizontal) {
                    actions(labelled: true)
                    actions(labelled: false)
                }
            }
            .padding(14)
        }
        .background(Color.raisedBackground)
        .clipShape(shape)
        .overlay {
            shape.strokeBorder(isSelected ? Color.studioAccent : Color.studioLineStrong, lineWidth: isSelected ? 2 : 1)
        }
        .overlay {
            if isPicked { shape.inset(by: -4).strokeBorder(Color.studioAccent, lineWidth: 2) }
        }
        .contentShape(shape)
        .onTapGesture(count: 2) { if recipe.isPlaceable { use() } }
        .onTapGesture(perform: pick)
        .clickableCursor()
        .accessibilityElement(children: .contain)
        .accessibilityAddTraits(isPicked ? .isSelected : [])
        .accessibilityLabel(recipe.name)
        .accessibilityHint(recipe.summary)
    }

    private func actions(labelled: Bool) -> some View {
        HStack(spacing: 6) {
            pill(isSelected ? "Selected" : "Select",
                 systemImage: isSelected ? "checkmark.circle.fill" : "circle",
                 isOn: isSelected, labelled: labelled, action: toggleSelect)
            pill(copied ? "Copied" : "Copy", systemImage: copied ? "checkmark" : "doc.on.doc",
                 isOn: false, labelled: labelled, action: copy)
            Spacer(minLength: 0)
            RecipeHeartButton(id: recipe.id, size: 30)
        }
    }

    private func pill(_ title: String, systemImage: String, isOn: Bool, labelled: Bool,
                      action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Group {
                if labelled {
                    Label(title, systemImage: systemImage).fixedSize()
                } else {
                    Image(systemName: systemImage)
                }
            }
            .font(.studioCaptionStrong)
            .padding(.horizontal, labelled ? 12 : 10)
            .frame(height: 30)
            .foregroundStyle(isOn ? Color.studioAccent : Color.primary)
            .background(Capsule().strokeBorder(isOn ? Color.studioAccent : Color.studioLineStrong, lineWidth: 1))
            .contentShape(Capsule())
        }
        .buttonStyle(.studioPlain)
        .clickableCursor()
        .studioHoverTip(title)
        .accessibilityLabel(title)
    }

    /// The `/name` on the clipboard, ready to paste into Chirpy.
    private func copy() {
        RecipeClipboard.copy([recipe])
        copied = true
        Task {
            try? await Task.sleep(for: .seconds(1.4))
            copied = false
        }
    }
}

/// Puts looks on the clipboard the way Chirpy reads them: `/name` each,
/// separated by spaces.
enum RecipeClipboard {
    static func text(_ recipes: [StyleRecipe]) -> String {
        recipes.map { "/" + $0.slashName }.joined(separator: " ")
    }

    static func copy(_ recipes: [StyleRecipe]) {
        NSPasteboard.general.clearContents()
        NSPasteboard.general.setString(text(recipes), forType: .string)
    }
}
