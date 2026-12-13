import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./env.mjs";

/**
 * The blocks the Mac app can place, and what Chirpy is told about each one
 * named with a slash. Mirrors RecipeContext(HostedBlockSpec) and
 * RecipeEntry.library() in native-macos: a block is offered by name when it
 * is both drawn by the style host (StyleHost/blocks.json) and a recipe in the
 * gallery (StyleTemplates/recipes.json).
 */
const RESOURCES = path.join(
  ROOT,
  "native-macos/Sources/YapperNative/Resources",
);
const HOSTED = JSON.parse(
  fs.readFileSync(path.join(RESOURCES, "StyleHost/blocks.json"), "utf8"),
).blocks;
const GALLERY = new Set(
  JSON.parse(
    fs.readFileSync(
      path.join(RESOURCES, "StyleTemplates/recipes.json"),
      "utf8",
    ),
  ).blocks.map((block) => block.id),
);

/** The editing techniques, as StyleTemplates/techniques.json lists them. */
export const TECHNIQUES = JSON.parse(
  fs.readFileSync(
    path.join(RESOURCES, "StyleTemplates/techniques.json"),
    "utf8",
  ),
).techniques;

/** RecipeContext(TechniqueRecipe), as the Mac app encodes it. */
export function techniqueContext(technique) {
  return {
    id: technique.slashName,
    name: technique.name,
    summary: technique.summary,
    shelf: "Techniques",
    switches: [],
    technique: {
      useWhen: technique.useWhen,
      scope: dropUndefined({
        kind: technique.scope.kind,
        moment: technique.scope.moment,
        when: technique.scope.when,
      }),
      read: technique.read,
      steps: technique.steps,
      rules: technique.rules,
      never: technique.never,
      plans: technique.plans,
    },
  };
}

/** Every placeable block spec, in catalog order. */
export const PLACEABLE = HOSTED.filter((block) => GALLERY.has(block.id));

export const shortID = (id) => id.split(".").at(-1);

/** The block a styleID or its short form names. */
export function blockSpec(id) {
  return PLACEABLE.find((block) => block.id === id || shortID(block.id) === id);
}

/** HostedBlockValue.label: whole numbers without a point, flags as on/off. */
export function label(value) {
  if (typeof value === "boolean") return value ? "on" : "off";
  if (typeof value === "number")
    return Number.isInteger(value) ? String(value) : value.toFixed(2);
  return String(value ?? "");
}

/** RecipeContext(HostedBlockSpec), as the Mac app encodes it. */
export function recipeContext(block) {
  const choices = (field) =>
    field.choices?.map((choice) =>
      typeof choice === "string" ? choice : choice.value,
    );
  return {
    id: shortID(block.id),
    name: block.name,
    summary: block.summary,
    shelf: block.categoryLabel,
    action: "editor.styles.placeBlock",
    styleID: block.id,
    switches: block.options.flatMap((option) => {
      if (option.kind === "enum")
        return [
          {
            id: option.id,
            label: option.label,
            values: choices(option),
            default: label(option.default),
          },
        ];
      if (option.kind === "boolean")
        return [
          {
            id: option.id,
            label: option.label,
            values: ["true", "false"],
            default: option.default === true ? "true" : "false",
          },
        ];
      return [];
    }),
    fields: block.content.map((field) =>
      dropUndefined({
        id: field.id,
        label: field.label,
        help: field.help,
        maxLength: field.maxLength,
        choices: choices(field),
      }),
    ),
    settings: block.options.map((option) =>
      dropUndefined({
        id: option.id,
        label: option.label,
        kind: option.kind,
        default: label(option.default),
        choices: choices(option),
      }),
    ),
  };
}

/**
 * RecipeSlash.named over what the creator said: blocks and techniques named
 * with /, first named first.
 */
export function namedRecipes(messages) {
  const found = [];
  for (const message of messages.filter((m) => m.role === "user"))
    for (const match of message.content.matchAll(/(?:^|\s)\/(\S+)/g)) {
      const word = match[1]
        .replace(/^[^\p{L}\p{N}-]+|[^\p{L}\p{N}-]+$/gu, "")
        .toLowerCase();
      const block = PLACEABLE.find((b) => shortID(b.id) === word);
      const technique = TECHNIQUES.find((t) => t.slashName === word);
      const hit = block ?? technique;
      if (hit && !found.includes(hit)) found.push(hit);
    }
  return found.map((hit) =>
    hit.slashName ? techniqueContext(hit) : recipeContext(hit),
  );
}

/**
 * Words a filled block must not carry unless the creator said them: the
 * preview's sample content and the examples in each field's help. Chunks are
 * split on lines, bars and commas; single short words are left out because
 * they collide with ordinary speech.
 */
export function leakPhrases(block) {
  const chunks = new Set();
  const add = (text) => {
    for (const raw of text.split(/\n|\||,| or /)) {
      const chunk = raw.replace(/^[\s:#"“]+|[\s.!?"”]+$/g, "").trim();
      const words = chunk.split(/\s+/).filter(Boolean);
      if (!chunk || /^\d+(\s\d+)?$/.test(chunk)) continue;
      if (words.length >= 2 || chunk.replace(/[^\p{L}]/gu, "").length >= 7)
        chunks.add(chunk);
    }
  };
  for (const value of Object.values(block.sampleContent ?? {})) add(value);
  for (const field of block.content) {
    const help = field.help ?? "";
    for (const match of help.matchAll(/\b(?:like|for example)[: ]+([^.]+)/gi))
      add(match[1]);
    for (const match of help.matchAll(/: ([^.:]*\|[^.]*)/g)) add(match[1]);
  }
  return [...chunks];
}

function dropUndefined(object) {
  return Object.fromEntries(
    Object.entries(object).filter(([, value]) => value !== undefined),
  );
}
