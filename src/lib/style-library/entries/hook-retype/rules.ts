import type { StyleRule } from "../../format/style-definition";

export const retypeRules: StyleRule[] = [
  {
    rule: "Three speeds: type at 2 frames a character, backspace at 1.5, retype at 1.5 with no hesitation.",
    why: "From the typewriter-moves card of video-shotcraft (Apache-2.0). The whole drama is in the speed change; a correction at one even speed reads as a bug.",
  },
  {
    rule: "After the plain word the caret hesitates for 16 frames and blinks twice.",
    why: "From the card. The caret is the actor's face: steady means sure, blinking means unsure.",
  },
  {
    rule: "The caret stays steady while typing and deleting, blinks twice once the line is done, then is removed.",
    why: "From the card. A caret left on screen, even faint, spoils the closing still.",
  },
  {
    rule: "Characters arrive one per step with no easing.",
    why: "From the card. Eased typing reads as a loading animation.",
  },
  {
    rule: "The line is laid out whole from the first frame, left aligned, with the untyped part hidden.",
    why: "The card uses fixed width character slots in a monospace face so nothing reflows. Inter is the only face here, so the words are placed where they will end up instead, which keeps the same promise and lets the line wrap on a 1080 frame.",
  },
  {
    rule: "As soon as the real word is typed, an accent highlight sweeps under its lower half in 14 frames with the snappy curve.",
    why: "From the card: the marker band lands the claim. The recipe's band is 26% indigo on a light page; over video it is 80% so it still reads, and it breaks with the line when the real word wraps.",
  },
  {
    rule: "The line holds completely still for at least 50 frames at the end.",
    why: "From the card's closing rule.",
  },
  {
    rule: "Use it once in a video.",
    why: "From the card: a correction is a one time turn, correcting twice reads as a stutter.",
  },
  {
    rule: "The line sits above the face with a soft dark pool behind it and a text shadow.",
    why: "The recipe centres the line on a plain light page. On a vertical talking head the middle is the face, and white type needs help over a bright take.",
  },
  {
    rule: "The recipe's eyebrow over the line is left out.",
    why: "It was the demo's product wordmark. The creator's hook is the whole message.",
  },
];
