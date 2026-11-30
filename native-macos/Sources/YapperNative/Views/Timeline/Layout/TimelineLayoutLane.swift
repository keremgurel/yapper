import SwiftUI

/// The styles on the timeline. Each laid-out stretch is one block that sits on
/// the take it styles: a head with the style's name and a chip for every part
/// of it, and a tinted reach down over that stretch of the take, so the two
/// read as one thing. Click the head to open its settings, drag its ends to
/// change when it starts and stops, drag the middle to move it.
///
/// While a block is dragged its stretch is drawn as one block at the draft
/// timing, even when another clip had split it in two, and is written back only
/// when the pointer comes up.
struct TimelineLayoutLane: View {
    let session: EditorSession
    let project: EditorProject
    let selectedSpanID: UUID?
    let selectedLayerID: UUID?
    let timelineSelection: Set<TimelineSelectionItem>
    let contentWidth: Double
    let projectDuration: Double
    let rowY: Double

    @State private var draft: LayoutLaneDraft?

    var body: some View {
        ZStack(alignment: .topLeading) {
            ForEach(bars) { bar in
                TimelineStyleBlockReach(
                    range: bar.range,
                    selected: selectedSpanID == bar.spanID && timelineSelection.isEmpty,
                    contentWidth: contentWidth,
                    projectDuration: projectDuration
                )
            }
            ForEach(bars) { bar in
                TimelineLayoutBar(
                    session: session,
                    bar: bar,
                    title: title(of: bar.spanID),
                    parts: parts(of: bar.spanID),
                    selected: selectedSpanID == bar.spanID && timelineSelection.isEmpty,
                    pickedLayerID: selectedLayerID,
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
        // The bar under the pointer keeps its identity and takes the whole
        // draft; the rest of its span stand aside until the drop.
        return all.compactMap { bar in
            guard bar.spanID == draft.spanID else { return bar }
            guard bar.id == draft.barID else { return nil }
            var moved = bar
            moved.range = draft.extent
            moved.isFirst = true
            moved.isLast = true
            return moved
        }
    }

    private func title(of spanID: UUID) -> String {
        project.layoutSpan(spanID)?.templateName ?? "Style"
    }

    private func parts(of spanID: UUID) -> [StyleBlockPart] {
        project.layoutSpan(spanID).map { project.styleBlockParts(of: $0) } ?? []
    }
}

/// A bar being dragged: which stretch, and where it would land.
struct LayoutLaneDraft: Equatable {
    /// The bar the drag started on, which carries the draft.
    let barID: String
    let spanID: UUID
    var extent: ClosedRange<Double>
}
