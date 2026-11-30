import Foundation

/// One thing a styled stretch puts on screen, as the timeline's style block
/// lists it: you, each box with what it holds, and what fills the rest.
///
/// The block is the one place on the timeline that says what a style is made
/// of, so an empty box is a part too. It is the part still waiting for
/// something.
struct StyleBlockPart: Equatable, Identifiable, Sendable {
    enum Kind: Equatable, Sendable {
        case you
        case picture(mediaID: UUID?)
        case color(StudioColor)
        case empty
        case background(LayoutSpanBackground)
    }

    let id: String
    /// The box this part is, for picking it. `nil` for you and the background.
    let layerID: UUID?
    let kind: Kind
    let title: String

    var isEmpty: Bool { kind == .empty }
}

extension EditorProject {
    /// What a span is made of, in the order it reads: you, the boxes as they
    /// were added, then the background when the span has its own.
    func styleBlockParts(of span: LayoutSpan) -> [StyleBlockPart] {
        var parts = [StyleBlockPart(id: "you", layerID: nil, kind: .you, title: "You")]
        for layer in span.layers {
            switch layer.content {
            case .empty:
                parts.append(StyleBlockPart(id: layer.id.uuidString, layerID: layer.id, kind: .empty, title: "Add picture"))
            case let .color(color):
                parts.append(StyleBlockPart(id: layer.id.uuidString, layerID: layer.id, kind: .color(color), title: "Colour"))
            case .media:
                let mediaID = overlay(of: layer)?.mediaID
                let name = media.first { $0.id == mediaID }?.name ?? "Picture"
                parts.append(StyleBlockPart(
                    id: layer.id.uuidString, layerID: layer.id, kind: .picture(mediaID: mediaID), title: name
                ))
            }
        }
        if let background = span.background {
            parts.append(StyleBlockPart(
                id: "background", layerID: nil, kind: .background(background), title: styleBlockTitle(of: background)
            ))
        }
        return parts
    }

    /// A background in a word or two, short enough for a chip.
    private func styleBlockTitle(of background: LayoutSpanBackground) -> String {
        switch background.kind {
        case .grid: "Grid"
        case .color: "Colour behind"
        case .blurredTake: "Blurred take"
        case .gradient: background.gradient?.name ?? "Gradient"
        case .image: background.mediaID.flatMap { id in media.first { $0.id == id }?.name } ?? "Picture behind"
        }
    }
}
