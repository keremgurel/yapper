import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Writes cases/technique-*.json: each editing technique picked on a stand-in
 * take (rough.mjs for the ones that cut, scripts.mjs for the rest), checked
 * by technique-checks.mjs. Techniques that take two plans get a second case
 * that starts after the first plan's splits ran.
 *
 *   node scripts/chirpy-eval/takes/technique-cases.mjs
 *
 * Edit the specs here and rerun; the JSON files are generated. Times are
 * timeline seconds read from each base's `take.sentences`, so a rebuilt base
 * moves its expectations with it.
 */
const HERE = path.dirname(fileURLToPath(import.meta.url));
const CASES = path.join(HERE, "..", "cases");
const BASES = path.join(HERE, "..", "bases");

const bases = {};
const base = async (id) =>
  (bases[id] ??= JSON.parse(
    await fs.readFile(path.join(BASES, `take-${id}.json`), "utf8"),
  ));
const range = (first, last) =>
  Array.from({ length: last - first + 1 }, (_, i) => first + i);
const clock = (t) => `0:${String(Math.floor(t)).padStart(2, "0")}`;

/** The moment a sentence starts: its first words, or a short window. */
function startOf(take, index, phrase) {
  const s = take.take.sentences[index];
  return {
    phrase: phrase ?? `^${firstWords(s.text)}`,
    start: round(s.start - 0.3),
    end: round(s.start + 0.4),
  };
}
const firstWords = (text) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}' ]/gu, "")
    .split(" ")
    .slice(0, 2)
    .join(" ");

function line(slash, take, index) {
  const s = take.take.sentences[index];
  return `Use /${slash} when I say “${s.text.replace(/[.!?]$/, "")}” (${clock(s.start)}).`;
}
const whole = (slash) => `Use /${slash} on the whole video.`;

/**
 * The base after editor.timeline.split ran at these timeline seconds on its
 * one clip: the original ID keeps the first part, as the editor does.
 */
function splitAt(take, times, label) {
  const [clip] = take.context.clips;
  const edges = [clip.sourceStart, ...times, clip.sourceEnd];
  const clips = edges.slice(0, -1).map((start, i) => ({
    id: i === 0 ? clip.id : uuid(`${take.take.id}:${label}:${i}`),
    mediaID: clip.mediaID,
    sourceStart: start,
    sourceEnd: edges[i + 1],
  }));
  const media = take.context.timelineItems.find((i) => i.kind === "clip");
  const items = [
    ...clips.map((c) => ({
      ...media,
      id: c.id,
      start: c.sourceStart,
      end: c.sourceEnd,
    })),
    ...take.context.timelineItems.filter((i) => i.kind !== "clip"),
  ].sort((a, b) => a.start - b.start);
  return { clips, timelineItems: items };
}

async function specs() {
  const hot = await base("hot-take");
  const howTo = await base("how-to");
  const story = await base("story-dates");
  const stats = await base("stats");
  const walk = await base("walkthrough");
  const gym = await base("comparison");

  const payoffSplit = splitAt(
    hot,
    [hot.take.sentences[7].start, hot.take.sentences[8].start],
    "payoff",
  );
  const setupSplit = splitAt(
    story,
    [story.take.sentences[1].start, story.take.sentences[3].start],
    "setup",
  );
  const numberCaptions = stats.context.timelineItems
    .filter((i) => i.kind === "caption" && /\d/.test(i.text))
    .map((i) => i.id);
  const captions = stats.context.timelineItems.filter(
    (i) => i.kind === "caption",
  ).length;
  const scan = {
    id: uuid("walkthrough:barcode-scan"),
    name: "larderly-barcode-scan.mp4",
    kind: "video",
    width: 1080,
    height: 1920,
    duration: 6.2,
    onMainTrack: false,
    usedAsOverlay: false,
    libraryBackground: null,
  };
  const chapterStarts = [1, 3, 4, 6, 7].map((i) => howTo.take.sentences[i]);
  const chapterLayers = chapterStarts.map((s, i) => ({
    id: uuid(`how-to:chapter-${i}`),
    text: `${i + 1}  ${["Smaller pot", "Water first", "Tip it out", "Loosen roots", "Same depth"][i]}`,
    timelineStart: s.start,
    duration: 3,
    x: 0.5,
    y: 0.14,
    width: 0.74,
    rotation: 0,
    appearance: hot.context.captionStyle.appearance,
  }));

  return [
    {
      id: "cut-filler",
      base: "hot-take-rough",
      messages: [whole("cut-filler")],
      expect: {
        includes: ["editor.transcript.setWordRangesKept"],
        forbid: ["editor.timeline.split", "editor.clips.reorder"],
        technique: {
          cut: {
            must: [0, 16, 32, 55],
            keep: [8, 9, 10, 11, 43, 44, 45, 52, 53, 54],
            only: true,
          },
        },
      },
      note: "“like” in “tastes like the container” is a real word",
    },
    {
      id: "best-take",
      base: "how-to-rough",
      messages: [whole("best-take")],
      expect: {
        includes: ["editor.transcript.setWordRangesKept"],
        technique: {
          cut: {
            must: [...range(25, 30), ...range(48, 54)],
            keep: [...range(31, 47), ...range(55, 64)],
            only: true,
          },
        },
      },
    },
    {
      id: "tighten-pauses",
      base: "stats-rough",
      messages: [whole("tighten-pauses")],
      expect: {
        includes: ["editor.transcript.setPauseKept"],
        forbid: ["editor.transcript.setWordRangesKept"],
        technique: {
          pauses: [
            { start: 2.972, end: 3.872, keep: [0, 0.05] },
            { start: 12.216, end: 13.116, keep: [0, 0.05] },
            { start: 19.736, end: 21.036, keep: [0.2, 0.45] },
            { start: 30.324, end: 31.824, keep: [0.2, 1.5] },
          ],
        },
      },
    },
    {
      id: "start-mid-thought",
      base: "story-dates-rough",
      messages: [
        `Use /start-mid-thought on my opening line, “Okay” (${clock(0.42)}).`,
      ],
      expect: {
        includes: ["editor.transcript.setWordRangesKept"],
        technique: {
          cut: { must: range(0, 15), keep: range(16, 62), only: true },
        },
      },
    },
    {
      id: "text-hook",
      base: "comparison",
      messages: [
        `Use /text-hook on my opening line, “${gym.take.sentences[0].text}” (0:00).`,
      ],
      expect: {
        actions: ["editor.text.add"],
        args: [
          { action: "editor.text.add", pointer: "/asHook", equals: true },
          {
            action: "editor.text.add",
            pointer: "/text",
            matches: "^(?!\\s*gym membership or a home gym\\??\\s*$).{3,48}$",
            flags: "i",
            note: "a hook of its own, not the first sentence again",
          },
          {
            action: "editor.text.add",
            pointer: "",
            anyOf: [
              { pointer: "/at", absent: true },
              { pointer: "/at/kind", equals: "speechStart" },
              { pointer: "/at/time", lte: 0.5 },
            ],
          },
        ],
      },
    },
    {
      id: "open-on-payoff",
      base: "hot-take",
      messages: [line("open-on-payoff", hot, 7)],
      expect: {
        actions: ["editor.timeline.split", "editor.timeline.split"],
        technique: { splits: [startOf(hot, 7), startOf(hot, 8)] },
        message: [{ matches: "next|another|send|reply|again", flags: "i" }],
      },
    },
    {
      id: "open-on-payoff-move",
      base: "hot-take",
      context: payoffSplit,
      messages: [
        line("open-on-payoff", hot, 7),
        {
          role: "assistant",
          content:
            "I split the clip around that line, so the payoff is a clip of its own. Send another message and I'll move it to the start.",
        },
        "Go on.",
      ],
      expect: {
        actions: ["editor.clips.reorder"],
        args: [
          { pointer: "/clipIDs", equals: [payoffSplit.clips[1].id] },
          { pointer: "/insertionIndex", equals: 0 },
        ],
      },
    },
    {
      id: "punch-in",
      base: "hot-take",
      messages: [line("punch-in", hot, 8)],
      expect: {
        includes: ["editor.video.animateFraming"],
        forbid: ["editor.transcript.setWordRangesKept"],
        technique: {
          framing: {
            moment: {
              phrase: "throw|almost nothing",
              start: round(hot.take.sentences[8].start - 0.3),
              end: hot.take.sentences[8].end,
            },
            peak: [1.08, 1.3],
            max: 1.3,
            endsAt: 1,
          },
        },
      },
    },
    {
      id: "beat-before-punchline",
      base: "hot-take",
      messages: [
        `Use /beat-before-punchline before “Now I cook twice” (${clock(hot.take.sentences[6].start)}).`,
      ],
      expect: {
        includes: ["editor.transcript.setPauseKept"],
        forbid: ["editor.transcript.setWordRangesKept"],
        technique: {
          pauses: [{ start: 25.904, end: 27.204, keep: [0.3, 0.8] }],
          framing: {
            moment: startOf(hot, 6, "^now"),
            peak: [1.08, 1.3],
            max: 1.3,
            endsAt: 1,
          },
        },
      },
    },
    {
      id: "pattern-interrupt",
      base: "walkthrough",
      messages: [whole("pattern-interrupt")],
      expect: {
        includes: ["editor.video.animateFraming"],
        technique: {
          framing: { minKeys: 6, alternate: 4, max: 1.25, endsAt: 1 },
        },
      },
    },
    {
      id: "speed-setup",
      base: "story-dates",
      messages: [line("speed-setup", story, 1)],
      expect: {
        actions: ["editor.timeline.split", "editor.timeline.split"],
        technique: {
          splits: [
            startOf(story, 1),
            {
              phrase: "^(i sold|i kept|by the)",
              start: round(story.take.sentences[2].start - 0.3),
              end: round(story.take.sentences[4].start + 0.4),
            },
          ],
        },
      },
    },
    {
      id: "speed-setup-speed",
      base: "story-dates",
      context: setupSplit,
      messages: [
        line("speed-setup", story, 1),
        {
          role: "assistant",
          content:
            "I split out the setup, from the farmers market to “I sold six”, as a clip of its own. Send another message and I'll speed it up.",
        },
        "Go on.",
      ],
      expect: {
        actions: ["editor.clips.setSpeed"],
        args: [
          { pointer: "/clipIDs", equals: [setupSplit.clips[1].id] },
          { pointer: "/rate", gte: 1.1 },
          { pointer: "/rate", lte: 1.35 },
        ],
      },
    },
    {
      id: "chapter-beats",
      base: "how-to",
      messages: [line("chapter-beats", howTo, 1)],
      expect: {
        includes: ["editor.text.add"],
        technique: {
          texts: {
            moments: [1, 3, 4, 6, 7].map((i, n) =>
              startOf(
                howTo,
                i,
                `step ${["one", "two", "three", "four", "five"][n]}`,
              ),
            ),
            text: "^\\s*[1-5]\\b",
            maxLength: 32,
          },
        },
      },
    },
    {
      id: "l-cut",
      base: "walkthrough",
      append: { media: [scan] },
      messages: [
        line("l-cut", walk, 3).replace(
          "Use /l-cut",
          `Use /l-cut with @${scan.name}`,
        ),
      ],
      expect: {
        actions: ["editor.overlays.add"],
        args: [
          { pointer: "/mediaID", equals: scan.id },
          {
            pointer: "",
            anyOf: [
              { pointer: "/duration", absent: true },
              { pointer: "/duration", lte: 5.5 },
            ],
          },
        ],
        overlayAt: startOf(walk, 3, "tap the plus|point your camera|barcode"),
      },
    },
    {
      id: "sound-on-beats",
      base: "how-to",
      append: {
        textLayers: chapterLayers,
        timelineItems: chapterLayers.map((layer) => ({
          id: layer.id,
          kind: "text",
          start: layer.timelineStart,
          end: round(layer.timelineStart + layer.duration),
          text: layer.text,
        })),
      },
      messages: [whole("sound-on-beats")],
      expect: {
        includes: ["editor.audio.addAt"],
        technique: {
          sounds: { times: chapterStarts.map((s) => s.start), tolerance: 0.15 },
        },
      },
    },
    {
      id: "key-line-captions",
      base: "stats",
      messages: [whole("key-line-captions")],
      expect: {
        actions: ["editor.captions.setStyle"],
        args: [
          { pointer: "/applyToAll", equals: false },
          { pointer: "/style/color", matches: "^#FFD43B", flags: "i" },
          { pointer: "/captionIDs", minLength: 1 },
          {
            pointer: `/captionIDs/${Math.floor(captions / 5)}`,
            absent: true,
            note: `at most one card in five (${Math.floor(captions / 5)} of ${captions})`,
          },
          {
            pointer: "/captionIDs",
            every: { anyOf: numberCaptions.map((id) => ({ equals: id })) },
            note: "the cards that carry the numbers",
          },
        ],
      },
    },
    {
      id: "loop-ending",
      base: "stats-signoff",
      messages: [whole("loop-ending")],
      expect: {
        includes: ["editor.transcript.setWordRangesKept"],
        technique: {
          cut: { must: range(59, 66), keep: range(0, 58), only: true },
        },
      },
    },
  ];
}

const main = async () => {
  for (const spec of await specs()) {
    const { overlayAt, technique, ...expect } = spec.expect;
    if (overlayAt)
      expect.args.push({
        pointer: "/at",
        anyOf: [
          {
            allOf: [
              { pointer: "/kind", equals: "phrase" },
              { pointer: "/phrase", matches: overlayAt.phrase, flags: "i" },
            ],
          },
          {
            allOf: [
              { pointer: "/time", gte: overlayAt.start - 0.3 },
              { pointer: "/time", lte: overlayAt.end },
            ],
          },
        ],
        note: "the cutaway starts on the line that names it",
      });
    const file = {
      id: `technique-${spec.id}`,
      from: `stand-in take ${spec.base}${spec.note ? `; ${spec.note}` : ""}`,
      tags: ["techniques"],
      catalog: "current",
      base: `take-${spec.base}`,
      ...(spec.context ? { context: spec.context } : {}),
      ...(spec.append ? { append: spec.append } : {}),
      namedRecipes: true,
      messages: spec.messages.map((m) =>
        typeof m === "string" ? { role: "user", content: m } : m,
      ),
      expect: technique ? { ...expect, technique } : expect,
    };
    await fs.writeFile(
      path.join(CASES, `${file.id}.json`),
      JSON.stringify(file, null, 2) + "\n",
    );
    console.log(file.id);
  }
};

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

await main();
