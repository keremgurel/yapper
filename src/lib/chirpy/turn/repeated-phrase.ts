/**
 * Whether the creator's request points at a moment by a phrase they say
 * more than once, with nothing else (a time, the opening line) to tell which
 * one. Picking one of those is a judgment call the primary model gets wrong
 * now and then, so the turn starts on the escalation model, which asks.
 */
export function namesRepeatedPhrase(request: string, speech: string[]) {
  if (POSITIONED.test(request)) return false;
  const spoken = ` ${speech.map(plain).join(" ")} `;
  return phrasesIn(request).some((phrase) => count(spoken, phrase) > 1);
}

/** A time like (0:25) or 1:02, or a named spot in the take. */
const POSITIONED =
  /\b\d{1,2}:\d{2}\b|\b(?:opening|first|last|closing|final) (?:line|sentence|words?)\b|\b(?:first|second|third|last) time\b/i;

const QUOTED = /[“"]([^”"]{2,80})[”"]/g;
const SAID = /\bwhen I (?:say|said) ([^.,;!?“”"]{2,60})/gi;

function phrasesIn(request: string): string[] {
  const found = [
    ...[...request.matchAll(QUOTED)].map((m) => m[1]),
    ...[...request.matchAll(SAID)].map((m) => m[1]),
  ];
  return found
    .map((phrase) => plain(phrase.replace(/(?:…|\.\.\.)\s*$/, "")))
    .filter((phrase) => phrase.length >= 2);
}

function plain(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^\p{L}\p{N}'$%]+/gu, " ")
    .trim();
}

function count(haystack: string, phrase: string): number {
  let n = 0;
  for (let at = haystack.indexOf(` ${phrase} `); at >= 0; n++)
    at = haystack.indexOf(` ${phrase} `, at + 1);
  return n;
}
