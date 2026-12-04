/**
 * The pill's two soft shadows, contact and ambient, growing with how far it
 * has lifted out of the slot. Ported from the Polish helpers of
 * video-shotcraft (Apache-2.0), darkened a little for a video behind it.
 */
export function pillShadow(elevation: number): string {
  const e = Math.max(0, elevation);
  const r = (n: number) => Math.round(n * 10) / 10;
  const contact = 0.18 / (1 + e / 24);
  const ambient = 0.14 + (Math.min(e, 64) / 64) * 0.26;
  return (
    `inset 0 1px 0 rgba(255,255,255,0.95), ` +
    `0 ${r(0.5 + e * 0.06)}px ${r(1 + e * 0.18)}px rgba(16,18,26,${contact.toFixed(3)}), ` +
    `0 ${r(e * 0.55)}px ${r(e * 1.3)}px ${r(-e * 0.22)}px rgba(16,18,26,${ambient.toFixed(3)})`
  );
}
