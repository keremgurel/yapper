import hosted from "../../../../../native-macos/Sources/YapperNative/Resources/StyleHost/blocks.json";
import gallery from "../../../../../native-macos/Sources/YapperNative/Resources/StyleTemplates/recipes.json";
import layouts from "../../../../../native-macos/Sources/YapperNative/Resources/StyleTemplates/templates.json";

/**
 * The looks the Mac app bundles, read from the same files it ships with: a
 * drawn block is placeable when the style host draws it (StyleHost/blocks.json)
 * and the gallery lists it (StyleTemplates/recipes.json); layouts come from
 * StyleTemplates/templates.json. `recipeContext` mirrors the Mac's
 * RecipeContext(HostedBlockSpec), what v1 sends for a recipe named with /.
 */
type Choice = string | { value: string; label?: string };
interface Field {
  id: string;
  label: string;
  help?: string;
  maxLength?: number;
  choices?: Choice[];
}
interface Option {
  id: string;
  label: string;
  kind: string;
  default?: unknown;
  choices?: Choice[];
}
export interface HostedBlock {
  id: string;
  name: string;
  summary: string;
  category?: string;
  categoryLabel?: string;
  content: Field[];
  options: Option[];
}
export interface LayoutTemplate {
  id: string;
  name: string;
  summary: string;
  category?: string;
  layout?: unknown;
  captions?: unknown;
  backdrop?: unknown;
}

const listed = new Set(
  (gallery.blocks as Array<{ id: string }>).map((b) => b.id),
);
export const PLACEABLE_BLOCKS = (
  hosted.blocks as unknown as HostedBlock[]
).filter((b) => listed.has(b.id));
export const LAYOUT_TEMPLATES =
  layouts.templates as unknown as LayoutTemplate[];

export const shortID = (id: string) => id.split(".").at(-1)!;

export function blockSpec(id: string): HostedBlock | undefined {
  return PLACEABLE_BLOCKS.find((b) => b.id === id || shortID(b.id) === id);
}

export function layoutTemplate(id: string): LayoutTemplate | undefined {
  return LAYOUT_TEMPLATES.find((t) => t.id === id);
}

function label(value: unknown): string {
  if (typeof value === "boolean") return value ? "on" : "off";
  if (typeof value === "number")
    return Number.isInteger(value) ? String(value) : value.toFixed(2);
  return String(value ?? "");
}

const choices = (item: { choices?: Choice[] }) =>
  item.choices?.map((choice) =>
    typeof choice === "string" ? choice : choice.value,
  );

export function recipeContext(block: HostedBlock) {
  return {
    id: shortID(block.id),
    name: block.name,
    summary: block.summary,
    shelf: block.categoryLabel,
    action: "editor.styles.placeBlock",
    styleID: block.id,
    switches: block.options.flatMap((option) =>
      option.kind === "enum"
        ? [
            {
              id: option.id,
              label: option.label,
              values: choices(option),
              default: label(option.default),
            },
          ]
        : option.kind === "boolean"
          ? [
              {
                id: option.id,
                label: option.label,
                values: ["true", "false"],
                default: option.default === true ? "true" : "false",
              },
            ]
          : [],
    ),
    fields: block.content.map((field) =>
      compact({
        id: field.id,
        label: field.label,
        help: field.help,
        maxLength: field.maxLength,
        choices: choices(field),
      }),
    ),
    settings: block.options.map((option) =>
      compact({
        id: option.id,
        label: option.label,
        kind: option.kind,
        default: label(option.default),
        choices: choices(option),
      }),
    ),
  };
}

function compact<T extends Record<string, unknown>>(object: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(object).filter(([, v]) => v !== undefined),
  ) as Partial<T>;
}
