import type { StyleRule } from "../../format/style-definition";

export const faceCarouselRules: StyleRule[] = [
  {
    rule: "The bracket never moves; the queue of faces moves through it, upward, one slot per person.",
    why: "A fixed frame is where the eye rests, so each new face reads as arriving at the same spot. Taken from the focus-bracket carousels in launch videos.",
  },
  {
    rule: "Each step is a spring with a small overshoot (damping 17, stiffness 190), not an ease.",
    why: "An eased slide reads as a list scrolling. The overshoot makes each face pop into place like the camera locked onto it.",
  },
  {
    rule: "Only the face in the bracket is sharp and full size. Focus falls off within two thirds of a slot. Neighbours are half size, 7 px soft and less than half there, and fade out past a slot and a half.",
    why: "Depth of field says which person is speaking without a box or a highlight, and the soft queue shows there are more to come.",
  },
  {
    rule: "The bracket spreads 10% while the queue moves and snaps shut as a face lands.",
    why: "That small breath is the focus lock. A bracket that stays still looks like a frame stuck on top.",
  },
  {
    rule: "Faces are drawn, never photos: a soft gradient circle with the person's initials and a thin white ring, each person a different muted colour.",
    why: "No one's real face or name goes on screen without asking. Muted two-stop gradients read as portraits; flat bright colours read as stickers.",
  },
  {
    rule: "The quote is the biggest text, 54 px bold, with the name under it at 40 px in a softer shade. Each rises out of blur once its face has landed and lifts away as the next one starts.",
    why: "People remember what was said, not who said it. Swapping the words only after the face lands keeps the two in sync.",
  },
  {
    rule: "The arrivals are spread evenly over the clip, with the last quote held for 1.7 s.",
    why: "The last quote is the one left on screen and needs time to be read.",
  },
];
