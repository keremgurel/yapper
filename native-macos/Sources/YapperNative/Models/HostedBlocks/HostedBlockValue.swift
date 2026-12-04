import Foundation

/// One option or content value of a hosted block, as it travels to the web
/// view: a number, a piece of text or a switch. Encoded as the bare JSON
/// scalar, so the page reads it as the React entry declared it.
enum HostedBlockValue: Codable, Equatable, Hashable, Sendable {
    case number(Double)
    case text(String)
    case flag(Bool)

    init(from decoder: Decoder) throws {
        let container = try decoder.singleValueContainer()
        if let flag = try? container.decode(Bool.self) {
            self = .flag(flag)
        } else if let number = try? container.decode(Double.self) {
            self = .number(number)
        } else {
            self = .text(try container.decode(String.self))
        }
    }

    func encode(to encoder: Encoder) throws {
        var container = encoder.singleValueContainer()
        switch self {
        case let .number(value): try container.encode(value)
        case let .text(value): try container.encode(value)
        case let .flag(value): try container.encode(value)
        }
    }

    /// How the value reads back to the creator or the planner.
    var label: String {
        switch self {
        case let .number(value):
            value.rounded() == value ? String(Int(value)) : String(format: "%.2f", value)
        case let .text(value): value
        case let .flag(value): value ? "on" : "off"
        }
    }
}
