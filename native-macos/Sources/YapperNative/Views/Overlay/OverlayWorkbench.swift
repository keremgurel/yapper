import SwiftUI

/// The overlays pane: what is laid over the speaker, and the controls for
/// whichever one is selected.
///
/// Asking for an overlay in words happens in Chirpy and nowhere else. There used
/// to be a second box here, which meant two implementations of the same thing
/// and two places for the `@` list to be cut off by something — and this one sat
/// at the top of a scrolling pane, which is the worst place in the editor to
/// hang a list from.
struct OverlayWorkbench: View {
    @Environment(\.showsPaneTitle) private var showsPaneTitle
    @ObservedObject var session: EditorSession

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                header

                if session.overlays.isEmpty {
                    emptyState
                } else {
                    OverlayStrip(session: session)
                    if let overlay = session.selectedOverlay {
                        Divider()
                        // A style block is changed by talking to Chirpy; only
                        // pictures and clips the creator brought have controls.
                        if let media = session.media(for: overlay), media.isHostedBlock, let record = media.hostedBlock {
                            StyleBlockInspector(session: session, overlay: overlay, record: record)
                        } else {
                            OverlayInspectorView(session: session, overlay: overlay)
                        }
                    }
                }
            }
            .padding(InspectorMetrics.paneInset)
            .frame(maxWidth: 680, alignment: .leading)
        }
        .inspectorPane(maxWidth: 680)
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 3) {
            if showsPaneTitle {
                Text("Overlays")
                    .font(.studioSectionTitle)
            }
            Text("Images and cutaways laid over the speaker. Drag one on the player to move it, pull a corner to resize.")
                .font(.studioCaption)
                .foregroundStyle(.secondary)
                .fixedSize(horizontal: false, vertical: true)
        }
    }

    @ViewBuilder private var emptyState: some View {
        if session.project.clips.isEmpty {
            WorkbenchEmptyState(
                glyph: .overlays,
                title: "No overlays yet",
                detail: "Import a video first. Pictures and clips you add after it can be laid over the speaker."
            ) {
                ImportMediaButton(session: session)
            }
        } else {
            WorkbenchEmptyState(
                glyph: .overlays,
                title: "No overlays yet",
                detail: "Import a picture or a clip in Media, then add it as an overlay. Or ask Chirpy where your files belong and he places them against the transcript."
            ) {
                Button("Open Media") { session.requestInspector(WorkbenchTab.media.rawValue) }
                    .buttonStyle(EditorSecondaryButtonStyle(size: .small))
            }
        }
    }
}

/// Every overlay on the timeline, in the order it plays.
private struct OverlayStrip: View {
    @ObservedObject var session: EditorSession

    var body: some View {
        VStack(alignment: .leading, spacing: 7) {
            Text("On the timeline")
                .font(.studioBodyStrong)
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 7) {
                    ForEach(sorted) { overlay in
                        OverlayChip(
                            name: session.media(for: overlay)?.name ?? "Overlay",
                            overlay: overlay,
                            thumbnail: session.thumbnailsByMedia[overlay.mediaID]?.first,
                            selected: session.selectedOverlayID == overlay.id
                        ) {
                            session.revealOverlay(overlay)
                        }
                    }
                }
                .padding(.vertical, 1)
            }
        }
    }

    private var sorted: [ProjectOverlay] {
        session.overlays.sorted { $0.timelineStart < $1.timelineStart }
    }
}

private struct OverlayChip: View {
    let name: String
    let overlay: ProjectOverlay
    let thumbnail: CGImage?
    let selected: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 8) {
                Group {
                    if let thumbnail {
                        Image(decorative: thumbnail, scale: 1)
                            .resizable()
                            .scaledToFill()
                    } else {
                        Rectangle().fill(Color.black)
                    }
                }
                .frame(width: 38, height: 38)
                .clipShape(RoundedRectangle(cornerRadius: 5, style: .continuous))

                VStack(alignment: .leading, spacing: 3) {
                    Text(name)
                        .font(.studioBodyStrong)
                        .lineLimit(2)
                        .truncationMode(.middle)
                        .multilineTextAlignment(.leading)
                        .help(name)
                    Text("\(formatTime(overlay.timelineStart)) · \(String(format: "%.1fs", overlay.duration))")
                        .font(.studioCaption)
                        .foregroundStyle(.secondary)
                }
            }
            .padding(.horizontal, 9)
            // As wide as the name needs, up to the width of the narrowest
            // pane, so a card is never cut off by the pane's own edge.
            .frame(minWidth: 150, maxWidth: 224, minHeight: 52, alignment: .leading)
            .padding(.vertical, 6)
            .fixedSize(horizontal: true, vertical: false)
            .background(selected ? Color.studioSelectedFill : Color.raisedBackground)
            .overlay {
                RoundedRectangle(cornerRadius: 7)
                    .stroke(selected ? Color.studioAccent.opacity(0.8) : Color.studioLine, lineWidth: 1)
            }
            .clipShape(RoundedRectangle(cornerRadius: 7))
        }
        .buttonStyle(.studioPlain)
        .clickableCursor()
    }
}
