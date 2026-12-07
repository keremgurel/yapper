/**
 * The numbers printed on the dial, built around the creator's own number so
 * the dial always stops on it. Before it come six values that fall toward it
 * in shrinking steps (45, 35, 28, 22, 17, 10 before a 5), after it two
 * smaller ones that sit just past the top when the dial stops.
 */

/** The recipe's gaps before the landing number, as multiples of one step. */
const BEFORE_STEPS = [8, 6, 4.6, 3.4, 2.4, 1] as const;
const AFTER_STEPS = [0.2, 0.4] as const;
/** Every printed value stays within four digits. */
const MAX_VALUE = 9999;
/** Used when the landing number has no digits in it. */
const FALLBACK_CORE = 5;

export interface DialNumbers {
  /** What each position on the dial shows, the landing number at `heroIndex`. */
  labels: string[];
  heroIndex: number;
}

interface Parsed {
  prefix: string;
  core: number;
  suffix: string;
}

const parse = (text: string): Parsed | null => {
  const match = /^(\D*)(\d+)(\D*)$/.exec(text);
  if (!match) return null;
  return { prefix: match[1], core: Number(match[2]), suffix: match[3] };
};

/** The dial for `landing`, as typed by the creator (1 to 4 characters). */
export function dialNumbers(landing: string): DialNumbers {
  const hero = landing.trim();
  const parsed = parse(hero);
  const { prefix, core, suffix } = parsed ?? {
    prefix: "",
    core: FALLBACK_CORE,
    suffix: "",
  };
  const step = Math.max(1, Math.min(core, Math.floor((MAX_VALUE - core) / 8)));
  const label = (value: number) => `${prefix}${value}${suffix}`;
  const before = BEFORE_STEPS.map((k) => label(Math.round(core + k * step)));
  const after = AFTER_STEPS.map((k, i) => {
    const value = core - Math.max(i + 1, Math.round(k * step));
    return value >= 0 ? label(value) : "";
  });
  return { labels: [...before, hero, ...after], heroIndex: before.length };
}
