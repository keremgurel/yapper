import SwiftUI

/// A colour well for a span setting. The picker streams while it is dragged,
/// so the change is saved once it settles rather than on every step, which
/// would be one undo step and one rebuild each.
struct SpanColorWell: View {
    let color: StudioColor
    let onCommit: (StudioColor) async -> Void

    @State private var draft: StudioColor?
    @State private var pending: Task<Void, Never>?

    var body: some View {
        InspectorColorWell(color: draft ?? color, supportsOpacity: false) { picked, live in
            draft = picked
            pending?.cancel()
            pending = Task {
                if live { try? await Task.sleep(for: .milliseconds(350)) }
                guard !Task.isCancelled else { return }
                await onCommit(picked)
                draft = nil
            }
        }
        .onChange(of: color) { _, _ in if pending == nil { draft = nil } }
    }
}
