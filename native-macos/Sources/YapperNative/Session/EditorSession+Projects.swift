import Foundation

/// Opening, creating and managing projects. Each project is a package in the
/// library; the session swaps its store to the package's and restores from it,
/// so everything the editor already does to save and recover keeps working
/// per project.
extension EditorSession {
    /// At launch: the project that was open last, or the projects grid.
    ///
    /// The one legacy `CurrentProject.json` is migrated into the library first,
    /// so a creator upgrading finds their work as the first project rather than
    /// an empty grid.
    func restoreLastProject() async {
        let folders = StorageFolders.standard
        Task.detached(priority: .utility) { ProjectMoveStaging.sweepAfterLaunch(folders: folders) }
        do {
            if let migrated = try await library.migrateLegacyProject(from: ProjectStore.directory) {
                await openProject(migrated)
                return
            }
        } catch {
            show(error)
        }
        if let last = RecentProjects.lastOpened,
           FileManager.default.fileExists(atPath: ProjectPackage(url: last).projectFileURL.path)
        {
            await openProject(ProjectPackage(url: last))
            return
        }
        projectNavigation.showsProjectsHome = true
    }

    func openProject(_ package: ProjectPackage) async {
        guard !projectsAreMoving() else { return }
        // Typing belongs to the project it was typed into.
        await commitTyping()
        assistantTask?.cancel()
        if projectNavigation.currentPackage == package {
            projectNavigation.showsProjectsHome = false
            return
        }
        await leaveCurrentProject()
        lastExportURL = nil
        managedMediaFailures.removeAll()
        managedMediaError = nil
        managedMediaStatus = nil
        store = ProjectPackageStore(package: package)
        projectNavigation.noteOpened(package)
        if (try? await store.load()) != nil {
            await restoreProject()
        } else {
            // A package with no project inside yet: freshly created, or its
            // file lost. Start it empty rather than showing the last project's
            // timeline under the wrong name.
            resetProject(to: EditorProject(name: package.displayName))
            try? await persist()
        }
    }

    /// False when the project couldn't be made, for example because the
    /// projects folder is on a drive that isn't plugged in.
    @discardableResult
    func createProject(named name: String) async -> Bool {
        guard !projectsAreMoving() else { return false }
        do {
            let package = try await library.create(named: name)
            NativeAnalytics.shared.capture("native_project_created")
            projectNavigation.noteLibraryChanged()
            await openProject(package)
            return true
        } catch {
            show(error)
            return false
        }
    }

    /// Screen Studio's "Create project from video": one drop, a project named
    /// after the file, with the file already on the timeline.
    /// The videos go in only when the project was made, so they never land in
    /// whatever project was open before.
    @discardableResult
    func createProject(fromVideos urls: [URL]) async -> Bool {
        guard let first = urls.first else { return false }
        do {
            for url in urls { _ = try await MediaProbe.inspect(url: url) }
        } catch { show(error); return false }
        guard await createProject(named: first.deletingPathExtension().lastPathComponent) else { return false }
        await importMedia(urls)
        return true
    }

    func renameCurrentProject(to name: String) async {
        guard !projectsAreMoving(), let package = projectNavigation.currentPackage else { return }
        await stopManagedMedia(for: projectNavigation.currentPackage)
        if refusesWhileExportReadsFootage(of: project.id, Self.renameRefusal) { return }
        do {
            let renamed = try await library.rename(package, to: name)
            store = ProjectPackageStore(package: renamed)
            projectNavigation.currentPackage = renamed
            var updated = project
            updated.name = renamed.displayName
            resetProject(to: updated, keepingHistory: true)
            try await persist()
            projectNavigation.noteLibraryChanged()
        } catch {
            show(error)
        }
    }

    func duplicateCurrentProject() async {
        guard let package = projectNavigation.currentPackage else { return }
        await stopManagedMedia(for: projectNavigation.currentPackage)
        try? await persist()
        await duplicateProject(package)
    }

    func duplicateProject(_ package: ProjectPackage) async {
        guard !projectsAreMoving() else { return }
        await stopManagedMedia(for: package)
        do {
            let copy = try await library.duplicate(package)
            projectNavigation.noteLibraryChanged()
            await openProject(copy)
        } catch {
            show(error)
        }
    }

    /// Into the Trash. Trashing the open project leaves the grid showing.
    @discardableResult
    func trashProject(_ package: ProjectPackage) async -> Bool {
        guard !projectsAreMoving() else { return false }
        let projectID = await projectID(in: package)
        if refusesWhileExportReadsFootage(of: projectID, Self.trashRefusal) { return false }
        do {
            if let listing = try await library.listings().first(where: { $0.package == package }),
               PosterProjectSync.shared.isUploading(projectID: listing.summary.id) {
                showMessage("Wait for this project’s upload to finish before moving it to Trash.")
                return false
            }
            await stopManagedMedia(for: package)
            // Directory URLs can differ by a trailing slash between creation
            // and listing. Use the stable ID so trashing the open project
            // always detaches its store and returns to the grid.
            if projectNavigation.currentPackage != nil, projectID == project.id {
                await closeCurrentProject()
            }
            if let listing = try await library.listings().first(where: { $0.package == package }) {
                await PosterProjectSync.shared.cancel(projectID: listing.summary.id)
            }
            // Checked again: everything above awaited, and an export of this
            // project may have started copying in the meantime.
            if refusesWhileExportReadsFootage(of: projectID, Self.trashRefusal) { return false }
            try await library.trash(package)
            await ProjectPosterLoader.shared.invalidate(package)
            projectNavigation.noteLibraryChanged()
            saveMediaInBackground()
            return true
        } catch {
            show(error)
            return false
        }
    }

    /// The same project written to a second package, which then becomes the
    /// open one. What Cmd+S means in an app that already saves everything.
    func saveCopy(to url: URL) async {
        guard !projectsAreMoving() else { return }
        let destination = ProjectPackage(url: url)
        await stopManagedMedia(for: projectNavigation.currentPackage)
        do {
            try FileManager.default.createDirectory(at: destination.url, withIntermediateDirectories: true)
            var copy = project
            copy.id = UUID()
            copy.name = destination.displayName
            try GeneratedAssetLayout.copyAssets(in: copy, to: destination.url)
            try PackagedMediaLayout.copyAssets(in: copy, to: destination.url)
            copy = GeneratedAssetLayout.relocated(copy, to: destination.url)
            copy = PackagedMediaLayout.relocated(copy, to: destination.url)
            store = ProjectPackageStore(package: destination)
            projectNavigation.noteOpened(destination)
            resetProject(to: copy)
            try await persist()
            projectNavigation.noteOpened(destination)
            projectNavigation.noteLibraryChanged()
        } catch {
            show(error)
        }
    }

    func showProjectsHome() {
        pausePlayback()
        projectNavigation.showsProjectsHome = true
    }

    func hideProjectsHome() {
        guard projectNavigation.currentPackage != nil else { return }
        projectNavigation.showsProjectsHome = false
    }

    /// Saves and closes the open project, leaving the grid showing and the
    /// editor writing to nothing, before its package goes to the Trash or to
    /// another folder. Returns the package that was open.
    @discardableResult
    func closeCurrentProject() async -> ProjectPackage? {
        guard let package = projectNavigation.currentPackage else { return nil }
        await leaveCurrentProject()
        await stopManagedMedia(for: package)
        store = ProjectStore(directory: FileManager.default.temporaryDirectory
            .appending(path: "yapper-detached-\(UUID().uuidString)", directoryHint: .isDirectory))
        projectNavigation.currentPackage = nil
        resetProject(to: EditorProject())
        projectNavigation.showsProjectsHome = true
        return package
    }

    /// True, with a note saying so, while projects move to another folder.
    func projectsAreMoving() -> Bool {
        guard projectNavigation.isMovingProjects else { return false }
        showMessage("Wait for your projects to finish moving.")
        return true
    }

    /// Everything the open project needs before another takes its place: a
    /// paused player, a final save, and a poster that reflects the last edit.
    private func leaveCurrentProject() async {
        pausePlayback()
        // An unsent message to Chirpy quotes this project's words.
        forgetChirpyDraft()
        guard let current = projectNavigation.currentPackage else { return }
        try? await persist()
        await ProjectPosterLoader.shared.invalidate(current)
    }
}
