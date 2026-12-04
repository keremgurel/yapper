import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "From the karaoke-fill-sync card of video-shotcraft (Apache-2.0).";

export const karaokeRules: StyleRule[] = [
  {
    rule: "Each word fills from left to right over exactly the time it is spoken, with no easing on the fill.",
    why:
      "The fill follows the voice, so a long word fills slowly and a short one quickly. An even pace reads as a machine reading aloud. " +
      SOURCE,
  },
  {
    rule: "The fill has a soft leading edge, not a hard cut.",
    why: "The recipe feathers the edge by 4% of the word each side, which reads as light moving across the word.",
  },
  {
    rule: "The word being said is in the lit colour and settles to the spoken colour 10 frames after it ends.",
    why: "The lit colour belongs only to this moment, so the eye always knows where the voice is. Straight from the card.",
  },
  {
    rule: "Words not yet said stay on screen, see-through, so the viewer can read ahead.",
    why: "The card uses ink at 13% on light paper. Over video that disappears, so unlit words are drawn at 45% with the faint caption shadow.",
  },
  {
    rule: "A reading line under the word grows with the fill and tucks away from the left in 6 frames once the word is done.",
    why: "The card's 8 px line under 150 px type, kept as a share of the type size and made a little thicker so it survives a phone screen. Said words keep no line.",
  },
  {
    rule: "Nothing moves or scales: only colour follows the voice.",
    why: "The card's point is that the type stays put and its colour breathes with the voice. Its voice waveform was left out because a real take has sound.",
  },
  {
    rule: "Grouping, punctuation and placement follow the plain white captions, at most a few words on screen.",
    why: "The card caps it at six words a screen. Under the chin on a 9:16 talking head, three is easier to follow.",
  },
];
