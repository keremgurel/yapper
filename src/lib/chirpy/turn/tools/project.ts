import { record } from "../../protocol";

/** read_timeline and read_project over the snapshot the Mac sent. */

export interface TimelineQuery {
  kinds?: string[];
  from?: number;
  to?: number;
}

export function readTimeline(
  context: Record<string, unknown>,
  { kinds, from = 0, to = Infinity }: TimelineQuery,
  maxChars: number,
): string {
  const items = (
    Array.isArray(context.timelineItems) ? context.timelineItems : []
  ).filter(
    (item) =>
      record(item) &&
      (!kinds?.length || kinds.includes(String(item.kind))) &&
      Number(item.end ?? 0) >= from &&
      Number(item.start ?? 0) <= to,
  );
  return json(items, maxChars, "items");
}

/** Snapshot keys each read_project section returns. */
const SECTIONS: Record<string, string[]> = {
  captionStyle: ["captionsVisible", "captionStyle"],
  layoutSpans: ["layoutSpans", "focusedLayoutSpanID"],
  hostedBlocks: ["hostedBlocks"],
  overlays: ["overlays"],
  masks: ["masks"],
  animationEvents: ["animationEvents"],
  media: ["media"],
  clips: ["clips"],
  sounds: ["sounds", "videoTrackVolume", "videoTrackMuted"],
  textLayers: ["textLayers"],
  soundLibrary: ["soundLibrary"],
  savedAudioLibrary: ["savedAudioLibrary"],
  projectLibrary: ["projectLibrary"],
  dictionary: ["dictionary"],
  recentResults: ["recentResults"],
  recipes: ["recipes"],
  selection: [
    "selectedClipIDs",
    "selectedCaptionIDs",
    "selectedOverlayIDs",
    "selectedOverlayID",
    "playhead",
  ],
  settings: [
    "aspectRatio",
    "visualFilter",
    "backdrop",
    "videoTrackHidden",
    "videoTrackMuted",
    "duration",
  ],
};

export function readProject(
  context: Record<string, unknown>,
  sections: string[],
  maxChars: number,
): string {
  const out: Record<string, unknown> = {};
  const unknown: string[] = [];
  for (const section of sections) {
    const keys = SECTIONS[section];
    if (!keys) {
      unknown.push(section);
      continue;
    }
    for (const key of keys) if (key in context) out[key] = context[key];
  }
  const note = unknown.length
    ? `Unknown sections: ${unknown.join(", ")}. Known: ${Object.keys(SECTIONS).join(", ")}.\n`
    : "";
  return note + json(out, maxChars - note.length, "sections");
}

function json(value: unknown, maxChars: number, what: string): string {
  const text = JSON.stringify(value);
  return text.length <= maxChars
    ? text
    : `${text.slice(0, maxChars)}\n… cut at ${maxChars} characters; ask for fewer ${what} or a narrower window.`;
}
