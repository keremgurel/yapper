import SwiftUI

/// One project in the grid: its poster, its name, how long it is and when it
/// was last touched. In selection mode the card toggles its checkmark; otherwise
/// it opens the project and exposes the other actions in its context menu.
struct ProjectCard: View {
    let listing: ProjectListing
    let isOpen: Bool
    var isSelecting = false
    var isSelected = false
    var onToggleSelection: () -> Void = {}
    let onOpen: () -> Void
    let onRename: () -> Void
    let onDuplicate: () -> Void
    let onReveal: () -> Void
    let onTrash: () -> Void
    @State private var storedBytes: Int64 = 0

    private static let relative: RelativeDateTimeFormatter = {
        let formatter = RelativeDateTimeFormatter()
        formatter.unitsStyle = .short
        return formatter
    }()

    private var duration: String {
        let total = Int(listing.summary.duration.rounded())
        return String(format: "%d:%02d", total / 60, total % 60)
    }

    var body: some View {
        Button(action: isSelecting ? onToggleSelection : onOpen) {
            VStack(alignment: .leading, spacing: 8) {
                ProjectPosterView(listing: listing)
                    .aspectRatio(9 / 16, contentMode: .fit)
                    .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                    .overlay {
                        RoundedRectangle(cornerRadius: 10, style: .continuous)
                            .stroke(isSelected || (!isSelecting && isOpen) ? Color.yapperOrange : Color.studioLine,
                                    lineWidth: isSelected || (!isSelecting && isOpen) ? 2 : 1)
                    }
                    .overlay(alignment: .topLeading) {
                        if isSelecting {
                            Image(systemName: isSelected ? "checkmark.circle.fill" : "circle")
                                .font(.system(size: 23, weight: .semibold))
                                .foregroundStyle(isSelected ? Color.yapperOrange : .white)
                                .background(.black.opacity(0.65), in: Circle())
                                .padding(10)
                        }
                    }
                VStack(alignment: .leading, spacing: 2) {
                    Text(listing.summary.name)
                        .font(.studioBodyStrong)
                        .lineLimit(1)
                        .foregroundStyle(.primary)
                    Text("\(duration) · \(Self.relative.localizedString(for: listing.summary.updatedAt, relativeTo: Date()))")
                        .font(.system(size: 11, weight: .medium, design: .monospaced))
                        .foregroundStyle(.secondary)
                        .lineLimit(1)
                }
                Text("\(ProjectDiskUsage.label(storedBytes)) in project").font(.studioCaption).foregroundStyle(.secondary)
                .padding(.horizontal, 2)
            }
        }
        .buttonStyle(.studioPlain)
        .clickableCursor()
        .contextMenu {
            if isSelecting {
                Button(isSelected ? "Deselect" : "Select") { onToggleSelection() }
            } else {
                Button("Open") { onOpen() }
                Button("Rename") { onRename() }
                Button("Duplicate") { onDuplicate() }
                Divider()
                Button("Show in Finder") { onReveal() }
                Divider()
                Button("Move to Trash", role: .destructive) { onTrash() }
            }
        }
        .task(id: listing) {
            let url = listing.package.url
            storedBytes = await Task.detached(priority: .utility) { ProjectDiskUsage.bytes(in: url) }.value
        }
        .accessibilityLabel("\(listing.summary.name), \(duration)")
        .accessibilityValue(isSelecting ? (isSelected ? "Selected" : "Not selected") : (isOpen ? "Open" : ""))
        .accessibilityHint(isSelecting ? "Toggle project selection" : "Open project")
    }
}
