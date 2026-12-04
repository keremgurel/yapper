import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "From the before-after-slider-scrub card of video-shotcraft (Apache-2.0).";

export const beforeAfterRules: StyleRule[] = [
  {
    rule: "The divider is flung fast, then scrubbed slowly: 12 frames out to 76%, 48 frames back to 40%.",
    why:
      "The fast fling says it changed, the slow scrub shows where. Below about three to one the contrast in speed stops reading. " +
      SOURCE,
  },
  {
    rule: "Before the fling the divider pulls back from 8% to 6.5%, overshoots to 76% and settles on 70%.",
    why:
      "The pull back loads the throw and the settle gives it weight. " + SOURCE,
  },
  {
    rule: "The after picture is revealed exactly to the divider, and each label lives in its own picture so the divider cuts it too.",
    why:
      "A reveal edge that drifts from the line gives the trick away. " + SOURCE,
  },
  {
    rule: "The knob stretches sideways with speed, up to 18%, and blurs only while it moves fast.",
    why:
      "The stretch makes the knob feel thrown. At rest it is round and sharp again. " +
      SOURCE,
  },
  {
    rule: "The scrub stops at 40%, not at the edge, and holds still.",
    why:
      "Part of the after stays on screen, so the result is what the viewer is left with. " +
      SOURCE,
  },
  {
    rule: "Before and after are framed the same way.",
    why:
      "Two different layouts read as two different things, and the comparison is lost. " +
      SOURCE,
  },
  {
    rule: "Use a real before, not one made ugly on purpose. With no before picture the after is shown soft, grey and low in contrast.",
    why: "The card asks for a believable untreated state. Its own blur, desaturation and haze are the fallback for one picture.",
  },
  {
    rule: "The comparison is a framed card near the top of the frame, 940 px wide, above the face.",
    why: "The recipe fills a wide screen. Over a talking head it moves up so the speaker stays in view. In a split it fills the open area.",
  },
  {
    rule: "The card fades in over nine frames while the divider rests, and fades out at the end.",
    why: "Added for an overlay. The recipe starts on a full screen and has nothing to come in over.",
  },
];
