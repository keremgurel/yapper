import Foundation

struct ProjectMedia: Codable, Equatable, Identifiable, Sendable {
    /// `scene` is a generated overlay: a design in the overlay scene format
    /// stored inside the project package, drawn by `SceneLayerBuilder`. It
    /// behaves like an image everywhere an image is "a still the canvas
    /// draws" and differs only where pixels are read from a file.
    ///
    /// `hostedBlock` is a style library block drawn by the web view overlay
    /// host: the project keeps which block, its options and its content in
    /// `hostedBlock`, never its pixels. It behaves like a scene in the editor
    /// and is rendered to an alpha movie for export. See `HostedBlockRecord`.
    enum Kind: String, Codable, Sendable { case video, image, scene, hostedBlock }

    var id: UUID
    var url: URL
    var name: String
    var duration: Double
    var width: Int
    var height: Int
    var hasAudio: Bool
    var kind: Kind?
    /// SHA-256 of the source bytes when the media was imported by a version
    /// that records identity. Optional keeps older project files readable.
    var sourceFingerprint: String?
    /// Source footage owned by this project package, including imported files.
    var packagedSource: Bool?
    /// Present on a generated overlay: what it was made for, how it was
    /// described, the palette its tokens resolve against, and its versions.
    var generated: GeneratedOverlayRecord?
    /// Present on a background from the library: its id in `GradientCatalog`.
    /// The picture on disk is a copy for thumbnails; the frame is painted
    /// from this at whatever size is being rendered.
    var backgroundID: String?
    /// Present on a hosted style block (`kind == .hostedBlock`), and kept on
    /// the video an export renders it to, so the compositor knows it carries
    /// alpha.
    var hostedBlock: HostedBlockRecord?

    init(
        id: UUID = UUID(),
        url: URL,
        name: String,
        duration: Double,
        width: Int,
        height: Int,
        hasAudio: Bool,
        kind: Kind = .video,
        sourceFingerprint: String? = nil,
        generated: GeneratedOverlayRecord? = nil
    ) {
        self.id = id
        self.url = url
        self.name = name
        self.duration = duration
        self.width = width
        self.height = height
        self.hasAudio = hasAudio
        self.kind = kind
        self.sourceFingerprint = sourceFingerprint
        self.generated = generated
    }

    /// A still: anything that is not a video track. Drawn by the canvas in the
    /// preview and burned in by Core Animation at export, held for
    /// `imageClipDefaultDuration` when added, never probed for faces. Scenes
    /// count, because every one of those rules is about not being footage.
    /// Read `isPicture` where the question is "can pixels be loaded from the
    /// file", and `isScene` where a scene needs its own path.
    var isImage: Bool { kind == .image || kind == .scene || kind == .hostedBlock }
    /// A picture file `NSImage` can open.
    var isPicture: Bool { kind == .image }
    /// A generated overlay in the scene format.
    var isScene: Bool { kind == .scene }
    /// A style library block the web view host draws. See `HostedBlockRecord`.
    var isHostedBlock: Bool { kind == .hostedBlock }
    /// A background from the library, rather than something imported.
    var isBackground: Bool { backgroundID != nil }
}

struct TimelineClip: Codable, Equatable, Identifiable, Sendable {
    var id: UUID
    var mediaID: UUID
    var sourceStart: Double
    var sourceEnd: Double
    /// How the picture sits in the output frame. `nil` on clips saved before
    /// framing existed, and read as fitted: see `resolvedFraming`.
    ///
    /// What the clip is framed at when it is not keyed. A keyed clip is drawn
    /// from its keys, and this holds the first of them so removing the last key
    /// leaves the picture where it was.
    var framing: VideoFraming?
    /// The framings the picture moves through over this clip, in the media's
    /// own seconds. `nil` or empty means it does not move. See `FramingKey`.
    var framingKeys: [FramingKey]?
    /// True when only the speaker is kept and the room behind them is thrown
    /// away, leaving the project's backdrop showing. `nil` reads as off.
    var backgroundRemoved: Bool?
    /// How much the face on this clip is retouched. `nil` reads as not at all.
    var retouch: ClipRetouch?
    /// Source seconds consumed per timeline second. Missing in older projects.
    var playbackRate: Double?
    var isLocked: Bool?
    /// Audio lives in an independent timeline layer after extraction.
    var audioDetached: Bool?

    var sourceDuration: Double { max(0, sourceEnd - sourceStart) }
    var resolvedPlaybackRate: Double { ClipSpeed.normalized(playbackRate) }
    var duration: Double { sourceDuration / resolvedPlaybackRate }
    var locked: Bool { isLocked == true }
    func sourceTime(atOffset offset: Double) -> Double { sourceStart + offset * resolvedPlaybackRate }
    func timelineOffset(forSource time: Double) -> Double { (time - sourceStart) / resolvedPlaybackRate }
    var removesBackground: Bool { backgroundRemoved == true }
    var resolvedRetouch: ClipRetouch { retouch ?? .none }

    init(
        id: UUID = UUID(),
        mediaID: UUID,
        sourceStart: Double,
        sourceEnd: Double,
        framing: VideoFraming? = nil,
        framingKeys: [FramingKey]? = nil,
        backgroundRemoved: Bool? = nil,
        retouch: ClipRetouch? = nil,
        playbackRate: Double? = nil,
        isLocked: Bool? = nil,
        audioDetached: Bool? = nil
    ) {
        self.id = id
        self.mediaID = mediaID
        self.sourceStart = sourceStart
        self.sourceEnd = sourceEnd
        self.framing = framing
        self.framingKeys = framingKeys
        self.backgroundRemoved = backgroundRemoved
        self.retouch = retouch
        self.playbackRate = playbackRate
        self.isLocked = isLocked
        self.audioDetached = audioDetached
    }
}

struct TranscriptWord: Codable, Equatable, Identifiable, Sendable {
    var id: UUID
    var mediaID: UUID
    var text: String
    var start: Double
    var end: Double

    init(
        id: UUID = UUID(),
        mediaID: UUID,
        text: String,
        start: Double,
        end: Double
    ) {
        self.id = id
        self.mediaID = mediaID
        self.text = text
        self.start = start
        self.end = end
    }

    var midpoint: Double { (start + end) / 2 }
    var playbackAnchor: Double { WordPlaybackAnchor.time(start: start, end: end) }
}

struct TranscriptSourceRange: Equatable, Sendable {
    var mediaID: UUID
    var start: Double
    var end: Double
}

struct TranscriptWordSelection: Equatable, Sendable {
    enum MarqueeMode: Equatable, Sendable {
        case replace
        case add
        case toggle
    }

    var wordIDs: Set<UUID> = []
    var anchorID: UUID?

    mutating func select(
        _ wordID: UUID,
        orderedWordIDs: [UUID],
        extendingRange: Bool,
        toggling: Bool
    ) {
        if extendingRange,
           let anchorID,
           let anchorIndex = orderedWordIDs.firstIndex(of: anchorID),
           let clickedIndex = orderedWordIDs.firstIndex(of: wordID) {
            let bounds = min(anchorIndex, clickedIndex)...max(anchorIndex, clickedIndex)
            wordIDs = Set(orderedWordIDs[bounds])
            return
        }

        if toggling {
            if wordIDs.contains(wordID) {
                wordIDs.remove(wordID)
            } else {
                wordIDs.insert(wordID)
            }
            anchorID = wordID
            return
        }

        wordIDs = [wordID]
        anchorID = wordID
    }

    mutating func clear() {
        wordIDs.removeAll()
        anchorID = nil
    }

    mutating func selectMarquee(
        _ marquee: CGRect,
        wordFrames: [UUID: CGRect],
        orderedWordIDs: [UUID],
        baseWordIDs: Set<UUID>,
        mode: MarqueeMode
    ) {
        let intersecting = Set(wordFrames.compactMap { wordID, frame in
            marquee.intersects(frame) ? wordID : nil
        })
        switch mode {
        case .replace:
            wordIDs = intersecting
        case .add:
            wordIDs = baseWordIDs.union(intersecting)
        case .toggle:
            wordIDs = baseWordIDs.symmetricDifference(intersecting)
        }
        anchorID = orderedWordIDs.last(where: { wordIDs.contains($0) })
    }

    static func sourceRanges(
        for selectedWordIDs: Set<UUID>,
        in orderedWords: [TranscriptWord],
        padding: Double = 0.025
    ) -> [TranscriptSourceRange] {
        var ranges: [TranscriptSourceRange] = []
        var activeRange: TranscriptSourceRange?

        func padded(_ range: TranscriptSourceRange) -> TranscriptSourceRange {
            TranscriptSourceRange(
                mediaID: range.mediaID,
                start: max(0, range.start - padding),
                end: range.end + padding
            )
        }

        for word in orderedWords {
            guard selectedWordIDs.contains(word.id) else {
                if let activeRange {
                    ranges.append(padded(activeRange))
                }
                activeRange = nil
                continue
            }

            if var current = activeRange, current.mediaID == word.mediaID {
                current.end = max(current.end, word.end)
                activeRange = current
            } else {
                if let activeRange {
                    ranges.append(padded(activeRange))
                }
                activeRange = TranscriptSourceRange(
                    mediaID: word.mediaID,
                    start: word.start,
                    end: word.end
                )
            }
        }

        if let activeRange {
            ranges.append(padded(activeRange))
        }
        return ranges
    }
}

struct ProjectOverlay: Codable, Equatable, Identifiable, Sendable {
    var id: UUID
    var mediaID: UUID
    var timelineStart: Double
    var duration: Double
    var sourceStart: Double
    var audioDetached: Bool?
    /// Retained when a speed-adjusted clip is moved onto an overlay lane.
    var playbackRate: Double?
    var resolvedPlaybackRate: Double { ClipSpeed.normalized(playbackRate) }
    var sourceDuration: Double { duration * resolvedPlaybackRate }
    var x: Double
    var y: Double
    var width: Double
    var height: Double
    /// The part of the media that is shown. `nil` on overlays saved before
    /// cropping, which show all of it.
    var crop: OverlayCrop?
    /// Which lane above the speaker this sits on. 0 is the lane directly above,
    /// and a higher lane draws over a lower one. `nil` reads as 0.
    var track: Int?
    /// Degrees clockwise about the middle of the card. `nil` reads as upright,
    /// which is every overlay saved before this existed.
    var rotation: Double?
    /// Hidden overlays keep their place on the timeline and draw nothing, which
    /// is what the eye on the track rail toggles.
    var isHidden: Bool?
    /// True when the speaker is cut out of their own clip and drawn again over
    /// this overlay, so the overlay appears to sit behind them.
    ///
    /// The long way round, which is what other editors leave creators to do, is
    /// to duplicate the clip, erase the background from the copy, and sandwich
    /// the overlay between the two. That is three steps to keep in sync every
    /// time the clip is trimmed, and it is the same picture as this flag.
    /// `nil` reads as off.
    var behindSpeaker: Bool?
    /// The boxes this cutaway moves through, in seconds from its own start.
    /// `nil` or empty means it holds still. See `OverlayKey`.
    var keys: [OverlayKey]?
    /// What fills the frame behind the card while it is up. `nil` draws
    /// nothing, which is every overlay saved before this existed.
    var backdrop: OverlayBackdrop?
    /// True when the overlay is part of a layout rather than a card laid on
    /// the picture: the top half of a split. Drawn with square corners and no
    /// shadow, like an overlay cut to the whole frame. `nil` reads as off.
    var flush: Bool?
    /// Rounding of the corners as a fraction of the frame's width, for a box
    /// in a layout. `nil` uses the standard card corners.
    var cornerRadius: Double?
    /// True while a style keeps this on one of its boxes. It is then part of
    /// the style's block on the timeline and on no overlay lane: see `lane`
    /// and `EditorProject.markLayoutOverlays`. `nil` reads as off.
    var inLayout: Bool?

    init(
        id: UUID = UUID(),
        mediaID: UUID,
        timelineStart: Double,
        duration: Double,
        sourceStart: Double = 0,
        x: Double = 0.55,
        y: Double = 0.07,
        width: Double = 0.38,
        height: Double = 0.38,
        crop: OverlayCrop? = nil,
        track: Int? = nil,
        rotation: Double? = nil,
        isHidden: Bool? = nil,
        behindSpeaker: Bool? = nil,
        keys: [OverlayKey]? = nil,
        playbackRate: Double? = nil,
        audioDetached: Bool? = nil,
        backdrop: OverlayBackdrop? = nil
    ) {
        self.id = id
        self.mediaID = mediaID
        self.timelineStart = timelineStart
        self.duration = duration
        self.sourceStart = sourceStart
        self.x = x
        self.y = y
        self.width = width
        self.height = height
        self.crop = crop
        self.track = track
        self.rotation = rotation
        self.isHidden = isHidden
        self.behindSpeaker = behindSpeaker
        self.keys = keys
        self.audioDetached = audioDetached
        self.playbackRate = playbackRate
        self.backdrop = backdrop
    }

    var resolvedCrop: OverlayCrop { crop ?? .full }
    /// Kept in (-180, 180] the way the main track's is, so the canvas readout
    /// and the inspector's number field can never disagree.
    var resolvedRotation: Double { VideoFraming.wrap(rotation ?? 0) }
    var rotationRadians: Double { resolvedRotation * .pi / 180 }
    /// The lane this sits on, or `OverlayTracks.none` for a picture a style
    /// holds, which is on no lane and draws under every lane.
    var lane: Int { isInLayout ? OverlayTracks.none : max(0, track ?? 0) }
    var isInLayout: Bool { inLayout == true }
    var isVisible: Bool { isHidden != true }
    var isBehindSpeaker: Bool { behindSpeaker == true }
}

/// The three-way look captions and text layers shipped with before colour,
/// stroke, card and shadow became properties of their own. Kept only so saved
/// projects can be read back; see `TextAppearance.fromLegacy(style:font:…)`.
enum TextLayerStyle: String, Codable, CaseIterable, Identifiable, Sendable {
    case plain
    case whiteCard
    case blackCard

    var id: String { rawValue }

    var title: String {
        switch self {
        case .plain: "White text"
        case .whiteCard: "White card"
        case .blackCard: "Black card"
        }
    }
}

enum TextLayerFont: String, Codable, CaseIterable, Identifiable, Sendable {
    case modern
    case rounded
    case editorial
    case impact
    case condensed
    case geometric
    case slab
    case marker
    case typewriter

    var id: String { rawValue }

    var title: String {
        switch self {
        case .modern: "Modern"
        case .rounded: "Rounded"
        case .editorial: "Editorial"
        case .impact: "Impact"
        case .condensed: "Condensed"
        case .geometric: "Geometric"
        case .slab: "Slab"
        case .marker: "Marker"
        case .typewriter: "Typewriter"
        }
    }
}

struct ProjectTextLayer: Equatable, Identifiable, Sendable {
    var id: UUID
    var text: String
    var timelineStart: Double
    var duration: Double
    var x: Double
    var y: Double
    var width: Double
    /// Degrees clockwise about the middle of the card. Zero on every layer
    /// saved before this existed, which is upright.
    var rotation: Double
    /// How the words are drawn. The same value type captions use, so both
    /// inspectors offer the same properties.
    var appearance: TextAppearance

    init(
        id: UUID = UUID(),
        text: String,
        timelineStart: Double,
        duration: Double = 4,
        x: Double = 0.5,
        y: Double = 0.18,
        width: Double = 0.74,
        rotation: Double = 0,
        appearance: TextAppearance = .hookDefault
    ) {
        self.id = id
        self.text = text
        self.timelineStart = timelineStart
        self.duration = duration
        self.x = x
        self.y = y
        self.width = width
        self.rotation = TextStyle.clampRotation(rotation)
        self.appearance = appearance
    }

    /// Reached for often enough by the canvas and the timeline to be worth
    /// spelling short.
    var fontScale: Double {
        get { appearance.fontScale }
        set { appearance.fontScale = newValue }
    }

    var displayText: String { appearance.displayText(text) }

    var rotationRadians: Double { rotation * .pi / 180 }

    func isVisible(at time: Double) -> Bool {
        time >= timelineStart && time <= timelineStart + duration
    }
}

extension ProjectTextLayer: Codable {
    private enum CodingKeys: String, CodingKey {
        case id, text, timelineStart, duration, x, y, width, rotation, appearance
    }

    /// Layers saved before the appearance model kept their look in three flat
    /// fields, so they are folded into one here.
    private enum LegacyKeys: String, CodingKey {
        case fontScale, style, font
    }

    init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        id = try container.decode(UUID.self, forKey: .id)
        text = try container.decode(String.self, forKey: .text)
        timelineStart = try container.decode(Double.self, forKey: .timelineStart)
        duration = try container.decode(Double.self, forKey: .duration)
        x = try container.decode(Double.self, forKey: .x)
        y = try container.decode(Double.self, forKey: .y)
        width = try container.decode(Double.self, forKey: .width)
        rotation = TextStyle.clampRotation(
            try container.decodeIfPresent(Double.self, forKey: .rotation) ?? 0
        )
        if let stored = try container.decodeIfPresent(TextAppearance.self, forKey: .appearance) {
            appearance = stored
            return
        }
        let legacy = try decoder.container(keyedBy: LegacyKeys.self)
        appearance = TextAppearance.fromLegacy(
            style: try legacy.decodeIfPresent(TextLayerStyle.self, forKey: .style) ?? .whiteCard,
            font: try legacy.decodeIfPresent(TextLayerFont.self, forKey: .font) ?? .rounded,
            fontScale: try legacy.decodeIfPresent(Double.self, forKey: .fontScale) ?? 0.043
        )
    }
}

struct ProjectAudioLayer: Codable, Equatable, Identifiable, Sendable {
    enum SourceKind: String, Codable, Sendable {
        case external
        case saved
        case builtIn
    }

    var id: UUID
    var url: URL
    var name: String
    var timelineStart: Double
    var duration: Double
    var sourceStart: Double
    var sourceDuration: Double?
    var volume: Double
    var builtInID: String?
    /// Optional because projects created before source recovery shipped have
    /// only a URL. New layers retain enough provenance to recover safely.
    var sourceKind: SourceKind?
    var sourceFingerprint: String?
    var savedAudioID: UUID?
    var savedAudioHash: String?
    /// Keeps an extracted Studio recording portable even after its video is removed.
    var packagedMediaID: UUID?
    var playbackRate: Double?
    var muted: Bool?

    var isMuted: Bool { muted == true }
    var resolvedPlaybackRate: Double { ClipSpeed.normalized(playbackRate) }
    var sourceEnd: Double { sourceStart + duration * resolvedPlaybackRate }

    init(
        id: UUID = UUID(),
        url: URL,
        name: String,
        timelineStart: Double,
        duration: Double,
        sourceStart: Double = 0,
        sourceDuration: Double? = nil,
        volume: Double = 1,
        builtInID: String? = nil,
        sourceKind: SourceKind? = nil,
        sourceFingerprint: String? = nil,
        savedAudioID: UUID? = nil,
        savedAudioHash: String? = nil,
        packagedMediaID: UUID? = nil,
        playbackRate: Double? = nil
    ) {
        self.id = id
        self.url = url
        self.name = name
        self.timelineStart = timelineStart
        self.duration = duration
        self.sourceStart = sourceStart
        self.sourceDuration = sourceDuration
        self.volume = volume
        self.builtInID = builtInID
        self.sourceKind = sourceKind
        self.sourceFingerprint = sourceFingerprint
        self.savedAudioID = savedAudioID
        self.savedAudioHash = savedAudioHash
        self.packagedMediaID = packagedMediaID
        self.playbackRate = playbackRate
    }
}

enum ProjectAspectRatio: String, Codable, CaseIterable, Identifiable, Sendable {
    case source
    case portrait = "9:16"
    case feedPortrait = "4:5"
    case square = "1:1"
    case landscape = "16:9"

    var id: String { rawValue }

    var title: String {
        switch self {
        case .source: "Original"
        default: rawValue
        }
    }

    var hint: String {
        switch self {
        case .source: "Match the recording"
        case .portrait: "Reels, Shorts, TikTok"
        case .feedPortrait: "Instagram feed"
        case .square: "Square"
        case .landscape: "YouTube, landscape"
        }
    }

    var ratio: Double? {
        switch self {
        case .source: nil
        case .portrait: 9 / 16
        case .feedPortrait: 4 / 5
        case .square: 1
        case .landscape: 16 / 9
        }
    }
}

struct EditorProject: Codable, Equatable, Sendable {
    var id: UUID
    var name: String
    var studioSource: StudioContentSource?
    var createdAt: Date
    var updatedAt: Date
    var media: [ProjectMedia]
    var clips: [TimelineClip]
    var transcript: [TranscriptWord]?
    /// Which transcription pipeline produced each source's words.
    ///
    /// Projects saved before this marker existed are deliberately treated as
    /// stale by one-click edit. Some of those transcripts were made by the old
    /// attenuated/low-bitrate upload path, and reusing one lets an ASR omission
    /// become a confident retake edit forever.
    var transcriptionRevisions: [String: Int]?
    /// Acoustic detections still unmatched by ASR. Persist with the transcript
    /// so retries, reopening and Auto-trim cannot treat them as disposable gaps.
    var unresolvedTranscriptionSpeech: [String: [[Double]]]?
    var captionsEnabled: Bool?
    /// Editable caption cards. `nil` marks a project saved before captions were
    /// editable, whose cards are derived from the transcript on demand.
    var captions: [ProjectCaption]?
    var captionStyle: TextStyle?
    var captionWordsPerCard: Int?
    var overlays: [ProjectOverlay]?
    var textLayers: [ProjectTextLayer]?
    var audioLayers: [ProjectAudioLayer]?
    var aspectRatio: ProjectAspectRatio?
    /// The speaker's own track, hidden or silenced from the track rail. Both
    /// keep every clip where it is; they only stop it being seen or heard.
    var videoTrackHidden: Bool?
    var videoTrackMuted: Bool?
    /// How loud the speaker's own track plays, as a multiple. `nil` on projects
    /// saved before there was a fader, and that reads as untouched.
    var videoTrackVolume: Double?
    /// The look the whole video is graded with, in the preview and the export
    /// alike. `nil` on projects saved before filters.
    var visualFilter: VisualFilter?
    /// What shows where there is no picture: behind a clip with its background
    /// removed, and in any letterboxing. `nil` reads as black, which is what
    /// the frame was filled with before a backdrop could be chosen.
    ///
    /// A flat colour and nothing else. A photograph or a video behind the
    /// speaker is the same picture as a full-frame overlay set to sit behind
    /// them, and that already works, so putting a second way to do it here
    /// would be two controls for one result.
    var backdrop: StudioColor?
    /// A generated surface in place of `backdrop`'s flat colour. With a clip's
    /// background removed, this is a background swap drawn in code, so it
    /// costs no disk space. `nil` uses the colour.
    var backdropPreset: BackdropPreset?
    /// The preset's colours where the creator changed them. See
    /// `OverlayBackdrop.colors`.
    var backdropPresetColors: [String]?
    /// Stretches laid out by a style library template, such as a split with
    /// the camera in the bottom half. Outside them the take fills the frame.
    /// See `LayoutSpan`.
    var layoutSpans: [LayoutSpan]?

    init(
        id: UUID = UUID(),
        name: String = "Untitled project",
        createdAt: Date = Date(),
        updatedAt: Date = Date(),
        media: [ProjectMedia] = [],
        clips: [TimelineClip] = [],
        transcript: [TranscriptWord]? = nil,
        transcriptionRevisions: [String: Int]? = nil,
        captionsEnabled: Bool? = nil,
        captions: [ProjectCaption]? = nil,
        captionStyle: TextStyle? = nil,
        captionWordsPerCard: Int? = nil,
        overlays: [ProjectOverlay]? = nil,
        textLayers: [ProjectTextLayer]? = nil,
        audioLayers: [ProjectAudioLayer]? = nil,
        aspectRatio: ProjectAspectRatio? = .source,
        videoTrackHidden: Bool? = nil,
        videoTrackMuted: Bool? = nil,
        videoTrackVolume: Double? = nil,
        visualFilter: VisualFilter? = nil,
        backdrop: StudioColor? = nil
    ) {
        self.id = id
        self.name = name
        self.createdAt = createdAt
        self.updatedAt = updatedAt
        self.media = media
        self.clips = clips
        self.transcript = transcript
        self.transcriptionRevisions = transcriptionRevisions
        self.captionsEnabled = captionsEnabled
        self.captions = captions
        self.captionStyle = captionStyle
        self.captionWordsPerCard = captionWordsPerCard
        self.overlays = overlays
        self.textLayers = textLayers
        self.audioLayers = audioLayers
        self.aspectRatio = aspectRatio
        self.videoTrackHidden = videoTrackHidden
        self.videoTrackMuted = videoTrackMuted
        self.videoTrackVolume = videoTrackVolume
        self.visualFilter = visualFilter
        self.backdrop = backdrop
    }

    /// Bump when the bytes supplied to ASR materially change. Existing
    /// projects then get one clean refresh the next time one-click relies on
    /// their transcript, without charging for a fresh transcript forever.
    static let currentTranscriptionRevision = 4

    func hasCurrentTranscription(for mediaID: UUID) -> Bool {
        (transcript ?? []).contains { $0.mediaID == mediaID }
            && transcriptionRevisions?[mediaID.uuidString] == Self.currentTranscriptionRevision
    }

    mutating func markTranscriptionCurrent(for mediaID: UUID) {
        var revisions = transcriptionRevisions ?? [:]
        revisions[mediaID.uuidString] = Self.currentTranscriptionRevision
        transcriptionRevisions = revisions
    }

    var resolvedVisualFilter: VisualFilter { visualFilter ?? .none }
    var resolvedBackdrop: StudioColor { backdrop ?? .black }

    var isVideoTrackHidden: Bool { videoTrackHidden == true }
    var isVideoTrackMuted: Bool { videoTrackMuted == true }

    /// True when something on screen is meant to sit behind the speaker.
    ///
    /// The editor then composites the project itself, because a mask is not
    /// something AVFoundation's layer instructions can express.
    var cutsOutTheSpeaker: Bool {
        !isVideoTrackHidden && (overlays ?? []).contains { $0.isVisible && $0.isBehindSpeaker }
    }

    /// The overlays the compositor draws, rather than Core Animation painting
    /// them on at the end.
    ///
    /// Stills are normally painted on last, which is cheap and means they are
    /// always on top. One marked to sit behind the speaker cannot be, so it has
    /// to come down into the composition, and so does anything already behind
    /// it: a card painted on at the end would cover the cards below it that had
    /// moved down.
    ///
    /// Anything in *front* of the marked one stays exactly where it was. That
    /// is the whole point of drawing the line here rather than promoting every
    /// still in the project: turning the switch on for one card is not a reason
    /// to change how any other card is drawn.
    ///
    /// Asked here so the compositor, the export and the canvas cannot come to
    /// different answers about who is drawing what.
    var compositedOverlayIDs: Set<UUID> {
        let ordered = OverlayTracks.backToFront((overlays ?? []).filter { $0.isVisible })
        let keyedPictures = keyframedPictureIDs
        guard let frontmost = ordered.lastIndex(where: {
            (!isVideoTrackHidden && $0.isBehindSpeaker) || keyedPictures.contains($0.id)
        }) else { return [] }
        // A generated scene has no picture file to hand the compositor, so it
        // stays with Core Animation whatever lane it is on. It cannot itself be
        // marked to sit behind the speaker; see `EditorSession.setBehindSpeaker`.
        let scenes = Set(media.filter(\.isScene).map(\.id))
        return Set(ordered[...frontmost].filter { !scenes.contains($0.mediaID) }.map(\.id))
    }

    /// Source-window keys use the same compositor in playback and export.
    /// This remains necessary when the main video track is hidden.
    var keyframedPictureIDs: Set<UUID> {
        let pictures = Set(media.filter(\.isPicture).map(\.id))
        return Set((overlays ?? []).filter {
            $0.isVisible && pictures.contains($0.mediaID) && ($0.keys ?? []).contains { $0.crop != nil }
        }.map(\.id))
    }

    /// True when any clip keeps only the speaker and throws the room away.
    var removesAnyBackground: Bool {
        !isVideoTrackHidden && clips.contains { $0.removesBackground }
    }

    /// True when any card on screen has something drawn behind it.
    var hasOverlayBackdrops: Bool {
        (overlays ?? []).contains { $0.isVisible && $0.backdrop?.isDrawable == true }
    }

    /// True when the frame behind the picture is not the plain black
    /// AVFoundation would fill it with anyway.
    var hasBackdrop: Bool { resolvedBackdrop != .black || backdropPreset != nil }

    /// True when the editor has to composite this project itself.
    ///
    /// AVFoundation's own compositor places and ramps layers and does nothing
    /// else, so anything that is not a placement lands here: a colour pass, a
    /// mask, or a frame filled with something other than black.
    var needsStudioCompositor: Bool {
        !resolvedVisualFilter.isNeutral
            || cutsOutTheSpeaker
            || removesAnyBackground
            || hasBackdrop
            || hasOverlayBackdrops
            || retouchesAnyClip
            || hasImageClip
            // The footage is cut to its area after it is placed, which only
            // the editor's own compositor knows how to do.
            || !resolvedLayoutSpans.isEmpty
            || (overlays ?? []).contains { overlay in
                media.first(where: { $0.id == overlay.mediaID })?.isImage == false
                    && OverlayKeyTrack.hasAnimatedCrop(overlay)
            }
            || !keyframedPictureIDs.isEmpty
            // A rendered style block carries alpha, which only the editor's
            // own compositor is relied on to keep.
            || hasRenderedHostedBlocks
    }

    /// True when an export has turned a hosted style block into its movie.
    var hasRenderedHostedBlocks: Bool {
        let rendered = Set(media.filter { $0.hostedBlock != nil && !$0.isHostedBlock }.map(\.id))
        return !rendered.isEmpty && (overlays ?? []).contains { $0.isVisible && rendered.contains($0.mediaID) }
    }

    /// True when the main track holds a still. AVFoundation's own compositor
    /// draws tracks and nothing else, so a picture on the timeline has to go
    /// through ours, which already knows how to draw one for overlays.
    var hasImageClip: Bool {
        clips.contains { clip in
            media.first(where: { $0.id == clip.mediaID })?.isImage == true
        }
    }

    /// True when any clip is retouched, which the editor has to composite
    /// because it means finding a face on every frame and painting inside it.
    var retouchesAnyClip: Bool {
        !isVideoTrackHidden && clips.contains { !$0.resolvedRetouch.isNeutral }
    }

    /// What the main track actually plays at: the fader, or nothing at all when
    /// it is muted. Muting and a fader at zero sound the same and mean
    /// different things, so both are kept and this is where they meet.
    var resolvedVideoTrackVolume: Double {
        guard !isVideoTrackMuted else { return 0 }
        return AudioLevel.clamped(videoTrackVolume ?? 1)
    }

    var duration: Double {
        clips.reduce(0) { $0 + $1.duration }
    }

    var selectedAspectRatio: ProjectAspectRatio {
        aspectRatio ?? .source
    }

    var resolvedAspectRatio: Double {
        if let ratio = selectedAspectRatio.ratio { return ratio }
        if let firstClip = frameSettingClip,
           let source = media(for: firstClip),
           source.width > 0,
           source.height > 0
        {
            return Double(source.width) / Double(source.height)
        }
        return 9 / 16
    }

    /// Transcript content belonging to media that is currently present on the
    /// main timeline. Media can remain in the bin after its last clip is
    /// deleted so it can be reused instantly, but its old words must not leak
    /// into the active edit.
    var timelineTranscript: [TranscriptWord] {
        let activeMediaIDs = Set(clips.map(\.mediaID))
        return (transcript ?? []).filter { activeMediaIDs.contains($0.mediaID) }
    }

    /// Whether there are any such words, without building the array to find
    /// out. Asking `timelineTranscript.isEmpty` filters every word in the
    /// project and allocates the result, which is a strange amount of work to
    /// do from inside a view body that only wants to know what to call a
    /// button. It stops at the first word it finds.
    var hasTimelineTranscript: Bool {
        guard let transcript, !transcript.isEmpty else { return false }
        let activeMediaIDs = Set(clips.map(\.mediaID))
        return transcript.contains { activeMediaIDs.contains($0.mediaID) }
    }

    func media(for clip: TimelineClip) -> ProjectMedia? {
        media.first { $0.id == clip.mediaID }
    }

    func timelineStart(for clipID: UUID) -> Double? {
        var cursor = 0.0
        for clip in clips {
            if clip.id == clipID { return cursor }
            cursor += clip.duration
        }
        return nil
    }

    /// Replaces every main-track cut that belongs to one imported video with
    /// that video's full source range. The replacement stays where the first
    /// cut was, while unrelated clips and every non-main-track layer remain
    /// untouched.
    @discardableResult
    mutating func resetMainTrack(mediaID: UUID, sourceDuration: Double) -> TimelineClip? {
        guard sourceDuration > 0 else { return nil }
        let replacement = TimelineClip(
            mediaID: mediaID,
            sourceStart: 0,
            sourceEnd: sourceDuration
        )
        var rebuilt: [TimelineClip] = []
        var inserted = false

        for clip in clips {
            guard clip.mediaID == mediaID else {
                rebuilt.append(clip)
                continue
            }
            if !inserted {
                rebuilt.append(replacement)
                inserted = true
            }
        }

        if !inserted {
            rebuilt.append(replacement)
        }
        clips = rebuilt
        updatedAt = Date()
        return replacement
    }

    /// Removes an imported asset and only the project data that references it.
    /// The source URL is intentionally never touched; undo can restore the
    /// entire project entry instantly.
    @discardableResult
    mutating func removeImportedMedia(_ mediaID: UUID) -> Bool {
        guard media.contains(where: { $0.id == mediaID }) else { return false }
        media.removeAll { $0.id == mediaID }
        clips.removeAll { $0.mediaID == mediaID }
        transcript?.removeAll { $0.mediaID == mediaID }
        overlays?.removeAll { $0.mediaID == mediaID }
        updatedAt = Date()
        return true
    }

    @discardableResult
    /// Lifts a clip off the speaker's track and onto an overlay lane.
    ///
    /// - Parameters:
    ///   - start: where to drop it, or nil to leave it where it was playing.
    ///     Taking the clip out shortens the track underneath it, so "where it
    ///     was" is worked out before the removal, not after.
    ///   - lane: which lane to drop it on, or nil for the lowest free one.
    mutating func promoteClipToOverlay(
        _ clipID: UUID,
        start requestedStart: Double? = nil,
        lane requestedLane: Int? = nil
    ) -> ProjectOverlay? {
        guard
            clips.count > 1,
            let clipIndex = clips.firstIndex(where: { $0.id == clipID }),
            let originalStart = timelineStart(for: clipID)
        else { return nil }
        let clip = clips.remove(at: clipIndex)
        // Taking the clip out shortens the track under it, and an overlay past
        // the end of the edit would never be seen. So the drop is pulled back
        // inside what is left rather than being truncated to fit where it was
        // aimed — the footage keeps its length and moves.
        let remaining = duration
        guard remaining > 0 else {
            clips.insert(clip, at: clipIndex)
            return nil
        }
        let placed = min(clip.duration, remaining)
        let start = min(max(0, requestedStart ?? originalStart), remaining - placed)
        let overlay = ProjectOverlay(
            mediaID: clip.mediaID,
            timelineStart: start,
            duration: placed,
            sourceStart: clip.sourceStart,
            x: 0.5,
            y: 0.5,
            width: 1,
            height: 1,
            track: requestedLane ?? OverlayTracks.firstFreeTrack(
                for: (id: UUID(), start: start, duration: placed),
                in: overlays ?? []
            ),
            playbackRate: clip.playbackRate,
            audioDetached: clip.audioDetached
        )
        var updatedOverlays = overlays ?? []
        updatedOverlays.append(overlay)
        overlays = updatedOverlays
        updatedAt = Date()
        return overlay
    }

    /// Drops an overlay back onto the speaker's track, as a cut of its own.
    ///
    /// The inverse of lifting one off it. The track is magnetic, so the overlay
    /// takes a place in the running order rather than a time, and everything
    /// after it moves along to make room.
    @discardableResult
    mutating func demoteOverlayToClip(_ overlayID: UUID, insertionIndex: Int) -> TimelineClip? {
        guard
            let overlayIndex = overlays?.firstIndex(where: { $0.id == overlayID }),
            let overlay = overlays?[overlayIndex],
            overlay.duration > 0,
            media.contains(where: { $0.id == overlay.mediaID })
        else { return nil }

        let clip = TimelineClip(
            mediaID: overlay.mediaID,
            sourceStart: overlay.sourceStart,
            sourceEnd: overlay.sourceStart + overlay.sourceDuration,
            playbackRate: overlay.playbackRate,
            audioDetached: overlay.audioDetached
        )
        overlays?.remove(at: overlayIndex)
        clips.insert(clip, at: min(max(0, insertionIndex), clips.count))
        updatedAt = Date()
        return clip
    }

    func isWordKept(_ word: TranscriptWord) -> Bool {
        clips.contains {
            $0.mediaID == word.mediaID
                && word.playbackAnchor >= $0.sourceStart
                && word.playbackAnchor <= $0.sourceEnd
        }
    }

    /// Applies a trim made directly on a clip handle and keeps transcript time
    /// honest at the changed edge.
    ///
    /// A transcriber's first-word timestamp can begin in the silence before the
    /// actual attack. If a creator trims that silence past the word's playback
    /// anchor but still leaves an audible part of the word, treating the old
    /// timestamp as authoritative makes the transcript and caption drop it.
    /// Rebase only the boundary the creator moved. Transcript-word deletion is
    /// deliberately separate and continues to remove the whole timed word.
    @discardableResult
    mutating func applyManualClipTrim(_ updated: TimelineClip) -> Bool {
        guard let clipIndex = clips.firstIndex(where: { $0.id == updated.id }) else { return false }
        let original = clips[clipIndex]
        guard updated.mediaID == original.mediaID else { return false }

        let minimumAudibleRemainder = 0.04
        let otherClips = clips.enumerated().filter { $0.offset != clipIndex }.map(\.element)
        transcript = transcript?.map { word in
            guard word.mediaID == original.mediaID,
                  word.playbackAnchor >= original.sourceStart,
                  word.playbackAnchor <= original.sourceEnd,
                  !otherClips.contains(where: {
                      $0.mediaID == word.mediaID
                          && word.playbackAnchor >= $0.sourceStart
                          && word.playbackAnchor <= $0.sourceEnd
                  })
            else { return word }

            var rebased = word
            if updated.sourceStart > original.sourceStart,
               word.playbackAnchor < updated.sourceStart,
               word.end - updated.sourceStart >= minimumAudibleRemainder,
               updated.sourceStart < updated.sourceEnd
            {
                rebased.start = updated.sourceStart
            }
            if updated.sourceEnd < original.sourceEnd,
               word.playbackAnchor > updated.sourceEnd,
               updated.sourceEnd - word.start >= minimumAudibleRemainder,
               updated.sourceEnd > updated.sourceStart
            {
                rebased.end = updated.sourceEnd
            }
            return rebased
        }
        clips[clipIndex] = updated
        updatedAt = Date()
        return true
    }

    func isSourceRangeKept(mediaID: UUID, start: Double, end: Double) -> Bool {
        let midpoint = (start + end) / 2
        return clips.contains {
            $0.mediaID == mediaID && midpoint >= $0.sourceStart && midpoint <= $0.sourceEnd
        }
    }

    func timelineTime(for word: TranscriptWord) -> Double? {
        var cursor = 0.0
        for clip in clips {
            if clip.mediaID == word.mediaID,
               word.playbackAnchor >= clip.sourceStart,
               word.playbackAnchor <= clip.sourceEnd
            {
                return cursor + min(clip.duration, max(0, clip.timelineOffset(forSource: word.start)))
            }
            cursor += clip.duration
        }
        return nil
    }

    func nearestTimelineTime(for word: TranscriptWord) -> Double {
        if let exact = timelineTime(for: word) { return exact }
        var cursor = 0.0
        var previousSameMediaEnd: (source: Double, timeline: Double)?
        var nextSameMediaStart: (source: Double, timeline: Double)?
        for clip in clips {
            if clip.mediaID == word.mediaID {
                if clip.sourceEnd <= word.playbackAnchor {
                    previousSameMediaEnd = (clip.sourceEnd, cursor + clip.duration)
                } else if clip.sourceStart >= word.playbackAnchor, nextSameMediaStart == nil {
                    nextSameMediaStart = (clip.sourceStart, cursor)
                }
            }
            cursor += clip.duration
        }
        switch (previousSameMediaEnd, nextSameMediaStart) {
        case let (previous?, next?):
            return word.playbackAnchor - previous.source <= next.source - word.playbackAnchor
                ? previous.timeline
                : next.timeline
        case let (previous?, nil):
            return previous.timeline
        case let (nil, next?):
            return next.timeline
        default:
            return 0
        }
    }

    func transcriptWord(at timelineTime: Double) -> TranscriptWord? {
        guard let hit = clip(at: timelineTime), clips.indices.contains(hit.index) else { return nil }
        let clip = clips[hit.index]
        let sourceTime = hit.sourceTime
        var nearest: TranscriptWord?
        var nearestDistance = Double.greatestFiniteMagnitude
        for word in transcript ?? [] where word.mediaID == clip.mediaID {
            guard word.playbackAnchor >= clip.sourceStart,
                  word.playbackAnchor <= clip.sourceEnd else { continue }
            if sourceTime >= word.start - 0.025, sourceTime <= word.end + 0.025 {
                return word
            }
            let distance = abs(word.midpoint - sourceTime)
            if distance < nearestDistance {
                nearest = word
                nearestDistance = distance
            }
        }
        return nearestDistance <= 0.16 ? nearest : nil
    }

    /// What is left between two cuts has to be long enough to be a shot.
    ///
    /// The old floor was 0.08s, which is two frames, and an AI edit that ends
    /// one cut a word early and starts the next a word late leaves exactly
    /// that: a sliver of a clip with nobody speaking in it. Measured on a
    /// fifteen minute take, two of the forty clips were 0.09s and 0.10s long.
    /// A quarter second is the shortest piece a viewer reads as a shot rather
    /// than a glitch, and it is well under any real spoken word.
    static let shortestClipWorthKeeping = 0.25

    mutating func removeSourceRanges(
        _ ranges: [(Double, Double)],
        for mediaID: UUID,
        clipIDs: Set<UUID>? = nil
    ) {
        guard !ranges.isEmpty else { return }
        let merged = Self.merge(ranges)
        let spokenAnchors = (transcript ?? [])
            .filter { $0.mediaID == mediaID }
            .map(\.playbackAnchor)
        let remaining = clips.flatMap { clip -> [TimelineClip] in
            guard clip.mediaID == mediaID else { return [clip] }
            if let clipIDs {
                guard clipIDs.contains(clip.id), !clip.locked,
                      merged.contains(where: { $0.1 > clip.sourceStart && $0.0 < clip.sourceEnd })
                else { return [clip] }
            }
            var kept = [(clip.sourceStart, clip.sourceEnd)]
            for cut in merged {
                kept = kept.flatMap { range in
                    guard cut.1 > range.0, cut.0 < range.1 else { return [range] }
                    var pieces: [(Double, Double)] = []
                    if cut.0 > range.0 { pieces.append((range.0, min(cut.0, range.1))) }
                    if cut.1 < range.1 { pieces.append((max(cut.1, range.0), range.1)) }
                    return pieces
                }
            }
            return kept.compactMap { start, end in
                let containsWord = spokenAnchors.contains { $0 >= start && $0 <= end }
                guard end - start >= Self.shortestClipWorthKeeping || containsWord else { return nil }
                var fragment = clip
                fragment.id = UUID()
                fragment.sourceStart = start
                fragment.sourceEnd = end
                return fragment
            }
        }
        guard remaining != clips else { return }
        clips = remaining
        updatedAt = Date()
    }

    mutating func restoreSourceRange(_ range: (Double, Double), for mediaID: UUID) {
        guard range.1 - range.0 >= 0.02 else { return }
        let restored = TimelineClip(mediaID: mediaID, sourceStart: range.0, sourceEnd: range.1)
        let insertionIndex: Int
        if let next = clips.firstIndex(where: {
            $0.mediaID == mediaID && $0.sourceStart >= range.0
        }) {
            insertionIndex = next
        } else if let previous = clips.lastIndex(where: { $0.mediaID == mediaID }) {
            insertionIndex = clips.index(after: previous)
        } else {
            insertionIndex = clips.endIndex
        }
        clips.insert(restored, at: insertionIndex)
        clips = Self.coalescingAdjacentClips(clips)
        updatedAt = Date()
    }

    private static func coalescingAdjacentClips(_ clips: [TimelineClip]) -> [TimelineClip] {
        var result: [TimelineClip] = []
        for clip in clips where clip.duration >= 0.02 {
            guard var previous = result.last,
                  previous.mediaID == clip.mediaID,
                  previous.framing == clip.framing,
                  previous.framingKeys == clip.framingKeys,
                  previous.backgroundRemoved == clip.backgroundRemoved,
                  previous.resolvedRetouch == clip.resolvedRetouch,
                  previous.resolvedPlaybackRate == clip.resolvedPlaybackRate,
                  !previous.locked, !clip.locked,
                  clip.sourceStart <= previous.sourceEnd + 0.06,
                  clip.sourceEnd >= previous.sourceStart
            else {
                result.append(clip)
                continue
            }
            result.removeLast()
            previous.sourceStart = min(previous.sourceStart, clip.sourceStart)
            previous.sourceEnd = max(previous.sourceEnd, clip.sourceEnd)
            result.append(previous)
        }
        return result
    }

    private static func merge(_ ranges: [(Double, Double)]) -> [(Double, Double)] {
        let sorted = ranges.filter { $0.1 > $0.0 }.sorted { $0.0 < $1.0 }
        guard var current = sorted.first else { return [] }
        var result: [(Double, Double)] = []
        for range in sorted.dropFirst() {
            if range.0 <= current.1 + 0.06 {
                current.1 = max(current.1, range.1)
            } else {
                result.append(current)
                current = range
            }
        }
        result.append(current)
        return result
    }

    func timelineStart(of clipID: UUID) -> Double? {
        var cursor = 0.0
        for clip in clips {
            if clip.id == clipID { return cursor }
            cursor += clip.duration
        }
        return nil
    }

    func clip(at timelineTime: Double) -> (index: Int, sourceTime: Double)? {
        guard !clips.isEmpty else { return nil }
        let clamped = min(max(0, timelineTime), duration)
        var cursor = 0.0
        for (index, clip) in clips.enumerated() {
            let end = cursor + clip.duration
            if clamped <= end || index == clips.count - 1 {
                return (
                    index,
                    min(clip.sourceEnd, clip.sourceTime(atOffset: max(0, clamped - cursor)))
                )
            }
            cursor = end
        }
        return nil
    }

    mutating func split(clipID: UUID, atTimelineTime timelineTime: Double) -> Bool {
        guard
            let index = clips.firstIndex(where: { $0.id == clipID }),
            let timelineStart = timelineStart(of: clipID)
        else { return false }

        let clip = clips[index]
        let sourceTime = clip.sourceTime(atOffset: timelineTime - timelineStart)
        let minimumSide = clip.resolvedPlaybackRate / 30.0
        guard
            sourceTime > clip.sourceStart + minimumSide,
            sourceTime < clip.sourceEnd - minimumSide
        else { return false }

        var head = clip
        head.id = UUID()
        head.sourceEnd = sourceTime
        var tail = clip
        tail.id = UUID()
        tail.sourceStart = sourceTime
        clips.replaceSubrange(index ... index, with: [head, tail])
        updatedAt = Date()
        return true
    }

    mutating func delete(clipID: UUID) -> Bool {
        guard let index = clips.firstIndex(where: { $0.id == clipID }) else {
            return false
        }
        clips.remove(at: index)
        updatedAt = Date()
        return true
    }
}
