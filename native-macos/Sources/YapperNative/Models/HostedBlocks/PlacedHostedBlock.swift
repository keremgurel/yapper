import Foundation

/// A hosted block on the timeline as Chirpy is told about it: which overlay,
/// what it shows, how it looks, and every setting it has, so "make the cards
/// gold" or "change the second step" becomes `editor.styles.setBlock`.
struct PlacedHostedBlock: Equatable {
    let overlay: ProjectOverlay
    let name: String
    let record: HostedBlockRecord
    let spec: HostedBlockSpec?
}

extension EditorProject {
    var placedHostedBlocks: [PlacedHostedBlock] {
        (overlays ?? []).compactMap { overlay in
            guard let media = media.first(where: { $0.id == overlay.mediaID }),
                  media.isHostedBlock, let record = media.hostedBlock else { return nil }
            return PlacedHostedBlock(overlay: overlay, name: media.name, record: record,
                                     spec: HostedBlockCatalog.bundled.block(record.styleID))
        }
    }
}

/// One setting of a block for Chirpy: its id, what it is called, what kind
/// of value it takes and its default, with the choices of a switch.
struct HostedBlockSettingContext: Encodable, Equatable {
    let id: String
    let label: String
    let kind: String
    let `default`: String
    let choices: [String]?

    init(_ field: HostedBlockField) {
        id = field.id
        label = field.label
        kind = field.kind.rawValue
        `default` = field.default.label
        choices = field.choices?.map(\.value)
    }
}

struct PlacedHostedBlockContext: Encodable, Equatable {
    let overlayID: String
    let styleID: String
    let name: String
    let start: Double
    let end: Double
    /// What it shows and how it looks now, only where it differs from the block's defaults.
    let content: [String: String]
    let options: [String: String]
    /// Every setting it has, colours included.
    let settings: [HostedBlockSettingContext]

    init(_ placed: PlacedHostedBlock) {
        overlayID = placed.overlay.id.uuidString
        styleID = placed.record.styleID
        name = placed.name
        start = placed.overlay.timelineStart
        end = placed.overlay.timelineStart + placed.overlay.duration
        content = placed.record.content.mapValues(\.label)
        options = placed.record.options.mapValues(\.label)
        settings = (placed.spec?.options ?? []).map(HostedBlockSettingContext.init)
    }
}
