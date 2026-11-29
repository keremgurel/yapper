import Foundation

/// The backgrounds that ship with the app.
///
/// A small set to start, grouped by mood. Ids are permanent; names and
/// numbers can be tuned.
enum GradientCatalog {
    static let all: [GradientBackground] = vivid + soft + frost + dark + plain

    static func background(id: String) -> GradientBackground? {
        all.first { $0.id == id }
    }

    static func backgrounds(in mood: GradientBackground.Mood) -> [GradientBackground] {
        all.filter { $0.mood == mood }
    }

    private typealias Pool = GradientBackground.Pool

    private static let vivid: [GradientBackground] = [
        GradientBackground(id: "sunset", name: "Sunset", mood: .vivid, base: "#FF7A3D", pools: [
            Pool("#FF3D77", x: 0.12, y: 0.14), Pool("#FFC24B", x: 0.90, y: 0.22),
            Pool("#7A2BFF", x: 0.82, y: 0.92), Pool("#FF5E3A", x: 0.10, y: 0.86),
        ]),
        GradientBackground(id: "peach", name: "Peach", mood: .vivid, base: "#FFB199", pools: [
            Pool("#FF6F91", x: 0.85, y: 0.12), Pool("#FFD26F", x: 0.14, y: 0.30),
            Pool("#FF9671", x: 0.70, y: 0.78), Pool("#FFC4D6", x: 0.12, y: 0.92),
        ]),
        GradientBackground(id: "ultraviolet", name: "Ultraviolet", mood: .vivid, base: "#3B1FA8", pools: [
            Pool("#F107A3", x: 0.88, y: 0.14), Pool("#1E3CFF", x: 0.10, y: 0.26),
            Pool("#7B2FF7", x: 0.50, y: 0.60), Pool("#120A4A", x: 0.20, y: 0.96, radius: 0.7),
        ]),
        GradientBackground(id: "lagoon", name: "Lagoon", mood: .vivid, base: "#0BA5A0", pools: [
            Pool("#60EFFF", x: 0.15, y: 0.10), Pool("#0061FF", x: 0.90, y: 0.30),
            Pool("#00C897", x: 0.18, y: 0.80), Pool("#0B3C8C", x: 0.86, y: 0.94),
        ]),
        GradientBackground(id: "citrus", name: "Citrus", mood: .vivid, base: "#F9D423", pools: [
            Pool("#FF4E50", x: 0.90, y: 0.10), Pool("#9BE15D", x: 0.10, y: 0.24),
            Pool("#FC913A", x: 0.76, y: 0.72), Pool("#FFE96B", x: 0.16, y: 0.90),
        ]),
        GradientBackground(id: "candy", name: "Candy", mood: .vivid, base: "#FF8FD8", pools: [
            Pool("#8EC5FC", x: 0.14, y: 0.12), Pool("#E0C3FC", x: 0.86, y: 0.26),
            Pool("#FFD3A5", x: 0.82, y: 0.88), Pool("#FF6FB5", x: 0.14, y: 0.78),
        ]),
        GradientBackground(id: "ember", name: "Ember", mood: .vivid, base: "#D7263D", pools: [
            Pool("#FFB400", x: 0.86, y: 0.10), Pool("#F46036", x: 0.20, y: 0.30),
            Pool("#1B1B3A", x: 0.12, y: 0.94, radius: 0.72), Pool("#C5283D", x: 0.84, y: 0.74),
        ]),
        GradientBackground(id: "orchid", name: "Orchid", mood: .vivid, base: "#C471F5", pools: [
            Pool("#FA71CD", x: 0.86, y: 0.14), Pool("#7F7FD5", x: 0.12, y: 0.22),
            Pool("#91EAE4", x: 0.20, y: 0.90), Pool("#8A4FFF", x: 0.84, y: 0.86),
        ]),
    ]

    private static let soft: [GradientBackground] = [
        GradientBackground(id: "cloud", name: "Cloud", mood: .soft, base: "#EEF2F7", pools: [
            Pool("#D3E0F5", x: 0.14, y: 0.12), Pool("#F5E3E6", x: 0.88, y: 0.30),
            Pool("#DCEAFF", x: 0.80, y: 0.90), Pool("#FDFBFB", x: 0.16, y: 0.78),
        ], grain: 0.03),
        GradientBackground(id: "sand", name: "Sand", mood: .soft, base: "#EFE4D2", pools: [
            Pool("#E2C7A6", x: 0.86, y: 0.12), Pool("#F7EFE2", x: 0.14, y: 0.30),
            Pool("#D9BFA0", x: 0.18, y: 0.92), Pool("#F3E7D3", x: 0.84, y: 0.74),
        ], grain: 0.04),
        GradientBackground(id: "mint", name: "Mint", mood: .soft, base: "#DDF5EA", pools: [
            Pool("#B5E8D0", x: 0.12, y: 0.16), Pool("#C9E9F6", x: 0.88, y: 0.24),
            Pool("#F4FFF9", x: 0.24, y: 0.84), Pool("#BFE3F0", x: 0.86, y: 0.92),
        ], grain: 0.03),
        GradientBackground(id: "blush", name: "Blush", mood: .soft, base: "#FBE4E4", pools: [
            Pool("#F8C8D4", x: 0.86, y: 0.14), Pool("#FDEBD3", x: 0.14, y: 0.26),
            Pool("#EBD4F4", x: 0.18, y: 0.90), Pool("#FFD9DE", x: 0.84, y: 0.80),
        ], grain: 0.03),
        GradientBackground(id: "lilac", name: "Lilac", mood: .soft, base: "#E9E4FB", pools: [
            Pool("#CFC6F7", x: 0.14, y: 0.14), Pool("#F3D9F2", x: 0.86, y: 0.28),
            Pool("#D7E6FB", x: 0.80, y: 0.90), Pool("#F6F2FF", x: 0.18, y: 0.76),
        ], grain: 0.03),
    ]

    /// Glass: muted colour, heavier grain and a band of light across it.
    private static let frost: [GradientBackground] = [
        GradientBackground(id: "frost-ice", name: "Ice", mood: .frost, base: "#C9D6E6", pools: [
            Pool("#E8F0FA", x: 0.18, y: 0.12), Pool("#A9BDD8", x: 0.86, y: 0.30),
            Pool("#D6E2F2", x: 0.80, y: 0.88), Pool("#B7C7DD", x: 0.14, y: 0.80),
        ], bend: 0.06, grain: 0.075, sheen: 0.14),
        GradientBackground(id: "frost-rose", name: "Rose glass", mood: .frost, base: "#E3C9CF", pools: [
            Pool("#F4E3E6", x: 0.84, y: 0.12), Pool("#CFA9B6", x: 0.14, y: 0.30),
            Pool("#E9D3DA", x: 0.18, y: 0.90), Pool("#D8B5C2", x: 0.86, y: 0.78),
        ], bend: 0.06, grain: 0.075, sheen: 0.14),
        GradientBackground(id: "frost-sage", name: "Sage glass", mood: .frost, base: "#C5D3C8", pools: [
            Pool("#E1EBE2", x: 0.16, y: 0.14), Pool("#A5B9AC", x: 0.86, y: 0.26),
            Pool("#D3E0D6", x: 0.82, y: 0.90), Pool("#B4C6BA", x: 0.14, y: 0.78),
        ], bend: 0.06, grain: 0.075, sheen: 0.14),
        GradientBackground(id: "frost-smoke", name: "Smoke", mood: .frost, base: "#3A3F47", pools: [
            Pool("#565C66", x: 0.84, y: 0.12), Pool("#2A2E35", x: 0.14, y: 0.32),
            Pool("#4A505A", x: 0.20, y: 0.92, weight: 0.8), Pool("#24272D", x: 0.86, y: 0.80),
        ], bend: 0.06, grain: 0.08, sheen: 0.10),
        GradientBackground(id: "frost-dusk", name: "Dusk glass", mood: .frost, base: "#2B3350", pools: [
            Pool("#4A5580", x: 0.16, y: 0.12), Pool("#5A4A78", x: 0.86, y: 0.28, weight: 0.8),
            Pool("#232A44", x: 0.82, y: 0.90), Pool("#39446B", x: 0.14, y: 0.80, weight: 0.8),
        ], bend: 0.06, grain: 0.08, sheen: 0.10),
    ]

    private static let dark: [GradientBackground] = [
        GradientBackground(id: "midnight", name: "Midnight", mood: .dark, base: "#070B1A", pools: [
            Pool("#1B2A6B", x: 0.16, y: 0.12), Pool("#3A1C71", x: 0.88, y: 0.28, weight: 0.8),
            Pool("#12224F", x: 0.80, y: 0.90), Pool("#050814", x: 0.14, y: 0.80),
        ]),
        GradientBackground(id: "forest", name: "Forest", mood: .dark, base: "#06140F", pools: [
            Pool("#0F5132", x: 0.86, y: 0.12), Pool("#1B4332", x: 0.14, y: 0.30),
            Pool("#2D6A4F", x: 0.20, y: 0.92, weight: 0.7), Pool("#04100C", x: 0.86, y: 0.78),
        ]),
        GradientBackground(id: "wine", name: "Wine", mood: .dark, base: "#14060B", pools: [
            Pool("#5C1030", x: 0.14, y: 0.12), Pool("#7A1F3D", x: 0.88, y: 0.30, weight: 0.8),
            Pool("#3B0A1E", x: 0.82, y: 0.92), Pool("#0E0407", x: 0.14, y: 0.80),
        ]),
        GradientBackground(id: "graphite", name: "Graphite", mood: .dark, base: "#0E0F11", pools: [
            Pool("#2A2D34", x: 0.84, y: 0.10), Pool("#1A1C20", x: 0.14, y: 0.34),
            Pool("#3A3F47", x: 0.20, y: 0.94, weight: 0.6), Pool("#0A0B0D", x: 0.86, y: 0.76),
        ]),
        GradientBackground(id: "deep-sea", name: "Deep sea", mood: .dark, base: "#031421", pools: [
            Pool("#0B4F6C", x: 0.14, y: 0.14), Pool("#01BAEF", x: 0.90, y: 0.08, radius: 0.4, weight: 0.5),
            Pool("#052A3D", x: 0.84, y: 0.84), Pool("#0E6E5C", x: 0.14, y: 0.92, weight: 0.6),
        ]),
        GradientBackground(id: "northern", name: "Northern", mood: .dark, base: "#050816", pools: [
            Pool("#00C9A7", x: 0.20, y: 0.08, radius: 0.45, weight: 0.55), Pool("#845EC2", x: 0.86, y: 0.20, radius: 0.5, weight: 0.6),
            Pool("#0081CF", x: 0.84, y: 0.94, weight: 0.5), Pool("#04060F", x: 0.20, y: 0.70),
        ]),
    ]

    /// One flat colour, for a screenshot or a line of text that needs
    /// nothing behind it. No pools, no bend, and only enough grain to stop
    /// an 8-bit export banding.
    private static let plain: [GradientBackground] = [
        GradientBackground(id: "plain-black", name: "Black", mood: .plain, base: "#000000", pools: [], bend: 0, grain: 0),
        GradientBackground(id: "plain-charcoal", name: "Charcoal", mood: .plain, base: "#16181C", pools: [], bend: 0, grain: 0.012),
        GradientBackground(id: "plain-navy", name: "Navy", mood: .plain, base: "#0D1B3A", pools: [], bend: 0, grain: 0.012),
        GradientBackground(id: "plain-cream", name: "Cream", mood: .plain, base: "#F4EFE6", pools: [], bend: 0, grain: 0.012),
        GradientBackground(id: "plain-white", name: "White", mood: .plain, base: "#FFFFFF", pools: [], bend: 0, grain: 0),
    ]
}
