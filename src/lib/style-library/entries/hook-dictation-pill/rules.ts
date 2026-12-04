import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "From the glass-pill-dictation-typing card of video-shotcraft (Apache-2.0).";

export const dictationPillRules: StyleRule[] = [
  {
    rule: "Three things happen and nothing else: the pill lands, the line types, the light goes out.",
    why:
      "It is meant as the quietest beat of the video. Any bounce, colour change or icon animation stops it being a rest. " +
      SOURCE,
  },
  {
    rule: "The pill lands from 1.25 times its size in 20 frames on a strong ease-out, fully visible after 2 frames, with a depth blur of 6 px that clears in 14.",
    why:
      "1.25 reads as dropping back from in front of the viewer; 1.5 turns it into a popup. Being there before it lands gives it weight. " +
      SOURCE,
  },
  {
    rule: "The pill has a fixed width. A long line wraps to a second line at a smaller size instead of widening it.",
    why: "A pill that grows with the text reads as a chip, not an input. The recipe's 1240 px pill on a wide frame became 940 px on the 1080 frame, and the size is chosen from the whole line before typing starts so nothing moves while it types.",
  },
  {
    rule: "The line types evenly, one character every 2 frames from frame 8. The caret leads from frame 2 and leaves 2 frames after the last character.",
    why:
      "An eased pace reads as someone hesitating. Dictation is even. The caret before the words says the box is ready. " +
      SOURCE,
  },
  {
    rule: "The glow fades over the same window as the typing, from frame 10 to 8 frames after the last character, inside the pill, behind it, under it and on the voice button together.",
    why:
      "The light giving way to the words is the one cause and effect in the shot. If only the pill fades and the light behind it stays, the fade does not read. " +
      SOURCE,
  },
  {
    rule: "The glow lives inside the glass, faint on the left and strong on the right.",
    why:
      "Moved outside as a halo, it reads as a notification waiting, not an input waiting. " +
      SOURCE,
  },
  {
    rule: "The bars on the voice button breathe by 2.4 px at most.",
    why:
      "At 6 px they read as recording, which contradicts a box waiting for you. " +
      SOURCE,
  },
  {
    rule: "The glass uses a real backdrop blur over the take, a little whiter than the recipe's.",
    why: "The recipe frosts a sand coloured stage. Over a dark or busy take the same glass went grey, so the body is a touch more opaque to keep the dark text readable.",
  },
  {
    rule: "It sits in the upper third, above the face, where a text hook goes.",
    why: "The recipe centres the pill on an empty stage. On a talking head the middle is the face, and the warm light behind the pill was shrunk so it stays clear of it.",
  },
];
