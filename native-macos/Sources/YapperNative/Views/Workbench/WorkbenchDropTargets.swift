import SwiftUI
import UniformTypeIdentifiers

struct WorkbenchDropDelegate: DropDelegate {
    var isTargeted: Binding<Bool>?
    let onDrop: (String, CGPoint) -> Void

    init(
        isTargeted: Binding<Bool>? = nil,
        onDrop: @escaping (String, CGPoint) -> Void
    ) {
        self.isTargeted = isTargeted
        self.onDrop = onDrop
    }

    func validateDrop(info: DropInfo) -> Bool {
        info.hasItemsConforming(to: [UTType.utf8PlainText])
    }

    func dropEntered(info: DropInfo) {
        isTargeted?.wrappedValue = true
    }

    func dropExited(info: DropInfo) {
        isTargeted?.wrappedValue = false
    }

    func dropUpdated(info: DropInfo) -> DropProposal? {
        DropProposal(operation: .move)
    }

    func performDrop(info: DropInfo) -> Bool {
        defer { isTargeted?.wrappedValue = false }
        guard let provider = info.itemProviders(for: [UTType.utf8PlainText]).first else { return false }
        let location = info.location
        // The name set on the provider at the start of the drag does not
        // always survive to the drop, which is why dropping a tab beside
        // another did nothing. The string itself always does.
        if let raw = provider.suggestedName, WorkbenchTab(rawValue: raw) != nil {
            onDrop(raw, location)
            return true
        }
        // Called back off the main thread; the drop is handled back on it.
        nonisolated(unsafe) let onDrop = onDrop
        _ = provider.loadObject(ofClass: NSString.self) { object, _ in
            guard let raw = (object as? NSString).map(String.init) else { return }
            DispatchQueue.main.async { onDrop(raw, location) }
        }
        return true
    }
}

struct WorkbenchDropGuide: View {
    var body: some View {
        HStack(spacing: 8) {
            dropZone("Open here", icon: "rectangle")
            dropZone("Open beside", icon: "rectangle.split.2x1")
        }
        .padding(12)
        .background(Color.panelBackground.opacity(0.82))
    }

    private func dropZone(_ title: String, icon: String) -> some View {
        VStack(spacing: 8) {
            Image(systemName: icon)
                .font(.system(size: 22, weight: .medium))
            Text(title)
                .font(.studioBodyStrong)
        }
        .foregroundStyle(Color.studioAccent)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color.studioAccent.opacity(0.08))
        .overlay(
            RoundedRectangle(cornerRadius: 8, style: .continuous)
                .stroke(Color.studioAccent.opacity(0.65), style: StrokeStyle(lineWidth: 1, dash: [6, 4]))
        )
        .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
    }
}
