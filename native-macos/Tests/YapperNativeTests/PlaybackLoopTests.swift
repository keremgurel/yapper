@preconcurrency import AVFoundation
import Foundation
import Testing

@testable import YapperNative

/// What the player does when the video reaches its end: parks there, or with
/// loop on, goes back to the top and keeps playing.
@MainActor
@Suite(.serialized)
struct PlaybackLoopTests {
    private func finish(_ session: EditorSession) async {
        NotificationCenter.default.post(name: .AVPlayerItemDidPlayToEndTime, object: session.player.currentItem)
        for _ in 0 ..< 200 { await Task.yield() }
    }

    @Test("With loop off, the playhead parks on the end")
    func parksAtTheEnd() async throws {
        let saved = UserDefaults.standard.object(forKey: PlaybackLoop.storageKey)
        defer { UserDefaults.standard.set(saved, forKey: PlaybackLoop.storageKey) }
        UserDefaults.standard.set(false, forKey: PlaybackLoop.storageKey)

        let h = try await ControlParityHarness.make()
        let (session, _) = try await h.session()
        defer { h.cleanUp(session) }
        await finish(session)
        #expect(abs(session.currentTime - session.duration) < 0.001)
        #expect(session.player.rate == 0)
    }

    @Test("With loop on, the playhead goes back to the top instead of parking")
    func startsAgainFromTheTop() async throws {
        let saved = UserDefaults.standard.object(forKey: PlaybackLoop.storageKey)
        defer { UserDefaults.standard.set(saved, forKey: PlaybackLoop.storageKey) }
        UserDefaults.standard.set(true, forKey: PlaybackLoop.storageKey)

        let h = try await ControlParityHarness.make()
        let (session, _) = try await h.session()
        defer {
            session.pausePlayback()
            h.cleanUp(session)
        }
        await finish(session)
        #expect(session.currentTime < session.duration - 0.5)
    }

    @Test("Pause pressed while a loop is on its way back to the top pauses")
    func pauseDuringTheRestartIsKept() async throws {
        let saved = UserDefaults.standard.object(forKey: PlaybackLoop.storageKey)
        defer { UserDefaults.standard.set(saved, forKey: PlaybackLoop.storageKey) }
        UserDefaults.standard.set(true, forKey: PlaybackLoop.storageKey)

        let h = try await ControlParityHarness.make()
        let (session, _) = try await h.session()
        defer {
            session.pausePlayback()
            h.cleanUp(session)
        }
        // The end arrives and, before the restart has landed, pause is pressed.
        NotificationCenter.default.post(name: .AVPlayerItemDidPlayToEndTime, object: session.player.currentItem)
        session.togglePlayback()
        for _ in 0 ..< 400 { await Task.yield() }
        try await Task.sleep(for: .milliseconds(300))
        #expect(session.player.rate == 0)
        #expect(!session.isPlaying)
    }

    @Test("Another player's video ending is ignored")
    func otherItemsAreIgnored() async throws {
        let h = try await ControlParityHarness.make()
        let (session, _) = try await h.session()
        defer { h.cleanUp(session) }
        let before = session.currentTime
        let stranger = AVPlayerItem(asset: AVMutableComposition())
        NotificationCenter.default.post(name: .AVPlayerItemDidPlayToEndTime, object: stranger)
        for _ in 0 ..< 50 { await Task.yield() }
        #expect(session.currentTime == before)
    }
}
