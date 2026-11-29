import SwiftUI

/// The switches that change how the timeline and the preview behave, behind
/// one button in the timeline bar instead of a row of toggles.
struct TimelineSettingsButton: View {
    @ObservedObject var session: EditorSession
    @AppStorage(PreviewGuides.storageKey) private var showsGuides = false
    @AppStorage(PlaybackLoop.storageKey) private var loops = false
    @State private var isOpen = false

    var body: some View {
        Button {
            isOpen.toggle()
        } label: {
            HStack(spacing: 3) {
                StudioGlyph(.settings, size: 16)
                StudioGlyph(.chevronDown, size: 9)
            }
            .padding(.horizontal, 6)
            .frame(height: TimelineIconButton.size)
            .background(
                isOpen ? Color.studioSelectedFill : Color.clear,
                in: RoundedRectangle(cornerRadius: StudioRadius.control, style: .continuous)
            )
            .contentShape(Rectangle())
        }
        .buttonStyle(.studioPlain)
        .studioHoverTip("Timeline settings")
        .accessibilityLabel("Timeline settings")
        .popover(isPresented: $isOpen, arrowEdge: .top) {
            VStack(alignment: .leading, spacing: 2) {
                row(
                    "Snapping",
                    detail: "Edges catch on the playhead, other clips and beats. Hold Option to skip.",
                    glyph: .snap,
                    isOn: Binding(
                        get: { session.isTimelineSnappingEnabled },
                        set: { if $0 != session.isTimelineSnappingEnabled { session.toggleTimelineSnapping() } }
                    )
                )
                row(
                    "Loop playback",
                    detail: "At the end, start again from the top, the way a feed replays a short video.",
                    glyph: .restart,
                    isOn: $loops
                )
                row(
                    "Show guides",
                    detail: "Where an app's buttons and caption cover the video. ⌘'",
                    glyph: .guides,
                    isOn: $showsGuides
                )
            }
            .padding(10)
            .frame(width: 290)
        }
    }

    private func row(
        _ title: String,
        detail: String,
        glyph: StudioGlyphKind,
        isOn: Binding<Bool>
    ) -> some View {
        HStack(alignment: .top, spacing: 10) {
            StudioGlyph(glyph, size: 16)
                .foregroundStyle(Color.studioTextMuted)
                .padding(.top, 1)
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.studioBodyStrong)
                Text(detail)
                    .font(.studioCaption)
                    .foregroundStyle(Color.studioTextMuted)
                    .fixedSize(horizontal: false, vertical: true)
            }
            Spacer(minLength: 8)
            Toggle(title, isOn: isOn)
                .labelsHidden()
                .toggleStyle(.switch)
                .controlSize(.small)
                .tint(Color.studioAccent)
        }
        .padding(8)
    }
}

/// Whether playback starts over when it reaches the end. A preference for the
/// whole app, read by the player when a video finishes.
enum PlaybackLoop {
    static let storageKey = "timelineLoopsPlayback"
    static var isOn: Bool { UserDefaults.standard.bool(forKey: storageKey) }
}
