import SwiftUI

/// Everything past the look and the quick settings: width and angle, then
/// stroke, background and shadow. Folded away until asked
/// for, because most captions never need it.
struct CaptionMoreStyling: View {
    let editor: TextStyleEditor
    var body: some View {
        InspectorFoldSection("More styling", id: "captions.more", summary: "Outline, box, shadow, width", openByDefault: false) {
            VStack(alignment: .leading, spacing: 0) {
                AppearancePositionSection(editor: editor, showsCoordinates: false)
                Divider().opacity(0.45)
                AppearanceStrokeSection(editor: editor)
                Divider().opacity(0.45)
                AppearanceBackgroundSection(editor: editor)
                Divider().opacity(0.45)
                AppearanceShadowSection(editor: editor)
            }
        }
    }
}
