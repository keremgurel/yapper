/** Stand-ins when no names are given. */
export const STAND_IN_NAMES = ["Maya", "Jonah", "Priya", "Leo", "Sam"];

/** Up to five trimmed names, one per line. */
export function parseNames(text: string): string[] {
  const names = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 5);
  return names.length > 0 ? names : STAND_IN_NAMES;
}

/** "x y" in percent of the frame, each clamped to 0..100. Falls back to under the chin. */
export function parseSpot(text: string): { x: number; y: number } {
  const nums = text
    .split(/[\s,]+/)
    .map((part) => Number.parseFloat(part))
    .filter((n) => Number.isFinite(n));
  const clamp = (n: number) => Math.min(100, Math.max(0, n));
  if (nums.length < 2) return { x: 50, y: 72 };
  return { x: clamp(nums[0]), y: clamp(nums[1]) };
}
