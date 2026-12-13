import SwiftUI

/// What the overlays pane shows for a style block on the timeline: which look
/// it is, what it shows, when it plays, and a way to tell Chirpy what to
/// change. Style items have no backdrop, depth, crop, position or keyframe
/// controls: every change is a sentence ("make the cards gold", "start it on
/// the second sentence"), and its length is set by dragging its edges on the
/// timeline. Pictures and clips a creator imports keep their own controls.
struct StyleBlockInspector: View {
    @ObservedObject var session: EditorSession
    let overlay: ProjectOverlay
    let record: HostedBlockRecord

    private var spec: HostedBlockSpec? { HostedBlockCatalog.bundled.block(record.styleID) }
    private var name: String { spec?.name ?? session.media(for: overlay)?.name ?? "Style" }

    /// What it shows, by the field's own name, in the block's order. Like the
    /// drawing (`StyleHostFrame.Block`), the sample stands in only when
    /// nothing at all was written; a field left empty beside written ones
    /// shows nothing.
    private var shows: [(label: String, value: String)] {
        let written = record.content.contains { $0.value != .text("") }
        return (spec?.content ?? []).compactMap { field in
            let value = written ? record.content[field.id]?.label ?? "" : spec?.sampleContent[field.id] ?? ""
            let text = value.replacingOccurrences(of: "\n", with: ", ")
            return text.isEmpty ? nil : (field.label, text)
        }
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            VStack(alignment: .leading, spacing: 4) {
                Text("STYLE")
                    .font(.studioMicro)
                    .tracking(0.6)
                    .foregroundStyle(Color.studioTextMuted)
                Text(name).font(.studioSectionTitle)
                if let spec {
                    Text("/" + spec.shortID)
                        .font(.studioLabelStrong)
                        .foregroundStyle(Color.studioTextMuted)
                }
                Text("\(StyleOfferLabel.clock(overlay.timelineStart)) to \(StyleOfferLabel.clock(overlay.timelineStart + overlay.duration))")
                    .font(.studioCaption)
                    .monospacedDigit()
                    .foregroundStyle(Color.studioTextMuted)
            }
            if !shows.isEmpty {
                VStack(alignment: .leading, spacing: 6) {
                    ForEach(shows, id: \.label) { line in
                        VStack(alignment: .leading, spacing: 1) {
                            Text(line.label)
                                .font(.studioCaption)
                                .foregroundStyle(Color.studioTextMuted)
                            Text(line.value)
                                .font(.studioBody)
                                .fixedSize(horizontal: false, vertical: true)
                        }
                    }
                }
            }
            Text("Tell Chirpy what to change, like \u{201C}make it gold\u{201D}, \u{201C}change the second item\u{201D} or \u{201C}start it when I say the price\u{201D}. Drag its edges on the timeline to change how long it plays.")
                .font(.studioCaption)
                .foregroundStyle(.secondary)
                .fixedSize(horizontal: false, vertical: true)
            Button {
                StudioWebCommands.shared.openAssistant(
                    prompt: "On the \(name) at \(StyleOfferLabel.clock(overlay.timelineStart)), "
                )
            } label: {
                Label("Change with Chirpy", systemImage: "bubble.left")
            }
            .buttonStyle(EditorSecondaryButtonStyle(size: .small))
        }
    }
}
