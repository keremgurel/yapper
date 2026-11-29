import SwiftUI

/// The bar above the timeline: playback on the left, the edits that act at the
/// playhead in the middle, zoom on the right.
///
/// Icons only, so the edits stay in one place however narrow the window gets.
/// Each one's name and key come up on hover.
struct TimelineToolbar: View {
    @ObservedObject var session: EditorSession
    let viewport: TimelineViewportState
    let layout: TimelineViewportLayout

    static let height: CGFloat = 40

    var body: some View {
        HStack(spacing: 12) {
            TimelineTransport(session: session)
                .frame(maxWidth: .infinity, alignment: .leading)
            actions
                .fixedSize()
            TimelineZoomControl(viewport: viewport, layout: layout)
                .frame(maxWidth: .infinity, alignment: .trailing)
        }
        .padding(.horizontal, 12)
        .frame(height: Self.height)
        .background(Color.panelBackground)
    }

    private var divider: some View {
        Rectangle().fill(Color.studioLine).frame(width: 1, height: 16).padding(.horizontal, 6)
    }

    private var actions: some View {
        HStack(spacing: 2) {
            TimelineIconButton(title: "Split", glyph: .split, shortcut: "S") {
                Task { await session.splitAtPlayhead() }
            }
            .disabled(session.project.clips.isEmpty)
            TimelineIconButton(title: "Trim start", glyph: .trimStart, shortcut: "[") {
                Task { await session.trimTimelineSelection(toPlayhead: .leading) }
            }
            .disabled(!session.hasPlayheadCommandTarget)
            TimelineIconButton(title: "Trim end", glyph: .trimEnd, shortcut: "]") {
                Task { await session.trimTimelineSelection(toPlayhead: .trailing) }
            }
            .disabled(!session.hasPlayheadCommandTarget)
            TimelineIconButton(title: "Delete", glyph: .delete, shortcut: "⌫") {
                Task { await session.deleteTimelineSelection() }
            }
            .disabled(!session.hasTimelineSelection)
            TimelineIconButton(title: "Remove silent gaps", glyph: .autoTrim, shortcut: "⇧⌘T") {
                Task {
                    await session.autoTrimSilences(
                        clipIDs: session.selectedClipIDs.isEmpty ? nil : session.selectedClipIDs
                    )
                }
            }
            .disabled(session.project.clips.isEmpty || session.isBusy)

            divider
            TimelineSettingsButton(session: session)
            divider

            TimelineIconButton(title: "Undo", glyph: .undo, shortcut: "⌘Z") {
                NSApp.keyWindow?.makeFirstResponder(nil)
                Task { await session.undo() }
            }
            .disabled(!session.canUndo || session.isBusy)
            TimelineIconButton(title: "Redo", glyph: .redo, shortcut: "⇧⌘Z") {
                NSApp.keyWindow?.makeFirstResponder(nil)
                Task { await session.redo() }
            }
            .disabled(!session.canRedo || session.isBusy)
        }
    }
}

/// Play, play from the start, and where the playhead is.
private struct TimelineTransport: View {
    @ObservedObject var session: EditorSession

    var body: some View {
        HStack(spacing: 2) {
            TimelineIconButton(
                title: session.isPlaying ? "Pause" : "Play",
                glyph: session.isPlaying ? .pause : .play,
                shortcut: "Space",
                tipEdge: .belowLeading
            ) {
                session.togglePlayback()
            }
            TimelineIconButton(title: "Play from start", glyph: .restart, tipEdge: .belowLeading) {
                session.playFromStart()
            }
            PlaybackTimeReadout(clock: session.playbackClock, duration: session.duration)
                .padding(.leading, 8)
        }
        .disabled(session.project.clips.isEmpty)
    }
}
