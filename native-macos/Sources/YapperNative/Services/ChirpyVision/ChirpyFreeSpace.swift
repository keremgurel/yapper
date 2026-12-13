import CoreGraphics
import Foundation

/// Which heights of a still are free for a block: not on a face, a caption,
/// a text card or a block already there. A block's height setting is one
/// number (its centre or top), so the answer is a set of horizontal bands,
/// as fractions of the frame from the top.
enum ChirpyFreeSpace {
    /// Room kept around a face, as a fraction of the frame's height.
    static let facePadding = 0.04
    /// A band thinner than this cannot hold a block.
    static let minimumBand = 0.08

    static func bands(occupied: [ClosedRange<Double>], minimum: Double = minimumBand) -> [ClosedRange<Double>] {
        var free: [ClosedRange<Double>] = []
        var cursor = 0.0
        for range in merged(occupied) {
            if range.lowerBound - cursor >= minimum { free.append(cursor...range.lowerBound) }
            cursor = max(cursor, range.upperBound)
        }
        if 1 - cursor >= minimum { free.append(cursor...1) }
        return free
    }

    /// Overlapping ranges joined, inside the frame, top first.
    static func merged(_ ranges: [ClosedRange<Double>]) -> [ClosedRange<Double>] {
        ranges
            .map { max(0, $0.lowerBound)...min(1, $0.upperBound) }
            .filter { $0.upperBound > $0.lowerBound }
            .sorted { $0.lowerBound < $1.lowerBound }
            .reduce(into: [ClosedRange<Double>]()) { result, range in
                if let last = result.last, range.lowerBound <= last.upperBound {
                    result[result.count - 1] = last.lowerBound...max(last.upperBound, range.upperBound)
                } else {
                    result.append(range)
                }
            }
    }

    /// A face with room around it.
    static func band(face: CGRect) -> ClosedRange<Double> {
        (Double(face.minY) - facePadding)...(Double(face.maxY) + facePadding)
    }

    /// The rows of an image where anything is drawn with real opacity, as
    /// bands. Used for the blocks already on screen, read off the style
    /// host's transparent capture.
    static func drawnRows(in image: CGImage, alphaThreshold: UInt8 = 40) -> [ClosedRange<Double>] {
        let width = image.width, height = image.height
        guard width > 0, height > 0,
              let context = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: width * 4,
                                      space: CGColorSpaceCreateDeviceRGB(),
                                      bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue),
              let data = context.data else { return [] }
        context.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
        let bytes = data.bindMemory(to: UInt8.self, capacity: width * height * 4)
        var bands: [ClosedRange<Double>] = []
        var start: Int?
        // Every fourth pixel across is plenty to find a card.
        for row in 0..<height {
            var drawn = false
            var x = 0
            while x < width {
                if bytes[(row * width + x) * 4 + 3] >= alphaThreshold { drawn = true; break }
                x += 4
            }
            // The bitmap's first row is the top of the picture.
            if drawn, start == nil { start = row }
            if !drawn, let first = start {
                bands.append(Double(first) / Double(height)...Double(row) / Double(height))
                start = nil
            }
        }
        if let first = start { bands.append(Double(first) / Double(height)...1) }
        return bands
    }
}
