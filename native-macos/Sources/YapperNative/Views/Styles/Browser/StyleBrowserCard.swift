import AppKit
import SwiftUI

/// One look in the browser's grid, always playing, laid out like a shot
/// gallery card: the loop, its `/name` as the title, one line on what it is
/// for, and Select, Copy and a heart along the bottom. Expand opens it large.
struct StyleBrowserCard: View {
    let recipe: StyleRecipe
    let isSelected: Bool
    let toggleSelect: () -> Void
    let expand: () -> Void

    @State private var isHovering = false
    @State private var copied = false
    @ObservedObject private var favorites = RecipeFavorites.shared
    private let shape = RoundedRectangle(cornerRadius: 14, style: .continuous)

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            ZStack {
                Color.black
                if let url = recipe.loopURL { RecipeLoopView(url: url) }
            }
            .aspectRatio(9.0 / 16.0, contentMode: .fit)
            .frame(maxWidth: .infinity)
            .clipped()
            .overlay(alignment: .topTrailing) {
                Button(action: expand) {
                    Image(systemName: "arrow.up.left.and.arrow.down.right")
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundStyle(.white)
                        .frame(width: 30, height: 30)
                        .background(RoundedRectangle(cornerRadius: 8).fill(Color.black.opacity(0.55)))
                }
                .buttonStyle(.studioPlain)
                .padding(10)
                .opacity(isHovering ? 1 : 0)
                .studioHoverTip("Open large")
                .accessibilityLabel("Open \(recipe.name) large")
            }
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
                HStack(spacing: 6) {
                    pill(isSelected ? "Selected" : "Select",
                         systemImage: isSelected ? "checkmark.circle.fill" : "circle",
                         isOn: isSelected, action: toggleSelect)
                    pill(copied ? "Copied" : "Copy", systemImage: copied ? "checkmark" : "doc.on.doc",
                         isOn: false, action: copy)
                    Spacer(minLength: 0)
                    RecipeHeartButton(id: recipe.id, size: 30)
                }
            }
            .padding(14)
        }
        .background(Color.raisedBackground)
        .clipShape(shape)
        .overlay {
            shape.strokeBorder(isSelected ? Color.studioAccent : Color.studioLineStrong, lineWidth: isSelected ? 2 : 1)
        }
        .contentShape(shape)
        .onTapGesture(count: 2, perform: expand)
        .onHover { isHovering = $0 }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(recipe.name)
        .accessibilityHint(recipe.summary)
    }

    private func pill(_ title: String, systemImage: String, isOn: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Label(title, systemImage: systemImage)
                .font(.studioCaptionStrong)
                .padding(.horizontal, 12)
                .frame(height: 30)
                .foregroundStyle(isOn ? Color.studioAccent : Color.primary)
                .background(Capsule().strokeBorder(isOn ? Color.studioAccent : Color.studioLineStrong, lineWidth: 1))
                .contentShape(Capsule())
        }
        .buttonStyle(.studioPlain)
        .clickableCursor()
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
