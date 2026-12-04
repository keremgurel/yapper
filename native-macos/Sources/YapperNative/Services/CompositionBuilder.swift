@preconcurrency import AVFoundation
import AppKit
import CoreGraphics
import Foundation
import QuartzCore

struct BuiltComposition: @unchecked Sendable {
    let asset: AVMutableComposition
    let videoComposition: AVMutableVideoComposition?
    let playbackVideoComposition: AVMutableVideoComposition?
    let audioMix: AVAudioMix?
    let renderSize: CGSize
    let hasRenderedAudio: Bool

    @MainActor var playerItem: AVPlayerItem {
        let item = AVPlayerItem(asset: asset)
        // Core Animation tools are valid for export, but AVPlayerItem rejects
        // them with an Objective-C exception. The SwiftUI canvas renders text
        // and overlays live, while this clean composition handles crop/rotation.
        item.videoComposition = playbackVideoComposition
        item.audioMix = audioMix
        item.audioTimePitchAlgorithm = .spectral
        item.preferredForwardBufferDuration = 0
        return item
    }
}

/// One clip of the main track, and where it sits in the finished frame.
///
/// Carries what it takes to work the transform out again at any moment rather
/// than only the one it starts at, because a keyed clip is a different picture
/// every frame: see `FramingKey`.
private struct MainSegment {
    let range: CMTimeRange
    /// The whole clip, for its keys and where it starts in its own media.
    let clip: TimelineClip
    let naturalSize: CGSize
    let preferredTransform: CGAffineTransform
    let renderSize: CGSize
    /// The layout spans on this clip's take. While one is on screen the
    /// footage covers its camera region and is cut to it. See `LayoutSpan`.
    var spans: [LayoutSpan] = []
    /// Set when this stretch of the timeline is a picture rather than footage.
    /// The video track holds an empty range across it, and the compositor draws
    /// this instead, exactly as it already does for an image overlay.
    var still: CIImage?

    var isKeyed: Bool { VideoFramingTrack.isKeyed(clip) }

    /// The span on screen at one moment of the finished video, if any.
    func span(atTimeline time: Double) -> LayoutSpan? {
        guard !spans.isEmpty else { return nil }
        let source = clip.sourceTime(atOffset: max(0, time - range.start.seconds))
        return spans.first { $0.contains(mediaID: clip.mediaID, source: source) }
    }

    /// Where the camera may draw while `span` is on screen: the take's box.
    func cameraRect(for span: LayoutSpan?) -> CGRect? {
        span?.take.rect(in: renderSize)
    }

    /// Where the picture sits at one moment of the finished video.
    func transform(atTimeline time: Double) -> CGAffineTransform {
        transform(atTimeline: time, span: span(atTimeline: time))
    }

    /// The same, inside a span already looked up: placed in the take's box
    /// the way any layout box places what it holds, in place of the clip's
    /// own framing.
    func transform(atTimeline time: Double, span: LayoutSpan?) -> CGAffineTransform {
        if let span {
            let oriented = CGRect(origin: .zero, size: naturalSize).applying(preferredTransform)
            let width = abs(oriented.width), height = abs(oriented.height)
            guard width > 0, height > 0 else { return preferredTransform }
            let placed = LayoutPlacement.place(span.take, mediaAspect: width / height, in: renderSize)
            let scale = placed.drawn.width / width
            return preferredTransform
                .concatenating(CGAffineTransform(translationX: -oriented.minX - width / 2, y: -oriented.minY - height / 2))
                .concatenating(CGAffineTransform(scaleX: scale, y: scale))
                .concatenating(CGAffineTransform(translationX: placed.drawn.midX, y: placed.drawn.midY))
        }
        let intoClip = max(0, time - range.start.seconds)
        let framing = VideoFramingTrack.framing(
            of: clip,
            atSource: clip.sourceTime(atOffset: intoClip)
        )
        return CompositionBuilder.fittedTransform(
            naturalSize: naturalSize,
            preferredTransform: preferredTransform,
            renderSize: renderSize,
            framing: framing
        )
    }

    /// What it is framed at throughout, for a clip that does not move.
    var transform: CGAffineTransform { transform(atTimeline: range.start.seconds) }

    /// The moments this clip's framing changes direction, in timeline seconds.
    var keyframeTimes: [Double] {
        VideoFramingTrack.sampleTimes(of: clip).map {
            range.start.seconds + clip.timelineOffset(forSource: $0)
        }
    }
}

/// A moving cutaway: everything needed to place it at any second of its life.
struct OverlayMotion {
    let overlay: ProjectOverlay
    let naturalSize: CGSize
    let preferredTransform: CGAffineTransform
    let crop: OverlayCrop
    let renderSize: CGSize
    let mediaAspect: Double

    /// Where the card sits at one moment of the finished video.
    func transform(atTimeline time: Double) -> CGAffineTransform {
        let box = OverlayKeyTrack.box(of: overlay, atTimeline: time)
        let crop = OverlayKeyTrack.crop(of: overlay, at: time - overlay.timelineStart)
        let frame = OverlayFrame.fitted(
            CGRect(
                x: box.x * renderSize.width,
                y: box.y * renderSize.height,
                width: box.width * renderSize.width,
                height: box.height * renderSize.height
            ),
            mediaAspect: OverlayFrame.shownAspect(mediaAspect: mediaAspect, crop: crop)
        )
        return CompositionBuilder.overlayTransform(
            naturalSize: naturalSize,
            preferredTransform: preferredTransform,
            crop: crop,
            box: frame,
            rotation: overlay.resolvedRotation
        )
    }

    func cropRect(atTimeline time: Double) -> CGRect {
        let crop = OverlayKeyTrack.crop(of: overlay, at: time - overlay.timelineStart)
        let oriented = CGRect(origin: .zero, size: naturalSize).applying(preferredTransform)
        return CGRect(x: crop.x * abs(oriented.width), y: crop.y * abs(oriented.height),
                      width: crop.width * abs(oriented.width), height: crop.height * abs(oriented.height))
    }

    /// The moments this cutaway changes direction, in timeline seconds.
    var keyframeTimes: [Double] {
        OverlayKeyTrack.keys(of: overlay).map { overlay.timelineStart + $0.at }
    }
}

/// A row of overlays and the transform each of them is drawn with. Lanes are
/// ordered back to front, so a later lane covers an earlier one.
///
/// A lane holds whatever the creator stacked there, which may be cutaways,
/// stills, or both. The two are drawn from different places and share
/// everything else: a still is already decoded and needs no track, a cutaway is
/// a frame of one.
private struct OverlayLane {
    /// `nil` when nothing on this lane is a video, which needs no track and
    /// does not count against how many the decoder will run at once.
    let track: AVMutableCompositionTrack?
    let overlays: [ProjectOverlay]
    let transforms: [UUID: CGAffineTransform]
    /// What it takes to work an overlay's transform out again at any moment,
    /// for the ones that move. Empty for a lane where nothing is keyed, which
    /// builds exactly the composition it always did.
    var motion: [UUID: OverlayMotion] = [:]
    /// The part of each overlay's own picture that survives, in the source's
    /// pixels. It is applied before the transform, so it is the crop expressed
    /// where the crop was drawn: on the media itself.
    let cropRects: [UUID: CGRect]
    /// The stills on this lane, decoded once. Empty unless the project has a
    /// cut-out in it; see `addOverlayLanes`.
    var stills: [UUID: CIImage] = [:]
    /// How each still is rounded and shadowed. Cutaways are not cards.
    var cards: [UUID: OverlayCardStyle] = [:]
}

/// What a composition is being built for, which decides how much of it there is
/// to build.
///
/// The two differ by the Core Animation pass that draws the captions, the text
/// and the image overlays into the frame. An export needs it. The player cannot
/// use it at all: `AVPlayerItem` rejects an animation tool, which is why the
/// canvas draws those things itself, live, in SwiftUI.
///
/// So the preview was building a text layer per caption and throwing every one
/// of them away. On a real project that was 288 of them, and measured in the
/// running app it was over a second of the wait after every single edit.
enum CompositionPurpose {
    case preview
    case export

    var needsVisualLayers: Bool { self == .export }
}

enum CompositionBuilder {
    static let timeScale: CMTimeScale = 600

    /// Seconds to a time on the composition's clock, rounded to the nearest
    /// tick rather than down to the one below.
    ///
    /// `CMTime(seconds:preferredTimescale:)` truncates, and these seconds have
    /// usually been a CMTime already: 121396/600 comes back as 202.326666…,
    /// which multiplied out is 121395.99999… and truncates to 121395. One tick
    /// short of the composition, which is all it takes for AVFoundation to
    /// refuse the whole video composition as leaving an instant uncovered.
    static func tick(_ seconds: Double) -> CMTime {
        CMTime(
            value: CMTimeValue((seconds * Double(timeScale)).rounded()),
            timescale: timeScale
        )
    }

    static func build(
        project: EditorProject,
        for purpose: CompositionPurpose = .export,
        maximumRenderDimension: Double? = nil,
        animationTimeOffset: Double = 0
    ) async throws -> BuiltComposition {
        guard !project.clips.isEmpty else { throw NativeEditorError.emptyTimeline }

        let composition = AVMutableComposition()
        guard let compositionVideo = composition.addMutableTrack(
            withMediaType: .video,
            preferredTrackID: kCMPersistentTrackID_Invalid
        ) else {
            throw NativeEditorError.cannotCreateTrack("video")
        }
        let compositionAudio = composition.addMutableTrack(
            withMediaType: .audio,
            preferredTrackID: kCMPersistentTrackID_Invalid
        )

        // The frame comes from the footage, never from a library background
        // that happens to be first. See `frameSettingClip`.
        let firstMedia = try media(for: project.frameSettingClip ?? project.clips[0], in: project)
        var renderSize = renderSize(
            sourceWidth: firstMedia.width,
            sourceHeight: firstMedia.height,
            aspectRatio: project.selectedAspectRatio
        )
        if let maximumRenderDimension, maximumRenderDimension.isFinite, maximumRenderDimension >= 240 {
            let scale = min(1, maximumRenderDimension / max(renderSize.width, renderSize.height))
            renderSize = CGSize(width: max(2, floor(renderSize.width * scale / 2) * 2),
                                height: max(2, floor(renderSize.height * scale / 2) * 2))
        }
        let layoutSpans = project.resolvedLayoutSpans
        var cursor = CMTime.zero
        var segments: [MainSegment] = []
        var maximumFrameRate: Float = 30
        var sourceCache: [UUID: LoadedSource] = [:]

        for clip in project.clips {
            let media = try media(for: clip, in: project)

            if media.isImage {
                // A still has no track to insert, so the video track is given an
                // empty stretch to keep the timeline advancing and the picture is
                // handed to the compositor for that range. Its length is whatever
                // the clip was given: there is no source to run out of.
                let duration = CMTime(seconds: clip.duration, preferredTimescale: timeScale)
                // A library background is painted at the size being rendered,
                // so it fills any aspect and never depends on its file.
                let painted = media.backgroundID
                    .flatMap(GradientCatalog.background(id:))
                    .flatMap { GradientBackgroundRenderer.image($0, width: Int(renderSize.width), height: Int(renderSize.height)) }
                    .map { CIImage(cgImage: $0) }
                guard duration > .zero, let image = painted ?? CIImage(contentsOf: media.url), !image.extent.isEmpty else {
                    continue
                }
                let segmentRange = CMTimeRange(start: cursor, duration: duration)
                // Real samples under the still, so the track lasts as long as
                // the picture does. See `BlankVideoFiller`.
                if let filler = await BlankVideoFiller.shared.track(),
                   (try? compositionVideo.insertTimeRange(
                       CMTimeRange(start: .zero, duration: filler.duration), of: filler.track, at: cursor
                   )) != nil {
                    compositionVideo.scaleTimeRange(
                        CMTimeRange(start: cursor, duration: filler.duration), toDuration: duration
                    )
                } else {
                    compositionVideo.insertEmptyTimeRange(segmentRange)
                }
                compositionAudio?.insertEmptyTimeRange(segmentRange)
                segments.append(
                    MainSegment(
                        range: segmentRange,
                        clip: clip,
                        naturalSize: image.extent.size,
                        preferredTransform: .identity,
                        renderSize: renderSize,
                        spans: layoutSpans.filter { $0.mediaID == clip.mediaID },
                        still: image
                    )
                )
                cursor = cursor + duration
                continue
            }

            let source: LoadedSource
            if let cached = sourceCache[media.id] {
                source = cached
            } else {
                let loaded = try await CompositionSourceCache.shared.source(for: media)
                if loaded.frameRate.isFinite, loaded.frameRate > 0 {
                    maximumFrameRate = max(maximumFrameRate, min(120, loaded.frameRate))
                }
                sourceCache[media.id] = loaded
                source = loaded
            }
            let sourceRange = CMTimeRange(
                start: CMTime(seconds: clip.sourceStart, preferredTimescale: timeScale),
                duration: tick(clip.sourceDuration)
            )
            try compositionVideo.insertTimeRange(sourceRange, of: source.video, at: cursor)

            let insertedRange = CMTimeRange(start: cursor, duration: sourceRange.duration)
            let segmentRange = CMTimeRange(start: cursor, duration: tick(clip.duration))
            segments.append(
                MainSegment(
                    range: segmentRange,
                    clip: clip,
                    naturalSize: source.videoSize,
                    preferredTransform: source.videoTransform,
                    renderSize: renderSize,
                    spans: layoutSpans.filter { $0.mediaID == clip.mediaID }
                )
            )

            if let compositionAudio {
                if
                    !project.isVideoTrackMuted, clip.audioDetached != true,
                    let sourceAudio = source.audio,
                    let availableRange = source.audioTimeRange
                {
                    let intersection = CMTimeRangeGetIntersection(
                        sourceRange,
                        otherRange: availableRange
                    )
                    if intersection.duration > .zero {
                        let offset = intersection.start - sourceRange.start
                        if offset > .zero {
                            compositionAudio.insertEmptyTimeRange(CMTimeRange(start: cursor, duration: offset))
                        }
                        try compositionAudio.insertTimeRange(
                            intersection,
                            of: sourceAudio,
                            at: cursor + offset
                        )
                        let tail = sourceRange.duration - offset - intersection.duration
                        if tail > .zero {
                            compositionAudio.insertEmptyTimeRange(CMTimeRange(start: cursor + offset + intersection.duration, duration: tail))
                        }
                    } else {
                        compositionAudio.insertEmptyTimeRange(insertedRange)
                    }
                } else {
                    compositionAudio.insertEmptyTimeRange(insertedRange)
                }
            }
            if clip.resolvedPlaybackRate != 1 {
                compositionVideo.scaleTimeRange(insertedRange, toDuration: segmentRange.duration)
                compositionAudio?.scaleTimeRange(insertedRange, toDuration: segmentRange.duration)
            }
            cursor = cursor + segmentRange.duration
        }

        let overlays = project.overlays ?? []
        let cutsOutTheSpeaker = project.cutsOutTheSpeaker
        let composited = project.compositedOverlayIDs
        let lanes = try await addOverlayLanes(
            overlays,
            project: project,
            to: composition,
            renderSize: renderSize,
            compositionDuration: cursor.seconds,
            compositedStills: composited,
            sourceCache: &sourceCache
        )
        let filter = project.resolvedVisualFilter
        let usesCustomCompositor = project.needsStudioCompositor
        let backdrop = project.resolvedBackdrop.ciColor
        let backdropImage = project.backdropPreset
            .flatMap {
                BackdropPresetRenderer.image($0, width: Int(renderSize.width), height: Int(renderSize.height),
                                             colors: project.backdropPresetColors)
            }
            .map { CIImage(cgImage: $0) }
        let backdropSpans = OverlayBackdropSpans.make(
            overlays,
            isMainTrackHidden: project.isVideoTrackHidden,
            renderSize: renderSize,
            media: project.media
        )
        let spanPaints = LayoutSpanPaints.make(project, renderSize: renderSize)
        let instructions = instructions(
            segments: segments,
            lanes: lanes,
            mainTrack: compositionVideo,
            isMainTrackHidden: project.isVideoTrackHidden,
            filter: filter,
            duration: cursor.seconds,
            exactEnd: cursor,
            usesCustomCompositor: usesCustomCompositor,
            matteQuality: .accurate,
            backdrop: backdrop,
            backdropImage: backdropImage,
            backdropSpans: backdropSpans,
            layoutBoundaries: project.layoutSpanBoundaries,
            spanPaints: spanPaints
        )

        // Stated, not inferred: see CompositionColorSpace. Taken from the take
        // the timeline opens on, so a cutaway joining the composition is
        // converted into that instead of moving it.
        let outputColor = await CompositionColorSpace.tags(
            of: sourceCache[project.clips[0].mediaID]?.video
        )

        let videoComposition = AVMutableVideoComposition()
        CompositionColorSpace.apply(outputColor, to: videoComposition)
        videoComposition.renderSize = renderSize
        videoComposition.frameDuration = CMTime(
            value: 1,
            timescale: CMTimeScale(maximumFrameRate.rounded())
        )
        // A graded project, or one with the speaker cut out of it, is
        // composited by hand: neither a colour pass nor a mask is something
        // layer instructions can express. A project with neither stays on
        // AVFoundation's own compositor.
        if usesCustomCompositor {
            videoComposition.customVideoCompositorClass = StudioVideoCompositor.self
        }
        videoComposition.instructions = instructions

        // The preview renders at the export's size on purpose. Rendering it
        // smaller looks like an obvious saving and is not: the source decodes at
        // full size whichever frame it lands in, so a smaller frame only adds a
        // resample. Measured on 4K footage, pulling frames through a correctly
        // scaled 1080p preview ran at 130 fps against 185 fps at full size.
        let playbackVideoComposition = AVMutableVideoComposition()
        CompositionColorSpace.apply(outputColor, to: playbackVideoComposition)
        playbackVideoComposition.renderSize = videoComposition.renderSize
        playbackVideoComposition.frameDuration = videoComposition.frameDuration
        if usesCustomCompositor {
            playbackVideoComposition.customVideoCompositorClass = StudioVideoCompositor.self
        }
        // The player gets its own instructions only when there is a cut-out to
        // make, because that is the only thing the two disagree about and
        // working the boundaries out twice is not free. Everything else, down
        // to the grade, is identical, so the same instructions serve both.
        playbackVideoComposition.instructions = (cutsOutTheSpeaker || project.removesAnyBackground)
            ? self.instructions(
                segments: segments,
                lanes: lanes,
                mainTrack: compositionVideo,
                isMainTrackHidden: project.isVideoTrackHidden,
                filter: filter,
                duration: cursor.seconds,
                exactEnd: cursor,
                usesCustomCompositor: usesCustomCompositor,
                matteQuality: .fast,
                backdrop: backdrop,
                backdropImage: backdropImage,
                backdropSpans: backdropSpans,
                layoutBoundaries: project.layoutSpanBoundaries,
                spanPaints: spanPaints
            )
            : instructions
        if purpose.needsVisualLayers {
            try applyVisualLayers(
                overlays.filter { !composited.contains($0.id) },
                textLayers: project.textLayers ?? [],
                captions: project.captionCues,
                project: project,
                renderSize: renderSize,
                duration: cursor.seconds,
                timeOffset: usesCustomCompositor ? animationTimeOffset : 0,
                to: videoComposition
            )
        }

        let mainTrackHasAudio = compositionAudio?.segments.contains { !$0.isEmpty } == true
        if let compositionAudio, !mainTrackHasAudio {
            composition.removeTrack(compositionAudio)
        }
        let audioMix = try await addAudioLayers(
            (project.audioLayers ?? []).filter { MediaAvailability.isRequired($0, in: project) },
            to: composition,
            compositionDuration: cursor,
            mainTrack: mainTrackHasAudio ? compositionAudio : nil,
            mainVolume: project.resolvedVideoTrackVolume
        )
        let hasRenderedAudio = composition.tracks(withMediaType: .audio).contains { track in
            track.segments.contains { !$0.isEmpty }
        }

        return BuiltComposition(
            asset: composition,
            videoComposition: videoComposition,
            playbackVideoComposition: playbackVideoComposition,
            audioMix: audioMix,
            renderSize: renderSize,
            hasRenderedAudio: hasRenderedAudio
        )
    }

    private static func track(
        _ trackID: CMPersistentTrackID,
        mainTrack: AVMutableCompositionTrack,
        lanes: [OverlayLane]
    ) -> AVMutableCompositionTrack {
        lanes.compactMap(\.track).first { $0.trackID == trackID } ?? mainTrack
    }

    /// Lays the overlays out into lanes the compositor can draw back to front.
    ///
    /// Videos go onto a track each, because a second picture playing at the
    /// same time as the speaker is a second track by definition. Stills are
    /// normally left out and burned in afterwards by `applyVisualLayers`, which
    /// is cheaper and does not spend a track on something that never moves.
    ///
    /// - Parameter compositedStills: the stills to bring in here instead,
    ///   because they have to sit under something the compositor draws. See
    ///   `EditorProject.compositedOverlayIDs`, which decides which those are.
    ///
    /// Overlay audio is deliberately left out. A cutaway is a picture over the
    /// speaker's own voice, and mixing a second dialogue track under it without
    /// being asked would be a surprise, not a feature.
    private static func addOverlayLanes(
        _ overlays: [ProjectOverlay],
        project: EditorProject,
        to composition: AVMutableComposition,
        renderSize: CGSize,
        compositionDuration: Double,
        compositedStills: Set<UUID>,
        sourceCache: inout [UUID: LoadedSource]
    ) async throws -> [OverlayLane] {
        let drawn = overlays.filter { overlay in
            guard
                overlay.isVisible,
                let media = project.media.first(where: { $0.id == overlay.mediaID })
            else { return false }
            // A scene is never composited: it has no pixels to hand the
            // compositor, and Core Animation paints it on at the end whatever
            // lane it sits on. See `EditorProject.compositedOverlayIDs`.
            return !media.isImage || (media.isPicture && compositedStills.contains(overlay.id))
        }
        guard !drawn.isEmpty, compositionDuration > 0 else { return [] }

        var lanes: [OverlayLane] = []
        for lane in OverlayCompositionPlan.lanes(for: drawn) {
            let media = lane.compactMap { overlay in
                project.media.first { $0.id == overlay.mediaID }
            }
            // A lane of nothing but stills needs no track, and asking for one
            // would spend a decoder on a picture that never moves.
            var track: AVMutableCompositionTrack?
            if media.contains(where: { !$0.isImage }) {
                guard let created = composition.addMutableTrack(
                    withMediaType: .video,
                    preferredTrackID: kCMPersistentTrackID_Invalid
                ) else {
                    throw NativeEditorError.cannotCreateTrack("overlay video")
                }
                track = created
            }

            var placed: [ProjectOverlay] = []
            var transforms: [UUID: CGAffineTransform] = [:]
            var motion: [UUID: OverlayMotion] = [:]
            var cropRects: [UUID: CGRect] = [:]
            var stills: [UUID: CIImage] = [:]
            var cards: [UUID: OverlayCardStyle] = [:]
            for overlay in lane {
                guard let media = project.media.first(where: { $0.id == overlay.mediaID }) else {
                    continue
                }

                let start = max(0, overlay.timelineStart)
                let naturalSize: CGSize
                let preferredTransform: CGAffineTransform
                let duration: Double

                if media.isImage {
                    guard
                        media.isPicture,
                        let image = CIImage(contentsOf: media.url),
                        !image.extent.isEmpty
                    else { continue }
                    // A still has no source to run out of, so it lasts as long
                    // as it was given or as long as there is timeline left.
                    duration = min(overlay.duration, max(0, compositionDuration - start))
                    guard duration > OverlayCompositionPlan.epsilon else { continue }
                    naturalSize = image.extent.size
                    preferredTransform = .identity
                    stills[overlay.id] = image
                    if OverlayFrame.drawsAsCard(overlay) {
                        cards[overlay.id] = .standard(
                            cornerRadius: OverlayFrame.cornerRadius(of: overlay, in: renderSize)
                        )
                    }
                } else {
                    guard let track else { continue }
                    let source: LoadedSource
                    if let cached = sourceCache[media.id] {
                        source = cached
                    } else {
                        source = try await CompositionSourceCache.shared.source(for: media)
                        sourceCache[media.id] = source
                    }

                    let available = min(
                        max(0, source.duration - max(0, overlay.sourceStart)) / overlay.resolvedPlaybackRate,
                        max(0, compositionDuration - start)
                    )
                    duration = min(overlay.duration, available)
                    guard duration > OverlayCompositionPlan.epsilon else { continue }
                    // A clip in a rounded layout box is rounded like the take.
                    if let radius = overlay.cornerRadius, radius > 0, OverlayFrame.drawsAsCard(overlay) {
                        cards[overlay.id] = .standard(cornerRadius: OverlayFrame.cornerRadius(of: overlay, in: renderSize))
                    }

                    try track.insertTimeRange(
                        CMTimeRange(
                            start: CMTime(
                                seconds: max(0, overlay.sourceStart),
                                preferredTimescale: timeScale
                            ),
                            duration: CMTime(seconds: duration * overlay.resolvedPlaybackRate, preferredTimescale: timeScale)
                        ),
                        of: source.video,
                        at: CMTime(seconds: start, preferredTimescale: timeScale)
                    )
                    if overlay.resolvedPlaybackRate != 1 {
                        track.scaleTimeRange(CMTimeRange(start: tick(start), duration: tick(duration * overlay.resolvedPlaybackRate)), toDuration: tick(duration))
                    }
                    naturalSize = source.videoSize
                    preferredTransform = source.videoTransform
                }

                var clamped = overlay
                clamped.timelineStart = start
                clamped.duration = duration
                placed.append(clamped)
                let box = OverlayFrame.fitted(
                    OverlayFrame.box(overlay, in: renderSize),
                    mediaAspect: OverlayFrame.shownAspect(
                        mediaAspect: aspect(of: media),
                        crop: overlay.resolvedCrop
                    )
                )
                let crop = overlay.resolvedCrop
                if !crop.isFull {
                    let oriented = CGRect(origin: .zero, size: naturalSize)
                        .applying(preferredTransform)
                    let orientedSize = CGSize(
                        width: abs(oriented.width),
                        height: abs(oriented.height)
                    )
                    cropRects[overlay.id] = CGRect(
                        x: crop.x * orientedSize.width,
                        y: crop.y * orientedSize.height,
                        width: crop.width * orientedSize.width,
                        height: crop.height * orientedSize.height
                    )
                }
                transforms[overlay.id] = overlayTransform(
                    naturalSize: naturalSize,
                    preferredTransform: preferredTransform,
                    crop: overlay.resolvedCrop,
                    box: box,
                    rotation: overlay.resolvedRotation
                )
                if OverlayKeyTrack.isKeyed(overlay) {
                    motion[overlay.id] = OverlayMotion(
                        overlay: overlay,
                        naturalSize: naturalSize,
                        preferredTransform: preferredTransform,
                        crop: overlay.resolvedCrop,
                        renderSize: renderSize,
                        mediaAspect: aspect(of: media)
                    )
                }
            }
            if !placed.isEmpty {
                lanes.append(
                    OverlayLane(
                        track: track,
                        overlays: placed,
                        transforms: transforms,
                        motion: motion,
                        cropRects: cropRects,
                        stills: stills,
                        cards: cards
                    )
                )
            }
        }
        return lanes
    }

    /// One instruction per stretch of time where the picture is unchanged: a
    /// cut on the main track, or a cutaway arriving or leaving, starts a new
    /// one. Within an instruction the front-most layer comes first, so the
    /// cutaway lanes are listed before the speaker.
    /// - Parameters:
    ///   - usesCustomCompositor: whether the editor composites this project
    ///     itself. AVFoundation's own compositor can place and ramp layers, and
    ///     that is all, so a graded project or one with a cut-out in it has to
    ///     be drawn by hand.
    ///   - matteQuality: how carefully any cut-out is made, which is the one
    ///     thing the preview and the export disagree about.
    private static func instructions(
        segments: [MainSegment],
        lanes: [OverlayLane],
        mainTrack: AVMutableCompositionTrack,
        isMainTrackHidden: Bool,
        filter: VisualFilter,
        duration: Double,
        exactEnd: CMTime? = nil,
        usesCustomCompositor: Bool,
        matteQuality: MatteQuality,
        backdrop: CIColor,
        backdropImage: CIImage? = nil,
        backdropSpans: [OverlayBackdropSpan] = [],
        layoutBoundaries: [Double] = [],
        spanPaints: [UUID: LayoutSpanPaint] = [:]
    ) -> [any AVVideoCompositionInstructionProtocol] {
        var keyframes: [Double] = segments.flatMap(\.keyframeTimes)
        keyframes += lanes.flatMap { $0.motion.values.flatMap(\.keyframeTimes) }
        keyframes += backdropSpans.flatMap(\.boundaries).filter { $0 > 0 && $0 < duration }
        keyframes += layoutBoundaries.filter { $0 > 0 && $0 < duration }
        let boundaries = OverlayCompositionPlan.boundaries(
            clipEnds: segments.map(\.range.end.seconds),
            overlays: lanes.flatMap(\.overlays),
            duration: duration,
            keyframes: keyframes
        )
        guard boundaries.count > 1 else { return [] }

        let matrix = filter.colorMatrix
        var instructions: [any AVVideoCompositionInstructionProtocol] = []
        for (index, start) in boundaries.dropLast().enumerated() {
            let end = boundaries[index + 1]
            let midpoint = (start + end) / 2
            guard let segment = segments.first(where: {
                midpoint >= $0.range.start.seconds && midpoint <= $0.range.end.seconds
            }) ?? segments.last else { continue }

            // The last instruction ends on the composition's own time, not on a
            // reconstruction of it. Rounding a boundary to the nearest tick can
            // land half a tick past the end, and an instruction reaching beyond
            // the composition is refused just as flatly as one falling short.
            let isLast = index == boundaries.count - 2
            let timeRange = CMTimeRange(
                start: tick(start),
                end: isLast ? (exactEnd ?? tick(end)) : tick(end)
            )

            // Front to back: the cutaways on top of the speaker.
            var placements: [StudioCompositionInstruction.Layer] = []
            /// Where the speaker's cut-out goes, once it is known that one is
            /// wanted: directly in front of the front-most overlay asking to
            /// sit behind them.
            ///
            /// An overlay on a lower lane that did not ask ends up behind the
            /// cut-out too, because there is only one speaker to be in front
            /// of and the stack has one order. Lifting the overlay above the
            /// one asking to hide is how a creator says otherwise.
            var matteIndex: Int?
            /// Where each overlay went, so a layout's pictures can be moved
            /// behind its take.
            var overlayPlacements: [UUID: Int] = [:]
            for lane in lanes.reversed() {
                guard
                    let overlay = OverlayCompositionPlan.overlay(in: lane.overlays, from: start, to: end),
                    let transform = lane.transforms[overlay.id]
                else { continue }
                let source: StudioCompositionInstruction.Layer.Source
                if let still = lane.stills[overlay.id] {
                    source = .still(still)
                } else if let track = lane.track {
                    source = .track(track.trackID)
                } else {
                    continue
                }
                if overlay.isBehindSpeaker, matteIndex == nil {
                    matteIndex = placements.count
                }
                overlayPlacements[overlay.id] = placements.count
                // A keyed overlay is given both ends of this stretch, exactly
                // as the main track is, so a card that slides in or grows is
                // the same mechanism as a punch-in rather than a second one.
                let motion = lane.motion[overlay.id]
                let from = motion?.transform(atTimeline: start) ?? transform
                let to = motion?.transform(atTimeline: end)
                placements.append(
                    .init(
                        source: source,
                        transform: from,
                        endTransform: to == from ? nil : to,
                        cropRect: lane.cropRects[overlay.id],
                        overlayMotion: usesCustomCompositor ? motion : nil,
                        opacity: 1,
                        card: lane.cards[overlay.id],
                        cardRotation: overlay.resolvedRotation
                    )
                )
            }
            // A keyed clip moves across this instruction, so it is given both
            // ends and whichever compositor is running interpolates between
            // them. Every key is a boundary, so the move inside one instruction
            // is always a straight line.
            // A span holds the camera still in its region, keys or not; it is
            // looked up at the middle, since both ends touch its neighbours.
            let layout: LayoutSpan? = segment.span(atTimeline: midpoint)
            let cameraClip: CGRect? = segment.cameraRect(for: layout)
            let cameraRadius: CGFloat = layout.map { CGFloat($0.take.cornerRadius) * segment.renderSize.width } ?? 0
            let moves = segment.isKeyed && layout == nil
            let mainStart: CGAffineTransform = moves || layout != nil
                ? segment.transform(atTimeline: start, span: layout)
                : segment.transform
            let mainEnd: CGAffineTransform? = moves ? segment.transform(atTimeline: end, span: nil) : nil
            // What sits behind the cards, in front of the speaker: the frame
            // frosted or a preset, easing in with the card. See
            // `OverlayBackdrop`.
            if let span = OverlayBackdropSpans.active(in: backdropSpans, from: start, to: end) {
                let fade = start < span.fade.start + span.fade.duration ? span.fade : nil
                switch span.fill {
                case .frosted:
                    placements.append(
                        .init(
                            source: segment.still.map { .still($0) } ?? .track(mainTrack.trackID),
                            transform: mainStart,
                            endTransform: mainEnd == mainStart ? nil : mainEnd,
                            frost: true,
                            fade: fade
                        )
                    )
                case let .still(image):
                    placements.append(.init(source: .still(image), transform: .identity, fade: fade))
                }
            }
            let paint = layout.flatMap { spanPaints[$0.id] }
            // Colour boxes in front of the speaker.
            if let colors = paint?.colorsInFront {
                placements.append(.init(source: .still(colors), transform: .identity))
            }
            placements.append(
                .init(
                    source: segment.still.map { .still($0) }
                        ?? .track(mainTrack.trackID),
                    transform: mainStart,
                    endTransform: mainEnd == mainStart ? nil : mainEnd,
                    cropRect: nil,
                    opacity: isMainTrackHidden ? 0 : 1,
                    // The clip with its background thrown away: one copy, cut
                    // out, with the backdrop showing through what is gone.
                    matte: segment.clip.removesBackground,
                    retouch: segment.clip.resolvedRetouch,
                    clip: cameraClip,
                    clipRadius: cameraRadius
                )
            )
            // Behind the speaker: the layout's pictures that asked to be,
            // its colour boxes, then its own background over the project
            // backdrop.
            if let layout {
                let behind = Set(layout.layers.filter(\.isBehindTake).compactMap(\.overlayID))
                let moving = overlayPlacements.filter { behind.contains($0.key) }.map(\.value).sorted()
                let moved = moving.map { placements[$0] }
                for index in moving.reversed() {
                    placements.remove(at: index)
                    if let current = matteIndex, index < current { matteIndex = current - 1 }
                }
                placements.append(contentsOf: moved)
            }
            if let paint {
                if let colors = paint.colorsBehind {
                    placements.append(.init(source: .still(colors), transform: .identity))
                }
                switch paint.background {
                case .frosted:
                    placements.append(
                        .init(
                            source: segment.still.map { .still($0) } ?? .track(mainTrack.trackID),
                            transform: segment.transform(atTimeline: start, span: nil),
                            frost: true
                        )
                    )
                case let .still(image):
                    placements.append(.init(source: .still(image), transform: .identity))
                case nil:
                    break
                }
            }
            // The speaker again, cut out, over the overlays that asked to sit
            // behind them. The same transform as the copy underneath, or a
            // punch-in would move the picture and leave the cut-out behind.
            if let matteIndex, !isMainTrackHidden {
                placements.insert(
                    .init(
                        source: .track(mainTrack.trackID),
                        transform: mainStart,
                        endTransform: mainEnd == mainStart ? nil : mainEnd,
                        cropRect: nil,
                        opacity: 1,
                        matte: true,
                        // Retouched to match the copy underneath. This is the
                        // copy anyone actually sees, so leaving it off here
                        // would make the slider look broken.
                        retouch: segment.clip.resolvedRetouch,
                        clip: cameraClip,
                        clipRadius: cameraRadius
                    ),
                    at: matteIndex
                )
            }
            // A card the speaker breaks out of: the cut-out again, on top of
            // everything, from the top of the frame down to the card's bottom,
            // so only what reaches past the card's edge shows outside it.
            if layout?.popOut == true, let card = cameraClip, !isMainTrackHidden {
                placements.insert(
                    .init(
                        source: .track(mainTrack.trackID),
                        transform: mainStart,
                        opacity: 1,
                        matte: true,
                        retouch: segment.clip.resolvedRetouch,
                        clip: CGRect(x: 0, y: 0, width: segment.renderSize.width, height: card.maxY)
                    ),
                    at: 0
                )
            }

            if !usesCustomCompositor {
                let instruction = AVMutableVideoCompositionInstruction()
                instruction.timeRange = timeRange
                instruction.layerInstructions = placements.map { placement in
                    // Stills never reach here: they force the editor's own
                    // compositor, and this branch is the other one.
                    let layer = AVMutableVideoCompositionLayerInstruction(
                        assetTrack: track(
                            placement.trackID ?? mainTrack.trackID,
                            mainTrack: mainTrack,
                            lanes: lanes
                        )
                    )
                    if let endTransform = placement.endTransform {
                        layer.setTransformRamp(
                            fromStart: placement.transform,
                            toEnd: endTransform,
                            timeRange: timeRange
                        )
                    } else {
                        layer.setTransform(placement.transform, at: timeRange.start)
                    }
                    if let cropRect = placement.cropRect {
                        layer.setCropRectangle(cropRect, at: timeRange.start)
                    }
                    if placement.opacity < 1 {
                        layer.setOpacity(placement.opacity, at: timeRange.start)
                    }
                    return layer
                }
                instructions.append(instruction)
            } else {
                instructions.append(
                    StudioCompositionInstruction(
                        timeRange: timeRange,
                        layers: placements,
                        colorMatrix: matrix,
                        matteQuality: matteQuality,
                        backdrop: backdrop,
                        backdropImage: backdropImage
                    )
                )
            }
        }
        return instructions
    }

    /// - Parameters:
    ///   - mainTrack: the speaker's own audio, which has a fader of its own.
    ///   - mainVolume: what that fader is set to. Only given input parameters
    ///     when it is set to something, so a project nobody has touched builds
    ///     exactly the composition it always did.
    private static func addAudioLayers(
        _ layers: [ProjectAudioLayer],
        to composition: AVMutableComposition,
        compositionDuration: CMTime,
        mainTrack: AVMutableCompositionTrack? = nil,
        mainVolume: Double = 1
    ) async throws -> AVAudioMix? {
        guard compositionDuration > .zero else { return nil }
        var parameters: [AVMutableAudioMixInputParameters] = []

        if let mainTrack {
            let input = AVMutableAudioMixInputParameters(track: mainTrack)
            // This applies to scaled composition edits in playback AND export;
            // setting only AVPlayerItem's algorithm does not cover export.
            input.audioTimePitchAlgorithm = .spectral
            input.setVolume(Float(AudioLevel.clamped(mainVolume)), at: .zero)
            parameters.append(input)
        }
        guard !layers.isEmpty || !parameters.isEmpty else { return nil }

        for layer in layers {
            let sourceURL: URL
            if let id = layer.builtInID {
                guard let effect = SoundEffectDescriptor.effect(id: id),
                      let bundled = SoundEffectService.shared.bundledURL(for: effect)
                else { throw NativeEditorError.missingSoundEffect(layer.name) }
                sourceURL = bundled
            } else {
                sourceURL = layer.url
            }
            let destinationStart = CMTime(
                seconds: max(0, layer.timelineStart),
                preferredTimescale: timeScale
            )
            guard destinationStart < compositionDuration else { continue }

            let loaded = try await CompositionSourceCache.shared.audioSource(
                for: sourceURL,
                name: layer.name
            )
            let sourceTrack = loaded.track
            let available = loaded.timeRange
            let requestedStart = CMTime(
                seconds: max(0, layer.sourceStart),
                preferredTimescale: timeScale
            )
            let rate = layer.resolvedPlaybackRate
            let requestedSourceDuration = CMTime(seconds: max(0, layer.duration) * rate, preferredTimescale: timeScale)
            let intersection = CMTimeRangeGetIntersection(
                CMTimeRange(start: requestedStart, duration: requestedSourceDuration), otherRange: available
            )
            guard intersection.duration > .zero else { continue }
            let offset = CMTimeMultiplyByFloat64(intersection.start - requestedStart, multiplier: 1 / rate)
            let start = destinationStart + offset
            let timelineDuration = min(
                CMTimeMultiplyByFloat64(intersection.duration, multiplier: 1 / rate),
                max(.zero, compositionDuration - start)
            )
            guard timelineDuration > .zero else { continue }
            guard let track = composition.addMutableTrack(
                withMediaType: .audio,
                preferredTrackID: kCMPersistentTrackID_Invalid
            ) else {
                throw NativeEditorError.cannotCreateTrack("audio")
            }
            let sourceDuration = CMTimeMultiplyByFloat64(timelineDuration, multiplier: rate)
            try track.insertTimeRange(
                CMTimeRange(start: intersection.start, duration: sourceDuration),
                of: sourceTrack,
                at: start
            )
            if rate != 1 {
                track.scaleTimeRange(CMTimeRange(start: start, duration: sourceDuration), toDuration: timelineDuration)
            }
            let input = AVMutableAudioMixInputParameters(track: track)
            input.audioTimePitchAlgorithm = .spectral
            input.setVolume(Float(AudioLevel.clamped(layer.volume)), at: start)
            parameters.append(input)
        }

        guard !parameters.isEmpty else { return nil }
        let mix = AVMutableAudioMix()
        mix.inputParameters = parameters
        return mix
    }

    private static func applyVisualLayers(
        _ overlays: [ProjectOverlay],
        textLayers: [ProjectTextLayer],
        captions: [ProjectCaptionCue],
        project: EditorProject,
        renderSize: CGSize,
        duration: Double,
        timeOffset: Double = 0,
        to videoComposition: AVMutableVideoComposition
    ) throws {
        var imageOverlays: [(ProjectOverlay, ProjectMedia, CGImage?)] = []
        for overlay in OverlayTracks.backToFront(overlays) where
            overlay.isVisible && overlay.duration > 0 && overlay.timelineStart < duration &&
                overlay.timelineStart + overlay.duration > 0
        {
            guard let media = project.media.first(where: { $0.id == overlay.mediaID }) else {
                throw NativeEditorError.missingMedia(overlay.mediaID)
            }
            guard media.isImage else { continue }
            // A hosted block is drawn by rendering it to a movie first
            // (`HostedBlockExport`). A build that did not, such as a style
            // thumbnail, leaves it out rather than failing.
            if media.isHostedBlock { continue }
            if media.isScene {
                imageOverlays.append((overlay, media, nil))
                continue
            }
            guard MediaAvailability.isRegularReadableFile(media.url),
                  let cgImage = SDRStillImage.load(media.url)
            else { throw NativeEditorError.incompatibleMedia(media.name) }
            imageOverlays.append((overlay, media, cgImage))
        }
        guard (!imageOverlays.isEmpty || !textLayers.isEmpty || !captions.isEmpty), duration > 0 else { return }

        let videoLayer = CALayer()
        videoLayer.frame = CGRect(origin: .zero, size: renderSize)
        let parentLayer = CALayer()
        // A ranged two-pass export starts its intermediate video at zero.
        // Keep the original scene/caption clocks on that shortened video.
        parentLayer.timeOffset = timeOffset
        parentLayer.frame = videoLayer.frame
        parentLayer.addSublayer(videoLayer)

        // The grade covers the footage and the overlays laid over it, exactly
        // as it does in the browser. Captions and text stay ungraded: they are
        // the editor's own marks on the picture, not part of it.
        let grade = project.resolvedVisualFilter.colorMatrix
        for (overlay, media, image) in imageOverlays {
            if media.isScene {
                let scene = try SceneExportLayer.loadScene(for: media)
                parentLayer.addSublayer(SceneExportLayer.make(overlay: overlay, media: media, scene: scene,
                    renderSize: renderSize, compositionDuration: duration))
                continue
            }
            guard let image else { continue }
            let layer = CALayer()
            layer.contents = grade.graded(image) ?? image
            let crop = overlay.resolvedCrop
            if !crop.isFull {
                // Core Animation measures its contents from the bottom left.
                layer.contentsRect = CGRect(
                    x: crop.x,
                    y: 1 - crop.y - crop.height,
                    width: crop.width,
                    height: crop.height
                )
                layer.contentsGravity = .resizeAspectFill
            } else {
                layer.contentsGravity = .resizeAspect
            }
            layer.masksToBounds = true
            // A card on top of the picture is rounded and casts a shadow. A
            // graphic cut to the whole frame is part of the picture, so it gets
            // neither.
            if OverlayFrame.drawsAsCard(overlay) {
                layer.cornerRadius = OverlayFrame.cornerRadius(of: overlay, in: renderSize)
                layer.shadowColor = NSColor.black.cgColor
                layer.shadowOpacity = 0.28
                layer.shadowRadius = 12
                layer.shadowOffset = CGSize(width: 0, height: -4)
            }

            // The canvas measures from the top of the frame and Core Animation
            // from the bottom, so the fitted box is flipped on its way in.
            let box = OverlayFrame.fitted(
                OverlayFrame.box(overlay, in: renderSize),
                mediaAspect: OverlayFrame.shownAspect(
                    mediaAspect: aspect(of: media),
                    crop: overlay.resolvedCrop
                )
            )
            layer.frame = CGRect(
                x: box.minX,
                y: renderSize.height - box.maxY,
                width: box.width,
                height: box.height
            )

            if overlay.resolvedRotation != 0 {
                // Core Animation measures its angles the other way round from
                // the canvas, which counts clockwise, because its frame has its
                // origin at the bottom. The layer turns about the middle of
                // itself, which is where its anchor already is.
                layer.transform = CATransform3DMakeRotation(
                    -overlay.rotationRadians,
                    0,
                    0,
                    1
                )
            }

            applyVisibility(
                to: layer,
                start: overlay.timelineStart,
                layerDuration: overlay.duration,
                compositionDuration: duration
            )
            // A keyed still moves by Core Animation rather than by a transform
            // ramp: it is drawn into the frame by the animation tool, not by a
            // composition track, so it has no layer instruction to ramp. Both
            // roads have to lead to the same picture, or keyframing a
            // screenshot would work in the preview and export as a still.
            applyMotion(
                to: layer,
                overlay: overlay,
                mediaAspect: aspect(of: media),
                renderSize: renderSize,
                compositionDuration: duration
            )
            parentLayer.addSublayer(layer)
        }

        for text in textLayers where !text.text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            let container = TextAppearanceLayer.make(
                text: text.text,
                appearance: text.appearance,
                renderSize: renderSize,
                centerX: text.x,
                centerY: text.y,
                maximumWidth: min(0.94, text.width),
                maximumHeight: 0.46,
                rotation: text.rotation
            )
            applyVisibility(
                to: container,
                start: text.timelineStart,
                layerDuration: text.duration,
                compositionDuration: duration
            )
            parentLayer.addSublayer(container)
        }

        for caption in captions where !caption.text.isEmpty && caption.duration > 0 {
            let container = TextAppearanceLayer.make(
                text: caption.text,
                appearance: caption.style.appearance,
                renderSize: renderSize,
                centerX: caption.style.x,
                centerY: caption.style.y,
                maximumWidth: caption.style.width,
                maximumHeight: 0.4,
                rotation: caption.style.rotation
            )
            applyVisibility(
                to: container,
                start: caption.timelineStart,
                layerDuration: caption.duration,
                compositionDuration: duration
            )
            parentLayer.addSublayer(container)
        }

        videoComposition.animationTool = AVVideoCompositionCoreAnimationTool(
            postProcessingAsVideoLayer: videoLayer,
            in: parentLayer
        )
    }

    /// Animates a keyed still along the boxes it was given.
    ///
    /// Core Animation measures from the bottom left, so every box is flipped on
    /// the way in, exactly as the static frame above it is.
    private static func applyMotion(
        to layer: CALayer,
        overlay: ProjectOverlay,
        mediaAspect: Double,
        renderSize: CGSize,
        compositionDuration: Double
    ) {
        let keys = OverlayKeyTrack.keys(of: overlay)
        guard keys.count > 1, compositionDuration > 0 else { return }

        var positions: [CGPoint] = []
        var bounds: [CGRect] = []
        var times: [NSNumber] = []
        for key in keys {
            let box = OverlayFrame.fitted(
                CGRect(
                    x: key.box.x * renderSize.width,
                    y: key.box.y * renderSize.height,
                    width: key.box.width * renderSize.width,
                    height: key.box.height * renderSize.height
                ),
                mediaAspect: OverlayFrame.shownAspect(
                    mediaAspect: mediaAspect,
                    crop: overlay.resolvedCrop
                )
            )
            positions.append(
                CGPoint(x: box.midX, y: renderSize.height - box.midY)
            )
            bounds.append(CGRect(origin: .zero, size: box.size))
            let at = (overlay.timelineStart + key.at) / compositionDuration
            times.append(NSNumber(value: min(1, max(0, at))))
        }

        for (keyPath, values) in [
            ("position", positions as [Any]),
            ("bounds", bounds as [Any]),
        ] {
            let animation = CAKeyframeAnimation(keyPath: keyPath)
            animation.values = values
            animation.keyTimes = times
            animation.calculationMode = .linear
            animation.duration = compositionDuration
            animation.beginTime = AVCoreAnimationBeginTimeAtZero
            animation.isRemovedOnCompletion = false
            animation.fillMode = .both
            layer.add(animation, forKey: "overlayMotion.\(keyPath)")
        }
    }

    private static func applyVisibility(
        to layer: CALayer,
        start: Double,
        layerDuration: Double,
        compositionDuration: Double
    ) {
        layer.opacity = 0
        let track = LayerVisibilityKeyframes.make(
            start: start,
            layerDuration: layerDuration,
            compositionDuration: compositionDuration
        )
        let animation = CAKeyframeAnimation(keyPath: "opacity")
        animation.values = track.values
        animation.keyTimes = track.keyTimes.map(NSNumber.init(value:))
        animation.duration = compositionDuration
        animation.beginTime = AVCoreAnimationBeginTimeAtZero
        animation.isRemovedOnCompletion = false
        animation.fillMode = .both
        layer.add(animation, forKey: "timelineVisibility")
    }

    private static func media(
        for clip: TimelineClip,
        in project: EditorProject
    ) throws -> ProjectMedia {
        guard let media = project.media(for: clip) else {
            throw NativeEditorError.missingMedia(clip.mediaID)
        }
        return media
    }

    private static func evenSize(width: Int, height: Int) -> CGSize {
        CGSize(
            width: max(2, width - width % 2),
            height: max(2, height - height % 2)
        )
    }

    static func renderSize(
        sourceWidth: Int,
        sourceHeight: Int,
        aspectRatio: ProjectAspectRatio
    ) -> CGSize {
        guard let ratio = aspectRatio.ratio else {
            return evenSize(width: sourceWidth, height: sourceHeight)
        }
        let longEdge = max(2, max(sourceWidth, sourceHeight))
        if ratio <= 1 {
            return evenSize(
                width: Int((Double(longEdge) * ratio).rounded()),
                height: longEdge
            )
        }
        return evenSize(
            width: longEdge,
            height: Int((Double(longEdge) / ratio).rounded())
        )
    }

    static func aspect(of media: ProjectMedia) -> Double {
        Double(max(1, media.width)) / Double(max(1, media.height))
    }

    /// Places an overlay's own video inside `box`, which is measured from the
    /// top left of the frame, the same way the composition's render space is.
    static func overlayTransform(
        naturalSize: CGSize,
        preferredTransform: CGAffineTransform,
        crop: OverlayCrop,
        box: CGRect,
        rotation: Double = 0
    ) -> CGAffineTransform {
        let orientedRect = CGRect(origin: .zero, size: naturalSize)
            .applying(preferredTransform)
        let orientedSize = CGSize(
            width: abs(orientedRect.width),
            height: abs(orientedRect.height)
        )
        guard
            orientedSize.width > 0,
            orientedSize.height > 0,
            box.width > 0,
            box.height > 0
        else { return preferredTransform }

        // The box already has the shape of what the crop kept, so scaling the
        // kept rectangle onto it is a plain fit. The whole picture is scaled by
        // the same amount and slid so that rectangle lands in the box; the crop
        // rectangle on the layer instruction hides the rest.
        let keptSize = CGSize(
            width: max(1, orientedSize.width * crop.width),
            height: max(1, orientedSize.height * crop.height)
        )
        let scale = min(box.width / keptSize.width, box.height / keptSize.height)
        let scaledKept = CGSize(width: keptSize.width * scale, height: keptSize.height * scale)
        // The composition draws from the top left, and so does the crop.
        let keptOrigin = CGPoint(
            x: orientedSize.width * crop.x * scale,
            y: orientedSize.height * crop.y * scale
        )
        let placed = preferredTransform
            .concatenating(
                CGAffineTransform(translationX: -orientedRect.minX, y: -orientedRect.minY)
            )
            .concatenating(CGAffineTransform(scaleX: scale, y: scale))
            .concatenating(
                CGAffineTransform(
                    translationX: box.midX - scaledKept.width / 2 - keptOrigin.x,
                    y: box.midY - scaledKept.height / 2 - keptOrigin.y
                )
            )
        guard rotation != 0 else { return placed }
        // About the middle of the card, once it is already where it belongs, so
        // turning one never moves it as well. Positive is clockwise, the way it
        // is everywhere else.
        return placed
            .concatenating(CGAffineTransform(translationX: -box.midX, y: -box.midY))
            .concatenating(CGAffineTransform(rotationAngle: rotation * .pi / 180))
            .concatenating(CGAffineTransform(translationX: box.midX, y: box.midY))
    }

    /// Places the main track's picture in the output frame: fitted and centred,
    /// then zoomed and slid by whatever framing the clip carries.
    static func fittedTransform(
        naturalSize: CGSize,
        preferredTransform: CGAffineTransform,
        renderSize: CGSize,
        framing: VideoFraming = .identity
    ) -> CGAffineTransform {
        let orientedRect = CGRect(origin: .zero, size: naturalSize)
            .applying(preferredTransform)
        let orientedSize = CGSize(
            width: abs(orientedRect.width),
            height: abs(orientedRect.height)
        )
        guard orientedSize.width > 0, orientedSize.height > 0 else {
            return preferredTransform
        }

        let scale = min(
            renderSize.width / orientedSize.width,
            renderSize.height / orientedSize.height
        )
        var transform = preferredTransform
        transform = transform.concatenating(
            CGAffineTransform(
                translationX: -orientedRect.minX,
                y: -orientedRect.minY
            )
        )
        transform = transform.concatenating(
            CGAffineTransform(scaleX: scale, y: scale)
        )
        let outputSize = CGSize(
            width: orientedSize.width * scale,
            height: orientedSize.height * scale
        )
        transform = transform.concatenating(
            CGAffineTransform(
                translationX: (renderSize.width - outputSize.width) / 2,
                y: (renderSize.height - outputSize.height) / 2
            )
        )
        guard !framing.isIdentity else { return transform }

        // Turn and zoom about the middle of the output frame, then slide. Doing
        // it in that order is what keeps a zoom from throwing the picture off to
        // one side, and what lets the offset mean the same thing at every scale
        // and every angle. The composition draws from the top left, so a
        // positive offset moves the picture right and down and a positive angle
        // turns it clockwise, exactly as they do on the canvas.
        let centreX = renderSize.width / 2
        let centreY = renderSize.height / 2
        return transform
            .concatenating(CGAffineTransform(translationX: -centreX, y: -centreY))
            .concatenating(CGAffineTransform(rotationAngle: framing.rotationRadians))
            .concatenating(CGAffineTransform(scaleX: framing.scale, y: framing.scale))
            .concatenating(
                CGAffineTransform(
                    translationX: centreX + framing.x * renderSize.width,
                    y: centreY + framing.y * renderSize.height
                )
            )
    }
}
