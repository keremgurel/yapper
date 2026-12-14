/**
 * The before and after loop a technique plays in the gallery, described as a
 * line from a stand-in take with marks on the words the technique changes.
 * The style runner draws it over the stand-in presenter; nothing here is the
 * creator's footage.
 *
 * Marks, written inside `script`:
 *
 *   {...}       cut in the after version (spans words)
 *   [...]       moved to the front in the after version
 *   <...>       played faster in the after version
 *   (...)       a cutaway covers the picture while these words are said
 *   *word*      the camera punches in on this word
 *   !word!      the caption card holding this word turns the accent colour
 *   ^word       a sound plays on this word
 *   |a>b|       a pause of a seconds before the edit and b seconds after it
 *   #Label#     a chapter label comes on with the next word
 */
export interface TechniqueDemo {
  script: string;
  /** A text hook over the first line in the after version. */
  hook?: string;
  /** The camera alternates a close and a wide frame at each sentence. */
  reframe?: boolean;
  /** The after version runs back into these first words, as a replay does. */
  loopInto?: string;
  /** Playback rate of the `<...>` words in the after version. */
  rate?: number;
}

export interface DemoWord {
  text: string;
  cut: boolean;
  moved: boolean;
  fast: boolean;
  cutaway: boolean;
  punch: boolean;
  accent: boolean;
  sound: boolean;
  /** The label that comes on with this word. */
  chapter?: string;
  /** Silence after this word, before and after the edit, in seconds. */
  pause?: readonly [before: number, after: number];
}

const SPANS = {
  "{": "cut",
  "[": "moved",
  "<": "fast",
  "(": "cutaway",
} as const;
const CLOSERS = {
  "}": "cut",
  "]": "moved",
  ">": "fast",
  ")": "cutaway",
} as const;
type Span = (typeof SPANS)[keyof typeof SPANS];

const PAUSE = /^\|(\d+(?:\.\d+)?)>(\d+(?:\.\d+)?)\|$/;

/** The marked-up script as words, each with what the technique does to it. */
export function parseDemoScript(script: string): DemoWord[] {
  const words: DemoWord[] = [];
  const open = new Set<Span>();
  let chapter: string | undefined;
  // Chapter labels hold spaces, so they are lifted out before splitting.
  const pieces = script.split(/(#[^#]+#)/).filter(Boolean);
  for (const piece of pieces) {
    if (piece.startsWith("#") && piece.endsWith("#")) {
      chapter = piece.slice(1, -1).trim();
      continue;
    }
    for (const raw of piece.split(/\s+/).filter(Boolean)) {
      const pause = PAUSE.exec(raw);
      if (pause) {
        const last = words.at(-1);
        if (!last) throw new Error(`A pause cannot open a demo script: ${raw}`);
        last.pause = [Number(pause[1]), Number(pause[2])];
        continue;
      }
      let token = raw;
      while (token[0] in SPANS) {
        open.add(SPANS[token[0] as keyof typeof SPANS]);
        token = token.slice(1);
      }
      const closing: Span[] = [];
      while (token.length && token.at(-1)! in CLOSERS) {
        closing.push(CLOSERS[token.at(-1) as keyof typeof CLOSERS]);
        token = token.slice(0, -1);
      }
      const sound = token.startsWith("^");
      if (sound) token = token.slice(1);
      const punch = /^\*.+\*/.test(token);
      const accent = /^!.+!/.test(token);
      token = token.replace(/^\*(.+?)\*/, "$1").replace(/^!(.+?)!/, "$1");
      if (!token) throw new Error(`Empty word in demo script near ${raw}`);
      words.push({
        text: token,
        cut: open.has("cut"),
        moved: open.has("moved"),
        fast: open.has("fast"),
        cutaway: open.has("cutaway"),
        punch,
        accent,
        sound,
        ...(chapter ? { chapter } : {}),
      });
      chapter = undefined;
      for (const span of closing) open.delete(span);
    }
  }
  if (open.size)
    throw new Error(`Unclosed ${[...open].join(", ")} in demo script`);
  return words;
}

/** The words as said after the edit: cut words gone, the moved line first. */
export function afterOrder(words: readonly DemoWord[]): DemoWord[] {
  const kept = words.filter((word) => !word.cut);
  return [
    ...kept.filter((word) => word.moved),
    ...kept.filter((word) => !word.moved),
  ];
}
