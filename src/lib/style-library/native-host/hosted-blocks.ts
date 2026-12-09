import type { ContentSpec } from "../format/content-spec";
import type { OptionSpec } from "../format/option-spec";
import type { AnyStyleDefinition } from "../format/style-definition";
import { STYLE_CATEGORIES } from "../format/style-category";
import { getStyle } from "../registry";

/**
 * The blocks the Mac editor draws in its web view overlay host. Each is a
 * transparent `overlay` block that needs nothing from the take. Adding one is
 * a line here, a rebuild of the host, and a check that it draws on a
 * transparent page.
 */
export const HOSTED_BLOCK_IDS = [
  "cards.card-stack",
  "hooks.flying-words",
  "hooks.ring-words",
  "hooks.big-first-word",
  "hooks.dictation-pill",
  "hooks.marker-underline",
  "hooks.pill-slot",
  "hooks.pill-swap",
  "hooks.retype",
  "hooks.word-roll",
  "hooks.beat-words",
  "cards.flyline",
  "cards.hub-map",
  "cards.funnel-merge",
  "cards.step-list",
  "cards.gauge",
  "cards.score-slam",
  "cards.dial-countdown",
  "cards.chip-select",
  "cards.flip-reveal",
  "cards.live-line",
  "cards.orbit-carousel",
  "overlays.trace-circle",
  "overlays.cursor-tour",
  "overlays.gradient-shift",
  "overlays.explode-view",
  "overlays.toggle-hero",
  "overlays.gap-dial",
  "overlays.table-to-cards",
  "overlays.blinds",
  "overlays.cursor-crowd",
  "overlays.space-tour",
  "hooks.blur-focus",
  "hooks.letter-close",
  "hooks.outline-fill",
  "hooks.word-mask",
  "hooks.weight-pump",
  "hooks.glitch-swap",
  "hooks.wordmark",
  "overlays.sheen-sweep",
  "overlays.scan-bracket",
  "overlays.tag-pill",
  "cards.versus",
  "cards.timeline",
  "cards.source-card",
  "cards.face-carousel",
  "cards.stat-roll",
  "cards.tape-dial",
  "overlays.prompt-send",
  "overlays.card-cloud",
] as const;

/** One switch or field of a hosted block, as the editor validates it. */
export interface HostedField {
  id: string;
  label: string;
  help?: string;
  kind: "number" | "enum" | "color" | "boolean" | "text";
  default: string | number | boolean;
  min?: number;
  max?: number;
  maxLength?: number;
  choices?: { value: string; label: string }[];
}

export interface HostedBlock {
  id: string;
  version: number;
  name: string;
  summary: string;
  category: string;
  categoryLabel: string;
  /** How long it plays when nothing says otherwise. */
  durationS: number;
  options: HostedField[];
  content: HostedField[];
  /** Filled-in content to show when the creator gave none, so a placed block never draws empty. */
  sampleContent: Record<string, string>;
}

export interface HostedBlockCatalog {
  version: 1;
  blocks: HostedBlock[];
}

const field = (
  id: string,
  spec: OptionSpec | ContentSpec,
): HostedField | null => {
  if (!("default" in spec) || !("label" in spec)) return null;
  const base = {
    id,
    label: spec.label,
    ...(spec.help ? { help: spec.help } : {}),
  };
  switch (spec.kind) {
    case "number":
      return {
        ...base,
        kind: "number",
        default: spec.default,
        min: spec.min,
        max: spec.max,
      };
    case "enum":
      return {
        ...base,
        kind: "enum",
        default: spec.default,
        choices: spec.choices.map(({ value, label }) => ({ value, label })),
      };
    case "color":
      return { ...base, kind: "color", default: spec.default };
    case "boolean":
      return { ...base, kind: "boolean", default: spec.default };
    case "text":
      return {
        ...base,
        kind: "text",
        default: spec.default,
        maxLength: spec.maxLength,
      };
    default:
      // Media and timed words need the project's files, which the host cannot load yet.
      return null;
  }
};

const fields = (
  specs: Record<string, OptionSpec | ContentSpec>,
): HostedField[] =>
  Object.entries(specs).flatMap(([id, spec]) => {
    const made = field(id, spec);
    return made ? [made] : [];
  });

const describe = (style: AnyStyleDefinition): HostedBlock => ({
  id: style.id,
  version: style.version,
  name: style.name,
  summary: style.summary,
  category: style.category,
  categoryLabel:
    STYLE_CATEGORIES.find((category) => category.id === style.category)
      ?.label ?? style.category,
  durationS: style.preview.durationS,
  options: fields(style.options),
  content: fields(style.content),
  sampleContent: Object.fromEntries(
    Object.entries(style.preview.content).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    ),
  ),
});

/** What the Mac app bundles to list, validate and place hosted blocks. */
export function hostedBlockCatalog(): HostedBlockCatalog {
  return {
    version: 1,
    blocks: HOSTED_BLOCK_IDS.map((id) => {
      const style = getStyle(id);
      if (!style) throw new Error(`Hosted block ${id} is not in the registry.`);
      if (style.layer !== "overlay")
        throw new Error(`Hosted block ${id} is not an overlay.`);
      return describe(style);
    }),
  };
}
