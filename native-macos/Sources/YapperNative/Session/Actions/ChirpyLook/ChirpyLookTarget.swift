import Foundation

/// A drawn block a plan placed or changed, and which step of the plan did it.
///
/// The look is applied by running the plan again with its steps rewritten,
/// so the creator's ⌘Z still takes the whole turn back in one step. That
/// needs the step behind each block, which the receipts give.
struct ChirpyLookTarget: Equatable {
    let callIndex: Int
    let overlayID: UUID

    static let actions: Set<String> = [AppActionID.styleBlockPlace.rawValue, AppActionID.styleBlockSet.rawValue,
                                       AppActionID.styleBlockCompose.rawValue]

    /// The blocks the receipts say were placed or changed, in plan order.
    static func targets(in receipts: [AppActionResult]) -> [ChirpyLookTarget] {
        receipts.enumerated().compactMap { index, receipt in
            guard actions.contains(receipt.action), receipt.status == .applied,
                  let change = receipt.changes.first(where: { $0.property == "block" }) else { return nil }
            return ChirpyLookTarget(callIndex: index, overlayID: change.targetID)
        }
    }
}

/// Rewrites a placeBlock, setBlock or composeBlock step's fields.
enum ChirpyLookCall {
    /// The step with these content and option values set, each replacing a
    /// value the step already sends for the same field.
    static func setting(
        _ call: ChirpyActionCall,
        content: [StyleBlockFieldInput] = [],
        options: [StyleBlockFieldInput] = []
    ) -> ChirpyActionCall {
        var arguments = call.arguments
        for (key, changes) in [("content", content), ("options", options)] where !changes.isEmpty {
            var fields = existing(arguments[key])
            for change in changes {
                if let index = fields.firstIndex(where: { $0.field == change.field }) {
                    fields[index] = change
                } else {
                    fields.append(change)
                }
            }
            arguments[key] = .array(fields.map { .object(["field": .string($0.field), "value": .string($0.value)]) })
        }
        return ChirpyActionCall(action: call.action, arguments: arguments)
    }

    private static func existing(_ value: ActionJSON?) -> [StyleBlockFieldInput] {
        guard case let .array(items)? = value else { return [] }
        return items.compactMap { item in
            guard case let .string(field)? = item["field"] else { return nil }
            switch item["value"] {
            case let .string(value)?: return StyleBlockFieldInput(field: field, value: value)
            case let .number(value)?: return StyleBlockFieldInput(field: field, value: String(value))
            case let .bool(value)?: return StyleBlockFieldInput(field: field, value: value ? "on" : "off")
            default: return nil
            }
        }
    }

    /// The review's content changes, each text value within its field's
    /// limit, so a fix never fails the rerun it asks for.
    static func fitted(_ changes: [StyleBlockFieldInput], to spec: HostedBlockSpec?) -> [StyleBlockFieldInput] {
        changes.map { change in
            guard let field = spec?.content.first(where: { $0.id == change.field && $0.kind == .text }) else { return change }
            return StyleBlockFieldInput(field: change.field, value: ChirpyFieldFit.shorten(change.value, to: field.maxLength ?? 400))
        }
    }

    /// The review's changes with every number setting kept between its min
    /// and max, so a fix asks for what the block can take.
    static func clamped(_ changes: [StyleBlockFieldInput], to spec: HostedBlockSpec?) -> [StyleBlockFieldInput] {
        changes.map { change in
            guard let field = spec?.options.first(where: { $0.id == change.field && $0.kind == .number }),
                  let value = Double(change.value) else { return change }
            let kept = Swift.min(Swift.max(value, field.min ?? value), field.max ?? value)
            return StyleBlockFieldInput(field: change.field, value: String(Int(kept.rounded())))
        }
    }
}
