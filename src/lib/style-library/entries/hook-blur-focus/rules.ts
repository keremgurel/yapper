import type { StyleRule } from "../../format/style-definition";

export const blurFocusHookRules: StyleRule[] = [
  {
    rule: "The first word starts in the middle of the frame, about 960 px wide, 30 px out of focus and about 60% opaque, and hangs there for a fifth of a second before it pulls.",
    why: "From the Bolt Forge opening. The viewer needs a beat to see the word is out of focus, or the pull reads as a plain zoom.",
  },
  {
    rule: "Focus starts clearing a beat after the pull and is sharp a little before the size lands. Blur is set in screen pixels, not scaled with the word.",
    why: "A lens finds the subject and then sharpens on it, so focus trails the move. Measured in screen pixels, a huge word stays readable while soft instead of turning into a smear.",
  },
  {
    rule: "Every word after the first racks in its own slot, from 1.75 times its size, with no sideways move.",
    why: "Keeps it apart from Big first word, where the other words are pushed in from the side. Here the only motion is focus and size.",
  },
  {
    rule: "Words follow 0.13 s apart and each pull takes about 0.6 s on a long expo landing.",
    why: "Close enough that the line arrives as one gesture, far enough apart that each word gets its own focus pull.",
  },
  {
    rule: "The hook breaks into two lines of even width and is centred above the face.",
    why: "An even block reads as one shape at a glance. Lines are balanced by width, not by word count.",
  },
  {
    rule: "Only the last word takes the accent colour, a pale blue by default.",
    why: "The last word is the payoff the line lands on. A pale tint keeps the calm, optical feel; a loud colour fights the blur.",
  },
];
