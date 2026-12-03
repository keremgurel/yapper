import Foundation

/// A look with some of its switches set. See `StyleChoicePlan`.
extension StyleTemplatePlan {
    /// Each switch at the value the look comes with.
    var defaultSettings: [String: String] {
        Dictionary(uniqueKeysWithValues: (options ?? []).map { ($0.id, $0.default) })
    }

    /// `asked` over the defaults, or why it cannot be: a switch this look
    /// does not have, or a value the switch does not take.
    func settings(_ asked: [String: String]) throws -> [String: String] {
        var settings = defaultSettings
        for (option, value) in asked {
            guard let choice = options?.first(where: { $0.id == option }) else {
                let known = (options ?? []).map(\.id)
                throw AppActionError(known.isEmpty
                    ? "\(name) has no settings to change."
                    : "\(name) has no setting called \(option). It has: \(known.joined(separator: ", ")).")
            }
            guard choice.choices.contains(where: { $0.value == value }) else {
                let values = choice.choices.map(\.value).joined(separator: ", ")
                throw AppActionError("\(choice.label) on \(name) takes one of: \(values).")
            }
            settings[option] = value
        }
        return settings
    }

    /// The look drawn with `settings`. The catalog has every combination;
    /// should one be missing, the one sharing the most values stands in.
    func with(settings: [String: String]) -> StyleTemplatePlan {
        let full = defaultSettings.merging(settings) { _, asked in asked }
        guard full != defaultSettings, let variants, !variants.isEmpty else { return self }
        let matches = { (variant: StyleVariantPlan) in full.filter { variant.values[$0.key] == $0.value }.count }
        guard let best = variants.max(by: { matches($0) < matches($1) }) else { return self }
        return StyleTemplatePlan(
            id: id, name: name, summary: summary, category: category,
            layout: best.layout, backdrop: best.backdrop, captions: best.captions,
            unsupported: unsupported, options: options, variants: variants
        )
    }

    /// The settings that differ from the look's own, in a fixed order, for
    /// a cache key or a status line.
    func settingsKey(_ settings: [String: String]) -> String {
        (options ?? []).compactMap { option in
            guard let value = settings[option.id], value != option.default else { return nil }
            return "\(option.id)=\(value)"
        }
        .joined(separator: ",")
    }
}

extension StyleApplyInput {
    /// The look with the settings it comes with.
    init(templateID: String, at: TimelineAnchorInput?, until: TimelineAnchorInput?, topMediaID: UUID?) {
        self.init(templateID: templateID, at: at, until: until, topMediaID: topMediaID, settings: nil)
    }
}
