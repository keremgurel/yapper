import type { ComposedSpec } from "./block-spec";
import type { ComposeInput } from "./compose-block";
import { MODULE_LIMITS } from "./validate-module";

const STYLE_ID = /^[a-z][a-z0-9-]*\.[a-z0-9-]+$/;

/** The compose route's body, or null when it is not one. */
export function parseComposeInput(raw: unknown): ComposeInput | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const brief = typeof r.brief === "string" ? r.brief.trim() : "";
  const baseStyleID = typeof r.baseStyleID === "string" ? r.baseStyleID : "";
  if (!brief || brief.length > 4_000 || !STYLE_ID.test(baseStyleID))
    return null;
  const previous =
    r.previous && typeof r.previous === "object"
      ? (r.previous as Record<string, unknown>)
      : null;
  const previousSource =
    typeof previous?.source === "string" &&
    previous.source.length <= MODULE_LIMITS.sourceChars
      ? previous.source
      : null;
  const recipe =
    r.recipe && JSON.stringify(r.recipe).length <= 20_000
      ? r.recipe
      : undefined;
  return {
    brief,
    baseStyleID,
    recipe,
    ...(previousSource && previous?.spec && typeof previous.spec === "object"
      ? {
          previous: {
            source: previousSource,
            spec: previous.spec as ComposedSpec,
          },
        }
      : {}),
  };
}

/** What the Mac stores: the spec in the shape `HostedBlockSpec` decodes. */
export function hostedSpec(spec: ComposedSpec, hash: string) {
  return {
    id: `written.${hash}`,
    version: 1,
    name: spec.name,
    summary: spec.summary,
    category: "written",
    categoryLabel: "Written by Chirpy",
    durationS: spec.durationS,
    options: spec.options,
    content: spec.content,
    sampleContent: spec.sampleContent,
  };
}
