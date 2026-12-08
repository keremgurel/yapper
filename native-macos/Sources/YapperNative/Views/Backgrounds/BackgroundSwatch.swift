import SwiftUI

/// A background as a picture of itself at a given shape, framed so a white
/// one holds its edge on a white panel and a black one on a dark panel. Used
/// by every place that lists backgrounds.
struct BackgroundSwatch: View {
    let background: GradientBackground
    /// Width over height.
    let aspect: Double
    /// How wide the picture is painted, in points. Painted at twice that for
    /// a Retina screen.
    var paintWidth: Int = 150
    var isCurrent = false
    var cornerRadius: CGFloat = StudioRadius.field

    private var shape: RoundedRectangle {
        RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
    }

    private var picture: CGImage? {
        GradientBackgroundRenderer.image(background, width: paintWidth, height: Int(Double(paintWidth) / aspect))
    }

    var body: some View {
        Color.studioTray
            .aspectRatio(aspect, contentMode: .fit)
            .overlay {
                if let picture {
                    Image(decorative: picture, scale: 2).resizable().scaledToFill()
                }
            }
            .clipShape(shape)
            .overlay { shape.strokeBorder(Color.studioLineStrong, lineWidth: 1) }
            .overlay {
                if isCurrent { shape.inset(by: -2.5).strokeBorder(Color.studioAccent, lineWidth: 1.5) }
            }
    }
}
