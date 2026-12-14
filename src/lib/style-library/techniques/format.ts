import type { AppActionID } from "../../../../protocol/app-actions.generated";
import type { StyleRule } from "../format/style-definition";
import type { CueMoment } from "../format/style-cue";
import type { TechniqueDemo } from "./demo";

/**
 * An editing technique: a cutting, pacing or structure move that short-form
 * editors use, written down so Chirpy can do it on the creator's own take.
 * A look (`StyleDefinition`) is something drawn; a technique is a sequence of
 * edits made with the editor's existing actions, and nothing new is drawn.
 */
export interface TechniqueStep {
  /** What to do, in words Chirpy follows on any take. */
  do: string;
  /** The editor actions the step is made of. Every one is in the action catalog. */
  actions: readonly AppActionID[];
}

/**
 * Where a technique applies. `whole` works over the whole video (cut the
 * ums). `moment` works on one line the creator points at, found in the
 * transcript by `moment` the way an overlay's cue is.
 */
export type TechniqueScope =
  | { kind: "whole" }
  | {
      kind: "moment";
      moment: CueMoment;
      /** Finishes "Use it when I ...", like "make the point the video is for". */
      when: string;
      /** Lowercased words that point at the line it belongs on. */
      listen?: string[];
    };

export interface TechniqueDefinition {
  /** `techniques.<name>`. The name is what is typed after `/`. */
  id: `techniques.${string}`;
  /** Raised when the steps change meaning, so saved references can tell. */
  version: number;
  name: string;
  /** One line for the gallery card: what it does. */
  summary: string;
  /** When an editor reaches for it. */
  useWhen: string;
  /** What the creator gets out of it. */
  gives: string;
  scope: TechniqueScope;
  /** What to read in the take to decide where it applies. */
  read: readonly string[];
  steps: readonly TechniqueStep[];
  /** The decisions behind the steps, each with its reason. */
  rules: readonly (StyleRule & { why: string })[];
  /** What must never happen while doing it. */
  never: readonly string[];
  /**
   * How many Chirpy plans it takes. A clip made by a split has no ID until
   * the plan that splits it has run, so moving or speeding up part of a clip
   * is a split now and the move in the next plan.
   */
  plans: 1 | 2;
  /** The before and after loop the gallery plays. */
  demo: TechniqueDemo;
}

/** Checks a definition against the format while keeping its literal types. */
export const defineTechnique = (
  technique: TechniqueDefinition,
): TechniqueDefinition => technique;

/** What is typed after `/` in Chirpy. */
export const techniqueSlashName = (
  technique: Pick<TechniqueDefinition, "id">,
) => technique.id.slice("techniques.".length);
