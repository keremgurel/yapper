/** Where each part sits inside the group, from its top edge, in design pixels. */
export const GROUP = {
  height: 496,
  eyebrowY: 0,
  numberY: 36,
  numberH: 160,
  numberFont: 150,
  rulerY: 200,
  rulerH: 58,
  rulerW: 640,
  /** Far enough under the ruler that the selection outline clears it. */
  rowY: 300,
} as const;

/** The spacing marks hang under the row. */
export const MARKS = {
  extTop: GROUP.rowY + 88 + 22,
  extLength: 44,
  lineY: GROUP.rowY + 88 + 56,
  badgeGap: 14,
} as const;
