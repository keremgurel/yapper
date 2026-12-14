import Foundation

/// Where a placed block should sit on the frame, worked out from what it
/// actually draws rather than left to the planner.
///
/// Measured on a stand-in take, gpt-5.4 kept Versus at its default height on
/// the creator's face in four runs out of four, with a still and the free
/// heights in front of it. So after a block lands, the Mac reads the rows it
/// covers off the style host, compares them with the face, the captions, text
/// and the other blocks, and moves it by its height setting when it covers
/// any of them. An editor nudging a card off someone's face does not ask.
enum ChirpyBlockFit {
    /// The settings that move a block up and down, in the order looked for.
    static let heightFields = ["centerY", "top", "titleY"]
    /// The top and bottom of a vertical feed sit under the app's own buttons
    /// and caption, so a block is not moved into them.
    static let feedChrome: [ClosedRange<Double>] = [0...0.05, 0.88...1]
    /// A block covering less than this much of something is left alone: the
    /// edge of a shadow over a caption's margin is not worth a move.
    static let tolerance = 0.015
    /// Room kept between a moved block and what it was moved away from.
    static let margin = 0.01

    /// The height setting a block moves by, if it has one.
    static func heightField(of spec: HostedBlockSpec) -> HostedBlockField? {
        heightFields.lazy.compactMap { id in spec.options.first { $0.id == id && $0.kind == .number } }.first
    }

    /// How much of the frame's height the block shares with what it must not cover.
    static func overlap(_ band: ClosedRange<Double>, with occupied: [ClosedRange<Double>]) -> Double {
        ChirpyFreeSpace.merged(occupied).reduce(0) { total, range in
            total + max(0, min(band.upperBound, range.upperBound) - max(band.lowerBound, range.lowerBound))
        }
    }

    /// The block's rows from top to bottom, over every moment it was drawn at.
    static func extent(_ rows: [ClosedRange<Double>]) -> ClosedRange<Double>? {
        guard let top = rows.map(\.lowerBound).min(), let bottom = rows.map(\.upperBound).max() else { return nil }
        return top...bottom
    }

    enum Placement: Equatable {
        /// Covers nothing; left where it is.
        case clear
        /// Covers something; this height setting clears it.
        case moved(Double)
        /// Covers something, and no height it can take clears it.
        case blocked
    }

    /// What to do with a block drawn over `band`.
    static func placement(
        band: ClosedRange<Double>,
        occupied: [ClosedRange<Double>],
        field: HostedBlockField,
        current: Double,
        designHeight: Double
    ) -> Placement {
        guard overlap(band, with: occupied) > tolerance else { return .clear }
        return moved(band: band, occupied: occupied, field: field, current: current, designHeight: designHeight)
            .map(Placement.moved) ?? .blocked
    }

    /// The new value of the height setting, or nil when the block is fine
    /// where it is or there is nowhere better that it fits.
    ///
    /// - Parameters:
    ///   - band: the rows the block covers now, as fractions from the top.
    ///   - occupied: what it must not cover, the take's and other blocks'.
    ///   - current: the setting's value now, in block pixels.
    ///   - designHeight: the block frame's height in those pixels (1920 on 9:16).
    static func moved(
        band: ClosedRange<Double>,
        occupied: [ClosedRange<Double>],
        field: HostedBlockField,
        current: Double,
        designHeight: Double
    ) -> Double? {
        guard overlap(band, with: occupied) > tolerance else { return nil }
        let height = band.upperBound - band.lowerBound
        let centre = (band.lowerBound + band.upperBound) / 2
        let lower = field.min ?? -Double.infinity, upper = field.max ?? Double.infinity
        func distance(_ room: ClosedRange<Double>) -> Double { abs((room.lowerBound + room.upperBound) / 2 - centre) }
        let rooms: [ClosedRange<Double>] = ChirpyFreeSpace.bands(occupied: occupied + feedChrome, minimum: height + 2 * margin)
        let candidates = rooms.sorted { distance($0) < distance($1) }
        for room in candidates {
            // As little movement as fits: to the near edge of the room, with margin.
            let target = min(max(centre, room.lowerBound + height / 2 + margin), room.upperBound - height / 2 - margin)
            let wanted = current + (target - centre) * designHeight
            let value = min(max(wanted, lower), upper).rounded()
            let landed = band.lowerBound + (value - current) / designHeight
            let landedBand = landed...(landed + height)
            if overlap(landedBand, with: occupied) <= tolerance { return value }
        }
        return nil
    }
}
