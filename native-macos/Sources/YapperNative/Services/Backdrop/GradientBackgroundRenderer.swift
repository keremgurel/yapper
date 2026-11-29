import CoreGraphics
import Foundation

/// The colour of a `GradientBackground` at one point of the frame.
///
/// `u` runs 0 to 1 left to right and `v` 0 to 1 top to bottom. The frame is
/// bent first, so the pools read as soft shapes rather than circles, then each
/// pool pulls the colour toward its own by how close it is.
struct GradientBackgroundShader: Sendable {
    private struct Pool: Sendable {
        let color: ShadeColor
        let x: Double
        let y: Double
        let inverseRadiusSquared: Double
        let weight: Double
    }

    private let base: ShadeColor
    private let pools: [Pool]
    private let bend: Double
    /// Width and height over the shorter side, so a pool is round on any
    /// aspect and the same background suits 9:16 and 16:9.
    private let scaleX: Double
    private let scaleY: Double
    private let sheen: Double
    let grain: Double

    init(_ background: GradientBackground, aspect: Double) {
        base = ShadeColor(hexString: background.base)
        scaleX = max(1, aspect)
        scaleY = max(1, 1 / aspect)
        bend = background.bend
        grain = background.grain
        sheen = background.sheen
        pools = background.pools.map {
            Pool(
                color: ShadeColor(hexString: $0.color),
                x: $0.x, y: $0.y,
                inverseRadiusSquared: 1 / max(0.0001, $0.radius * $0.radius),
                weight: $0.weight
            )
        }
    }

    func color(_ u: Double, _ v: Double) -> ShadeColor {
        let bentU = u + bend * sin(2 * .pi * (v * 0.9 + 0.15)) + bend * 0.5 * sin(2 * .pi * (v * 2.1 + u * 0.7))
        let bentV = v + bend * sin(2 * .pi * (u * 0.8 + 0.55)) + bend * 0.5 * cos(2 * .pi * (u * 1.9 - v * 0.6))

        // The base counts as a pool that is everywhere, faintly, so the
        // corners no pool reaches settle on it.
        var total = 0.22
        var r = base.r * total
        var g = base.g * total
        var b = base.b * total
        for pool in pools {
            let dx = (bentU - pool.x) * scaleX
            let dy = (bentV - pool.y) * scaleY
            let pull = pool.weight * exp(-(dx * dx + dy * dy) * pool.inverseRadiusSquared)
            total += pull
            r += pool.color.r * pull
            g += pool.color.g * pull
            b += pool.color.b * pull
        }
        let mixed = ShadeColor(unit: r / total, g / total, b / total)
        guard sheen > 0 else { return mixed }
        // The band runs from the bottom left to the top right, widest in the
        // middle, and only ever adds light.
        let across = (u * scaleX - v * scaleY) / (scaleX + scaleY) + 0.5
        let band = Shade.gaussian(across, centre: 0.42, width: 0.16) + 0.5 * Shade.gaussian(across, centre: 0.74, width: 0.07)
        return mixed.under(ShadeColor(unit: 1, 1, 1), alpha: sheen * band)
    }
}

/// Paints a `GradientBackground` into a bitmap once, the way
/// `BackdropPresetRenderer` paints a preset.
enum GradientBackgroundRenderer {
    private static let lock = NSLock()
    nonisolated(unsafe) private static var cache: [String: CGImage] = [:]
    nonisolated(unsafe) private static var order: [String] = []
    private static let limit = 48

    /// The longest side a background is ever painted at. Anything larger is
    /// painted at this and scaled up by whoever draws it, which a soft
    /// gradient survives. It also keeps a project file that claims a frame
    /// millions of pixels wide from asking for that much memory.
    static let longestSide = 4320

    static func image(_ background: GradientBackground, width requestedWidth: Int, height requestedHeight: Int) -> CGImage? {
        guard requestedWidth > 0, requestedHeight > 0 else { return nil }
        let scale = min(1, Double(longestSide) / Double(max(requestedWidth, requestedHeight)))
        let width = max(1, Int((Double(requestedWidth) * scale).rounded()))
        let height = max(1, Int((Double(requestedHeight) * scale).rounded()))
        let key = "\(background.id)-\(width)x\(height)"
        if let cached = cached(key) { return cached }

        let shader = GradientBackgroundShader(background, aspect: Double(width) / Double(height))
        let bytesPerRow = width * 4
        var pixels = [UInt8](repeating: 255, count: bytesPerRow * height)
        let grain = shader.grain
        pixels.withUnsafeMutableBufferPointer { buffer in
            nonisolated(unsafe) let base = buffer.baseAddress!
            DispatchQueue.concurrentPerform(iterations: height) { y in
                let v = (Double(y) + 0.5) / Double(height)
                let row = base + y * bytesPerRow
                for x in 0 ..< width {
                    let u = (Double(x) + 0.5) / Double(width)
                    let noise = (Shade.hash(x, y) - 0.5) * 2 * grain
                    let c = shader.color(u, v).adding(noise)
                    let p = row + x * 4
                    p[0] = UInt8(Shade.clamp(c.r) * 255 + 0.5)
                    p[1] = UInt8(Shade.clamp(c.g) * 255 + 0.5)
                    p[2] = UInt8(Shade.clamp(c.b) * 255 + 0.5)
                }
            }
        }

        guard
            let space = CGColorSpace(name: CGColorSpace.sRGB),
            let provider = CGDataProvider(data: Data(pixels) as CFData),
            let image = CGImage(
                width: width, height: height,
                bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: bytesPerRow,
                space: space,
                bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.noneSkipLast.rawValue),
                provider: provider, decode: nil, shouldInterpolate: true, intent: .defaultIntent
            )
        else { return nil }
        store(image, for: key)
        return image
    }

    private static func cached(_ key: String) -> CGImage? {
        lock.lock()
        defer { lock.unlock() }
        return cache[key]
    }

    private static func store(_ image: CGImage, for key: String) {
        lock.lock()
        defer { lock.unlock() }
        if cache[key] == nil { order.append(key) }
        cache[key] = image
        while order.count > limit { cache[order.removeFirst()] = nil }
    }
}
