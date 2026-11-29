import Foundation

/// One bar on the timeline's layout lane: a stretch of the timeline a laid-out
/// span is on screen for. Another clip placed in the middle of a span splits
/// it into two bars; only the first carries the span's start handle and only
/// the last its end.
struct LayoutLaneBar: Equatable, Identifiable, Sendable {
    let spanID: UUID
    let range: ClosedRange<Double>
    let isFirst: Bool
    let isLast: Bool

    var id: String { "\(spanID.uuidString)-\(range.lowerBound)" }

    static func bars(in project: EditorProject) -> [LayoutLaneBar] {
        project.resolvedLayoutSpans.flatMap { span -> [LayoutLaneBar] in
            let ranges = project.timelineRanges(of: span)
            return ranges.enumerated().map { index, range in
                LayoutLaneBar(
                    spanID: span.id,
                    range: range,
                    isFirst: index == 0,
                    isLast: index == ranges.count - 1
                )
            }
        }
    }
}
