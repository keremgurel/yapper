import Foundation

/// Where a layout bar lands when one of its ends, or the whole of it, is
/// dragged along the timeline.
///
/// With a transcript the ends snap to words: a start lands where a word
/// begins and an end where one finishes, so a split never cuts in halfway
/// through a word. Holding Option drags freely, as it does everywhere else on
/// the timeline.
enum LayoutLaneDrag {
    enum Handle: Equatable, Sendable {
        case start
        case end
        case move
    }

    struct Result: Equatable, Sendable {
        let extent: ClosedRange<Double>
        /// The word edge the drag snapped to, for the guide line.
        let snappedTime: Double?
    }

    /// Shorter than this and the action refuses it, so the drag stops here.
    static let minimumLength = 0.5

    static func drag(
        _ handle: Handle,
        from extent: ClosedRange<Double>,
        by delta: Double,
        duration: Double,
        words: [TimelineCueWord],
        snaps: Bool
    ) -> Result {
        let words = snaps ? words : []
        switch handle {
        case .start:
            let latest = extent.upperBound - minimumLength
            let proposed = clamp(extent.lowerBound + delta, 0, latest)
            let snapped = nearest(to: proposed, in: words.map(\.time).filter { $0 >= 0 && $0 <= latest })
            return Result(extent: (snapped ?? proposed) ... extent.upperBound, snappedTime: snapped)
        case .end:
            let earliest = extent.lowerBound + minimumLength
            let proposed = clamp(extent.upperBound + delta, earliest, duration)
            let snapped = nearest(to: proposed, in: words.map(\.end).filter { $0 >= earliest && $0 <= duration })
            return Result(extent: extent.lowerBound ... (snapped ?? proposed), snappedTime: snapped)
        case .move:
            let length = extent.upperBound - extent.lowerBound
            let latest = max(0, duration - length)
            let proposed = clamp(extent.lowerBound + delta, 0, latest)
            // Either end may be the one that lands on a word.
            let byStart = words.map { (start: $0.time, edge: $0.time) }
            let byEnd = words.map { (start: $0.end - length, edge: $0.end) }
            let best = (byStart + byEnd)
                .filter { $0.start >= 0 && $0.start <= latest }
                .min { abs($0.start - proposed) < abs($1.start - proposed) }
            let start = best?.start ?? proposed
            return Result(extent: start ... start + length, snappedTime: best?.edge)
        }
    }

    private static func nearest(to value: Double, in candidates: [Double]) -> Double? {
        candidates.min { abs($0 - value) < abs($1 - value) }
    }

    private static func clamp(_ value: Double, _ low: Double, _ high: Double) -> Double {
        min(max(value, low), max(low, high))
    }
}
