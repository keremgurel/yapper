import SwiftUI
import UniformTypeIdentifiers

/// Dropping a picture or clip on a box of the layout under the playhead puts
/// it there: a file from Finder, or a file dragged out of the Media tab.
/// Attached to the whole stage so it never takes a click.
struct LayoutBoxDrop: ViewModifier {
    @ObservedObject var session: EditorSession
    let stageSize: CGSize

    @State private var target: OverlayBox?

    func body(content: Content) -> some View {
        content
            .onDrop(of: [.fileURL, .plainText], delegate: Delegate(session: session, stageSize: stageSize, target: $target))
            .overlay(alignment: .topLeading) {
                if let box = target {
                    RoundedRectangle(cornerRadius: 6, style: .continuous)
                        .stroke(Color.yapperOrange, style: StrokeStyle(lineWidth: 2, dash: [6, 4]))
                        .frame(width: stageSize.width * box.width, height: stageSize.height * box.height)
                        .offset(x: stageSize.width * box.x, y: stageSize.height * box.y)
                        .allowsHitTesting(false)
                }
            }
    }

    private struct Delegate: DropDelegate {
        let session: EditorSession
        let stageSize: CGSize
        @Binding var target: OverlayBox?

        /// The front-most box under the pointer that can hold a picture.
        @MainActor private func box(at point: CGPoint) -> (span: LayoutSpan, layer: LayoutLayer)? {
            guard stageSize.width > 0, stageSize.height > 0,
                  let span = session.project.layoutSpan(atTimeline: session.currentTime)
            else { return nil }
            let x = point.x / stageSize.width, y = point.y / stageSize.height
            let order = span.layers.filter { !$0.isBehindTake } + span.layers.filter(\.isBehindTake)
            let hit = order.last { layer in
                let frame = layer.box.frame
                if case .color = layer.content { return false }
                return x >= frame.x && x <= frame.x + frame.width && y >= frame.y && y <= frame.y + frame.height
            }
            return hit.map { (span, $0) }
        }

        func validateDrop(info: DropInfo) -> Bool {
            MainActor.assumeIsolated { box(at: info.location) != nil }
        }

        func dropUpdated(info: DropInfo) -> DropProposal? {
            MainActor.assumeIsolated { target = box(at: info.location)?.layer.box.frame }
            return DropProposal(operation: .copy)
        }

        func dropExited(info: DropInfo) { target = nil }

        func performDrop(info: DropInfo) -> Bool {
            target = nil
            guard let hit = MainActor.assumeIsolated({ box(at: info.location) }) else { return false }
            let spanID = hit.span.id, layerID = hit.layer.id
            if let provider = info.itemProviders(for: [.fileURL]).first {
                _ = provider.loadObject(ofClass: URL.self) { url, _ in
                    guard let url else { return }
                    Task { @MainActor in await session.dropOnLayoutBox([url], spanID: spanID, layerID: layerID) }
                }
                return true
            }
            if let provider = info.itemProviders(for: [.plainText]).first {
                _ = provider.loadObject(ofClass: NSString.self) { text, _ in
                    guard let text = text as? String, let id = MediaDragPayload.mediaID(from: text) else { return }
                    Task { @MainActor in await session.changeLayoutBox(spanID, layerID, mediaID: id) }
                }
                return true
            }
            return false
        }
    }
}

/// What a file dragged out of the Media tab carries: its id, marked so a
/// stray piece of dragged text is not mistaken for one.
enum MediaDragPayload {
    static let prefix = "yapper-media:"

    static func text(for media: ProjectMedia) -> String { prefix + media.id.uuidString }

    static func mediaID(from text: String) -> UUID? {
        guard text.hasPrefix(prefix) else { return nil }
        return UUID(uuidString: String(text.dropFirst(prefix.count)))
    }
}
