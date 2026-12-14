import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MULTI_STEP_TAKES } from "./multi-step.mjs";
import { ROUGH_TAKES } from "./rough.mjs";
import { TAKES } from "./scripts.mjs";

/**
 * Turn each stand-in take in scripts.mjs into a base in the shape
 * ChirpyPickAcceptanceTests captures (`context` as the Mac app sends it),
 * plus a `take` block the eval reads and the planner never sees: every
 * sentence with its words and timeline times, so a case can check that an
 * anchor landed inside the right sentence.
 *
 *   node scripts/chirpy-eval/takes/build.mjs
 *
 * Word times are generated, not recorded: a steady speaking pace with longer
 * gaps after commas and sentences, so a take reads like a 30 to 90 second
 * talking-head recording. IDs are hashed from the take id, so a rebuild only
 * changes what the script changed.
 */
const HERE = path.dirname(fileURLToPath(import.meta.url));
const BASES = path.join(HERE, "..", "bases");

const main = async () => {
  for (const take of [...TAKES, ...ROUGH_TAKES, ...MULTI_STEP_TAKES]) {
    const base = buildBase(take);
    const file = path.join(BASES, `take-${take.id}.json`);
    await fs.writeFile(file, JSON.stringify(base, null, 1) + "\n");
    console.log(
      `${path.basename(file)}: ${base.take.words} words, ${base.context.duration.toFixed(1)} s, ${base.take.sentences.length} sentences`,
    );
  }
};

export function buildBase(take) {
  const id = (label) => uuid(`${take.id}:${label}`);
  const mediaID = id("media");
  const words = timeWords(take.script);
  const sourceDuration = round(words.at(-1).end + 1.6);

  // Kept source ranges: everything except the retakes.
  const ranges = [];
  let rangeStart = 0;
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    if (!word.cut) continue;
    const runStart = word.start;
    while (i + 1 < words.length && words[i + 1].cut) i++;
    const next = words[i + 1];
    ranges.push([rangeStart, round(runStart - 0.05)]);
    rangeStart = next ? round(next.start - 0.05) : sourceDuration;
  }
  ranges.push([rangeStart, sourceDuration]);

  let timeline = 0;
  const clips = ranges.map(([sourceStart, sourceEnd], index) => {
    const clip = {
      id: id(`clip-${index}`),
      mediaID,
      sourceStart,
      sourceEnd,
      timelineStart: timeline,
    };
    timeline = round(timeline + sourceEnd - sourceStart);
    return clip;
  });
  const duration = timeline;
  const toTimeline = (t) => {
    const clip = clips.find((c) => t >= c.sourceStart && t <= c.sourceEnd);
    return clip ? round(clip.timelineStart + t - clip.sourceStart) : null;
  };

  // Transcript as Chirpy reads it: numbered words, cut words in brackets,
  // long pauses in recording seconds.
  const parts = [];
  words.forEach((word, n) => {
    if (word.pauseBefore)
      parts.push(
        `(pause ${word.pauseBefore[0].toFixed(3)}-${word.pauseBefore[1].toFixed(3)})`,
      );
    parts.push(word.cut ? `[${n}:${word.text}]` : `${n}:${word.text}`);
  });
  parts.push(
    `(pause ${(words.at(-1).end + 0.1).toFixed(3)}-${sourceDuration.toFixed(3)})`,
  );

  // Sentences of kept words, with timeline times.
  const sentences = [];
  let current = [];
  words.forEach((word, n) => {
    if (word.cut) return;
    current.push({ ...word, n });
    if (/[.!?]$/.test(word.text)) {
      sentences.push(sentence(current));
      current = [];
    }
  });
  if (current.length) sentences.push(sentence(current));
  function sentence(list) {
    return {
      text: list.map((w) => w.text).join(" "),
      first: list[0].n,
      last: list.at(-1).n,
      start: toTimeline(list[0].start),
      end: toTimeline(list.at(-1).end),
    };
  }

  // Captions: up to three kept words, never across a sentence.
  const captions = [];
  for (const s of sentences) {
    const list = words
      .map((w, n) => ({ ...w, n }))
      .filter((w) => w.n >= s.first && w.n <= s.last && !w.cut);
    for (let i = 0; i < list.length; i += 3) {
      const group = list.slice(i, i + 3);
      captions.push({
        id: id(`caption-${group[0].n}`),
        kind: "caption",
        start: toTimeline(group[0].start),
        end: toTimeline(group.at(-1).end),
        text: group.map((w) => w.text).join(" "),
      });
    }
  }

  const timelineItems = [
    ...clips.map((clip) => ({
      id: clip.id,
      kind: "clip",
      media: take.file,
      start: clip.timelineStart,
      end: round(clip.timelineStart + clip.sourceEnd - clip.sourceStart),
      locked: false,
      libraryBackground: null,
    })),
    ...captions,
  ].sort((a, b) => a.start - b.start);

  return {
    context: {
      name: take.name,
      aspectRatio: "source",
      duration,
      playhead: 0,
      revision: 1,
      canUndo: false,
      canRedo: false,
      activeOperation: false,
      speechAvailable: true,
      captionsVisible: true,
      captionStyle: CAPTION_STYLE,
      backdrop: "#0A0A0A",
      visualFilter: { id: "original", strength: 1 },
      videoTrackVolume: 1,
      videoTrackMuted: false,
      videoTrackHidden: false,
      media: [
        {
          id: mediaID,
          name: take.file,
          kind: "video",
          width: 1080,
          height: 1920,
          duration: sourceDuration,
          onMainTrack: true,
          usedAsOverlay: false,
          libraryBackground: null,
        },
      ],
      clips: clips.map((clip) => ({
        id: clip.id,
        mediaID: clip.mediaID,
        sourceStart: clip.sourceStart,
        sourceEnd: clip.sourceEnd,
      })),
      transcript: [{ mediaID, text: parts.join(" ") }],
      timelineItems,
      recipes: [],
      hostedBlocks: [],
      overlays: [],
      textLayers: [],
      masks: [],
      sounds: [],
      animationEvents: [],
      layoutSpans: [],
      focusedLayoutSpanID: null,
      selectedClipIDs: [],
      selectedOverlayIDs: [],
      selectedCaptionIDs: [],
      selectedOverlayID: null,
      selectedOverlayImage: null,
      recentResults: [],
      dictionary: [],
      projectLibrary: [],
      savedAudioLibrary: [],
      soundLibrary: SOUND_LIBRARY,
    },
    take: {
      id: take.id,
      words: words.filter((w) => !w.cut).length,
      sentences,
    },
  };
}

/**
 * Steady pace, longer after commas and sentence ends; `||` is a long pause
 * and `|` a shorter one in the middle of a sentence.
 */
export function timeWords(script) {
  const tokens = [];
  let cut = false;
  for (const raw of script.split(/\s+/).filter(Boolean)) {
    if (raw === "||" || raw === "|") {
      tokens.push({ pause: raw === "||" ? 1.3 : 0.9 });
      continue;
    }
    let text = raw;
    if (text.startsWith("[[")) {
      cut = true;
      text = text.slice(2);
    }
    const closes = text.endsWith("]]");
    if (closes) text = text.slice(0, -2);
    tokens.push({ text, cut });
    if (closes) cut = false;
  }
  const words = [];
  let t = 0.42;
  let pauseNext = 0;
  for (const token of tokens) {
    if (token.pause) {
      pauseNext = token.pause;
      continue;
    }
    const letters = token.text.replace(/[^\p{L}\p{N}]/gu, "").length;
    const length = Math.min(0.78, 0.14 + 0.052 * letters);
    const word = { text: token.text, cut: token.cut };
    if (pauseNext) {
      word.pauseBefore = [round(t), round(t + pauseNext)];
      t += pauseNext;
      pauseNext = 0;
    }
    word.start = round(t);
    word.end = round(t + length);
    t = word.end + 0.06;
    if (/[,:;]$/.test(token.text)) t += 0.22;
    if (/[.!?]$/.test(token.text)) t += 0.48;
    words.push(word);
  }
  return words;
}

function uuid(seed) {
  const hex = createHash("sha1").update(seed).digest("hex");
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    "5" + hex.slice(13, 16),
    "a" + hex.slice(17, 20),
    hex.slice(20, 32),
  ]
    .join("-")
    .toUpperCase();
}

function round(value) {
  return Math.round(value * 1000) / 1000;
}

const CAPTION_STYLE = {
  x: 0.5,
  y: 0.75,
  width: 0.8333,
  rotation: 0,
  appearance: {
    font: "modern",
    fontScale: 0.026,
    color: "#FFFFFF",
    textCase: "asSpoken",
    strokeEnabled: false,
    strokeColor: "#000000",
    strokeWidth: 0.09,
    shadowEnabled: true,
    shadowColor: "#000000D9",
    shadowRadius: 0.3,
    backgroundEnabled: false,
    backgroundColor: "#000000DB",
    cornerRadius: 0.3,
  },
};

/** The sound library the captured stand-in project was sent with. */
const SOUND_LIBRARY = JSON.parse(
  await fs.readFile(path.join(BASES, "picked-overlays.json"), "utf8"),
).context.soundLibrary;

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
