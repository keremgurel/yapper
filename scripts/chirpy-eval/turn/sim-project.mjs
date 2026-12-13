import { createHash } from "node:crypto";

/**
 * A stand-in for the Mac's project during a v2 eval turn: the snapshot a
 * case starts from, plus the few things edits change that the next step
 * must see (words cut, blocks placed, captions, revision). It resolves
 * phrase anchors the way TimelineCue does, closely enough for scoring, and
 * rebuilds `transcript`, `speech` and the caption cards after a cut.
 *
 * Word times come from the base's `take` block (sentence start and end,
 * spread evenly over its words), the same synthetic pace build.mjs uses.
 */
export class SimProject {
  constructor(context, take) {
    this.context = structuredClone(context);
    this.originalDuration = context.duration;
    this.words = take ? wordsFromTake(context, take) : [];
    this.history = [];
    this.future = [];
    if (this.words.length) this.rebuildSpeech(false);
  }

  snapshot() {
    return structuredClone(this.context);
  }

  /** Save the state an act starts from, for editor.history.restore. */
  checkpoint() {
    this.history.push(
      structuredClone({ context: this.context, words: this.words }),
    );
    this.future = [];
  }

  restore(direction) {
    const from = direction === "undo" ? this.history : this.future;
    const to = direction === "undo" ? this.future : this.history;
    const saved = from.pop();
    if (!saved) return false;
    to.push(structuredClone({ context: this.context, words: this.words }));
    const revision = this.context.revision;
    this.context = saved.context;
    this.words = saved.words;
    this.context.revision = revision + 1;
    this.context.canUndo = this.history.length > 0;
    this.context.canRedo = this.future.length > 0;
    return true;
  }

  bump() {
    this.context.revision += 1;
    this.context.canUndo = true;
  }

  /** Kept words in timeline order with timeline times. */
  kept() {
    return this.words.filter((w) => w.kept);
  }

  setKept(first, last, kept) {
    let changed = 0;
    for (const word of this.words)
      if (word.n >= first && word.n <= last && word.kept !== kept) {
        word.kept = kept;
        changed++;
      }
    if (changed) this.rebuildSpeech(true);
    return changed;
  }

  /** Timeline seconds of an anchor, or null when it cannot be found. */
  resolve(anchor, edge = "start") {
    if (!anchor) return null;
    const offset = anchor.offset ?? 0;
    switch (anchor.kind) {
      case "time":
        return anchor.time + offset;
      case "playhead":
        return (this.context.playhead ?? 0) + offset;
      case "speechStart":
        return (this.kept()[0]?.time ?? 0) + offset;
      case "phrase": {
        const match = this.find(anchor.phrase, anchor.occurrence ?? 1);
        if (!match) return null;
        return (edge === "start" ? match[0].time : match.at(-1).end) + offset;
      }
      case "event": {
        const event = (this.context.animationEvents ?? []).find(
          (e) => e.id === anchor.eventID,
        );
        return event ? event.time + offset : null;
      }
      default:
        return null;
    }
  }

  find(phrase, occurrence) {
    const want = tokens(phrase);
    if (!want.length) return null;
    const kept = this.kept();
    const flat = kept.map((w) => tokens(w.text).join(" "));
    let seen = 0;
    for (let i = 0; i < kept.length; i++) {
      let j = 0;
      let k = i;
      const parts = [];
      while (j < want.length && k < kept.length) {
        const wordTokens = flat[k].split(" ").filter(Boolean);
        if (!wordTokens.length) {
          k++;
          continue;
        }
        if (!wordTokens.every((t, x) => t === want[j + x])) break;
        j += wordTokens.length;
        parts.push(kept[k]);
        k++;
      }
      if (j >= want.length && ++seen === occurrence) return parts;
    }
    return null;
  }

  /** End of the sentence that holds a moment. */
  sentenceEnd(time) {
    const kept = this.kept();
    const start = kept.findIndex((w) => w.end > time);
    for (let i = Math.max(0, start); i < kept.length; i++)
      if (/[.!?]["”')]*$/.test(kept[i].text)) return kept[i].end;
    return this.context.duration;
  }

  rebuildSpeech(afterCut) {
    let offset = 0;
    this.words.forEach((word, index) => {
      word.time = word.sourceTime - offset;
      word.end = word.sourceEnd - offset;
      if (!word.kept) {
        const next = this.words[index + 1];
        offset += (next ? next.sourceTime : word.sourceEnd) - word.sourceTime;
      }
    });
    this.context.duration = round(this.originalDuration - offset);
    this.context.speech = this.kept().map((w) => ({
      text: w.text,
      time: round(w.time),
      end: round(w.end),
    }));
    if (!afterCut) return;
    this.context.transcript = this.renderTranscript();
    this.rebuildCaptions();
  }

  renderTranscript() {
    const byNumber = new Map(this.words.map((w) => [w.n, w]));
    return (this.context.transcript ?? []).map((run) => ({
      ...run,
      text: run.text.replace(/\[?(\d+):([^\s\]]+)\]?/g, (whole, n, text) => {
        const word = byNumber.get(Number(n));
        if (!word) return whole;
        return word.kept ? `${n}:${text}` : `[${n}:${text}]`;
      }),
    }));
  }

  rebuildCaptions() {
    const items = (this.context.timelineItems ?? []).filter(
      (item) => item.kind !== "caption",
    );
    const kept = this.kept();
    for (let i = 0; i < kept.length; i += 3) {
      const group = kept.slice(i, i + 3);
      items.push({
        id: uuidFrom(`caption:${group[0].n}`),
        kind: "caption",
        start: round(group[0].time),
        end: round(group.at(-1).end),
        text: group.map((w) => w.text).join(" "),
      });
    }
    for (const item of items)
      if (item.kind === "clip") item.end = this.context.duration;
    this.context.timelineItems = items.sort((a, b) => a.start - b.start);
  }
}

function wordsFromTake(context, take) {
  const text = (context.transcript ?? []).map((run) => run.text).join(" ");
  const all = [...text.matchAll(/(\[)?(\d+):([^\s\]]+)\]?/g)].map((m) => ({
    n: Number(m[2]),
    text: m[3],
    kept: !m[1],
  }));
  const words = [];
  for (const sentence of take.sentences ?? []) {
    const inSentence = all.filter(
      (w) => w.n >= sentence.first && w.n <= sentence.last,
    );
    const step =
      (sentence.end - sentence.start) / Math.max(1, inSentence.length);
    inSentence.forEach((word, i) => {
      const start = sentence.start + i * step;
      words.push({ ...word, sourceTime: start, sourceEnd: start + step * 0.9 });
    });
  }
  return words;
}

export function tokens(text) {
  return String(text ?? "")
    .normalize("NFKD")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

export function uuidFrom(seed) {
  const hex = createHash("sha256").update(seed).digest("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`.toUpperCase();
}

const round = (value) => Math.round(value * 1000) / 1000;
