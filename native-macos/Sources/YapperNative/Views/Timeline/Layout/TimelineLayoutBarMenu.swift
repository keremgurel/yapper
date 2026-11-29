import SwiftUI

/// Right-click on a layout bar: another template for the same stretch, a
/// backdrop preset, or the full frame back. Colours and images need a picker,
/// so they stay in the Styles tab.
struct TimelineLayoutBarMenu: View {
    let session: EditorSession
    let spanID: UUID

    var body: some View {
        let current = session.project.layoutSpan(spanID)
        Button("Open settings") {
            session.selectLayoutSpan(spanID, near: startTime)
        }
        Menu("Template") {
            ForEach(StyleTemplateCatalog.bundled.templates, id: \.id) { plan in
                Button {
                    Task { await session.replaceLayoutTemplate(spanID, with: plan.id) }
                } label: {
                    if plan.id == current?.templateID {
                        Label(plan.name, systemImage: "checkmark")
                    } else {
                        Text(plan.name)
                    }
                }
            }
        }
        Menu("Background") {
            Button("Project backdrop") { background(.project) }
            Button("Dotted grid") { background(.grid) }
            Button("Blurred take") { background(.blurredTake) }
        }
        Divider()
        Button("Use the full frame", role: .destructive) {
            Task { await session.removeSpan(spanID) }
        }
    }

    private var startTime: Double {
        session.project.layoutSpan(spanID).flatMap(session.project.timelineExtent(of:))?.lowerBound ?? 0
    }

    private func background(_ kind: StyleBackgroundKind) {
        Task { await session.changeSpanBackground(spanID, kind) }
    }
}
