export interface TimelineStop {
  date: string;
  label: string;
}

export const MIN_STOPS = 2;
export const MAX_STOPS = 5;

/**
 * One stop per line, `date | what happened`. Blank lines are skipped,
 * anything past five is dropped, and fewer than two draws nothing because
 * one stop is not a timeline.
 */
export function parseStops(text: string): TimelineStop[] {
  const stops = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [date, ...rest] = line.split("|");
      return { date: date.trim().slice(0, 12), label: rest.join("|").trim() };
    })
    .filter((stop) => stop.date.length > 0)
    .slice(0, MAX_STOPS);
  return stops.length >= MIN_STOPS ? stops : [];
}

/** Inter Extra Bold glyph widths in ems, kept a little wide. */
const charEm = (ch: string): number =>
  /[ .,'il1|!jtf]/.test(ch) ? 0.3 : /[mwMW]/.test(ch) ? 0.86 : 0.64;

/** The date's size: 92 px when it fits the room between stops, smaller when it would not. */
export function dateSize(date: string, room: number): number {
  const em = [...date].reduce((sum, ch) => sum + charEm(ch), 0);
  return Math.round(Math.max(52, Math.min(92, room / Math.max(em, 1e-6))));
}
