import SwiftUI

/// The library gradients on one line that scrolls sideways, for the places
/// where a background is one setting among many.
///
/// Nineteen more swatches in the grid turned a row of a panel into most of
/// the panel. On one line they cost one row, and the fade at the end says
/// there are more. Dark ones come first: behind a card or a layout the
/// captions are usually white.
struct BackdropGradientRail: View {
    let selectedID: String?
    let onSelect: (GradientBackground) -> Void

    private static let ordered: [GradientBackground] =
        [GradientBackground.Mood.dark, .frost, .soft, .vivid, .plain].flatMap(GradientCatalog.backgrounds(in:))

    var body: some View {
        ScrollViewReader { proxy in
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 6) {
                    ForEach(Self.ordered) { gradient in
                        BackdropSwatch(name: gradient.name, selected: gradient.id == selectedID) {
                            onSelect(gradient)
                        } picture: {
                            BackdropGradientPicture(gradient: gradient)
                        }
                        .id(gradient.id)
                    }
                }
                .padding(.trailing, 24)
            }
            .mask {
                HStack(spacing: 0) {
                    Rectangle()
                    LinearGradient(colors: [.black, .clear], startPoint: .leading, endPoint: .trailing)
                        .frame(width: 28)
                }
            }
            // The chosen one is brought into view, so a panel never opens
            // with its own selection scrolled out of sight.
            .onAppear { if let selectedID { proxy.scrollTo(selectedID, anchor: .center) } }
            .onChange(of: selectedID) { _, id in
                if let id { withAnimation(.easeOut(duration: 0.15)) { proxy.scrollTo(id, anchor: .center) } }
            }
        }
        // A scroller asks for the width of everything in it. Left to that,
        // the row it sits in decided it could not fit beside its label.
        .frame(minWidth: 0, idealWidth: 180, maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .contain)
        .accessibilityLabel("Gradients from the background library")
    }
}
