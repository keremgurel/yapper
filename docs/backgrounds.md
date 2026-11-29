# Backgrounds on the main track

Status: shipped in the Mac editor on 2026-11-29. Web Studio does not have it.

A background is a clip on the main track with no footage in it: a generated
gradient that pictures, text and overlays sit on. It is for the parts of a
video where the speaker is not on screen, such as an opening card, a chart
shown on its own, or a closing slide.

## Where it is in the app

Media tab, Backgrounds shelf. The library is grouped into Vivid, Soft, Frost,
Dark and Plain. Plain is one flat colour: black, charcoal, navy, cream or
white. Frost is muted colour with heavier grain and a band of light across
it, like a pane of frosted glass. A click adds the background after the clip under the playhead, or first
when the playhead is at the very start. It lasts 4 seconds; drag its edge on
the timeline to change that.

A background that goes in before footage pushes that footage later. The
overlays, text and sounds from that point on move later by the same amount, so
a cutaway timed to a sentence still lands on it. Captions and layouts are tied
to the recording and move with it on their own.

To change a background, pick its clip on the timeline and click a different
one in the library. The clip keeps its place, its length and whatever is laid
over it.

Chirpy adds one through `editor.media.addBackground`, with the background's
id, an optional placement (`start`, `afterCurrentClip`, `end`) and an optional
length, and changes one by passing its clip as `replacingClipID`.

## Behind one overlay, or behind a layout

The same gradients are in an overlay's Backdrop row, after the dark presets.
There the gradient fills the frame behind that one card for as long as the
card is up, over the speaker. Chirpy sets it with `editor.overlays.setProperties`
and the gradient's id as `backdrop`.

A layout's Background section lists them too, after the project backdrop, the
grid, a colour, the blurred take and a picture. There the gradient fills the
frame around and under the layout's boxes. Chirpy sets it with
`editor.styles.setBackground`, kind `gradient` and `gradientID`.

## How it is built

A background is described by numbers, not stored as a picture: a base colour,
a few pools of colour with a position and a radius, how far the frame is bent
before the pools are read, a grain amount, and for Frost a sheen. `GradientCatalog` holds the
list. `GradientBackgroundShader` gives the colour at a point and
`GradientBackgroundRenderer` paints a frame, the same way the existing overlay
backdrop presets are painted.

On the timeline it is an ordinary still: a `ProjectMedia` of kind `.image`
with `backgroundID` set, and a `TimelineClip` pointing at it. That reuses the
still path in the preview, the export, trimming and Undo. The composition
paints the frame from `backgroundID` at the size being rendered, so a
background fills 9:16 and 16:9 alike and does not depend on its file. The PNG
is what the media bin, an overlay made from the background and the export's
copy of the sources read. It is kept in the app's own folder, not inside the
project's package, and is written again whenever a project is opened and finds
it missing (`BackgroundClipFile.healed`), so a rename, a duplicate or another
Mac never shows a background as offline.

A background never sets the video's frame. The footage does
(`EditorProject.frameSettingClip`), so one placed first does not bring 4K
footage down to its own size.

Pictures and backgrounds are skipped by transcription, captions and 1-Click
Edit (`EditorProject.spokenClipMediaIDs`).

## Adding a background

Add an entry to `GradientCatalog` with a new id. Ids are saved in projects and
sent by Chirpy, so never change or reuse one. Add the id to the
`backgroundID` enum in `protocol/actions/editor-project.json`, the
`backdrop` enum in `protocol/actions/editor-overlays.json` and the
`gradientID` enum in `protocol/actions/editor-styles.json`, mention it in all
three actions' descriptions, and run `python3 scripts/app-actions/generate.py`.

To look at the whole set:

```bash
cd native-macos && YAPPER_SNAPSHOT_DIR=/tmp/panels swift test --filter GradientBackgroundTests
```

Dark backgrounds are tested to stay dark 80% down the frame, where white
captions sit.

## A fix that came with it

A still at the end of the main track used to be an empty stretch of the
composition's video track, and a track only lasts as long as its last real
sample. The player stopped before a trailing picture and the export cut it
off. Stills now borrow their time from a second of black video
(`BlankVideoFiller`), which the compositor paints over. A stretch with no
source track is also drawn every frame at export; drawn once, as a still
instruction is, the writer stopped at that one frame.

## Not done yet

- Your own colours in a background.
- Moving backgrounds.
