import Foundation
import SwiftUI
import UniformTypeIdentifiers

/// The open panes: one, or two side by side when there is room for both.
///
/// The tabs themselves live in the rail. Each pane is its own hosting view
/// inside a split, so changing the tab in one pane leaves the other exactly
/// as it was, divider included.
struct WorkbenchPanel: View {
    @ObservedObject var session: EditorSession
    @ObservedObject var tabs: WorkbenchTabsState
    @State private var dropTargeted = false

    /// Below this two panes cannot both hold their 260pt minimum, so only the
    /// focused one shows.
    private static let splitPaneWidth: CGFloat = 540

    var body: some View {
        GeometryReader { proxy in
            ZStack {
                // In steps, not points, so a divider drag does not rebuild the
                // panes on every frame. See PaneSizeStep.
                dock(width: PaneSizeStep.rounded(proxy.size.width))

                if dropTargeted {
                    WorkbenchDropGuide()
                        .transition(.opacity)
                        .allowsHitTesting(false)
                }
            }
            .contentShape(Rectangle())
            .onDrop(
                of: [UTType.utf8PlainText.identifier],
                delegate: WorkbenchDropDelegate(isTargeted: $dropTargeted) { raw, location in
                    guard let tab = WorkbenchTab(rawValue: raw) else { return }
                    if location.x > proxy.size.width * 0.52 {
                        tabs.openBeside(tab)
                    } else {
                        tabs.openHere(tab)
                    }
                }
            )
        }
        .background(Color.panelBackground)
        .overlay {
            if let stage = session.oneClickEditStage {
                OneClickEditProgressOverlay(stage: stage, pace: session.oneClickEditPace)
                    .transition(.opacity)
            }
        }
        .animation(.easeOut(duration: 0.16), value: session.oneClickEditStage)
    }

    @ViewBuilder
    private func dock(width: CGFloat) -> some View {
        if tabs.secondary != nil, width >= Self.splitPaneWidth {
            NativeSplitPanes(
                isVertical: true,
                minimumFirst: 260,
                minimumSecond: 260,
                defaultFraction: 0.5,
                defaultsKey: "workbenchPaneFraction"
            ) {
                WorkbenchPane(session: session, tabs: tabs, slot: .primary)
            } second: {
                WorkbenchPane(session: session, tabs: tabs, slot: .secondary)
            }
        } else {
            WorkbenchPane(
                session: session,
                tabs: tabs,
                slot: tabs.secondary != nil && tabs.focused == .secondary ? .secondary : .primary
            )
        }
    }
}

/// One pane: a header that says which tab it is with a close button, and the
/// tab itself.
struct WorkbenchPane: View {
    @ObservedObject var session: EditorSession
    @ObservedObject var tabs: WorkbenchTabsState
    let slot: WorkbenchTabsState.Slot

    var body: some View {
        if let tab = tabs.tab(in: slot) {
            VStack(spacing: 0) {
                header(for: tab)
                WorkbenchTabContent(session: session, tab: tab)
                    .environment(\.showsPaneTitle, false)
                    // A different tab is a different view, shown at once, the
                    // way a tab is.
                    .id(tab)
                    .transaction { $0.animation = nil }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
            }
            .background(PaneClickWatcher { tabs.focus(slot) })
        } else {
            Color.panelBackground
        }
    }

    private var isFocused: Bool { tabs.secondary == nil || tabs.focused == slot }
    /// With two panes, the one a tab click goes to has a lit header, the
    /// way the active tab does in a browser.
    private var showsFocus: Bool { tabs.secondary != nil && tabs.focused == slot }

    private func header(for tab: WorkbenchTab) -> some View {
        HStack(spacing: 8) {
            StudioGlyph(tab.glyph, size: 15)
            Text(tab.rawValue)
                .font(.studioBodyStrong)
                .lineLimit(1)
            Spacer(minLength: 8)
            WorkbenchPaneCloseButton { tabs.close(slot) }
        }
        .foregroundStyle(isFocused ? Color.primary : Color.studioTextMuted)
        .padding(.leading, 14)
        .padding(.trailing, 8)
        .frame(height: 38)
        .background(showsFocus ? Color.studioSelectedFill : Color.clear)
        .overlay(alignment: .bottom) {
            Rectangle().fill(Color.studioLine).frame(height: 1)
        }
    }
}

private struct WorkbenchPaneCloseButton: View {
    let action: () -> Void
    @State private var isHovering = false

    var body: some View {
        Button(action: action) {
            StudioGlyph(.close, size: 12)
                .foregroundStyle(isHovering ? Color.primary : Color.studioTextMuted)
                .frame(width: 24, height: 24)
                .background(
                    isHovering ? Color.studioFaintFill : Color.clear,
                    in: RoundedRectangle(cornerRadius: StudioRadius.control, style: .continuous)
                )
                .contentShape(Rectangle())
        }
        .buttonStyle(.studioPlain)
        .onHover { isHovering = $0 }
        .studioHoverTip("Close")
        .accessibilityLabel("Close pane")
    }
}

/// What a tab shows.
struct WorkbenchTabContent: View {
    @ObservedObject var session: EditorSession
    let tab: WorkbenchTab

    var body: some View {
        switch tab {
        case .media:
            MediaWorkbench(session: session)
        case .quick:
            QuickEditWorkbench(session: session)
        case .styles:
            StylesWorkbench(session: session)
        case .transcript:
            TranscriptWorkbench(
                session: session,
                cursor: session.playbackCursor,
                seekReveal: session.timelineSeekReveal
            )
        case .video:
            VideoWorkbench(session: session)
        case .audio:
            AudioWorkbench(session: session)
        case .text:
            TextWorkbench(session: session)
        case .overlays:
            OverlayWorkbench(session: session)
        case .captions:
            CaptionWorkbenchView(session: session)
        case .filters:
            FiltersWorkbench(session: session)
        }
    }
}

/// The 1-Click Edit stage checklist.
///
/// Deliberately not a modal scrim: the whole point of watching the run is
/// seeing the tabs fill in behind it — the transcript appearing the moment the
/// transcribe step lands, the timeline shedding clips as the cuts are made. It
/// sits in the corner and never takes a click.
struct OneClickEditProgressOverlay: View {
    let stage: OneClickEditStage
    let pace: OneClickEditPace

    var body: some View {
        VStack {
            Spacer(minLength: 0)

            VStack(alignment: .leading, spacing: 18) {
                HStack(spacing: 10) {
                    StudioGlyph(.quickEdit, size: 17)
                        .frame(width: 32, height: 32)
                        .background(
                            Color.studioTray,
                            in: RoundedRectangle(cornerRadius: StudioRadius.field, style: .continuous)
                        )
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Editing your video")
                            .font(.studioBodyStrong)
                        Text("You can keep working. Undo brings everything back.")
                            .font(.studioCaption)
                            .foregroundStyle(.secondary)
                    }
                }

                VStack(alignment: .leading, spacing: 13) {
                    ForEach(OneClickEditStage.allCases, id: \.rawValue) { item in
                        HStack(spacing: 10) {
                            Group {
                                if item.rawValue < stage.rawValue {
                                    StudioGlyph(.check, size: 12)
                                        .foregroundStyle(Color.studioAccent)
                                } else if item == stage {
                                    ProgressView()
                                        .controlSize(.small)
                                        .tint(Color.studioAccent)
                                } else {
                                    Circle()
                                        .fill(Color.secondary.opacity(0.32))
                                        .frame(width: 5, height: 5)
                                }
                            }
                            .font(.system(size: 11, weight: .bold))
                            .frame(width: 18, height: 18)

                            if item == stage {
                                VStack(alignment: .leading, spacing: 6) {
                                    ShimmeringStatusText(text: item.title)
                                    StageProgressBar(stage: stage, pace: pace)
                                }
                            } else {
                                Text(item.title)
                                    .font(.studioCaptionStrong)
                                    .foregroundStyle(
                                        item.rawValue < stage.rawValue
                                            ? Color.primary.opacity(0.72)
                                            : Color.secondary.opacity(0.52)
                                    )
                            }
                        }
                    }
                }
            }
            .padding(16)
            .frame(maxWidth: 320, alignment: .leading)
            .background(.ultraThinMaterial)
            .background(Color.panelBackground.opacity(0.94))
            .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
            .overlay {
                RoundedRectangle(cornerRadius: 14, style: .continuous)
                    .stroke(Color.studioLine, lineWidth: 1)
            }
            .shadow(color: .black.opacity(0.34), radius: 28, y: 12)
            .padding(14)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .allowsHitTesting(false)
    }
}

private struct ShimmeringStatusText: View {
    let text: String

    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 30.0)) { context in
            let elapsed = context.date.timeIntervalSinceReferenceDate
            let phase = elapsed.truncatingRemainder(dividingBy: 1.5) / 1.5
            Text(text)
                .font(.studioCaptionStrong)
                .foregroundStyle(
                    LinearGradient(
                        colors: [
                            Color.studioTextMuted,
                            Color.primary,
                            Color.studioTextMuted,
                        ],
                        startPoint: UnitPoint(x: phase * 2 - 1, y: 0.5),
                        endPoint: UnitPoint(x: phase * 2, y: 0.5)
                    )
                )
        }
    }
}

struct TextWorkbench: View {
    @ObservedObject var session: EditorSession

    private var layers: [ProjectTextLayer] { session.project.textLayers ?? [] }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                WorkbenchPaneHeader(
                    title: "Text",
                    detail: "Titles and hooks placed over the video. They stay where you put them on the timeline."
                ) {
                    HStack(spacing: 8) {
                        Button {
                            session.addTextLayer()
                        } label: {
                            Label("Text", systemImage: "plus")
                        }
                        .buttonStyle(EditorSecondaryButtonStyle(size: .small))
                        .help("Add plain text at the playhead")

                        Button {
                            session.addTextLayer(asHook: true)
                        } label: {
                            Label("Hook", systemImage: "wand.and.stars")
                        }
                        .buttonStyle(EditorPrimaryButtonStyle(size: .small))
                        .help("Add a top-line hook styled for short-form video")
                    }
                    .disabled(session.project.clips.isEmpty || session.isBusy)
                }

                if layers.isEmpty {
                    VStack(alignment: .leading, spacing: 9) {
                        Label("No text layers", systemImage: "textformat")
                            .font(.studioBodyStrong)
                        Text("Add regular text anywhere on the canvas, or start with a top-line hook built for short-form video.")
                            .font(.studioCaption)
                            .foregroundStyle(.secondary)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                    .padding(14)
                    .frame(maxWidth: 480, alignment: .leading)
                    .background(Color.raisedBackground)
                    .overlay {
                        RoundedRectangle(cornerRadius: 8)
                            .stroke(Color.studioLine, lineWidth: 1)
                    }
                    .clipShape(RoundedRectangle(cornerRadius: 8))
                } else {
                    VStack(alignment: .leading, spacing: 7) {
                        Text("Text layers")
                            .font(.studioBodyStrong)
                        ScrollView(.horizontal, showsIndicators: false) {
                            HStack(spacing: 7) {
                                ForEach(layers) { layer in
                                    TextLayerChip(
                                        layer: layer,
                                        selected: session.selectedTextLayerID == layer.id
                                    ) {
                                        session.selectTextLayer(layer.id)
                                        session.scrub(to: layer.timelineStart)
                                        session.finishScrubbing(at: layer.timelineStart)
                                    }
                                }
                            }
                        }
                    }

                    if let layer = session.selectedTextLayer {
                        Divider()
                        TextLayerInspectorView(session: session, layer: layer)
                    }
                }
            }
            .padding(16)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .inspectorPane(maxWidth: 680)
    }

}

private struct TextLayerChip: View {
    let layer: ProjectTextLayer
    let selected: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            VStack(alignment: .leading, spacing: 3) {
                Text(layer.text.isEmpty ? "Empty text" : layer.text)
                    .font(.studioBodyStrong)
                    .lineLimit(1)
                Text("\(formatTime(layer.timelineStart)) · \(String(format: "%.1fs", layer.duration))")
                    .font(.studioCaption)
                    .foregroundStyle(.secondary)
            }
            .padding(.horizontal, 10)
            .frame(minWidth: 150, maxWidth: 300, minHeight: 48, maxHeight: 48, alignment: .leading)
            .fixedSize(horizontal: true, vertical: false)
            .background(selected ? Color.studioSelectedFill : Color.raisedBackground)
            .overlay {
                RoundedRectangle(cornerRadius: 7)
                    .stroke(selected ? Color.studioAccent.opacity(0.8) : Color.studioLine, lineWidth: 1)
            }
            .clipShape(RoundedRectangle(cornerRadius: 7))
        }
        .buttonStyle(.studioPlain)
    }
}

func formatTime(_ seconds: Double) -> String {
    guard seconds.isFinite else { return "0:00" }
    let total = max(0, Int(seconds.rounded()))
    return String(format: "%d:%02d", total / 60, total % 60)
}
