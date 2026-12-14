import { record } from "../protocol";

/**
 * What of the Mac's snapshot goes into the prompt. The opening view is the
 * v1 context without the parts that are large and rarely needed (every
 * caption card, the project and audio libraries, the dictionary, full clip
 * records), which read_timeline and read_project serve on demand. After an
 * edit the model gets a short view of what edits usually touch.
 */

/** Keys left out of the opening view; each is one read away. */
const ON_DEMAND = new Set([
  "timelineItems",
  "transcript",
  "speech",
  "projectLibrary",
  "savedAudioLibrary",
  "dictionary",
  "clips",
  "selectedOverlayImage",
  "momentFrames",
]);

export function openingContext(
  context: Record<string, unknown>,
): Record<string, unknown> {
  const view: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(context))
    if (!ON_DEMAND.has(key)) view[key] = value;
  view.timeline = timelineDigest(context);
  if (record(context.selectedOverlayImage)) {
    view.selectedOverlayImage = {
      ...withoutJpeg(context.selectedOverlayImage),
      description:
        "The attached image is the selected overlay source. Coordinates are fractions of the entire attached image from its top left. Include both the initial and final state of any animated property.",
    };
  }
  return view;
}

/** Clips, overlays, text and sounds in full; captions only counted. */
function timelineDigest(context: Record<string, unknown>) {
  const items = Array.isArray(context.timelineItems)
    ? context.timelineItems.filter(record)
    : [];
  const captions = items.filter((item) => item.kind === "caption");
  return {
    items: items.filter((item) => item.kind !== "caption"),
    captionCards: captions.length,
    captionsSpan: captions.length
      ? [captions[0].start, captions.at(-1)!.end]
      : null,
    note: "Caption cards are listed by read_timeline with kinds [caption].",
  };
}

/** After an act: what edits usually change, small enough for every step. */
export function stateAfterAct(
  context: Record<string, unknown>,
): Record<string, unknown> {
  const items = Array.isArray(context.timelineItems)
    ? context.timelineItems.filter(record)
    : [];
  const count = (kind: string) =>
    items.filter((item) => item.kind === kind).length;
  return {
    revision: context.revision,
    duration: context.duration,
    canUndo: context.canUndo,
    captionsVisible: context.captionsVisible,
    counts: {
      clips: count("clip"),
      captions: count("caption"),
      text: count("text"),
      overlays: count("overlay"),
      sounds: count("sound"),
    },
    layoutSpans: context.layoutSpans,
    hostedBlocks: context.hostedBlocks,
    overlays: items.filter((item) => item.kind === "overlay"),
    textLayers: items.filter((item) => item.kind === "text"),
  };
}

/** The selected overlay's source picture, when v1-style context carries one. */
export function overlayImage(
  context: Record<string, unknown>,
): string | undefined {
  const image = context.selectedOverlayImage;
  return record(image) && typeof image.jpeg === "string"
    ? image.jpeg
    : undefined;
}

export function withoutJpeg<T extends Record<string, unknown>>(
  value: T,
): Omit<T, "jpeg"> {
  return Object.fromEntries(
    Object.entries(value).filter(([key]) => key !== "jpeg"),
  ) as Omit<T, "jpeg">;
}
