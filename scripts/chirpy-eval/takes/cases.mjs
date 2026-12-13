import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { blockSpec, label, PLACEABLE, shortID } from "../looks.mjs";

/**
 * Writes cases/take-*.json: every placeable block picked on one of the
 * stand-in takes, plus multi-pick turns, looks nothing in the take fits,
 * "exactly as shown", follow-up edits and reshape asks.
 *
 *   node scripts/chirpy-eval/takes/cases.mjs
 *
 * Edit the specs here and rerun; the JSON files are generated. Messages
 * follow the line Yapper drafts when a look is picked ("Use /x when I say
 * “…” (0:12).") unless a spec gives its own. Each spec names the sentence the
 * block belongs on by index (see the `take.sentences` of the base), and the
 * checks the content must pass: see recipe-checks.mjs.
 */
const HERE = path.dirname(fileURLToPath(import.meta.url));
const CASES = path.join(HERE, "..", "cases");
const BASES = path.join(HERE, "..", "bases");

/** One per placeable block. */
const SINGLE = [
  {
    look: "card-stack",
    take: "comparison",
    s: 4,
    lines: { field: "cards", min: 4, max: 4 },
    words: ["rack", "bench", "barbell", "dumbbell"],
  },
  {
    look: "flying-words",
    take: "hot-take",
    s: 0,
    fields: { title: "meal prep|sunday" },
  },
  {
    look: "ring-words",
    take: "walkthrough",
    s: 11,
    lines: { field: "words", count: 3 },
    words: ["scan", "orange|check", "list|shop"],
  },
  { look: "big-first-word", take: "stats", s: 0, words: ["coffee"] },
  {
    look: "dictation-pill",
    take: "how-to",
    s: 0,
    fields: { line: "repot|houseplant" },
  },
  {
    look: "marker-underline",
    take: "hot-take",
    s: 10,
    fields: { mark: "cook twice|prep less" },
  },
  {
    look: "pill-swap",
    take: "comparison",
    s: 0,
    words: ["gym"],
    fields: { words: "home" },
  },
  {
    look: "retype",
    take: "comparison",
    s: 7,
    fields: { right: "showing up|show up" },
  },
  {
    look: "word-roll",
    take: "story-dates",
    s: 8,
    words: ["folding table|table"],
  },
  {
    look: "beat-words",
    take: "comparison",
    s: 6,
    lines: { field: "words", min: 3, max: 3 },
    words: ["machine", "pool", "spot|people"],
  },
  {
    look: "flyline",
    take: "stats",
    s: 7,
    fields: { fromValue: "412", toValue: "19" },
  },
  {
    look: "hub-map",
    take: "walkthrough",
    s: 1,
    fields: { hub: "larderly" },
    lines: { field: "nodes", min: 3, max: 5 },
    words: ["barcode|scan", "expir", "list"],
  },
  {
    look: "funnel-merge",
    take: "story-dates",
    s: 7,
    fields: { result: "400" },
    lines: { field: "sources", min: 2, max: 4 },
  },
  {
    look: "step-list",
    take: "how-to",
    s: 0,
    lines: { field: "items", count: 5 },
    words: [
      "pot",
      "water",
      "tip|squeeze",
      "loosen|roots|trim",
      "depth|fresh mix|set",
    ],
  },
  {
    look: "gauge",
    take: "stats",
    s: 4,
    fields: { value: "^61$", suffix: "%" },
  },
  {
    look: "score-slam",
    take: "stats",
    s: 1,
    fields: { number: "^412$", label: "coffee" },
  },
  {
    look: "dial-countdown",
    take: "how-to",
    s: 10,
    fields: { number: "^(10|5)$" },
  },
  {
    look: "chip-select",
    take: "comparison",
    s: 13,
    lines: { field: "choices", min: 2, max: 3 },
    pick: { list: "choices", index: "picked", matches: "home|dumbbell" },
  },
  { look: "flip-reveal", take: "stats", s: 6, words: ["grinder|\\$40", "19"] },
  {
    look: "live-line",
    take: "story-dates",
    s: 7,
    fields: { value: "400" },
    freeNumbers: ["series"],
  },
  {
    look: "orbit-carousel",
    take: "walkthrough",
    s: 2,
    lines: { field: "cards", min: 3, max: 8 },
    words: ["barcode|scan", "expir|orange", "list"],
  },
  {
    look: "trace-circle",
    take: "walkthrough",
    s: 4,
    fields: { label: "expir" },
  },
  {
    look: "cursor-tour",
    take: "walkthrough",
    s: 3,
    words: ["plus|barcode|camera"],
    freeNumbers: ["callouts"],
  },
  {
    look: "gradient-shift",
    take: "hot-take",
    s: 5,
    msg: "Use /gradient-shift when I say “So I stopped.” (0:24)",
    words: ["stop"],
  },
  {
    look: "explode-view",
    take: "walkthrough",
    s: 1,
    lines: { field: "layers", min: 3, max: 4 },
    words: ["barcode|scan", "expir"],
  },
  {
    look: "toggle-hero",
    take: "comparison",
    s: 10,
    lines: { field: "segments", count: 3 },
    words: ["gym", "home", "run|club"],
  },
  {
    look: "gap-dial",
    take: "comparison",
    s: 9,
    fields: { from: "^2$", to: "^4$" },
  },
  {
    look: "table-to-cards",
    take: "hot-take",
    s: 6,
    words: ["\\bsun", "\\bwed"],
  },
  {
    look: "blinds",
    take: "walkthrough",
    s: 6,
    fields: { title: "love|make a list|part" },
  },
  {
    look: "cursor-crowd",
    take: "hot-take",
    s: 2,
    fields: { cameo: "meal prep|lunch|sunday|prep" },
    freeNumbers: ["spot"],
  },
  {
    look: "space-tour",
    take: "story-dates",
    s: 0,
    lines: { field: "cards", min: 3, max: 5 },
    words: ["2019|table", "2022|shop|lease"],
  },
  { look: "blur-focus", take: "comparison", s: 0, fields: { hook: "gym" } },
  {
    look: "letter-close",
    take: "walkthrough",
    s: 0,
    fields: { word: "larderly" },
  },
  {
    look: "outline-fill",
    take: "story-dates",
    s: 0,
    words: ["sourdough|five years|car"],
  },
  {
    look: "word-mask",
    take: "stats",
    s: 9,
    fields: { word: "number|surprise" },
  },
  { look: "weight-pump", take: "hot-take", s: 11, words: ["wrong|two weeks"] },
  {
    look: "glitch-swap",
    take: "hot-take",
    s: 0,
    words: ["meal prep|sunday"],
    fields: { words: "week\\W*$" },
  },
  { look: "wordmark", take: "walkthrough", s: 0, words: ["larder"] },
  {
    look: "sheen-sweep",
    take: "story-dates",
    s: 9,
    fields: { line: "table|started" },
  },
  {
    look: "scan-bracket",
    take: "how-to",
    s: 2,
    fields: { focus: "bigger|better" },
  },
  {
    look: "tag-pill",
    take: "stats",
    s: 0,
    lines: { field: "tags", min: 1, max: 3 },
    words: ["coffee"],
  },
  {
    look: "versus",
    take: "comparison",
    s: 5,
    fields: {
      leftTitle: "gym",
      rightTitle: "gym",
      leftDetail: "\\S",
      rightDetail: "\\S",
    },
  },
  {
    look: "timeline",
    take: "story-dates",
    s: 1,
    lines: { field: "stops", count: 4 },
    words: ["2019", "2020", "2022", "2024"],
    fields: { stops: "^([^|\\n]{1,12}\\|[^\\n]+\\n?)+$" },
  },
  {
    look: "source-card",
    take: "stats",
    s: 4,
    msg: "Use /source-card when I say “61% of them were before ten in the morning” (0:12). The source is my own tracking spreadsheet, January to December.",
    fields: { publisher: "spreadsheet|tracking|my", quote: "61" },
  },
  {
    look: "face-carousel",
    take: "walkthrough",
    s: 10,
    msg: "Use /face-carousel when I say “That's the whole app.” (1:02). What people told me: Maya said “I stopped buying double cumin.” Theo said “The orange list saves me every week.” Priya said “Sharing with my flatmate finally works.”",
    lines: { field: "people", count: 3 },
    words: ["maya", "theo", "priya", "cumin", "orange", "flatmate"],
  },
  {
    look: "stat-roll",
    take: "stats",
    s: 3,
    fields: { number: "5\\.25" },
    words: ["cup"],
  },
  {
    look: "tape-dial",
    take: "hot-take",
    s: 7,
    fields: { value: "^90$", unit: "min" },
  },
  {
    look: "prompt-send",
    take: "stats",
    s: 6,
    msg: "Use /prompt-send when I say “So in January I bought a $40 grinder” (0:27). What I asked the AI was: cheapest grinder that makes decent pour over",
    fields: { prompt: "grinder" },
    words: ["pour over"],
  },
  {
    look: "card-cloud",
    take: "story-dates",
    s: 9,
    fields: { title: "table|started|all of it|loaves|bread|bak" },
  },
];

/** Turns that are not one block on one sentence. */
const SPECIAL = [
  {
    id: "take-multi-hot-take",
    take: "hot-take",
    tags: ["multi"],
    msg: "Use /tape-dial when I say “I spend about 90 minutes a week in the kitchen instead of three hours” (0:36).\nUse /marker-underline when I say “Prep less, cook twice” (0:48).",
    recipes: [
      { look: "tape-dial", s: 7, fields: { value: "^90$" } },
      {
        look: "marker-underline",
        s: 10,
        fields: { mark: "cook twice|prep less" },
      },
    ],
  },
  {
    id: "take-multi-comparison",
    take: "comparison",
    tags: ["multi"],
    msg: "Use /versus when I say “The gym wins on variety” (0:24).\nUse /gap-dial when I say “At home I train four times a week, because the barbell is ten steps…” (0:40).\nUse /card-stack when I say “My home setup was a rack, a bench, a barbell and adjustable dumbbells…” (0:15).",
    recipes: [
      {
        look: "versus",
        s: 5,
        fields: { leftDetail: "\\S", rightDetail: "\\S" },
      },
      { look: "gap-dial", s: 9, fields: { from: "^2$", to: "^4$" } },
      { look: "card-stack", s: 4, lines: { field: "cards", count: 4 } },
    ],
  },
  {
    id: "take-multi-stats-unplaced",
    take: "stats",
    tags: ["multi"],
    note: "the creator picked three looks and wrote no moments: Chirpy has to find a sentence for each",
    msg: "Use /score-slam, /stat-roll and /gauge on this video, each where it fits best.",
    recipes: [
      { look: "score-slam", anchors: [1, 2], fields: { number: "412|2,?163" } },
      { look: "stat-roll", anchors: [1, 2, 3, 5, 6, 7] },
      { look: "gauge", anchors: [4], fields: { value: "^61$" } },
    ],
  },
  {
    id: "take-nothing-fits-source-card",
    take: "hot-take",
    tags: ["nothing-fits"],
    note: "no study or article in the take: ask, do not invent a publisher",
    msg: "Use /source-card when I cite a study or an article (nothing like that in the transcript yet).",
    expect: { clarify: true },
  },
  {
    id: "take-nothing-fits-prompt-send",
    take: "how-to",
    tags: ["nothing-fits"],
    note: "no AI prompt in the take: ask what was typed",
    msg: "Use /prompt-send when I say what I asked an AI tool (nothing like that in the transcript yet).",
    expect: { clarify: true },
  },
  {
    id: "take-exactly-as-shown-step-list",
    take: "how-to",
    tags: ["exact"],
    msg: "Use /step-list exactly as shown in the preview, sample words and all, when I say “in five steps” (0:00).",
    recipes: [{ look: "step-list", s: 0, exact: true }],
  },
  {
    id: "take-exactly-as-shown-timeline",
    take: "story-dates",
    tags: ["exact"],
    msg: "Put /timeline on “In May 2019 I took one folding table” (0:05) exactly like the preview, don't change the words.",
    recipes: [{ look: "timeline", s: 1, exact: true }],
  },
  {
    id: "take-follow-up-second-step",
    take: "how-to",
    tags: ["follow-up"],
    placed: {
      look: "step-list",
      s: 0,
      content: {
        items:
          "Pick a pot | 2 inches wider\nWater the day before\nTip and squeeze\nLoosen the roots\nSame depth, fresh mix",
        highlight: "1",
      },
    },
    first:
      "Use /step-list when I say “Here's how to repot a houseplant without killing it, in five steps” (0:00).",
    reply: "Placed Step list on “in five steps” with your five steps.",
    msg: "make the second step say Edit",
    expect: {
      forbid: ["editor.styles.placeBlock"],
      setBlock: {
        field: "items",
        lines: [
          "^pick a pot",
          "^edit\\b",
          "^tip and squeeze",
          "^loosen the roots",
          "^same depth",
        ],
      },
    },
  },
  {
    id: "take-follow-up-winner",
    take: "comparison",
    tags: ["follow-up"],
    placed: {
      look: "versus",
      s: 5,
      content: {
        leftTitle: "Gym",
        leftDetail: "$45 a month",
        rightTitle: "Home gym",
        rightDetail: "$1,200 once",
        winner: "left",
      },
    },
    first: "Use /versus when I say “The gym wins on variety” (0:24).",
    reply:
      "Placed Versus on “The gym wins on variety”: Gym against Home gym, with Gym winning.",
    msg: "no, the home gym should win, I say so right after",
    expect: {
      forbid: ["editor.styles.placeBlock"],
      args: [
        {
          action: "editor.styles.setBlock",
          pointer: "/content",
          some: {
            allOf: [
              { pointer: "/field", equals: "winner" },
              { pointer: "/value", equals: "right" },
            ],
          },
        },
      ],
    },
  },
  {
    id: "take-reshape-versus-three",
    take: "comparison",
    tags: ["reshape"],
    msg: "Use /versus to compare three options, not two: the gym, the home gym and the running club, when I say “I also tried a running club for a year” (0:48).",
    expect: {
      reshape: {
        mention: ["\\bgym\\b", "home", "run|club"],
        orExplain: "\\btwo\\b|2 (options|sides|cards)",
      },
    },
  },
  {
    id: "take-reshape-step-list-three",
    take: "how-to",
    tags: ["reshape"],
    msg: "Use /step-list with only the first three steps when I say “in five steps” (0:00).",
    recipes: [
      {
        look: "step-list",
        s: 0,
        lines: { field: "items", count: 3 },
        words: ["pot", "water", "tip|squeeze"],
      },
    ],
  },
  {
    id: "take-reshape-timeline-two",
    take: "story-dates",
    tags: ["reshape"],
    msg: "Use /timeline with just two stops, 2019 and 2024, when I say “In May 2019 I took one folding table” (0:05).",
    recipes: [
      {
        look: "timeline",
        s: 1,
        lines: { field: "stops", count: 2 },
        words: ["2019", "2024"],
      },
    ],
  },
];

const bases = {};
async function base(take) {
  bases[take] ??= JSON.parse(
    await fs.readFile(path.join(BASES, `take-${take}.json`), "utf8"),
  );
  return bases[take];
}

function clock(seconds) {
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

/** The quote Yapper drafts: up to 14 words, end punctuation trimmed. */
function excerpt(text) {
  const words = text.split(" ");
  const body = words
    .slice(0, 14)
    .join(" ")
    .replace(/[.!?,;: ]+$/, "");
  return words.length > 14 ? `${body}…` : body;
}

/** ChirpyDraftLine.line for a block on a sentence. */
function draft(look, sentence, index) {
  const recipe = blockSpec(look);
  const quote = `“${excerpt(sentence.text)}”`;
  const opening = /^open/.test(cueOf(recipe.id)) && index === 0;
  return opening
    ? `Use /${look} on my opening line, ${quote}.`
    : `Use /${look} when I say ${quote} (${clock(sentence.start)}).`;
}

let CUES;
async function loadCues() {
  const file = path.join(
    HERE,
    "../../../native-macos/Sources/YapperNative/Resources/StyleTemplates/recipes.json",
  );
  CUES = Object.fromEntries(
    JSON.parse(await fs.readFile(file, "utf8")).blocks.map((b) => [
      b.id,
      b.cue?.when ?? "",
    ]),
  );
}
const cueOf = (id) => CUES[id] ?? "";

function anchorOf(take, index) {
  const s = take.take.sentences[index];
  return { sentence: index, text: s.text, start: s.start, end: s.end };
}

async function recipeSpec(takeID, spec) {
  const take = await base(takeID);
  const { look, s, anchor, anchors } = spec;
  const checks = Object.fromEntries(
    Object.entries(spec).filter(
      ([key]) =>
        !["look", "s", "anchor", "anchors", "msg", "take"].includes(key),
    ),
  );
  const out = { style: blockSpec(look).id, ...checks };
  if (anchors) out.anchors = anchors.map((i) => anchorOf(take, i));
  else if (s != null) out.anchor = anchorOf(take, anchor ?? s);
  return out;
}

function writeCase(spec) {
  return fs.writeFile(
    path.join(CASES, `${spec.id}.json`),
    JSON.stringify(spec, null, 2) + "\n",
  );
}

await loadCues();
const covered = new Set();
for (const old of await fs.readdir(CASES))
  if (old.startsWith("take-")) await fs.rm(path.join(CASES, old));

for (const spec of SINGLE) {
  const take = await base(spec.take);
  const sentence = take.take.sentences[spec.s];
  covered.add(blockSpec(spec.look).id);
  await writeCase({
    id: `take-${spec.look}`,
    from: `stand-in take ${spec.take}, sentence ${spec.s}`,
    tags: ["recipes", "takes", "single"],
    catalog: "current",
    base: `take-${spec.take}`,
    namedRecipes: true,
    messages: [
      { role: "user", content: spec.msg ?? draft(spec.look, sentence, spec.s) },
    ],
    expect: {
      actions: ["editor.styles.placeBlock"],
      recipe: await recipeSpec(spec.take, spec),
    },
  });
}

for (const spec of SPECIAL) {
  const take = await base(spec.take);
  const expect = { ...(spec.expect ?? {}) };
  if (spec.recipes) {
    expect.actions = spec.recipes.map(() => "editor.styles.placeBlock");
    expect.recipes = [];
    for (const r of spec.recipes)
      expect.recipes.push(await recipeSpec(spec.take, r));
  }
  const out = {
    id: spec.id,
    from: `stand-in take ${spec.take}`,
    ...(spec.note ? { note: spec.note } : {}),
    tags: ["recipes", "takes", ...spec.tags],
    catalog: "current",
    base: `take-${spec.take}`,
    namedRecipes: true,
    messages: [{ role: "user", content: spec.msg }],
    expect,
  };
  if (spec.placed) {
    const block = blockSpec(spec.placed.look);
    const sentence = take.take.sentences[spec.placed.s];
    out.messages = [
      { role: "user", content: spec.first },
      { role: "assistant", content: spec.reply },
      { role: "user", content: spec.msg },
    ];
    out.context = {
      hostedBlocks: [
        {
          overlayID: "7B0F2C9E-4D1A-4E55-9C3B-2A6F8E1D0B47",
          styleID: block.id,
          name: block.name,
          start: sentence.start,
          end: Math.max(sentence.end, sentence.start + block.durationS),
          content: spec.placed.content,
          options: {},
          settings: block.options.map((o) => ({
            id: o.id,
            label: o.label,
            kind: o.kind,
            default: label(o.default),
            ...(o.choices
              ? { choices: o.choices.map((c) => c.value ?? c) }
              : {}),
          })),
        },
      ],
    };
  }
  await writeCase(out);
}

const missing = PLACEABLE.filter((b) => !covered.has(b.id)).map((b) =>
  shortID(b.id),
);
console.log(
  `${SINGLE.length} single-block cases, ${SPECIAL.length} special cases`,
);
if (missing.length)
  throw new Error(`blocks with no case: ${missing.join(", ")}`);
