import SwiftUI

/// The switches of the picked look, set before it is applied: a corner, a
/// shape, a side, a background. Each change rebuilds the preview above.
struct StyleBrowserSettings: View {
    let options: [StyleChoicePlan]
    /// Every switch's value, defaults included.
    let settings: [String: String]
    let change: (_ option: String, _ value: String) -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            ForEach(options) { option in
                row(option)
            }
        }
    }

    private func value(_ option: StyleChoicePlan) -> String {
        settings[option.id] ?? option.default
    }

    @ViewBuilder
    private func row(_ option: StyleChoicePlan) -> some View {
        switch option.kind {
        case .toggle:
            InspectorCheckbox(title: option.label, isOn: Binding(
                get: { value(option) == "true" },
                set: { change(option.id, $0 ? "true" : "false") }
            ))
        case .choice:
            VStack(alignment: .leading, spacing: 6) {
                Text(option.label)
                    .font(.studioLabel)
                    .foregroundStyle(Color.studioTextMuted)
                if StyleCornerPicker.fits(option) {
                    StyleCornerPicker(option: option, selection: value(option)) { change(option.id, $0) }
                } else {
                    InspectorSegmentedControl(
                        options: option.choices.map { .init(value: $0.value, label: $0.label) },
                        selection: value(option),
                        onSelect: { change(option.id, $0) }
                    )
                    .environment(\.inspectorFillsWidth, true)
                }
            }
        }
    }
}
