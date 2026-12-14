/**
 * What the Mac editor sends the web view for one picture: the blocks on
 * screen at that moment and where each is in its own time. The editor's
 * player sends one per displayed frame; an export sends one per output frame.
 */

/** A scalar the way options and content travel: a number, a word or a switch. */
export type HostValue = string | number | boolean | null;

export interface HostBlock {
  /** Stable while the block is on screen, so React keeps its elements. */
  key: string;
  styleId: string;
  /** A block Chirpy wrote: the hash its module was defined under. */
  sourceKey?: string;
  options: Record<string, HostValue>;
  content: Record<string, HostValue>;
  /** Seconds since this block came on screen. */
  time: number;
  durationS: number;
}

export interface HostFrame {
  /** The size the blocks draw at, in CSS pixels. */
  width: number;
  height: number;
  fps: number;
  /** Back to front. */
  blocks: HostBlock[];
}
