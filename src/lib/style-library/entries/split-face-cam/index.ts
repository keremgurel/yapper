import { defineStyle } from "../../format/style-definition";
import { SAMPLE_CLIP, SAMPLE_TAKE } from "../../samples/sample-take";
import { interFont } from "../../shared/ink";
import { takeContent } from "../../shared/take-content";
import { faceCamCaptionY } from "./face-cam-boxes";
import { faceCamOptions } from "./options";
import { SplitFaceCam } from "./SplitFaceCam";

export const splitFaceCam = defineStyle({
  id: "splits.face-cam",
  version: 1,
  name: "Face cam",
  category: "splits",
  weight: "native",
  summary:
    "A clip or screen recording fills the frame and the speaker sits in a corner over it, in a rounded card or a circle.",
  output: "video",
  layer: "frame",
  fonts: [interFont([600, 700, 800])],
  options: faceCamOptions,
  content: takeContent,
  slots: {
    screen: { label: "Behind the speaker", accepts: ["overlays"] },
  },
  captionY: faceCamCaptionY,
  rules: [
    {
      rule: "The screen fills the whole frame and is cropped to do it. It is the subject; the speaker is the proof that someone is talking.",
      why: "Added for the library. Not measured off an approved reference.",
    },
    {
      rule: "The speaker keeps clear of the bottom 260 px, where a phone shows the app's own caption and buttons.",
      why: "Added for the library.",
    },
    {
      rule: "A card is a quarter taller than it is wide. A circle is as tall as it is wide and has no corner setting.",
    },
    {
      rule: "Captions sit over the screen and never over the speaker's box.",
    },
  ],
  preview: {
    durationS: 4,
    posterS: 2,
    content: { take: SAMPLE_TAKE },
    slots: {
      screen: { styleId: "overlays.media", content: { src: SAMPLE_CLIP } },
    },
  },
  Component: SplitFaceCam,
});
