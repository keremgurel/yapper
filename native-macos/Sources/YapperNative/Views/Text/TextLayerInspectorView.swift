import SwiftUI

/// The properties of one text layer, laid out exactly like the caption panel.
///
/// Exactly like it on purpose: the words, the look, the font, the size, the
/// casing and the fill are on screen the moment it opens, and Position, Stroke,
/// Background and Shadow are folded below in that order under those names.
/// Somebody who has styled a caption already knows where everything is.
struct TextLayerInspectorView: View {
    @ObservedObject var session: EditorSession
    let layer: ProjectTextLayer

    private var editor: TextStyleEditor {
        TextStyleEditor(
            style: TextStyle(
                x: layer.x,
                y: layer.y,
                width: layer.width,
                rotation: layer.rotation,
                appearance: layer.appearance
            ),
            defaults: .textLayerDefault,
            fontScaleRange: TextAppearance.layerFontScaleRange,
            apply: { patch, live in session.applyTextLayerStyle(patch, to: layer.id, live: live) }
        )
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            words
            Divider().opacity(0.45)
            InspectorFoldSection(
                "Look",
                id: "text.look",
                summary: TextTemplate.all.first { $0.matches(layer.appearance) }?.name
            ) {
                InspectorLookRail(
                    templates: TextTemplate.all,
                    selection: TextTemplate.all.first { $0.matches(layer.appearance) }?.id,
                    onSelect: { session.applyTextLayerTemplate($0, to: layer.id) }
                )
            }
            Divider().opacity(0.45)
            InspectorFoldSection("Adjust", id: "text.adjust", summary: "Font, size, case, colour") {
                adjust
            }
            Divider().opacity(0.45)
            AppearancePositionSection(editor: editor)
            Divider().opacity(0.45)
            AppearanceStrokeSection(editor: editor)
            Divider().opacity(0.45)
            AppearanceBackgroundSection(editor: editor)
            Divider().opacity(0.45)
            AppearanceShadowSection(editor: editor)
            Divider().opacity(0.45)
            footer
        }
    }

    private var words: some View {
        TextLayerContentEditor(text: layer.text) {
            session.setTextLayerText($0, for: layer.id)
        } onCommit: { [id = layer.id] in
            Task { await session.commitTextLayerText(for: id) }
        }
        .id(layer.id)
        .font(.system(size: 14, weight: .semibold))
        .scrollContentBackground(.hidden)
        .padding(7)
        .frame(minHeight: 60, maxHeight: 100)
        .background(Color.studioInputBackground)
        .overlay {
            RoundedRectangle(cornerRadius: StudioRadius.field, style: .continuous)
                .strokeBorder(Color.studioLine, lineWidth: 1)
        }
        .clipShape(RoundedRectangle(cornerRadius: StudioRadius.field, style: .continuous))
        .padding(.vertical, 12)
    }

    /// The same rows, in the same order, as a caption's Adjust section.
    private var adjust: some View {
        VStack(alignment: .leading, spacing: InspectorMetrics.rowSpacing) {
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

            InspectorRow("Case") {
                InspectorSegmentedControl(
                    options: TextCasing.inspectorOptions,
                    selection: editor.appearance.textCase,
                    onSelect: { editor.set(TextStylePatch(textCase: $0)) }
                )
                .help("As typed, lowercase, or UPPERCASE")
            }

            InspectorRow("Colour") {
                InspectorColorSwatches(color: editor.appearance.color) { color, live in
                    editor.set(TextStylePatch(color: color), live: live)
                }
            }
        }
        .environment(\.inspectorFillsWidth, true)
    }

    /// When the layer is on screen, and the way to remove it. The times were
    /// the small print under a Delete button that sat in a row called Timing.
    private var footer: some View {
        VStack(alignment: .leading, spacing: InspectorMetrics.rowSpacing) {
            InspectorRow("Timing", detail: "Drag its ends on the timeline to change it.") {
                Text("\(formatTimePrecise(layer.timelineStart)) to \(formatTimePrecise(layer.timelineStart + layer.duration))")
                    .font(.studioTimecode)
                    .foregroundStyle(.primary)
            }
            Button(role: .destructive) {
                session.deleteSelectedTextLayer()
            } label: {
                Label("Delete text layer", systemImage: "trash")
            }
            .buttonStyle(EditorSecondaryButtonStyle(size: .mini))
        }
        .padding(.vertical, 10)
    }
}
