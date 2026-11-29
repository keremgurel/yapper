import SwiftUI

/// Where a short-form app will cover the video, drawn over the preview.
///
/// A vertical project gets the outline of a feed post: the label and camera at
/// the top, the button column on the right, the name and caption at the bottom.
/// The area those leave clear is the safe box, and everything outside it is
/// dimmed. Any other shape gets the usual action-safe and title-safe frames.
///
/// The shapes are generic on purpose: no app's icons or wording, only where
/// things sit. It never takes clicks and never reaches the export.
struct PlatformGuideOverlay: View {
    let aspectRatio: Double

    var body: some View {
        GeometryReader { proxy in
            let size = proxy.size
            if aspectRatio < 0.7 {
                ShortFormGuides(size: size)
            } else {
                BroadcastSafeGuides(size: size)
            }
        }
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }
}

/// Fractions of the frame, measured on a 9:16 feed post.
private enum ShortFormLayout {
    static let safeBox = CGRect(x: 0.046, y: 0.129, width: 0.78, height: 0.671)

    static let topPill = CGRect(x: 0.08, y: 0.087, width: 0.17, height: 0.028)
    static let camera = CGPoint(x: 0.894, y: 0.101)

    static let columnX: CGFloat = 0.889
    static let heart: CGFloat = 0.638
    static let comment: CGFloat = 0.732
    static let share: CGFloat = 0.823
    static let more: CGFloat = 0.907
    static let countBars: [CGFloat] = [0.685, 0.777, 0.869]
    static let sound: CGFloat = 0.958

    static let avatar = CGPoint(x: 0.116, y: 0.837)
    static let name = CGRect(x: 0.175, y: 0.829, width: 0.14, height: 0.016)
    static let captionLines: [CGRect] = [
        CGRect(x: 0.08, y: 0.876, width: 0.70, height: 0.016),
        CGRect(x: 0.08, y: 0.906, width: 0.63, height: 0.016),
        CGRect(x: 0.08, y: 0.952, width: 0.30, height: 0.010),
    ]
}

private struct ShortFormGuides: View {
    let size: CGSize

    private var ink: Color { .white.opacity(0.42) }

    var body: some View {
        ZStack(alignment: .topLeading) {
            DimmedOutside(hole: scaled(ShortFormLayout.safeBox))
                .fill(Color.black.opacity(0.32), style: FillStyle(eoFill: true))

            Rectangle()
                .strokeBorder(Color.white.opacity(0.28), style: StrokeStyle(lineWidth: 1, dash: [5, 4]))
                .frame(width: scaled(ShortFormLayout.safeBox).width, height: scaled(ShortFormLayout.safeBox).height)
                .offset(x: scaled(ShortFormLayout.safeBox).minX, y: scaled(ShortFormLayout.safeBox).minY)

            bar(ShortFormLayout.topPill)
            symbol("camera.fill", at: ShortFormLayout.camera, scale: 0.05)

            symbol("heart.fill", at: column(ShortFormLayout.heart), scale: 0.06)
            symbol("bubble.left.fill", at: column(ShortFormLayout.comment), scale: 0.055)
            symbol("paperplane.fill", at: column(ShortFormLayout.share), scale: 0.055)
            symbol("ellipsis", at: column(ShortFormLayout.more), scale: 0.04)
            ForEach(ShortFormLayout.countBars, id: \.self) { y in
                bar(CGRect(x: ShortFormLayout.columnX - 0.022, y: y - 0.004, width: 0.044, height: 0.009))
            }
            RoundedRectangle(cornerRadius: size.width * 0.01, style: .continuous)
                .fill(ink)
                .frame(width: size.width * 0.065, height: size.width * 0.065)
                .position(x: size.width * ShortFormLayout.columnX, y: size.height * ShortFormLayout.sound)

            Circle()
                .fill(ink)
                .frame(width: size.width * 0.074, height: size.width * 0.074)
                .position(x: size.width * ShortFormLayout.avatar.x, y: size.height * ShortFormLayout.avatar.y)
            bar(ShortFormLayout.name)
            ForEach(Array(ShortFormLayout.captionLines.enumerated()), id: \.offset) { _, line in
                bar(line)
            }
        }
        .frame(width: size.width, height: size.height, alignment: .topLeading)
    }

    private func column(_ y: CGFloat) -> CGPoint {
        CGPoint(x: ShortFormLayout.columnX, y: y)
    }

    private func scaled(_ rect: CGRect) -> CGRect {
        CGRect(
            x: rect.minX * size.width,
            y: rect.minY * size.height,
            width: rect.width * size.width,
            height: rect.height * size.height
        )
    }

    private func bar(_ rect: CGRect) -> some View {
        let frame = scaled(rect)
        return Capsule(style: .continuous)
            .fill(ink)
            .frame(width: frame.width, height: frame.height)
            .offset(x: frame.minX, y: frame.minY)
    }

    private func symbol(_ name: String, at point: CGPoint, scale: CGFloat) -> some View {
        Image(systemName: name)
            .resizable()
            .scaledToFit()
            .foregroundStyle(ink)
            .frame(width: size.width * scale, height: size.width * scale)
            .position(x: size.width * point.x, y: size.height * point.y)
    }
}

/// Action-safe at 90% and title-safe at 80%, for landscape and square frames.
private struct BroadcastSafeGuides: View {
    let size: CGSize

    var body: some View {
        ZStack {
            frame(inset: 0.05, opacity: 0.32)
            frame(inset: 0.10, opacity: 0.22)
            Path { path in
                path.move(to: CGPoint(x: size.width / 2 - 8, y: size.height / 2))
                path.addLine(to: CGPoint(x: size.width / 2 + 8, y: size.height / 2))
                path.move(to: CGPoint(x: size.width / 2, y: size.height / 2 - 8))
                path.addLine(to: CGPoint(x: size.width / 2, y: size.height / 2 + 8))
            }
            .stroke(Color.white.opacity(0.4), lineWidth: 1)
        }
        .frame(width: size.width, height: size.height)
    }

    private func frame(inset: CGFloat, opacity: Double) -> some View {
        Rectangle()
            .strokeBorder(Color.white.opacity(opacity), style: StrokeStyle(lineWidth: 1, dash: [5, 4]))
            .padding(.horizontal, size.width * inset)
            .padding(.vertical, size.height * inset)
    }
}

/// The whole frame with a hole cut out, filled even-odd.
private struct DimmedOutside: Shape {
    let hole: CGRect

    func path(in rect: CGRect) -> Path {
        var path = Path(rect)
        path.addRect(hole)
        return path
    }
}

/// Whether the guides are showing. Shared by the View menu, the timeline
/// settings and the preview, and kept across launches like the layout.
enum PreviewGuides {
    static let storageKey = "previewShowsGuides"
}
