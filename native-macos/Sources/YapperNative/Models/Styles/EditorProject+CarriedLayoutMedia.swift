import Foundation

/// What a style about to be replaced is holding, so the look that replaces it
/// can hold it too.
extension EditorProject {
    /// For each range, the media in the boxes of the styles lying wholly
    /// inside it, in the order the boxes read.
    ///
    /// Clicking another look on a styled stretch is a change of arrangement,
    /// not a request to throw away the clip that was put in it. A style that
    /// only reaches into the range keeps its side and its clip, so it has
    /// nothing to hand over.
    func layoutMedia(replacedBy ranges: [StyleRange]) -> [[UUID]] {
        ranges.map { range in
            resolvedLayoutSpans
                .filter { span in
                    span.mediaID == range.mediaID
                        && span.sourceStart >= range.source.lowerBound - 0.001
                        && span.sourceEnd <= range.source.upperBound + 0.001
                }
                .sorted { $0.sourceStart < $1.sourceStart }
                .flatMap { span in span.layers.compactMap { overlay(of: $0)?.mediaID } }
        }
    }
}
