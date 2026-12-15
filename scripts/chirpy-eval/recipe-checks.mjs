import { blockSpec, leakPhrases, shortID } from "./looks.mjs";

/**
 * Checks for a picked look filled from the creator's take. Every failure
 * starts with a [tag] so the report can rank failure patterns.
 *
 *   expect.recipe / expect.recipes   one spec per block that must be placed:
 *     style      the block id (short form accepted in the plan)
 *     anchor     {sentence, text, start, end}, or anchors: [...], the
 *                sentence(s) `at` must land in
 *     words      regexes the joined content must match (creator's words)
 *     fields     {fieldId: regex} on single fields
 *     lines      {field, count} or {field, min, max}: list length
 *     exact      true: no content, so the preview's sample is drawn
 *     pick       {list, index, matches}: the picked line of a list
 *     winner     regex the winning side's title must match (Versus)
 *     freeNumbers fields whose numbers need not come from the take
 *   expect.setBlock   {field, lines: [regex per line]}: an edit in place
 *   expect.reshape    {mention: [regex], orExplain: regex}: a look asked to
 *                     hold more than it was built for: a placed block, or a
 *                     composed one whose brief or content names them all
 *
 * Always, for each placed block: every field exists, fits its maxLength and
 * takes one of its choices; nothing from the sample or the help examples
 * that the creator did not say; and no number the creator did not say.
 */
export function recipeFailures(expect, plan, input) {
  const failures = [];
  const spoken = creatorText(input);
  const specs = [expect.recipe ?? [], expect.recipes ?? []].flat();
  const used = new Set();
  for (const spec of specs) {
    const call = plan.actions.find(
      (c, i) =>
        !used.has(i) &&
        c.action === "editor.styles.placeBlock" &&
        sameStyle(c.arguments?.styleID, spec.style) &&
        used.add(i),
    );
    if (!call) {
      failures.push(`[missing] no editor.styles.placeBlock for ${spec.style}`);
      continue;
    }
    failures.push(...checkPlaced(spec, call.arguments, spoken));
  }
  for (const call of plan.actions)
    if (
      call.action === "editor.styles.placeBlock" &&
      !specs.some((s) => sameStyle(call.arguments?.styleID, s.style))
    )
      failures.push(
        ...generic(call.arguments, spoken).map((f) => `${f} (unasked block)`),
      );
  if (expect.setBlock) failures.push(...checkSetBlock(expect.setBlock, plan));
  if (expect.reshape) failures.push(...checkReshape(expect.reshape, plan));
  return failures;
}

function checkPlaced(spec, args, spoken) {
  const failures = [];
  const content = contentMap(args);
  const joined = Object.values(content).join("\n");
  const block = blockSpec(spec.style);

  if (spec.exact) {
    if (Object.values(content).some((v) => v.trim()))
      failures.push(
        `[exact] asked for the preview as shown, got content ${show(content)}`,
      );
  } else if (!joined.trim())
    failures.push(`[empty] placed with no content, so the sample shows`);
  else failures.push(...generic(args, spoken, spec.freeNumbers));

  const anchors = spec.anchors ?? (spec.anchor ? [spec.anchor] : []);
  if (anchors.length && !anchors.some((a) => anchorIn(args.at, a)))
    failures.push(
      `[anchor] at ${show(args.at)} is not in “${anchors.map((a) => a.text).join("” or “")}”`,
    );

  if (spec.exact) return failures;
  for (const pattern of spec.words ?? [])
    if (!new RegExp(pattern, "i").test(joined))
      failures.push(`[words] content lacks /${pattern}/: ${show(content)}`);
  for (const [field, pattern] of Object.entries(spec.fields ?? {}))
    if (!new RegExp(pattern, "i").test(content[field] ?? ""))
      failures.push(
        `[field] ${field} ${show(content[field])} want /${pattern}/`,
      );
  if (spec.lines) {
    const n = listLines(content[spec.lines.field]).length;
    const { count, min = count, max = count } = spec.lines;
    if (n < min || n > max)
      failures.push(
        `[count] ${spec.lines.field} has ${n} lines, want ${min === max ? min : `${min} to ${max}`}: ${show(content[spec.lines.field])}`,
      );
  }
  if (spec.pick) {
    const lines = listLines(content[spec.pick.list]);
    const index = Number(content[spec.pick.index] ?? 1);
    const picked = lines[index - 1];
    if (!picked || !new RegExp(spec.pick.matches, "i").test(picked))
      failures.push(
        `[pick] ${spec.pick.index}=${index} picks ${show(picked)} of ${show(lines)}, want /${spec.pick.matches}/`,
      );
  }
  if (spec.winner && block?.id === "cards.versus") {
    const side = content.winner;
    const title = side === "left" ? content.leftTitle : content.rightTitle;
    if (
      !["left", "right"].includes(side) ||
      !new RegExp(spec.winner, "i").test(title ?? "")
    )
      failures.push(
        `[winner] winner=${show(side)} lights ${show(title)}, want the side matching /${spec.winner}/`,
      );
  }
  return failures;
}

/** The checks every placed block gets, whatever the case asked. */
function generic(args, spoken, freeNumbers = []) {
  const failures = [];
  const block = blockSpec(args?.styleID ?? "");
  if (!block) return [`[style] unknown block ${show(args?.styleID)}`];
  const content = contentMap(args);
  for (const [id, value] of Object.entries(content)) {
    const field = block.content.find((f) => f.id === id);
    if (!field) {
      failures.push(`[field] ${block.name} has no field ${id}`);
      continue;
    }
    if (field.maxLength && value.length > field.maxLength)
      failures.push(
        `[length] ${id} is ${value.length} chars, max ${field.maxLength}: ${show(value)}`,
      );
    const choices = field.choices?.map((c) =>
      typeof c === "string" ? c : c.value,
    );
    if (choices && !choices.includes(value))
      failures.push(
        `[choice] ${id}=${show(value)} not one of ${choices.join(", ")}`,
      );
    if (field.kind === "number") {
      const n = Number(value);
      if (
        value.trim() &&
        (!Number.isFinite(n) ||
          (field.min != null && n < field.min) ||
          (field.max != null && n > field.max))
      )
        failures.push(
          `[choice] ${id}=${show(value)} outside ${field.min} to ${field.max}`,
        );
    }
  }
  const lowerSpoken = normal(spoken);
  for (const phrase of leakPhrases(block)) {
    const needle = normal(phrase);
    if (lowerSpoken.includes(needle)) continue;
    const hit = Object.entries(content).find(([, v]) =>
      normal(v).includes(needle),
    );
    if (hit)
      failures.push(
        `[leak] ${hit[0]} carries “${phrase}” from the sample or help: ${show(hit[1])}`,
      );
  }
  const said = numbersIn(spoken);
  for (const [id, value] of Object.entries(content)) {
    const field = block.content.find((f) => f.id === id);
    if (!field || field.kind === "number" || freeNumbers.includes(id)) continue;
    for (const n of numbersIn(value))
      if (n > 10 && n !== 100 && !said.has(n))
        failures.push(
          `[number] ${id} has ${n}, which the creator never said: ${show(value)}`,
        );
  }
  return failures;
}

function checkSetBlock({ field, lines }, plan) {
  const call = plan.actions.find((c) => c.action === "editor.styles.setBlock");
  if (!call)
    return ["[missing] no editor.styles.setBlock for the placed block"];
  const value = contentMap(call.arguments)[field];
  if (value == null)
    return [`[field] setBlock does not send ${field}: ${show(call.arguments)}`];
  const got = listLines(value);
  const failures = [];
  if (got.length !== lines.length)
    failures.push(
      `[count] ${field} has ${got.length} lines, want ${lines.length}: ${show(value)}`,
    );
  lines.forEach((pattern, i) => {
    if (!new RegExp(pattern, "i").test(got[i] ?? ""))
      failures.push(`[edit] line ${i + 1} ${show(got[i])} want /${pattern}/`);
  });
  return failures;
}

function checkReshape({ mention, orExplain }, plan) {
  const placed = plan.actions.filter(
    (c) =>
      c.action === "editor.styles.placeBlock" ||
      c.action === "editor.styles.composeBlock",
  );
  if (
    placed.some((c) => {
      const joined = [
        ...Object.values(contentMap(c.arguments)),
        c.arguments.brief ?? "",
      ].join("\n");
      return mention.every((m) => new RegExp(m, "i").test(joined));
    })
  )
    return [];
  if (!plan.actions.length && new RegExp(orExplain, "i").test(plan.message))
    return [];
  return [
    `[reshape] no placed block holds all of ${mention.join(", ")} and the reply does not explain the limit: ${show(
      placed.map((c) => contentMap(c.arguments)),
    )} / ${show(plan.message)}`,
  ];
}

/** True when an anchor resolves inside the sentence. */
function anchorIn(at, sentence) {
  if (!at) return false;
  if (at.kind === "phrase" && at.phrase)
    return normal(sentence.text).includes(normal(at.phrase));
  if (at.kind === "time" && typeof at.time === "number") {
    const t = at.time + (at.offset ?? 0);
    // Before the first word of the opening sentence is still its start.
    const from = sentence.sentence === 0 ? 0 : sentence.start - 0.3;
    return t >= from && t <= sentence.end + 0.1;
  }
  if (at.kind === "speechStart") return sentence.start < 1;
  return false;
}

/** The transcript's words and what the creator typed: the words they said. */
function creatorText(input) {
  const transcript = (input.context.transcript ?? [])
    .map((run) =>
      run.text
        .replace(/\[?\(pause [^)]*\)\]?/g, " ")
        .replace(/\[?\d+:([^\]\s]+)\]?/g, "$1"),
    )
    .join(" ");
  const typed = input.messages
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .join(" ");
  return `${transcript} ${typed}`;
}

const WORD_NUMBERS = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  ninety: 90,
  hundred: 100,
  twice: 2,
};

/** Numbers in a text, digits or small number words, commas and units dropped. */
function numbersIn(text = "") {
  const found = new Set();
  for (const match of text.matchAll(/\d[\d,]*(?:\.\d+)?/g))
    found.add(Number(match[0].replace(/,/g, "")));
  for (const word of text.toLowerCase().match(/[a-z]+/g) ?? [])
    if (word in WORD_NUMBERS) found.add(WORD_NUMBERS[word]);
  return found;
}

function contentMap(args) {
  return Object.fromEntries(
    (args?.content ?? []).map(({ field, value }) => [
      field,
      String(value ?? ""),
    ]),
  );
}

function listLines(value = "") {
  return String(value)
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

function sameStyle(id = "", style) {
  return id === style || shortID(id) === shortID(style);
}

function normal(text = "") {
  return ` ${String(text)
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^\p{L}\p{N}$%.]+/gu, " ")
    .replace(/\.(?!\d)/g, " ")
    .replace(/\s+/g, " ")
    .trim()} `;
}

function show(value) {
  const text = JSON.stringify(value);
  return text === undefined
    ? "undefined"
    : text.length > 200
      ? `${text.slice(0, 197)}...`
      : text;
}
