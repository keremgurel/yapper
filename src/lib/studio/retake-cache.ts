import { createHash } from "node:crypto";
import type { CleanTranscriptWord } from "./clean-transcript-input";
import { RETAKE_PROMPT } from "./retake-clusters";

type Cuts = [number, number][];

// Warm workers can reuse an already validated answer for a repeat edit.
// No transcript text or account identifiers are retained. A new deployment
// (including changes to validation) starts with a fresh map.
const entries = new Map<string, { expires: number; cuts: Cuts }>();
const lifetime = 10 * 60_000;
const capacity = 64;

export function retakeKey(
  userId: string,
  transcriptID: unknown,
  model: string,
  base: string,
  words: CleanTranscriptWord[],
) {
  // Older callers don't opt in. The native app generates new word IDs on
  // transcription, so re-transcribing always requests a fresh model answer.
  if (
    typeof transcriptID !== "string" ||
    !/^[a-f0-9-]{36}$/i.test(transcriptID)
  )
    return null;
  return createHash("sha256")
    .update(
      JSON.stringify([userId, transcriptID, model, base, RETAKE_PROMPT, words]),
    )
    .digest("hex");
}

export function recentRetakeCuts(key: string | null) {
  if (!key) return;
  const entry = entries.get(key);
  if (!entry) return;
  if (entry.expires > Date.now()) return entry.cuts;
  entries.delete(key);
}

export function rememberRetakeCuts(key: string | null, cuts: Cuts) {
  if (!key) return;
  if (entries.size >= capacity) entries.delete(entries.keys().next().value!);
  entries.set(key, { expires: Date.now() + lifetime, cuts });
}
