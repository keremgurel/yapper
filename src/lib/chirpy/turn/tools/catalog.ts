import contract from "../../../../../protocol/app-actions.schema.json";
import { discoveredCatalog, type PlanInput } from "../../protocol";

/**
 * The action catalog as the loop sees it: an index of every action this
 * Mac build can run (in the prompt), a word search, and exact schemas on
 * request. Nothing the Mac advertises is hidden behind relevance: the index
 * lists all of them and describe works on any id.
 */
type Catalog = PlanInput["catalog"];
type Schema = Record<string, unknown>;
const definitions = contract.$defs as Record<string, Schema>;

export function availableActions(catalog: Catalog) {
  return discoveredCatalog({ catalog } as PlanInput);
}

/** One line per action: id, effect and the first sentence of its description. */
export function actionIndex(catalog: Catalog): string {
  return availableActions(catalog)
    .map(
      (action) =>
        `${action.id} (${action.effect}): ${firstSentence(action.description)}`,
    )
    .join("\n");
}

export function findActions(catalog: Catalog, query: string): string {
  const words = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1);
  const scored = availableActions(catalog)
    .map((action) => {
      const haystack = `${action.id} ${action.description}`.toLowerCase();
      const score = words.reduce(
        (sum, word) =>
          sum +
          (action.id.toLowerCase().includes(word) ? 3 : 0) +
          (haystack.includes(word) ? 1 : 0),
        0,
      );
      return { action, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
  if (!scored.length)
    return "No action matches. The index in the instructions lists every action.";
  return scored
    .map(
      ({ action }) => `${action.id} (${action.effect}): ${action.description}`,
    )
    .join("\n\n");
}

export function describeActions(catalog: Catalog, ids: string[]): string {
  const available = availableActions(catalog);
  const out: Record<string, unknown> = {};
  const missing: string[] = [];
  const used: Record<string, Schema> = {};
  for (const id of ids) {
    const action = available.find((item) => item.id === id);
    if (!action) {
      missing.push(id);
      continue;
    }
    out[id] = {
      effect: action.effect,
      description: action.description,
      parameters: action.parameters,
    };
    collectDefinitions(action.parameters as Schema, used);
  }
  return JSON.stringify({
    actions: out,
    definitions: used,
    ...(missing.length ? { notAvailable: missing } : {}),
  });
}

function collectDefinitions(schema: Schema, into: Record<string, Schema>) {
  const ref = schema.$ref;
  if (typeof ref === "string") {
    const name = ref.split("/").at(-1)!;
    if (!into[name] && definitions[name]) {
      into[name] = definitions[name];
      collectDefinitions(definitions[name], into);
    }
  }
  for (const child of Object.values(
    (schema.properties as Record<string, Schema>) ?? {},
  ))
    collectDefinitions(child, into);
  if (schema.items) collectDefinitions(schema.items as Schema, into);
}

function firstSentence(text: string): string {
  const match = text.match(/^.*?[.!?](?=\s|$)/);
  return (match?.[0] ?? text).slice(0, 220);
}
