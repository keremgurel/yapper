import SwiftUI

/// The thin lane above the speaker's row with one bar per laid-out stretch,
/// named after its template. Click a bar to open its settings, drag its ends
/// to change when it starts and stops, drag the middle to move it.
///
/// While a bar is dragged its stretch is drawn as one bar at the draft
/// timing, even when another clip had split it in two, and is written back only
/// when the pointer comes up.
struct TimelineLayoutLane: View {
    let session: EditorSession
    let project: EditorProject
    let selectedSpanID: UUID?
    let timelineSelection: Set<TimelineSelectionItem>
    let contentWidth: Double
    let projectDuration: Double
    let rowY: Double

    @State private var draft: LayoutLaneDraft?

    var body: some View {
        ZStack(alignment: .topLeading) {
            ForEach(bars) { bar in
                TimelineLayoutBar(
                    session: session,
                    bar: bar,
                    title: title(of: bar.spanID),
                    selected: selectedSpanID == bar.spanID && timelineSelection.isEmpty,
                    contentWidth: contentWidth,
                    projectDuration: projectDuration,
                    draft: $draft
                )
            }
        }
        .offset(y: rowY)
        .onChange(of: timelineSelection) { _, picked in
            // Picking anything else on the timeline lets go of the stretch.
            if !picked.isEmpty { session.selectedLayoutSpanID = nil }
        }
    }

    private var bars: [LayoutLaneBar] {
        let all = LayoutLaneBar.bars(in: project)
        guard let draft else { return all }
        return all.filter { $0.spanID != draft.spanID }
            + [LayoutLaneBar(spanID: draft.spanID, range: draft.extent, isFirst: true, isLast: true)]
    }

    private func title(of spanID: UUID) -> String {
        project.layoutSpan(spanID)?.templateName ?? "Layout"
    }
}

/// A bar being dragged: which stretch, and where it would land.
struct LayoutLaneDraft: Equatable {
    let spanID: UUID
    var extent: ClosedRange<Double>
}
