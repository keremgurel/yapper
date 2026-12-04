import CryptoKit
import Foundation
import WebKit

/// The page hosted style blocks are drawn in, and the web view settings that
/// keep it sealed off.
///
/// Blocks are code, and a marketplace will bring code we did not write, so
/// the page gets no network at all: its script is inline (built by
/// `src/lib/style-library/native-host/build-host.ts`), a content security
/// policy in the page allows nothing to load, a content rule list blocks
/// every URL with a scheme, and the data store is not persistent.
@MainActor
enum StyleHostPage {
    /// The bundled page, or nil when the app was built without it.
    static let html: String? = AppResources
        .url(forResource: "style-host", withExtension: "html", subdirectory: "StyleHost")
        .flatMap { try? String(contentsOf: $0, encoding: .utf8) }

    /// Changes whenever the bundled page does, so renders made by an older
    /// page are never reused.
    static let fingerprint: String = {
        let digest = SHA256.hash(data: Data((html ?? "").utf8))
        return digest.prefix(8).map { String(format: "%02x", $0) }.joined()
    }()

    /// Blocks every load with a scheme: http, https, ws, file and any custom
    /// one. The page itself is loaded from a string and needs none.
    private static let ruleList = #"[{"trigger":{"url-filter":"^[a-zA-Z][a-zA-Z0-9+.-]*://"},"action":{"type":"block"}}]"#
    private static var compiled: WKContentRuleList?

    static func configuration() async throws -> WKWebViewConfiguration {
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .nonPersistent()
        configuration.suppressesIncrementalRendering = false
        configuration.mediaTypesRequiringUserActionForPlayback = []
        // The editor drives the page from the player's clock, often while the
        // window is not key or is partly covered. WebKit's default throttles a
        // page then, and a throttled page kept moving the cards' layers while
        // the frame painted earlier stayed up behind them: two card stacks.
        configuration.preferences.inactiveSchedulingPolicy = .none
        configuration.userContentController.add(try await rules())
        return configuration
    }

    private static func rules() async throws -> WKContentRuleList {
        if let compiled { return compiled }
        guard let store = WKContentRuleListStore.default() else {
            throw NativeEditorError.exportFailed("The style host could not seal its page off from the network.")
        }
        let list = try await store.compileContentRuleList(forIdentifier: "yapper-style-host-offline", encodedContentRuleList: ruleList)
        guard let list else {
            throw NativeEditorError.exportFailed("The style host could not seal its page off from the network.")
        }
        compiled = list
        return list
    }
}
