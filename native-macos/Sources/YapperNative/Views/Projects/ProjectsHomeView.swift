import SwiftUI
import UniformTypeIdentifiers

/// Every project, as a grid of posters. Sits over the editor when the creator
/// asks for it and at launch when nothing is open. A dropped video becomes a
/// new project named after the file.
struct ProjectsHomeView: View {
    @ObservedObject var session: EditorSession
    @ObservedObject var navigation: ProjectNavigationState
    var openStorage: () -> Void = {}
    @ObservedObject private var monitor = StorageMonitor.shared
    @State private var listings: [ProjectListing] = []
    @State private var loaded = false
    @State private var isDropTargeted = false
    @State private var isSelecting = false
    @State private var selectedIDs: Set<UUID> = []
    @State private var pendingTrash: [ProjectListing] = []
    @State private var showsTrashConfirmation = false
    @State private var isTrashing = false

    private let columns = [GridItem(.adaptive(minimum: 168, maximum: 220), spacing: 16, alignment: .top)]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                header.disabled(isTrashing)
                if isSelecting { selectionBar }
                HStack(spacing: 6) {
                    ProjectStorageSummary(listings: listings)
                    ProjectsFolderLink(openStorage: openStorage)
                }
                ManagedMediaNotice(session: session)
                if monitor.status(of: .editorProjects) != .available {
                    ProjectsFolderUnavailableView(availability: monitor.status(of: .editorProjects), openStorage: openStorage)
                } else if loaded, listings.isEmpty {
                    emptyState
                } else {
                    LazyVGrid(columns: columns, alignment: .leading, spacing: 20) {
                        ForEach(listings) { listing in
                            ProjectCard(
                                listing: listing,
                                isOpen: navigation.currentPackage == listing.package,
                                isSelecting: isSelecting,
                                isSelected: selectedIDs.contains(listing.summary.id),
                                onToggleSelection: { toggleSelection(listing.summary.id) },
                                onOpen: { Task { await session.performAppAction(ProjectOpenInput(projectID: listing.summary.id)) } },
                                onRename: { rename(listing) },
                                onDuplicate: { Task { await session.performAppAction(ProjectDuplicateInput(projectID: listing.summary.id)) } },
                                onReveal: { ProjectPanels.revealInFinder(listing.package) },
                                onTrash: { Task { await session.performAppAction(ProjectTrashInput(projectID: listing.summary.id)) } }
                            )
                            .disabled(isTrashing)
                        }
                    }
                }
            }
            .padding(28)
            .frame(maxWidth: 1_280, alignment: .leading)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .background(Color.editorBackground)
        .overlay {
            if isDropTargeted {
                RoundedRectangle(cornerRadius: 14, style: .continuous)
                    .stroke(Color.yapperOrange, style: StrokeStyle(lineWidth: 2, dash: [8, 6]))
                    .padding(12)
                    .allowsHitTesting(false)
            }
        }
        .onDrop(of: [.fileURL], isTargeted: $isDropTargeted) { providers in
            guard !isTrashing else { return false }
            Task {
                let urls = await DroppedFiles.urls(from: providers)
                    .filter { UTType(filenameExtension: $0.pathExtension)?.conforms(to: .movie) ?? false }
                if !urls.isEmpty { await session.createProject(fromVideos: urls) }
            }
            return true
        }
        .task(id: "\(navigation.libraryVersion)|\(monitor.generation)") { await reload() }
        .alert(trashConfirmation.title, isPresented: $showsTrashConfirmation) {
            Button(trashConfirmation.confirmLabel, role: .destructive) {
                let ids = pendingTrash.map(\.summary.id)
                isTrashing = true
                Task {
                    _ = await session.performAppAction(ProjectTrashManyInput(projectIDs: ids))
                    await reload()
                    isTrashing = false
                }
            }
            Button("Cancel", role: .cancel) {}
        } message: {
            Text(trashConfirmation.detail)
        }
    }

    private var header: some View {
        HStack(alignment: .firstTextBaseline, spacing: 12) {
            Text("Projects")
                .font(.system(size: 20, weight: .bold, design: .rounded))
            if loaded {
                Text("\(listings.count)")
                    .font(.system(size: 12, weight: .medium, design: .monospaced))
                    .foregroundStyle(.secondary)
            }
            Spacer()
            if !listings.isEmpty {
                Button(isSelecting ? "Done" : "Select") {
                    isSelecting.toggle()
                    selectedIDs.removeAll()
                }
                .buttonStyle(EditorSecondaryButtonStyle(size: .small))
            }
            if navigation.currentPackage != nil {
                Button("Back to editor") { session.hideProjectsHome() }
                    .buttonStyle(EditorSecondaryButtonStyle(size: .small))
            }
            Button {
                ProjectPanels.openProject(for: session)
            } label: {
                Label("Open project", systemImage: "folder")
            }
            .buttonStyle(EditorSecondaryButtonStyle(size: .small))
            .disabled(navigation.isMovingProjects)
            Button {
                ProjectPanels.newProject(for: session)
            } label: {
                Label("New project", systemImage: "plus")
            }
            .buttonStyle(EditorPrimaryButtonStyle(size: .small))
            .disabled(monitor.status(of: .editorProjects) != .available || navigation.isMovingProjects)
            .help(monitor.status(of: .editorProjects) == .available ? "" : "Plug the drive back in, or choose another folder in Storage, to make a project.")
        }
    }

    private var selectedProjects: [ProjectListing] {
        listings.filter { selectedIDs.contains($0.summary.id) }
    }

    private var trashConfirmation: AppActionConfirmation {
        .trashProjects(pendingTrash)
    }

    private var selectionBar: some View {
        HStack(spacing: 12) {
            Text("\(selectedIDs.count) selected")
                .font(.studioBodyStrong)
            Button(selectedIDs.count == listings.count ? "Deselect all" : "Select all") {
                selectedIDs = selectedIDs.count == listings.count ? [] : Set(listings.map(\.summary.id))
            }
            .buttonStyle(EditorSecondaryButtonStyle(size: .small))
            Spacer()
            Button(role: .destructive) {
                pendingTrash = selectedProjects
                showsTrashConfirmation = true
            } label: {
                Label(isTrashing ? "Moving to Trash…" : "Move to Trash (\(selectedIDs.count))", systemImage: "trash")
            }
            .buttonStyle(EditorSecondaryButtonStyle(size: .small))
            .disabled(selectedIDs.isEmpty)
        }
        .disabled(isTrashing || navigation.isMovingProjects || monitor.status(of: .editorProjects) != .available)
    }

    private func toggleSelection(_ id: UUID) {
        if !selectedIDs.insert(id).inserted { selectedIDs.remove(id) }
    }

    private var emptyState: some View {
        VStack(spacing: 10) {
            Image(systemName: "film.stack")
                .font(.system(size: 26, weight: .medium))
                .foregroundStyle(.secondary)
            Text("No projects yet")
                .font(.system(size: 14, weight: .semibold))
            Text("Make one, or drop a video here and it becomes a project named after the file.")
                .font(.studioLabel)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
                .frame(maxWidth: 360)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 80)
    }

    private func rename(_ listing: ProjectListing) {
        if navigation.currentPackage != listing.package {
            Task {
                await session.performAppAction(ProjectOpenInput(projectID: listing.summary.id))
                ProjectPanels.renameProject(for: session)
            }
        } else {
            ProjectPanels.renameProject(for: session)
        }
    }

    private func reload() async {
        do {
            listings = try await session.library.listings()
            selectedIDs.formIntersection(listings.map(\.summary.id))
            if listings.isEmpty { isSelecting = false }
            loaded = true
        } catch { session.show(error) }
    }
}
