import SwiftUI

/// A look opened large over the browser: a layout plays on the creator's own
/// video, an animated look plays its sample, each with Use and Ask Chirpy.
struct RecipeExpandedView<Detail: View>: View {
    let close: () -> Void
    @ViewBuilder let detail: () -> Detail

    var body: some View {
        ZStack {
            Color.black.opacity(0.6)
                .ignoresSafeArea()
                .onTapGesture(perform: close)
            detail()
                .frame(maxHeight: 820)
                .background(RoundedRectangle(cornerRadius: 18).fill(Color.editorBackground))
                .overlay(RoundedRectangle(cornerRadius: 18).strokeBorder(Color.studioLineStrong, lineWidth: 1))
                .overlay(alignment: .topTrailing) {
                    Button(action: close) {
                        Image(systemName: "xmark")
                            .font(.system(size: 12, weight: .semibold))
                            .frame(width: 28, height: 28)
                            .contentShape(Rectangle())
                    }
                    .buttonStyle(EditorGhostButtonStyle())
                    .padding(10)
                    .accessibilityLabel("Close")
                }
                .shadow(color: .black.opacity(0.5), radius: 40, y: 20)
                .padding(40)
        }
        .transition(.opacity)
    }
}
