import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "Technique from the video-shotcraft card cursor-flyover (Apache-2.0).";

export const cursorTourRules: StyleRule[] = [
  {
    rule: "One continuous camera over one page: the whole page, then each stop in turn, then the whole page again.",
    why:
      "One unbroken move keeps where things are on the page, which separate cuts lose. The pull back puts every visited stop in one picture. " +
      SOURCE,
  },
  {
    rule: "The pointer is the hand and the camera the eye: the pointer leaves 2 frames before the camera and lands 6 frames sooner, then clicks once it has aimed.",
    why:
      "With no lead the pointer looks dragged along like a screen recording; with more than 10 frames people look for the pointer before the page. " +
      SOURCE,
  },
  {
    rule: "A stop every 44 frames: 20 frames of flight, 24 frames held, after 22 frames on the whole page.",
    why:
      "Under 15 frames held a stop is skimmed, not visited. The even clicks also give the edit a beat for a click sound. " +
      SOURCE,
  },
  {
    rule: "The camera leaves briskly and lands softly (0.55, 0, 0.18, 1), and backs off 8% in the middle of each flight between stops.",
    why: "The small hop reads as travel instead of a slide. " + SOURCE,
  },
  {
    rule: "Each click presses the pointer in to 84%, springs it back, and sends one ring out from it over 18 frames.",
    why: "The ring is the metronome of the tour. " + SOURCE,
  },
  {
    rule: "The page answers each click: the area stays lit while the rest dims, a numbered pin lands and the label springs up on a stem.",
    why: "The recipe draws its own interface, so each click changes a real control. A creator's screenshot cannot change, so the answer is a light, a pin and a label that work on any picture.",
  },
  {
    rule: "The page is laid out tall, about twice as high as wide, and the close-up is about 1.6 times the overview.",
    why: "The recipe tours a wide desktop page on a wide frame. On a phone frame a tall phone page fills the screen, and 1.6 times the overview makes its body text readable while still showing the whole section around a stop.",
  },
  {
    rule: "Stops run down the page, each next to the last, and a close-up never shows past the page's edge.",
    why: "Jumping across the page in a close-up makes people lose their place. Showing background inside a close-up reads as a mistake.",
  },
  {
    rule: "It covers the whole frame with its own background, like a cutaway.",
    why: "A page walkthrough needs the whole screen. Over the speaker the page would cover the face anyway.",
  },
  {
    rule: "The pointer stays the same size on screen, 56 px, with a white edge.",
    why: "The recipe's 40 px pointer was sized for a wide frame. On a phone it needs to be larger to be followed, and the edge keeps it visible on dark and light pages.",
  },
];
