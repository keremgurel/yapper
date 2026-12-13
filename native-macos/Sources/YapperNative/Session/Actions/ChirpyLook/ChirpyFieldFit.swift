import Foundation

/// Makes a step's text fit the block's fields before it runs.
///
/// The Mac refuses a field past its maxLength, and a plan that pasted a whole
/// sentence into a 40 character field used to fail the turn with nothing
/// placed. Now the field is cut at a word, the block lands, and the look tells
/// the review which fields were cut so it can rewrite them properly.
enum ChirpyFieldFit {
    /// Small words a cut line should not end on.
    private static let dangling: Set<String> = ["a", "an", "and", "the", "to", "of", "or", "but", "for", "with", "in", "on", "at", "my", "your", "that", "is", "was", "so", "if", "as", "by", "from", "about", "this", "it"]

    /// The text within `limit` characters: list lines lose their details
    /// after a bar first, then words from the longest line; one line is cut
    /// at a clause or a word and never ends on a dangling small word.
    static func shorten(_ text: String, to limit: Int) -> String {
        guard text.count > limit, limit > 0 else { return text }
        var lines = text.split(separator: "\n", omittingEmptySubsequences: false).map(String.init)
        guard lines.count > 1 else { return line(text, to: limit) }
        func total() -> Int { lines.reduce(0) { $0 + $1.count } + lines.count - 1 }
        while total() > limit, let index = lines.indices.filter({ lines[$0].contains("|") })
            .max(by: { lines[$0].count < lines[$1].count }) {
            lines[index] = lines[index].split(separator: "|").first.map { $0.trimmingCharacters(in: .whitespaces) } ?? ""
        }
        while total() > limit, let index = lines.indices.max(by: { lines[$0].count < lines[$1].count }) {
            let words = lines[index].split(separator: " ")
            if words.count > 1 {
                lines[index] = trimmed(words.dropLast().joined(separator: " "))
            } else if lines.count > 1 {
                lines.remove(at: index)
            } else {
                break
            }
        }
        let joined = lines.joined(separator: "\n")
        return joined.count <= limit ? joined : String(joined.prefix(limit))
    }

    private static func line(_ text: String, to limit: Int) -> String {
        let head = String(text.prefix(limit + 1))
        // A clause that ends inside the limit and keeps at least half of it.
        if let clause = head.dropLast().lastIndex(where: { ".!?;:,".contains($0) }),
           head.distance(from: head.startIndex, to: clause) >= limit / 2 {
            return trimmed(String(head[..<clause]))
        }
        var words = head.split(separator: " ")
        if head.count > limit, words.count > 1 { words.removeLast() }
        let cut = trimmed(words.joined(separator: " "))
        return cut.isEmpty || cut.count > limit ? String(text.prefix(limit)) : cut
    }

    private static func trimmed(_ text: String) -> String {
        var words = text.trimmingCharacters(in: .whitespaces.union(.punctuationCharacters).subtracting(CharacterSet(charactersIn: "%$€£?!")))
            .split(separator: " ").map(String.init)
        while words.count > 1, let last = words.last, dangling.contains(last.lowercased()) { words.removeLast() }
        return words.joined(separator: " ").trimmingCharacters(in: CharacterSet(charactersIn: ",;:-– "))
    }

    /// The step with each content value over its field's limit shortened, and
    /// the ids of the fields that were.
    static func fitting(_ call: ChirpyActionCall, spec: HostedBlockSpec?) -> (call: ChirpyActionCall, cut: [String]) {
        guard let spec, case let .array(items)? = call.arguments["content"] else { return (call, []) }
        var cut: [String] = []
        let fitted: [ActionJSON] = items.map { item in
            guard case let .string(id)? = item["field"], case let .string(value)? = item["value"],
                  let field = spec.content.first(where: { $0.id == id }), field.kind == .text else { return item }
            let limit = field.maxLength ?? 400
            guard value.count > limit else { return item }
            cut.append(id)
            return .object(["field": .string(id), "value": .string(shorten(value, to: limit))])
        }
        guard !cut.isEmpty else { return (call, []) }
        var arguments = call.arguments
        arguments["content"] = .array(fitted)
        return (ChirpyActionCall(action: call.action, arguments: arguments), cut)
    }
}

extension EditorSession {
    /// The plan with every block step's text fitted to its fields, and which
    /// fields of which step were cut.
    func fitFieldLengths(_ calls: [ChirpyActionCall]) -> (calls: [ChirpyActionCall], cut: [Int: [String]]) {
        var cut: [Int: [String]] = [:]
        let fitted = calls.enumerated().map { index, call in
            let result = ChirpyFieldFit.fitting(call, spec: blockSpec(for: call))
            if !result.cut.isEmpty { cut[index] = result.cut }
            return result.call
        }
        return (fitted, cut)
    }

    /// "I shortened Big first word's hook to fit." for text cut to fit that
    /// no review reworded.
    func cutNotes(_ cut: [Int: [String]], calls: [ChirpyActionCall]) -> [String] {
        cut.keys.sorted().compactMap { index in
            guard index < calls.count, let spec = blockSpec(for: calls[index]), let ids = cut[index] else { return nil }
            let labels = ids.compactMap { id in spec.content.first { $0.id == id }?.label.lowercased() }
            return "I shortened \(spec.name)’s \(labels.joined(separator: " and ")) to fit."
        }
    }

    /// The fields a block step writes to: the library block it places, or
    /// the placed block it changes.
    private func blockSpec(for call: ChirpyActionCall) -> HostedBlockSpec? {
        switch call.action {
        case AppActionID.styleBlockPlace.rawValue:
            guard case let .string(id)? = call.arguments["styleID"] else { return nil }
            let catalog = HostedBlockCatalog.bundled
            return catalog.block(id) ?? catalog.blocks.first { $0.shortID == id }
        case AppActionID.styleBlockSet.rawValue:
            guard case let .string(id)? = call.arguments["overlayID"] else { return nil }
            return project.placedHostedBlocks.first { $0.overlay.id.uuidString.caseInsensitiveCompare(id) == .orderedSame }?.spec
        default:
            return nil
        }
    }
}
