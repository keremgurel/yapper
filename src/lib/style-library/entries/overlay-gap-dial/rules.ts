import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "Technique from the video-shotcraft card autolayout-gap-dial (Apache-2.0).";

export const gapDialRules: StyleRule[] = [
  {
    rule: "One value drives everything: the number, the ruler, the block positions, the spacing lines and the badges all come from the same dial on the same frame.",
    why:
      "If the number and the movement drift apart by even a frame, the cause and effect stops reading. " +
      SOURCE,
  },
  {
    rule: "Wind back, turn, hold, settle: a small retract over 10 frames, the turn over 34 frames on a swift curve to 10% past the end value, a 20 frame hold there, then the card's loose spring (damping 9, stiffness 80) settles it onto the end value.",
    why: "The card springs all the way back to the start, but a creator saying 3 to 7 needs the clip to end on 7 with the blocks at the 7 spacing. The pull past the end gives the same spring something to release, so it keeps the elastic finish. Timing from the card.",
  },
  {
    rule: "The spring's dip below the end value is squeezed to 45%.",
    why: "The card squeezes its dip so the gap never closes; here it keeps the settle a quick wobble instead of a second count down.",
  },
  {
    rule: "The number ticks in steps of about one forty sixth of the range and pulses 6% each step while it turns.",
    why: "Counting by every unit reads as a stopwatch; steps read as the clicks of a dial. The card ticks by 2 on a 92 travel.",
  },
  {
    rule: "The number warms to the accent while the dial turns and cools back to white with about 6 frames of afterglow.",
    why: "Only the thing being turned carries colour, so the eye goes straight to it. From the card.",
  },
  {
    rule: "Blocks blur sideways by their own speed, half a pixel per pixel moved per frame, at most 9, outer blocks most.",
    why: "Outer blocks travel furthest, so their trail is longest, and nothing blurs at rest. From the card.",
  },
  {
    rule: "A selection outline closes in from 22 px outside on a spring and its eight handles pop in one after another.",
    why: "The outline and handles say this is a setting being changed, in the language of design tools. From the card.",
  },
  {
    rule: "Block widths follow the words, the gap travels at least four times its resting width and the row never passes 90 px from either edge.",
    why: "The card warns small travel is invisible. On a 1080 wide frame the room for travel is what is left after the words, so the font shrinks before the travel does.",
  },
  {
    rule: "The whole group sits below the face by default, on a soft dark pool with a faint dot grid, and leaves before the clip ends.",
    why: "The card fills a dark wide stage. Over a talking head a hard panel would block the take, so a local scrim keeps the thin number and ruler readable.",
  },
  {
    rule: "The ruler scrolls 500 px from start to end, with five ticks between each label, and labels near the needle step aside.",
    why: "The card's ruler covers its 92 travel in about 600 px on a wide frame; 500 keeps the same scroll on a 640 px ruler that fits the tall frame.",
  },
];
