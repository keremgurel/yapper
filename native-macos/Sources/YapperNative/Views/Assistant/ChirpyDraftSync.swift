import SwiftUI

/// Keeps Chirpy's message box and the session in step: a draft asked for
/// from outside the box (an overlay picked in the Styles tab) lands in it with
/// the caret at the end and focus in the box, and every change to the box is
/// reported back so the next pick adds to what is there. The box goes with
/// the panel, so an unsent message is kept by the session and put back when
/// the panel opens again.
struct ChirpyDraftSync: ViewModifier {
    @ObservedObject var session: EditorSession
    @Binding var draft: String
    @Binding var caret: Int
    @Binding var focusRequest: Int

    func body(content: Content) -> some View {
        content
            .onAppear(perform: restore)
            .onChange(of: session.chirpyDraftEdit) { _, _ in take() }
            .onChange(of: draft) { _, text in session.noteChirpyDraft(text) }
    }

    private func restore() {
        if session.chirpyDraftEdit != nil { return take() }
        let kept = session.chirpyDraftText
        guard draft.isEmpty, !kept.isEmpty else { return }
        draft = kept
        caret = kept.utf16.count
        focusRequest += 1
    }

    private func take() {
        guard let edit = session.chirpyDraftEdit else { return }
        session.chirpyDraftEdit = nil
        if edit.inPlace {
            caret = Self.caret(caret, from: draft, to: edit.text)
            draft = edit.text
            return
        }
        draft = edit.text
        caret = edit.text.utf16.count
        focusRequest += 1
    }

    /// Where a caret at `caret` in `old` sits once a stretch of it changes to
    /// make `new`: put where it was when before the change, moved by the
    /// change in length when after it, at the end of the change when inside.
    static func caret(_ caret: Int, from old: String, to new: String) -> Int {
        let before = Array(old.utf16), after = Array(new.utf16)
        var head = 0
        while head < min(before.count, after.count), before[head] == after[head] { head += 1 }
        var tail = 0
        while tail < min(before.count, after.count) - head,
              before[before.count - 1 - tail] == after[after.count - 1 - tail] { tail += 1 }
        if caret <= head { return caret }
        if caret >= before.count - tail { return min(after.count, caret + after.count - before.count) }
        return after.count - tail
    }
}

extension View {
    func chirpyDraftSync(
        session: EditorSession, draft: Binding<String>, caret: Binding<Int>, focusRequest: Binding<Int>
    ) -> some View {
        modifier(ChirpyDraftSync(session: session, draft: draft, caret: caret, focusRequest: focusRequest))
    }
}
