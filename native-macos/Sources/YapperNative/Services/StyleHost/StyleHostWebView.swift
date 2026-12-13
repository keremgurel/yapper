import AppKit
import WebKit

/// A transparent web view with the style host page in it, which draws the
/// frame it was last given. Frames sent before the page has loaded wait, and
/// only the latest is kept, so a playing preview never queues up behind a
/// slow first load.
@MainActor
final class StyleHostWebView: NSView, WKNavigationDelegate {
    private(set) var webView: WKWebView?
    private var isLoaded = false
    private var pending: StyleHostFrame?
    private var drawn: StyleHostFrame?
    /// Written blocks the loaded page has defined, by module hash.
    private var defined: Set<String> = []
    private var loadWaiters: [CheckedContinuation<Void, Error>] = []
    private var loadError: Error?

    override init(frame: NSRect) {
        super.init(frame: frame)
        wantsLayer = true
        layer?.backgroundColor = .clear
        Task { await self.load() }
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { fatalError("init(coder:) is not used") }

    /// The page is drawn on, so clicks go to the editor's own handles below.
    override func hitTest(_ point: NSPoint) -> NSView? { nil }

    /// Draws a frame as soon as the page can.
    func show(_ frame: StyleHostFrame) {
        guard isLoaded, let webView else {
            pending = frame
            return
        }
        guard frame != drawn else { return }
        drawn = frame
        webView.evaluateJavaScript(script(for: frame), completionHandler: nil)
    }

    private func script(for frame: StyleHostFrame) -> String {
        let sources = frame.sources(skipping: defined)
        guard !sources.isEmpty else { return frame.script }
        defined.formUnion(sources.map(\.hash))
        return frame.script(defining: sources)
    }

    /// Draws a frame and returns once the page has committed it.
    func draw(_ frame: StyleHostFrame) async throws {
        try await loaded()
        guard let webView else { return }
        drawn = frame
        let result = try await webView.evaluateJavaScript(script(for: frame))
        guard (result as? Bool) == true || (result as? NSNumber)?.boolValue == true else {
            throw NativeEditorError.exportFailed("The style host page did not draw the block.")
        }
    }

    func loaded() async throws {
        if isLoaded { return }
        if let loadError { throw loadError }
        try await withCheckedThrowingContinuation { loadWaiters.append($0) }
    }

    private func load() async {
        do {
            guard let html = StyleHostPage.html else {
                throw NativeEditorError.exportFailed("This build has no style host page.")
            }
            let view = WKWebView(frame: bounds, configuration: try await StyleHostPage.configuration())
            view.setValue(false, forKey: "drawsBackground")
            view.autoresizingMask = [.width, .height]
            view.navigationDelegate = self
            addSubview(view)
            webView = view
            view.loadHTMLString(html, baseURL: nil)
        } catch {
            finishLoading(error)
        }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        isLoaded = true
        finishLoading(nil)
        if let pending {
            self.pending = nil
            show(pending)
        }
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        finishLoading(error)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        finishLoading(error)
    }

    /// The page never leaves itself: no links, no redirects.
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction) async -> WKNavigationActionPolicy {
        action.request.url?.scheme == "about" ? .allow : .cancel
    }

    private func finishLoading(_ error: Error?) {
        loadError = error
        let waiters = loadWaiters
        loadWaiters = []
        for waiter in waiters {
            if let error { waiter.resume(throwing: error) } else { waiter.resume() }
        }
    }
}
