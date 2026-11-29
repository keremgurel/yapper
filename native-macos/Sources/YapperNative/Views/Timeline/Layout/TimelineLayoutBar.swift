import SwiftUI

/// One bar on the layout lane. See `TimelineLayoutLane`.
struct TimelineLayoutBar: View {
    let session: EditorSession
    let bar: LayoutLaneBar
    let title: String
    let selected: Bool
    let contentWidth: Double
    let projectDuration: Double
    @Binding var draft: LayoutLaneDraft?

    @State private var origin: ClosedRange<Double>?
    @State private var activeHandle: LayoutLaneDrag.Handle?
    @State private var words: [TimelineCueWord] = []

    static let height = 22.0

    var body: some View {
        let startX = x(bar.range.lowerBound)
        let width = max(2, x(bar.range.upperBound) - startX)
        RoundedRectangle(cornerRadius: StudioRadius.control, style: .continuous)
            .fill(Color(red: 0.27, green: 0.22, blue: 0.40).opacity(0.92))
            .overlay(alignment: .leading) {
                HStack(spacing: 5) {
                    StudioGlyph(.splitPane, size: 12)
                    Text(title).lineLimit(1)
                }
                .font(.studioCaptionStrong)
                .foregroundStyle(Color.white.opacity(0.95))
                .padding(.horizontal, selected ? 11 : 7)
            }
            .overlay {
                RoundedRectangle(cornerRadius: StudioRadius.control, style: .continuous)
                    .stroke(
                        selected ? Color.yapperOrange.opacity(0.92) : Color.white.opacity(0.22),
                        lineWidth: selected ? 1.15 : 0.7
                    )
            }
            .contentShape(Rectangle())
            .onTapGesture(coordinateSpace: .named(TimelineContent.coordinateSpaceName)) { point in
                focusTimelineForKeyboardCommands()
                let time = time(atX: point.x)
                session.selectLayoutSpan(bar.spanID, near: min(max(time, bar.range.lowerBound), bar.range.upperBound - 0.01))
            }
            .contextMenu { TimelineLayoutBarMenu(session: session, spanID: bar.spanID) }
            .frame(width: width, height: Self.height)
            .clipped()
            .gesture(dragGesture(.move))
            .overlay(alignment: .leading) {
                if selected, bar.isFirst { handle(.start, cellWidth: width) }
            }
            .overlay(alignment: .trailing) {
                if selected, bar.isLast { handle(.end, cellWidth: width) }
            }
            .help("\(title). Click for its settings, drag to move it.")
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("Layout: \(title)")
            .offset(x: startX)
    }

    private func handle(_ handle: LayoutLaneDrag.Handle, cellWidth: CGFloat) -> some View {
        let edgeTime = handle == .start ? bar.range.lowerBound : bar.range.upperBound
        return TimelineTrimHandle(
            edge: handle == .start ? .leading : .trailing,
            cellWidth: cellWidth,
            height: Self.height - 2,
            isActive: activeHandle == handle,
            readout: activeHandle == handle ? formatTimelineTrimTime(edgeTime) : nil
        )
        .highPriorityGesture(dragGesture(handle))
        .help(handle == .start ? "Change when this layout starts" : "Change when it ends")
    }

    private func dragGesture(_ handle: LayoutLaneDrag.Handle) -> some Gesture {
        DragGesture(
            minimumDistance: handle == .move ? 2 : TimelineTrimHitArea.minimumDragDistance,
            coordinateSpace: .named(TimelineContent.coordinateSpaceName)
        )
        .onChanged { value in
            if handle == .move, activeHandle != nil, activeHandle != .move { return }
            if origin == nil {
                guard let span = session.project.layoutSpan(bar.spanID),
                      let extent = session.project.timelineExtent(of: span)
                else { return }
                origin = extent
                activeHandle = handle
                words = TimelineCue.words(in: session.project)
                session.selectedLayoutSpanID = bar.spanID
            }
            guard let origin else { return }
            let delta = TimelineTrimGeometry.timeDelta(
                for: value.location.x - value.startLocation.x,
                contentWidth: contentWidth,
                projectDuration: projectDuration
            )
            let result = LayoutLaneDrag.drag(
                handle, from: origin, by: delta, duration: projectDuration, words: words,
                snaps: session.isTimelineSnappingEnabled && !isTimelineSnapTemporarilyBypassed
            )
            draft = LayoutLaneDraft(barID: bar.id, spanID: bar.spanID, extent: result.extent)
            session.setActiveTimelineSnap(result.snappedTime.map {
                TimelineSnapMatch(time: $0, kind: .word, distancePixels: 0)
            })
        }
        .onEnded { _ in
            let landed = draft
            let start = origin
            origin = nil
            activeHandle = nil
            words = []
            session.setActiveTimelineSnap(nil)
            guard let landed, let start, landed.extent != start else {
                draft = nil
                return
            }
            Task { @MainActor in
                await session.retimeSpan(landed.spanID, from: landed.extent.lowerBound, to: landed.extent.upperBound)
                draft = nil
            }
        }
    }

    private func x(_ time: Double) -> Double {
        contentWidth * time / max(0.001, projectDuration)
    }

    private func time(atX x: Double) -> Double {
        projectDuration * x / max(1, contentWidth)
    }
}
