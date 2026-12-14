/**
 * Checks for an editing technique carried out on a stand-in take. Every
 * failure starts with a [tag] so the report can rank failure patterns.
 *
 *   expect.technique
 *     cut        {must: [n], keep: [n], only: true}: word numbers that every
 *                editor.transcript.setWordRangesKept kept:false together
 *                must cover, must leave alone, and (only) nothing else
 *     pauses     [{start, end, keep: [min, max]}]: recording seconds of a
 *                pause and how much of it may stay after setPauseKept
 *     splits     [moment]: each needs its own editor.timeline.split there
 *     framing    {moment, peak: [min, max], max, minKeys, endsAt, alternate}
 *     texts      {moments: [moment], text: regex, maxLength}: one
 *                editor.text.add per moment, in any order
 *     sounds     {times: [t], tolerance}: editor.audio.addAt time anchors
 *
 * A moment is {phrase: regex on a phrase anchor, start, end}: a phrase anchor
 * passes when the regex matches it, a time anchor (plus its offset) when it
 * falls inside [start, end], speechStart when start is 0.
 */
export function techniqueFailures(spec, plan) {
  const failures = [];
  if (spec.cut) failures.push(...checkCut(spec.cut, plan));
  for (const pause of spec.pauses ?? [])
    failures.push(...checkPause(pause, plan));
  if (spec.splits) failures.push(...checkSplits(spec.splits, plan));
  if (spec.framing) failures.push(...checkFraming(spec.framing, plan));
  if (spec.texts) failures.push(...checkTexts(spec.texts, plan));
  if (spec.sounds) failures.push(...checkSounds(spec.sounds, plan));
  return failures;
}

function calls(plan, action) {
  return plan.actions
    .filter((call) => call.action === action)
    .map((call) => call.arguments ?? {});
}

function checkCut(spec, plan) {
  const cut = new Set();
  for (const args of calls(plan, "editor.transcript.setWordRangesKept"))
    if (args.kept === false)
      for (const { first, last } of args.ranges ?? [])
        for (let n = first; n <= last; n++) cut.add(n);
  const failures = [];
  const missed = (spec.must ?? []).filter((n) => !cut.has(n));
  if (missed.length) failures.push(`[cut-missed] words ${missed.join(", ")}`);
  const wrong = (spec.keep ?? []).filter((n) => cut.has(n));
  if (wrong.length) failures.push(`[cut-wrong] words ${wrong.join(", ")}`);
  if (spec.only) {
    const extra = [...cut].filter(
      (n) => !(spec.must ?? []).includes(n) && !(spec.may ?? []).includes(n),
    );
    if (extra.length)
      failures.push(`[cut-extra] words ${extra.sort((a, b) => a - b)}`);
  }
  return failures;
}

function checkPause(spec, plan) {
  let removed = 0;
  for (const args of calls(plan, "editor.transcript.setPauseKept")) {
    if (args.kept !== false) continue;
    const overlap =
      Math.min(spec.end, args.end ?? 0) - Math.max(spec.start, args.start ?? 0);
    if (overlap > 0) removed += overlap;
  }
  const left = round(spec.end - spec.start - removed);
  const [min, max] = spec.keep;
  return left < min - 0.02 || left > max + 0.02
    ? [
        `[pause] ${spec.start}-${spec.end} keeps ${left} s, want ${min} to ${max}`,
      ]
    : [];
}

function checkSplits(moments, plan) {
  const ats = calls(plan, "editor.timeline.split").map((args) => args.at);
  const used = new Set();
  const failures = [];
  for (const moment of moments) {
    const i = ats.findIndex((at, j) => !used.has(j) && at_(at, moment));
    if (i < 0)
      failures.push(
        `[split] none at ${describe(moment)}; got ${JSON.stringify(ats)}`,
      );
    else used.add(i);
  }
  return failures;
}

function checkFraming(spec, plan) {
  const all = calls(plan, "editor.video.animateFraming");
  if (!all.length) return ["[framing] no editor.video.animateFraming"];
  const keys = all.flatMap((args) => args.keys ?? []);
  const scale = (key) => key.scaleMultiplier ?? 1;
  const failures = [];
  if (spec.minKeys && keys.length < spec.minKeys)
    failures.push(`[framing] ${keys.length} keys, want ${spec.minKeys}+`);
  if (spec.max && keys.some((key) => scale(key) > spec.max + 1e-6))
    failures.push(
      `[framing-too-far] a key goes past ${spec.max}: ${keys.map(scale)}`,
    );
  if (spec.peak) {
    const [min, max] = spec.peak;
    const peaks = keys.filter((k) => scale(k) >= min && scale(k) <= max);
    if (!peaks.length)
      failures.push(`[framing] no key between ${min} and ${max}`);
    else if (spec.moment && !peaks.some((k) => at_(k.at, spec.moment)))
      failures.push(
        `[framing-where] no punch at ${describe(spec.moment)}; got ${JSON.stringify(peaks.map((k) => k.at))}`,
      );
  }
  if (spec.endsAt !== undefined) {
    for (const args of all) {
      const last = args.keys?.at(-1);
      if (last && Math.abs(scale(last) - spec.endsAt) > 0.02)
        failures.push(`[framing-stuck] ends at ${scale(last)}`);
    }
  }
  if (spec.alternate) {
    const scales = keys.map(scale);
    let changes = 0;
    for (let i = 1; i < scales.length; i++)
      if (Math.abs(scales[i] - scales[i - 1]) >= 0.04) changes++;
    if (changes < spec.alternate)
      failures.push(
        `[framing-flat] ${changes} framing changes, want ${spec.alternate}+`,
      );
  }
  return failures;
}

function checkTexts(spec, plan) {
  const added = calls(plan, "editor.text.add");
  const failures = [];
  if (added.length !== spec.moments.length)
    failures.push(
      `[texts] ${added.length} text layers, want ${spec.moments.length}`,
    );
  const used = new Set();
  for (const moment of spec.moments) {
    const i = added.findIndex((a, j) => !used.has(j) && at_(a.at, moment));
    if (i < 0) failures.push(`[text-where] none at ${describe(moment)}`);
    else used.add(i);
  }
  for (const args of added) {
    if (spec.text && !new RegExp(spec.text, "i").test(args.text ?? ""))
      failures.push(`[text] “${args.text}” does not match /${spec.text}/`);
    if (spec.maxLength && (args.text ?? "").length > spec.maxLength)
      failures.push(`[text-long] “${args.text}” over ${spec.maxLength}`);
  }
  return failures;
}

function checkSounds(spec, plan) {
  const tolerance = spec.tolerance ?? 0.2;
  const times = calls(plan, "editor.audio.addAt").flatMap((args) =>
    (args.at ?? []).map((at) =>
      at?.kind === "time" ? at.time + (at.offset ?? 0) : null,
    ),
  );
  const failures = [];
  const missed = spec.times.filter(
    (t) => !times.some((s) => s !== null && Math.abs(s - t) <= tolerance),
  );
  if (missed.length) failures.push(`[sound-missed] at ${missed.join(", ")}`);
  const stray = times.filter(
    (s) => s === null || !spec.times.some((t) => Math.abs(s - t) <= tolerance),
  );
  if (stray.length)
    failures.push(`[sound-stray] ${stray.length} sounds off the beats`);
  return failures;
}

/** True when an anchor lands on the moment. */
function at_(at, moment) {
  if (!at) return false;
  if (at.kind === "phrase" && moment.phrase)
    return new RegExp(moment.phrase, "i").test(normal(at.phrase ?? ""));
  if (at.kind === "time" && Number.isFinite(at.time)) {
    const t = at.time + (at.offset ?? 0);
    return t >= moment.start && t <= moment.end;
  }
  if (at.kind === "speechStart") return moment.start === 0;
  return false;
}

function describe(moment) {
  return `${moment.phrase ? `/${moment.phrase}/ or ` : ""}${moment.start}-${moment.end} s`;
}

function normal(text) {
  return text.toLowerCase().replace(/[“”"]/g, "").replace(/[’]/g, "'");
}

function round(value) {
  return Math.round(value * 1000) / 1000;
}
