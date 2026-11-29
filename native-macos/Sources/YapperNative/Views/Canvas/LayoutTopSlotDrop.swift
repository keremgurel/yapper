import SwiftUI
import UniformTypeIdentifiers

/// Dropping a picture or clip on the top slot of the split under the
/// playhead puts it there: a file from Finder, or a file dragged out of the
/// Media tab. Attached to the whole stage so it never takes a click.
struct LayoutTopSlotDrop: ViewModifier {
    @ObservedObject var session: EditorSession
    let stageSize: CGSize

    @State private var isTargeted = false

    func body(content: Content) -> some View {
        content
            .onDrop(of: [.fileURL, .plainText], delegate: Delegate(session: session, stageSize: stageSize, isTargeted: $isTargeted))
            .overlay(alignment: .topLeading) {
                if isTargeted, let span = session.project.layoutSpan(atTimeline: session.currentTime),
                   let box = session.project.topBox(of: span) {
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
        @Binding var isTargeted: Bool

        @MainActor private func span(at point: CGPoint) -> LayoutSpan? {
            guard stageSize.width > 0, stageSize.height > 0,
                  let span = session.project.layoutSpan(atTimeline: session.currentTime),
                  let box = session.project.topBox(of: span)
            else { return nil }
            let x = point.x / stageSize.width, y = point.y / stageSize.height
            return x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height ? span : nil
        }

        func validateDrop(info: DropInfo) -> Bool {
            MainActor.assumeIsolated { span(at: info.location) != nil }
        }

        func dropEntered(info: DropInfo) { isTargeted = true }
        func dropExited(info: DropInfo) { isTargeted = false }

        func performDrop(info: DropInfo) -> Bool {
            isTargeted = false
            guard let span = MainActor.assumeIsolated({ span(at: info.location) }) else { return false }
            let spanID = span.id
            if let provider = info.itemProviders(for: [.fileURL]).first {
                _ = provider.loadObject(ofClass: URL.self) { url, _ in
                    guard let url else { return }
                    Task { @MainActor in await session.dropOnTopSlot([url], spanID: spanID) }
                }
                return true
            }
            if let provider = info.itemProviders(for: [.plainText]).first {
                _ = provider.loadObject(ofClass: NSString.self) { text, _ in
                    guard let text = text as? String, let id = MediaDragPayload.mediaID(from: text) else { return }
                    Task { @MainActor in await session.changeTopSlot(spanID, mediaID: id) }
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
