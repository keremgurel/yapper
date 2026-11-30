import SwiftUI

/// One part of a style on its timeline block: a small picture of what the
/// part is and its name. An empty box is drawn dashed, because it is the one
/// part that is still asking for something.
struct StyleBlockChip: View {
    let part: StyleBlockPart
    let thumbnail: CGImage?
    let isPicked: Bool

    static let height = 20.0
    private let shape = RoundedRectangle(cornerRadius: 5, style: .continuous)

    var body: some View {
        HStack(spacing: 4) {
            swatch
            Text(part.title)
                .font(.studioCaption)
                .lineLimit(1)
                .truncationMode(.middle)
                .frame(maxWidth: 110, alignment: .leading)
                .fixedSize()
        }
        .foregroundStyle(Color.white.opacity(part.isEmpty ? 0.95 : 0.88))
        .padding(.leading, 3)
        .padding(.trailing, 7)
        .frame(height: Self.height)
        .background(part.isEmpty ? Color.clear : StyleBlockPalette.chipFill, in: shape)
        .overlay {
            if part.isEmpty {
                shape.strokeBorder(Color.white.opacity(0.7), style: StrokeStyle(lineWidth: 1, dash: [3, 2.5]))
            } else if isPicked {
                shape.strokeBorder(Color.white.opacity(0.9), lineWidth: 1)
            }
        }
        .contentShape(Rectangle())
    }

    @ViewBuilder private var swatch: some View {
        let small = RoundedRectangle(cornerRadius: 3, style: .continuous)
        Group {
            switch part.kind {
            case .you, .picture:
                ZStack {
                    Color.black.opacity(0.35)
                    if let thumbnail {
                        Image(decorative: thumbnail, scale: 1).resizable().scaledToFill()
                    }
                }
            case let .color(color):
                color.swiftUIColor
            case .empty:
                Image(systemName: "plus").font(.system(size: 9, weight: .bold))
            case let .background(background):
                StyleBlockBackgroundSwatch(background: background, thumbnail: thumbnail)
            }
        }
        .frame(width: 14, height: 14)
        .clipShape(small)
        .accessibilityHidden(true)
    }
}

/// What a style's own background looks like, at the size of a chip.
private struct StyleBlockBackgroundSwatch: View {
    let background: LayoutSpanBackground
    let thumbnail: CGImage?

    var body: some View {
        switch background.kind {
        case .color:
            background.color?.swiftUIColor ?? Color.black
        case .gradient:
            if let gradient = background.gradient {
                BackdropGradientPicture(gradient: gradient)
            } else {
                Color.black
            }
        case .image, .blurredTake:
            ZStack {
                Color.black
                if let thumbnail {
                    Image(decorative: thumbnail, scale: 1).resizable().scaledToFill()
                        .blur(radius: background.kind == .blurredTake ? 2 : 0)
                }
            }
        case .grid:
            ZStack {
                background.color?.swiftUIColor ?? Color(red: 0.08, green: 0.09, blue: 0.10)
                Image(systemName: "circle.grid.3x3.fill")
                    .font(.system(size: 8))
                    .foregroundStyle(Color.white.opacity(0.6))
            }
        }
    }
}
