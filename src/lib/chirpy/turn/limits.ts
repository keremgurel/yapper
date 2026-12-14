/**
 * What one Chirpy turn may spend. A turn is one creator message: the loop
 * reads, acts, looks and revises inside these bounds, then answers. Every
 * bound is checked before the next model call, so a turn that reaches one
 * still gets a final call to explain what actually changed.
 */
export const TURN_LIMITS = {
  /** Model calls in the whole turn, the closing explanation included. */
  modelCalls: 14,
  /** act calls the Mac runs (each one atomic edit of up to eight actions). */
  actCalls: 6,
  /** Actions across every act call. */
  actions: 32,
  /** look calls (stills the Mac draws). */
  lookCalls: 4,
  /** Moments in one look call. */
  lookMoments: 4,
  /** Wall clock from the first request to the last answer. */
  elapsedMs: 150_000,
  /** One HTTP step on the server; the route allows 60 s. */
  stepMs: 50_000,
  /** List price of every model call in the turn, in US dollars. */
  listUsd: 0.25,
  /** Output tokens one call may write. */
  completionTokens: 4000,
  /** Characters of one server read handed back to the model. */
  readChars: 12_000,
} as const;

export type TurnLimits = typeof TURN_LIMITS;
