/**
 * Pure helpers for the free online teleprompter at /teleprompter. Everything
 * the tool remembers (script, speed, size) is saved with these helpers to
 * localStorage on the visitor's own device. Nothing here touches the network.
 */

export const SPEED_MIN = 40;
export const SPEED_MAX = 300;
export const SPEED_STEP = 5;
export const FONT_MIN = 20;
export const FONT_MAX = 120;
export const FONT_STEP = 4;

export const THEMES = ["night", "paper", "amber", "green"] as const;
export type PrompterTheme = (typeof THEMES)[number];

export const WIDTHS = ["narrow", "medium", "wide"] as const;
export type PrompterWidth = (typeof WIDTHS)[number];

export const COUNTDOWNS = [0, 3, 5, 10] as const;

export interface PrompterSettings {
  /** Words per minute the text scrolls at. */
  speed: number;
  /** Text size in CSS pixels. */
  fontSize: number;
  mirror: boolean;
  guide: boolean;
  theme: PrompterTheme;
  width: PrompterWidth;
  /** Seconds counted down before scrolling starts. */
  countdown: (typeof COUNTDOWNS)[number];
}

export const DEFAULT_SETTINGS: PrompterSettings = {
  speed: 140,
  fontSize: 56,
  mirror: false,
  guide: true,
  theme: "night",
  width: "medium",
  countdown: 3,
};

export const STORAGE_KEY = "yapper.free-teleprompter.v1";

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Whitespace-separated words, so "well-known" counts as one word. */
export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

/**
 * Pixels per second that make a block of text scroll at `wpm` words a minute.
 * The speed comes from the block's real height and word count, so the pace
 * stays true at every font size and column width.
 */
export function pixelsPerSecond(
  wpm: number,
  contentHeight: number,
  words: number,
): number {
  if (words <= 0 || contentHeight <= 0) return 0;
  return (contentHeight / words) * (wpm / 60);
}

/** Seconds left to read `wordsLeft` words at `wpm`. */
export function secondsRemaining(wordsLeft: number, wpm: number): number {
  if (wordsLeft <= 0 || wpm <= 0) return 0;
  return Math.round((wordsLeft / wpm) * 60);
}

/** 83 → "1:23", 3725 → "1:02:05". */
export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

/** Narrow, medium and wide columns as a share of the stage width. */
export const WIDTH_PERCENT: Record<PrompterWidth, number> = {
  narrow: 52,
  medium: 72,
  wide: 92,
};

export interface StoredState {
  script: string;
  settings: PrompterSettings;
}

function pick<T extends string | number>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

/** Reads saved state defensively: anything missing or malformed falls back
 * to the default instead of breaking the tool. */
export function parseStored(raw: string | null): Partial<StoredState> {
  if (!raw) return {};
  try {
    const data = JSON.parse(raw) as Record<string, unknown>;
    const s = (data.settings ?? {}) as Record<string, unknown>;
    const number = (v: unknown, fallback: number, lo: number, hi: number) =>
      typeof v === "number" && Number.isFinite(v)
        ? clamp(Math.round(v), lo, hi)
        : fallback;
    const settings: PrompterSettings = {
      speed: number(s.speed, DEFAULT_SETTINGS.speed, SPEED_MIN, SPEED_MAX),
      fontSize: number(
        s.fontSize,
        DEFAULT_SETTINGS.fontSize,
        FONT_MIN,
        FONT_MAX,
      ),
      mirror: s.mirror === true,
      guide: s.guide !== false,
      theme: pick(s.theme, THEMES, DEFAULT_SETTINGS.theme),
      width: pick(s.width, WIDTHS, DEFAULT_SETTINGS.width),
      countdown: pick(s.countdown, COUNTDOWNS, DEFAULT_SETTINGS.countdown),
    };
    return {
      script: typeof data.script === "string" ? data.script : undefined,
      settings,
    };
  } catch {
    return {};
  }
}

export function serializeState(state: StoredState): string {
  return JSON.stringify(state);
}

export const SAMPLE_SCRIPT = `Hi, I'm reading this from a teleprompter, and you can tell I'm looking right at you.

Here is the trick. Keep the words short. Write the way you talk. Leave a little room to breathe between sentences.

Press the space bar to start and stop. Use the arrow keys to speed the text up or slow it down while you read.

When you are ready, delete this and paste your own script. Everything stays in your browser. There is nothing to sign up for.

Take a breath. Look at the lens. Begin.`;
