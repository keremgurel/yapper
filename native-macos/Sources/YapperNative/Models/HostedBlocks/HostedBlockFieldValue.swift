import Foundation

/// Turns a value sent as text by Chirpy or a person into what one field of a
/// hosted block allows. A value that cannot mean anything is refused with the
/// values that would work, so the planner can correct itself in one call;
/// a number out of range is clamped, the way the web validator does it.
enum HostedBlockFieldValue {
    static func coerce(_ raw: String, for field: HostedBlockField) throws -> HostedBlockValue {
        let text = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        switch field.kind {
        case .number:
            guard let number = Double(text), number.isFinite else {
                throw AppActionError("\(field.label) takes a number\(range(field)).")
            }
            return .number(Swift.min(field.max ?? number, Swift.max(field.min ?? number, number)))
        case .enum:
            let choices = field.choices ?? []
            guard let choice = choices.first(where: {
                $0.value.caseInsensitiveCompare(text) == .orderedSame || $0.label.caseInsensitiveCompare(text) == .orderedSame
            }) else {
                throw AppActionError("\(field.label) is one of: \(choices.map(\.value).joined(separator: ", ")).")
            }
            return .text(choice.value)
        case .color:
            guard StudioColor(hex: text) != nil else {
                throw AppActionError("\(field.label) takes a hex colour such as #3D63FF.")
            }
            return .text(text.hasPrefix("#") ? text : "#\(text)")
        case .boolean:
            switch text.lowercased() {
            case "true", "on", "yes", "1": return .flag(true)
            case "false", "off", "no", "0": return .flag(false)
            default: throw AppActionError("\(field.label) is on or off.")
            }
        case .text:
            let limit = field.maxLength ?? 400
            guard text.count <= limit else {
                throw AppActionError("\(field.label) fits \(limit) characters; that was \(text.count).")
            }
            return .text(raw)
        }
    }

    /// Every pair checked against the block's fields, or a refusal naming the
    /// fields that exist.
    static func coerce(
        _ pairs: [(field: String, value: String)],
        against fields: [HostedBlockField],
        what: String
    ) throws -> [String: HostedBlockValue] {
        var values: [String: HostedBlockValue] = [:]
        for pair in pairs {
            guard let field = fields.first(where: { $0.id == pair.field }) else {
                let known = fields.map(\.id).joined(separator: ", ")
                throw AppActionError("There is no \(what) called \(pair.field). It has: \(known.isEmpty ? "none" : known).")
            }
            values[field.id] = try coerce(pair.value, for: field)
        }
        return values
    }

    private static func range(_ field: HostedBlockField) -> String {
        guard let min = field.min, let max = field.max else { return "" }
        return " from \(HostedBlockValue.number(min).label) to \(HostedBlockValue.number(max).label)"
    }
}
