import { record } from "../../protocol";

/**
 * Refuses an act that does one thing twice, which the Mac would run as
 * asked: the same call twice, a second mask on the same region, a sound on a
 * moment another call already marks, a block placed twice at one phrase. And
 * a transcription the project does not need, which costs the creator.
 * Against edits applied earlier in the turn only the same call, the same
 * sound and a second editor.designOverlays count: setting a mask region or
 * placing a look again is how the loop revises.
 */
type Call = { action: string; arguments: Record<string, unknown> };

export function checkRepeats(
  calls: Call[],
  context: Record<string, unknown>,
  request: string,
  earlier: Call[] = [],
): string[] {
  const problems: string[] = [];
  const seen = new Map<string, number>();
  const applied = new Set(
    earlier
      .flatMap(targets)
      .filter((key) => /^(same|sound|workflow)\|/.test(key)),
  );
  calls.forEach((call, index) => {
    const again = targets(call).find((key) => applied.has(key));
    if (again) {
      problems.push(
        `actions[${index}] repeats an edit already applied this turn (${describe(again)}). It is in the project now; do not send it again.`,
      );
      return;
    }
    for (const key of targets(call)) {
      const first = seen.get(key);
      if (first !== undefined && first !== index) {
        problems.push(
          `actions[${index}] repeats actions[${first}] (${describe(key)}). Send it once; to change something an earlier act made, change it by its id.`,
        );
        break;
      }
      seen.set(key, index);
    }
    if (
      call.action === "editor.transcribe" &&
      hasTranscript(context) &&
      !/transcri/i.test(request)
    )
      problems.push(
        `actions[${index}]: this project already has a transcript; read_transcript gives its words and times. editor.transcribe would redo it and cost the creator, so leave it out.`,
      );
  });
  return problems;
}

function targets({ action, arguments: a }: Call): string[] {
  const keys = [`same|${action}|${stable(a)}`];
  if (action === "editor.masks.setRegion")
    keys.push(`mask|${a.overlayID}|${a.regionID ?? a.label}`);
  if (action === "editor.audio.addAt")
    for (const at of Array.isArray(a.at) ? a.at : [a.at])
      keys.push(`sound|${a.effectID}|${stable(at)}`);
  if (action === "editor.styles.placeBlock")
    keys.push(`block|${a.styleID}|${stable(a.at)}`);
  if (action === "editor.designOverlays") keys.push("workflow|designOverlays");
  return keys;
}

function describe(key: string): string {
  const [kind] = key.split("|");
  return (
    {
      same: "the same call",
      mask: "the same mask region",
      sound: "the same sound at the same moment",
      block: "the same look at the same phrase",
      workflow: "editor.designOverlays, which runs once per turn",
    }[kind] ?? "the same thing"
  );
}

function stable(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stable).join(",")}]`;
  if (record(value))
    return `{${Object.keys(value)
      .sort()
      .map((k) => `${k}:${stable(value[k])}`)
      .join(",")}}`;
  return JSON.stringify(value) ?? "";
}

function hasTranscript(context: Record<string, unknown>): boolean {
  return (
    Array.isArray(context.transcript) &&
    context.transcript.some(
      (run) => record(run) && typeof run.text === "string" && run.text.trim(),
    )
  );
}
