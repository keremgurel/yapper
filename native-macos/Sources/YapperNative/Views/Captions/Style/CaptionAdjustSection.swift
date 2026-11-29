import SwiftUI

/// The six things people change on captions after picking a look, each on
/// one row, every control ending at the same right edge.
struct CaptionAdjustSection: View {
    @ObservedObject var session: EditorSession
    let editor: TextStyleEditor

    var body: some View {
        VStack(alignment: .leading, spacing: InspectorMetrics.rowSpacing) {
            InspectorRow("Words") {
                InspectorSegmentedControl(
                    options: [1, 2, 3, 4, 5, CaptionWordsPerCard.auto].map { .init(value: $0, label: CaptionWordsPerCard.label($0)) },
                    selection: session.captionWordsPerCard,
                    onSelect: session.setCaptionWordsPerCard
                )
            }
            .help("How many spoken words each caption shows. Changing it rebuilds every caption.")

            InspectorRow("Font") {
                InspectorFontPicker(selection: editor.appearance.font) { editor.set(TextStylePatch(font: $0)) }
            }

            InspectorRow("Size") {
                InspectorSlider(
                    value: editor.displaySize,
                    range: editor.displaySizeRange,
                    onChange: { editor.set(TextStylePatch(fontScale: $0 / 1000), live: true) }
                )
            }

            // The three usual places, and the exact height beside them for
            // anywhere else. The number is how far down the frame the caption
            // sits, so it reads the same as a text layer's Y.
            InspectorRow("Position") {
                InspectorSegmentedControl(
                    options: CaptionPlacement.allCases.map { .init(value: $0, label: $0.title) },
                    selection: CaptionPlacement(y: editor.y),
                    onSelect: { editor.set(TextStylePatch(y: $0.y)) }
                )
                InspectorNumberField(
                    value: (editor.y * 100).rounded(),
                    range: 5 ... 95,
                    onCommit: { editor.set(TextStylePatch(y: $0 / 100)) }
                )
                .environment(\.inspectorControlLabel, "Caption height in percent from the top")
                .studioHoverTip("Percent from the top")
            }
            .help("Pick a place, type how far down the frame, or drag a caption on the video.")

            InspectorRow("Case") {
                InspectorSegmentedControl(
                    options: TextCasing.inspectorOptions,
                    selection: editor.appearance.textCase,
                    onSelect: { editor.set(TextStylePatch(textCase: $0)) }
                )
            }

            InspectorRow("Colour") {
                InspectorColorSwatches(color: editor.appearance.color) { color, live in
                    editor.set(TextStylePatch(color: color), live: live)
                }
            }
        }
        .environment(\.inspectorFillsWidth, true)
    }
}

/// Where captions sit, in the three places people actually put them.
enum CaptionPlacement: CaseIterable, Hashable {
    case top
    case middle
    case bottom
    case custom

    static var allCases: [CaptionPlacement] { [.top, .middle, .bottom] }

    var title: String {
        switch self {
        case .top: "Top"
        case .middle: "Middle"
        case .bottom: "Bottom"
        case .custom: "Custom"
        }
    }

    var y: Double {
        switch self {
        case .top: 0.22
        case .middle: 0.5
        case .bottom, .custom: 0.75
        }
    }

    init(y: Double) {
        self = CaptionPlacement.allCases.first { abs($0.y - y) < 0.04 } ?? .custom
    }
}
