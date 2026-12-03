import { resolveOptions } from "../format/resolve-values";
import type { OptionSpec } from "../format/option-spec";
import { getStyle } from "../registry";
import { editTemplate } from "../templates/edit-template";
import type { Template } from "../templates/template";
import type {
  NativeStyleChoice,
  NativeStylePlan,
  NativeStyleVariant,
} from "./native-plan";

/** Past this many combinations the rest of a look's switches are left out. */
export const MAX_VARIANTS = 48;

type Compile = (template: Template) => NativeStylePlan | { skipped: string };

const layoutBlock = (template: Template) =>
  template.layers.find((layer) => layer.id === "layout")?.block ?? null;

/** What the editor would draw, without the parts that name the look. */
const drawn = (plan: NativeStylePlan) =>
  JSON.stringify([plan.layout, plan.backdrop, plan.captions]);

/** Every value an option can take, as text, with its label. */
function valuesOf(spec: OptionSpec): { value: string; label: string }[] {
  if (spec.kind === "enum")
    return spec.choices.map((choice) => ({ ...choice }));
  if (spec.kind === "boolean") {
    return [
      { value: "false", label: "Off" },
      { value: "true", label: "On" },
    ];
  }
  return [];
}

const asOption = (spec: OptionSpec, value: string): unknown =>
  spec.kind === "boolean" ? value === "true" : value;

/**
 * The switches of a look that the Mac editor can draw, and the look compiled
 * for every combination of them, so the style browser can offer them before
 * the look is applied without the editor knowing how a layout is worked out.
 *
 * Only switches with a few values are offered (a corner, a shape, a side, a
 * background), never the lengths, which are dragged on the canvas once the
 * look is on. Options the template sets itself are what make it that look
 * (Face bubble is the face cam in a circle), so they stay as they are. A
 * value the editor would draw as something else, like a blurred backdrop
 * that comes out flat, is left out rather than offered and not kept.
 */
export function compileChoices(
  template: Template,
  base: NativeStylePlan,
  compile: Compile,
): { options: NativeStyleChoice[]; variants: NativeStyleVariant[] } | null {
  const block = layoutBlock(template);
  const style = block && getStyle(block.styleId);
  if (!block || !style) return null;
  const specs = style.options as Record<string, OptionSpec>;
  const fixed = new Set(Object.keys(block.options ?? {}));
  const defaults = resolveOptions(style.options, block.options)
    .values as Record<string, unknown>;
  const known = new Set(base.unsupported);

  const withValues = (values: Record<string, string>) => {
    const options: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(values)) {
      options[key] = asOption(specs[key], value);
    }
    const edited = editTemplate(template, {
      op: "setOptions",
      at: "layout",
      options,
    });
    if (!edited.ok) return null;
    const plan = compile(edited.template);
    if ("skipped" in plan) return null;
    // Something the editor cannot draw that the default can.
    if (plan.unsupported.some((note) => !known.has(note))) return null;
    return plan;
  };

  const options: NativeStyleChoice[] = [];
  let combinations = 1;
  for (const [id, spec] of Object.entries(specs)) {
    if (fixed.has(id) || spec.showWhen) continue;
    const all = valuesOf(spec);
    if (all.length < 2) continue;
    const tried = all.map((choice) => ({
      ...choice,
      plan: withValues({ [id]: choice.value }),
    }));
    // A note only some values bring is the editor drawing that value as
    // something else, so those values go, the default among them.
    const shared = tried
      .map(({ plan }) => new Set(plan?.unsupported ?? []))
      .reduce((a, b) => new Set([...a].filter((note) => b.has(note))));
    const kept = tried.filter(
      ({ plan }) =>
        plan !== null && plan.unsupported.every((note) => shared.has(note)),
    );
    // With the default gone, the value that draws what the look draws now
    // stands for it.
    const initial =
      kept.find(({ value }) => value === String(defaults[id]))?.value ??
      kept.find(({ plan }) => plan && drawn(plan) === drawn(base))?.value;
    if (initial === undefined) continue;
    const changes = kept.some(
      ({ plan }) => plan !== null && drawn(plan) !== drawn(base),
    );
    if (kept.length < 2 || !changes) continue;
    if (combinations * kept.length > MAX_VARIANTS) continue;
    combinations *= kept.length;
    options.push({
      id,
      label: spec.label,
      kind: spec.kind === "boolean" ? "toggle" : "choice",
      default: initial,
      choices: kept.map(({ value, label }) => ({ value, label })),
    });
  }
  if (options.length === 0) return null;

  const variants: NativeStyleVariant[] = [];
  const walk = (index: number, values: Record<string, string>) => {
    if (index === options.length) {
      const plan = withValues(values);
      if (plan) {
        variants.push({
          values: { ...values },
          layout: plan.layout,
          backdrop: plan.backdrop,
          captions: plan.captions,
        });
      }
      return;
    }
    const option = options[index];
    for (const { value } of option.choices) {
      walk(index + 1, { ...values, [option.id]: value });
    }
  };
  walk(0, {});
  return { options, variants };
}
