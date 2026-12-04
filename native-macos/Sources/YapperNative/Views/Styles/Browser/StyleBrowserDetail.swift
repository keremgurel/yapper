import SwiftUI

/// The picked look, large and playing on the creator's own video, with what
/// it is, where it will go, the button that uses it as it comes and the one
/// that names it to Chirpy. A look has no switches here: "/face-cam on the
/// left" is how a variant is asked for.
struct StyleBrowserDetail: View {
    @ObservedObject var session: EditorSession
    let plan: StyleTemplatePlan
    let offer: StyleOffer
    @ObservedObject var preview: StylePreviewPlayer
    /// Every switch's value, defaults included.
    let settings: [String: String]
    let use: () -> Void
    let mention: () -> Void

    @State private var stillCaption: ProjectCaptionCue?

    private var aspect: Double {
        min(16.0 / 9.0, max(9.0 / 16.0, session.project.resolvedAspectRatio))
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            // The card's still until the video is ready, so switching looks
            // never shows the last one's frame.
            StyleLivePreview(
                preview: preview, planID: plan.id,
                still: StyleThumbnailRenderer.remembered(Self.stillKey(plan, offer: offer, project: session.project)),
                stillCaption: stillCaption
            )
            .id(plan.id)
                .aspectRatio(aspect, contentMode: .fit)
                .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                .overlay(alignment: .bottomLeading) { playButton.padding(10) }
                .overlay(alignment: .topTrailing) {
                    HStack(spacing: 8) {
                        if preview.isLoading && preview.isReady { ProgressView().controlSize(.small) }
                        RecipeHeartButton(id: plan.id, size: 34)
                    }
                    .padding(10)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .layoutPriority(1)
            VStack(alignment: .leading, spacing: 6) {
                Text(plan.shelf.label.uppercased())
                    .font(.studioMicro)
                    .tracking(0.6)
                    .foregroundStyle(Color.studioTextMuted)
                Text(plan.name).font(.system(size: 20, weight: .semibold))
                Text("/" + plan.id)
                    .font(.studioLabelStrong)
                    .foregroundStyle(Color.studioTextMuted)
                Text(plan.summary)
                    .font(.studioBody)
                    .foregroundStyle(Color.studioTextMuted)
                    .fixedSize(horizontal: false, vertical: true)
            }
            HStack(spacing: 10) {
                Button("Use this look", action: use)
                    .buttonStyle(EditorPrimaryButtonStyle())
                    .keyboardShortcut(.defaultAction)
                Button("Ask Chirpy", action: mention)
                    .buttonStyle(EditorSecondaryButtonStyle())
                    .studioHoverTip("Starts a message with /\(plan.id) so you can say what to change")
            }
            VStack(alignment: .leading, spacing: 4) {
                Text(whereItGoes)
                    .font(.studioCaption)
                    .foregroundStyle(Color.studioTextMuted)
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
        .padding(24)
        .frame(width: 400)
        .frame(maxHeight: .infinity, alignment: .top)
        .onAppear(perform: load)
        .onChange(of: plan.id) { _, _ in load() }
        .onChange(of: settings) { _, _ in load() }
    }

    /// The key the look's still on this video is remembered by, so the
    /// preview shows a still while its video loads.
    static func stillKey(_ plan: StyleTemplatePlan, offer: StyleOffer, project: EditorProject) -> String {
        let aspect = min(16.0 / 9.0, max(9.0 / 16.0, project.resolvedAspectRatio))
        return "browser-\(plan.id)-\(offer.start)-\(offer.end)-\(aspect)-\(project.clips.map(\.id.uuidString).joined())"
    }

    private var playButton: some View {
        Button(action: preview.togglePlaying) {
            Image(systemName: preview.isPlaying ? "pause.fill" : "play.fill")
                .font(.system(size: 12, weight: .semibold))
                .foregroundStyle(.white)
                .frame(width: 32, height: 32)
                .background(Circle().fill(Color.black.opacity(0.55)))
        }
        .buttonStyle(.studioPlain)
        .clickableCursor()
        .studioHoverTip(preview.isPlaying ? "Pause" : "Play")
        .accessibilityLabel(preview.isPlaying ? "Pause the preview" : "Play the preview")
        .opacity(preview.isReady ? 1 : 0)
    }

    /// Said before the click, so nobody has to guess what part of the video
    /// changes.
    private var whereItGoes: String {
        let range = "\(StyleOfferLabel.clock(offer.start)) to \(StyleOfferLabel.clock(offer.end))"
        if session.focusedLayoutSpan != nil { return "Replaces the style at \(range)." }
        return offer.at == nil ? "Goes on the whole video." : "Goes on \(range), from the playhead."
    }

    private func load() {
        preview.show(plan, settings: settings, offer: offer, project: session.project, playhead: session.currentTime,
                     size: 900, autoplay: true)
        stillCaption = StyleThumbnailRenderer.caption(
            of: plan, offer: offer, project: session.project, playhead: session.currentTime
        )
    }
}
