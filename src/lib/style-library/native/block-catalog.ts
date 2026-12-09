import type { ContentSpec } from "../format/content-spec";
import type { OptionSpec } from "../format/option-spec";
import type {
  AnyStyleDefinition,
  GalleryShelf,
} from "../format/style-definition";
import type { StyleCue } from "../format/style-cue";
import { STYLES } from "../registry";

/**
 * The animated recipes (React blocks with a gallery shelf) as the Mac app
 * reads them: enough to list, search and favorite them, play their loop,
 * and tell Chirpy which settings and slots each one has. Drawing them in the
 * editor is the overlay host's job; this is only the catalog.
 */
export interface NativeBlockSetting {
  id: string;
  label: string;
  kind: OptionSpec["kind"] | ContentSpec["kind"];
  /** Enum values, when it is a choice. */
  choices?: string[];
}

export interface NativeBlock {
  id: string;
  version: number;
  name: string;
  summary: string;
  shelf: GalleryShelf;
  /** Where in a video it belongs, for overlays. See `StyleCue`. */
  cue?: StyleCue;
  /** What the creator fills in: words, items, a picture. */
  content: NativeBlockSetting[];
  /** The look's taste: colours, height, choices. */
  options: NativeBlockSetting[];
}

const setting = (
  id: string,
  spec: OptionSpec | ContentSpec,
): NativeBlockSetting => ({
  id,
  label: spec.label,
  kind: spec.kind,
  ...(spec.kind === "enum"
    ? { choices: spec.choices.map((choice) => choice.value) }
    : {}),
});

export const nativeBlock = (
  style: AnyStyleDefinition & { gallery: GalleryShelf },
): NativeBlock => ({
  id: style.id,
  version: style.version,
  name: style.name,
  summary: style.summary,
  shelf: style.gallery,
  ...(style.cue ? { cue: style.cue } : {}),
  content: Object.entries(style.content).map(([id, spec]) => setting(id, spec)),
  options: Object.entries(style.options).map(([id, spec]) => setting(id, spec)),
});

export function nativeBlockCatalog(
  styles: readonly AnyStyleDefinition[] = STYLES,
) {
  return {
    version: 1,
    blocks: styles
      .filter(
        (style): style is AnyStyleDefinition & { gallery: GalleryShelf } =>
          style.gallery !== undefined,
      )
      .map(nativeBlock),
  };
}
