import {
  LAYOUT_TEMPLATES,
  PLACEABLE_BLOCKS,
  blockSpec,
  layoutTemplate,
  recipeContext,
  shortID,
} from "./recipe-catalog";

/** find_recipes and describe_recipes: the whole library, searchable. */

interface Entry {
  id: string;
  kind: "block" | "layout";
  name: string;
  shelf: string;
  summary: string;
}

function entries(): Entry[] {
  return [
    ...PLACEABLE_BLOCKS.map((b) => ({
      id: shortID(b.id),
      kind: "block" as const,
      name: b.name,
      shelf: b.categoryLabel ?? b.category ?? "",
      summary: b.summary,
    })),
    ...LAYOUT_TEMPLATES.map((t) => ({
      id: t.id,
      kind: "layout" as const,
      name: t.name,
      shelf: `layout: ${t.category ?? ""}`,
      summary: t.summary,
    })),
  ];
}

export function findRecipes(query = "", shelf = ""): string {
  const words = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1);
  const all = entries().filter(
    (e) => !shelf || e.shelf.toLowerCase().includes(shelf.toLowerCase()),
  );
  const scored = words.length
    ? all
        .map((e) => {
          const text =
            `${e.id} ${e.name} ${e.shelf} ${e.summary}`.toLowerCase();
          return { e, score: words.filter((w) => text.includes(w)).length };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((x) => x.e)
    : all;
  if (!scored.length)
    return "No recipe matches those words. Call find_recipes with no query to list all of them.";
  return scored
    .map((e) => `${e.id} [${e.kind}, ${e.shelf}] ${e.name}: ${e.summary}`)
    .join("\n");
}

export function describeRecipes(ids: string[]): string {
  return JSON.stringify(
    ids.map((id) => {
      const block = blockSpec(id);
      if (block) return recipeContext(block);
      const layout = layoutTemplate(id);
      if (layout)
        return {
          id: layout.id,
          name: layout.name,
          summary: layout.summary,
          action: "editor.styles.apply",
          templateID: layout.id,
          layout: layout.layout,
          captions: layout.captions,
          backdrop: layout.backdrop,
        };
      return { id, notFound: true };
    }),
  );
}
