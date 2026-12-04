import Foundation

/// Keeps the hosted block render cache bounded. A render is reused while its
/// block is unchanged, and a file's modification date is when it was last
/// used (`HostedBlockRenderCache` touches it on every hit), so the oldest
/// date is the least recently used.
///
/// Runs at launch and after every export prepares its blocks. The poster
/// sync exports after each save, so without this every edit to a block left
/// another movie behind.
enum HostedBlockCachePruning {
    struct Limits: Equatable, Sendable {
        /// A render not used for this long is deleted.
        var maxAge: TimeInterval = 14 * 24 * 60 * 60
        /// Past this, the least recently used renders go first.
        var maxBytes: Int64 = 2 * 1024 * 1024 * 1024
        /// A partial file this old was left by a render that never finished.
        var partialAge: TimeInterval = 60 * 60
    }

    /// Deletes what the limits rule out, never anything in `keeping`, and
    /// returns what was deleted.
    @discardableResult
    static func prune(
        _ directory: URL,
        limits: Limits = Limits(),
        keeping: Set<URL> = [],
        now: Date = Date()
    ) -> [URL] {
        let keys: Set<URLResourceKey> = [.contentModificationDateKey, .fileSizeKey, .isRegularFileKey]
        guard let files = try? FileManager.default.contentsOfDirectory(
            at: directory, includingPropertiesForKeys: Array(keys), options: [.skipsHiddenFiles]
        ) else { return [] }
        let kept = Set(keeping.map(\.standardizedFileURL))

        struct Entry { let url: URL; let used: Date; let bytes: Int64; let partial: Bool }
        let entries: [Entry] = files.compactMap { url in
            guard !kept.contains(url.standardizedFileURL),
                  let values = try? url.resourceValues(forKeys: keys), values.isRegularFile == true else { return nil }
            return Entry(url: url, used: values.contentModificationDate ?? .distantPast,
                         bytes: Int64(values.fileSize ?? 0), partial: url.lastPathComponent.hasPrefix("partial-"))
        }

        var doomed = entries.filter { entry in
            now.timeIntervalSince(entry.used) > (entry.partial ? limits.partialAge : limits.maxAge)
        }
        let removed = Set(doomed.map(\.url))
        let keptBytes = files.filter { kept.contains($0.standardizedFileURL) }
            .reduce(Int64(0)) { $0 + Int64((try? $1.resourceValues(forKeys: [.fileSizeKey]).fileSize) ?? 0) }
        var total = keptBytes + entries.filter { !removed.contains($0.url) }.reduce(Int64(0)) { $0 + $1.bytes }
        for entry in entries.filter({ !removed.contains($0.url) && !$0.partial }).sorted(by: { $0.used < $1.used }) {
            guard total > limits.maxBytes else { break }
            doomed.append(entry)
            total -= entry.bytes
        }
        return doomed.compactMap { entry in
            (try? FileManager.default.removeItem(at: entry.url)) == nil ? nil : entry.url
        }
    }
}
