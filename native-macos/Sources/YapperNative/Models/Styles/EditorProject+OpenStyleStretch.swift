import Foundation

/// Where a look goes when it is clicked with no style under the playhead.
extension EditorProject {
    /// The shortest stretch a look is started on. Under this the playhead is
    /// taken to be at the end of the free stretch, not at the start of one.
    static let shortestOpenStyle = 1.0

    /// From the playhead to the next style, or to the end of the video.
    ///
    /// The playhead says where a look starts and its block's edges on the
    /// timeline say the rest, so there is nothing to choose before clicking.
    /// With the playhead at the start of an unstyled video this is the whole
    /// video. When what is left after the playhead is too short to be meant,
    /// the look takes the whole free stretch the playhead is in. `nil` when
    /// that stretch is too short as well.
    func openStyleStretch(from time: Double) -> ClosedRange<Double>? {
        let total = duration
        guard total > 0 else { return nil }
        let playhead = min(max(0, time), total)
        let extents = resolvedLayoutSpans.compactMap(timelineExtent(of:))
        let floor = extents.map(\.upperBound).filter { $0 <= playhead + 0.001 }.max() ?? 0
        let ceiling = extents.map(\.lowerBound).filter { $0 >= playhead - 0.001 }.min() ?? total
        guard ceiling - floor >= 0.5 else { return nil }
        let start = ceiling - playhead >= Self.shortestOpenStyle ? max(floor, playhead) : floor
        return start ... ceiling
    }
}
