/**
 * The kind of moment in a video a look belongs on. The Mac app reads it to
 * find that moment in the creator's transcript when a look is picked, so the
 * message it starts in Chirpy names a real line instead of a blank.
 */
export type CueMoment =
  | "opening"
  | "topic"
  | "claim"
  | "number"
  | "measure"
  | "change"
  | "comparison"
  | "choice"
  | "list"
  | "story"
  | "source"
  | "quote"
  | "product"
  | "cut";

export interface StyleCue {
  moment: CueMoment;
  /**
   * What the creator is doing at that moment, finishing "Use it when I ...",
   * like "say a number worth remembering". Used when the transcript has no
   * such line, so the message still says what to point the look at.
   */
  when: string;
  /**
   * Lowercased words that point at this look in particular, like "prompt"
   * and "chatgpt" for the prompt box. A line that says one of them wins over
   * one that only fits the kind of moment.
   */
  listen?: string[];
}
