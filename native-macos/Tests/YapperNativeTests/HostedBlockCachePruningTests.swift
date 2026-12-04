import Foundation
import Testing
@testable import YapperNative

/// The hosted block render cache stays bounded: old renders go, the least
/// recently used go first past the size cap, and renders in use stay.
@Suite struct HostedBlockCachePruningTests {
    private let now = Date(timeIntervalSince1970: 2_000_000_000)

    private func folder() throws -> URL {
        let url = FileManager.default.temporaryDirectory.appending(path: "block-cache-\(UUID())")
        try FileManager.default.createDirectory(at: url, withIntermediateDirectories: true)
        return url
    }

    @discardableResult
    private func file(_ name: String, in folder: URL, bytes: Int, daysAgo: Double) throws -> URL {
        let url = folder.appending(path: name)
        try Data(count: bytes).write(to: url)
        try FileManager.default.setAttributes([.modificationDate: now.addingTimeInterval(-daysAgo * 86_400)], ofItemAtPath: url.path)
        return url
    }

    private func names(in folder: URL) -> Set<String> {
        Set((try? FileManager.default.contentsOfDirectory(atPath: folder.path)) ?? [])
    }

    @Test func rendersUnusedForTwoWeeksAreDeleted() throws {
        let dir = try folder()
        defer { try? FileManager.default.removeItem(at: dir) }
        try file("block-old.mov", in: dir, bytes: 10, daysAgo: 20)
        try file("block-recent.mov", in: dir, bytes: 10, daysAgo: 1)
        HostedBlockCachePruning.prune(dir, now: now)
        #expect(names(in: dir) == ["block-recent.mov"])
    }

    @Test func pastTheCapTheLeastRecentlyUsedGoFirst() throws {
        let dir = try folder()
        defer { try? FileManager.default.removeItem(at: dir) }
        try file("block-a.mov", in: dir, bytes: 400, daysAgo: 3)
        try file("block-b.mov", in: dir, bytes: 400, daysAgo: 2)
        try file("block-c.mov", in: dir, bytes: 400, daysAgo: 1)
        var limits = HostedBlockCachePruning.Limits()
        limits.maxBytes = 1_000
        let removed = HostedBlockCachePruning.prune(dir, limits: limits, now: now)
        #expect(removed.map(\.lastPathComponent) == ["block-a.mov"])
        #expect(names(in: dir) == ["block-b.mov", "block-c.mov"])
    }

    @Test func rendersInUseAreNeverDeletedButStillCount() throws {
        let dir = try folder()
        defer { try? FileManager.default.removeItem(at: dir) }
        let inUse = try file("block-old-in-use.mov", in: dir, bytes: 800, daysAgo: 30)
        try file("block-other.mov", in: dir, bytes: 400, daysAgo: 1)
        var limits = HostedBlockCachePruning.Limits()
        limits.maxBytes = 1_000
        HostedBlockCachePruning.prune(dir, limits: limits, keeping: [inUse], now: now)
        #expect(names(in: dir) == ["block-old-in-use.mov"])
    }

    @Test func partialFilesLeftByACrashAreCleared() throws {
        let dir = try folder()
        defer { try? FileManager.default.removeItem(at: dir) }
        try file("partial-stale.mov", in: dir, bytes: 10, daysAgo: 1)
        try file("partial-running.mov", in: dir, bytes: 10, daysAgo: 0)
        HostedBlockCachePruning.prune(dir, now: now)
        #expect(names(in: dir) == ["partial-running.mov"])
    }
}
