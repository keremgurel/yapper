import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { faceCarouselContent } from "./content";
import { FaceCarousel } from "./FaceCarousel";
import { faceCarouselOptions } from "./options";
import { faceCarouselRules } from "./rules";

export const faceCarousel = defineStyle({
  id: "cards.face-carousel",
  version: 1,
  name: "Face carousel",
  category: "cards",
  weight: "produced",
  cue: {
    moment: "quote",
    when: "share what clients or customers said",
    listen: [
      "clients",
      "customers",
      "said",
      "told",
      "reviews",
      "students",
      "dms",
    ],
  },
  summary:
    "For what your clients or customers said: drawn avatars spring up one by one into a fixed focus bracket, each sharpening as it lands while its quote and name rise in beside it.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([500, 600, 700])],
  options: faceCarouselOptions,
  content: faceCarouselContent,
  rules: faceCarouselRules,
  gallery: "cards",
  preview: {
    durationS: 6,
    posterS: 2.6,
    content: {
      people:
        "Dana K. | Booked out for March after one video.\nOmar S. | My first course sold 40 seats in a week.\nLena P. | I finally post every day without burning out.",
    },
  },
  Component: FaceCarousel,
});
