import Foundation

/// One bar on the timeline's layout lane: a stretch of the timeline a laid-out
/// span is on screen for. Another clip placed in the middle of a span splits
/// it into two bars; only the first carries the span's start handle and only
/// the last its end.
///
/// A bar is known by its span and its place in that span's run of bars, never
/// by its timing: a bar whose identity changed while it was being dragged
/// would be rebuilt under the pointer, and the drag would never be told the
/// mouse came up.
struct LayoutLaneBar: Equatable, Identifiable, Sendable {
    let spanID: UUID
    let index: Int
    var range: ClosedRange<Double>
    var isFirst: Bool
    var isLast: Bool

    var id: String { "\(spanID.uuidString)-\(index)" }

    static func bars(in project: EditorProject) -> [LayoutLaneBar] {
        project.resolvedLayoutSpans.flatMap { span -> [LayoutLaneBar] in
            let ranges = project.timelineRanges(of: span)
            return ranges.enumerated().map { index, range in
                LayoutLaneBar(
                    spanID: span.id,
                    index: index,
                    range: range,
                    isFirst: index == 0,
                    isLast: index == ranges.count - 1
                )
            }
        }
    }
}
