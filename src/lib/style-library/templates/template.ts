import type { StyleBlock } from "../format/style-block";
import type { StyleCategoryId } from "../format/style-category";

/** One layer of a template: a named place that takes a block from certain shelves. */
export interface TemplateLayer {
  id: string;
  label: string;
  accepts: readonly StyleCategoryId[];
  block: StyleBlock | null;
}

/**
 * Which shelf a template sits on in a gallery, by what it puts on screen.
 * `you`: only the speaker. `split`: the frame cut in two, the speaker in one
 * part. `card`: the speaker as a card under a visual. `overClip`: a clip on
 * the whole frame with the speaker small over it. `sideBySide`: two things
 * next to each other.
 */
export type TemplateCategory =
  | "you"
  | "split"
  | "card"
  | "overClip"
  | "sideBySide";

/**
 * An arrangement of blocks: a layout, what sits in it, the captions over it.
 * Plain JSON. A template is a starting point, and every part of it can be
 * changed or swapped by naming the place.
 */
export interface Template {
  id: string;
  name: string;
  summary: string;
  /** Set on every first-party template. A saved look and a lone block have none. */
  category?: TemplateCategory;
  /** Drawn bottom to top. */
  layers: TemplateLayer[];
}
