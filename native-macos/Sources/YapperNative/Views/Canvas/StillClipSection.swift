import SwiftUI

/// The Clip section for a picture or a background on the main track: how
/// long it stays, which background it is, and its lock. There is no speed to
/// set on something that does not move.
struct StillClipSection: View {
    @ObservedObject var session: EditorSession

    private static let lengths: [Double] = [2, 4, 6, 10]

    var body: some View {
        InspectorSection("Clip", id: "video.clip") {
            if let clip = session.speedClip {
                if let background = session.project.background(ofClip: clip.id) {
                    InspectorRow("Background") {
                        BackdropGradientPicture(gradient: background)
                            .frame(width: 38, height: InspectorMetrics.controlHeight)
                            .clipShape(RoundedRectangle(cornerRadius: StudioRadius.control, style: .continuous))
                            .overlay {
                                RoundedRectangle(cornerRadius: StudioRadius.control, style: .continuous)
                                    .strokeBorder(Color.studioLineStrong, lineWidth: 1)
                            }
                            .accessibilityHidden(true)
                        Text(background.name)
                            .font(.studioLabelStrong)
                            .lineLimit(1)
                        Spacer(minLength: 4)
                        Button("Change") { session.showBackgroundLibrary() }
                            .buttonStyle(EditorSecondaryButtonStyle(size: .mini))
                            .help("Open the background library. Clicking one there changes this clip.")
                    }
                }

                InspectorRow("Length") {
                    InspectorSegmentedControl(
                        options: Self.lengths.map { .init(value: $0, label: "\(Int($0))s") },
                        selection: Self.lengths.first { abs($0 - clip.duration) < 0.01 } ?? -1,
                        onSelect: { seconds in Task { await session.setStillLength(seconds, of: clip) } }
                    )
                    InspectorNumberField(value: clip.duration, range: 0.5 ... 600, decimals: 1) { seconds in
                        Task { await session.setStillLength(seconds, of: clip) }
                    }
                    .environment(\.inspectorControlLabel, "Length in seconds")
                    .studioHoverTip("Seconds on screen")
                }
                .help("How long it stays on screen. Dragging its edge on the timeline does the same.")
                .disabled(clip.locked)

                InspectorRow("Lock") {
                    Button {
                        Task { await session.toggleTimelineLock(.clip(clip.id)) }
                    } label: {
                        Label(clip.locked ? "Unlock clip" : "Lock clip", systemImage: clip.locked ? "lock.fill" : "lock.open")
                    }
                    .buttonStyle(EditorSecondaryButtonStyle(size: .mini))
                    .disabled(!session.appActions.availability(.timelineLock, in: session).isAvailable)
                }
            }
        }
        .environment(\.inspectorFillsWidth, true)
    }
}
