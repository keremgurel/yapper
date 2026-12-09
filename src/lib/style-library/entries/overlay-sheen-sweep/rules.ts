import type { StyleRule } from "../../format/style-definition";

export const sheenSweepRules: StyleRule[] = [
  {
    rule: "One claim on one plate. The words that carry it sit in an accent chip, everything else stays in the text colour.",
    why: "Taken from the glass chip in the Bolt launch film, where one word in its own chip carries the line. Two chips split the eye.",
  },
  {
    rule: "The plate lands from 1.22 times its size and 16 px of blur on a quick spring, and the words rise out of soft focus 0.06 s apart.",
    why: "Starting big and soft and resolving sharp reads as the plate coming toward the lens. A plain fade reads as a caption.",
  },
  {
    rule: "The light crosses twice, at 0.85 s and 2.15 s, slow at the edges and fast through the middle, leaning 20 degrees.",
    why: "One pass is easy to miss while the words are still landing; three starts to look like a loading shimmer. A light carried by hand speeds up in the middle.",
  },
  {
    rule: "The text rests at 86% and goes to full strength with a soft glow only where the light is, and the rim lights where the light touches it.",
    why: "If only the glass shines, the light reads as a sticker passing over the words. Lighting the words ties the light to the claim.",
  },
  {
    rule: "The accent glow behind the plate breathes on a 2.6 s cycle and lifts while the light passes.",
    why: "A held plate with nothing moving looks frozen. A slow breath under the glass keeps it alive without pulling focus from the words.",
  },
  {
    rule: "Dark smoked glass with real backdrop blur, a hairline top highlight and a deep soft shadow, never a solid fill.",
    why: "Smoked glass keeps white text readable over bright and dark takes alike, and the blur lets the accent glow tint its edges.",
  },
  {
    rule: "Short claims stay on one pill-shaped line; past about five words it becomes two balanced lines on a rounded plate, set bigger.",
    why: "A long single line drops under 84 px and stops reading in one glance on a phone. Two even lines keep the type big.",
  },
];
