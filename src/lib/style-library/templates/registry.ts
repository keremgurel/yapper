import {
  SAMPLE_CLIP,
  SAMPLE_CLIP_NARROW,
  SAMPLE_CLIP_TALL,
} from "../samples/sample-take";
import type { Template, TemplateLayer } from "./template";

const layout = (block: TemplateLayer["block"]): TemplateLayer => ({
  id: "layout",
  label: "Layout",
  accepts: ["layouts", "splits"],
  block,
});

const overlay = (block: TemplateLayer["block"] = null): TemplateLayer => ({
  id: "overlay",
  label: "Over the speaker",
  accepts: ["cards", "overlays", "hooks"],
  block,
});

const captions: TemplateLayer = {
  id: "captions",
  label: "Captions",
  accepts: ["captions"],
  block: { styleId: "captions.plain-white" },
};

/** First-party templates. Each is only a starting arrangement: every place in it can be edited or swapped. */
export const TEMPLATES: readonly Template[] = [
  {
    id: "talking-head",
    category: "you",
    name: "Talking head",
    summary:
      "The take on the whole frame with captions under the chin. Room for one card above the speaker.",
    layers: [layout({ styleId: "layouts.full-frame" }), overlay(), captions],
  },
  {
    id: "half-and-half",
    category: "split",
    name: "Half and half",
    summary:
      "Camera in the bottom half, a clip or screenshot in the top half, captions just under the seam.",
    layers: [
      layout({
        styleId: "splits.half-and-half",
        slots: {
          top: { styleId: "overlays.media", content: { src: SAMPLE_CLIP } },
        },
      }),
      overlay(),
      captions,
    ],
  },
  {
    id: "speaker-card",
    category: "card",
    name: "Speaker card",
    summary:
      "The speaker in a rounded card at the bottom, breaking out past its edge, a picture or clip above on a lit stage.",
    layers: [
      layout({
        styleId: "splits.speaker-below",
        options: { backdrop: "glow", popOut: true },
        slots: {
          visual: { styleId: "overlays.media", content: { src: SAMPLE_CLIP } },
        },
      }),
      overlay(),
      captions,
    ],
  },
  {
    id: "speaker-below",
    category: "card",
    name: "Speaker below",
    summary:
      "The speaker as a card at the bottom, a glass card on the blurred take above.",
    layers: [
      layout({
        styleId: "splits.speaker-below",
        slots: {
          visual: {
            styleId: "cards.smoked-glass",
            options: { scale: 1.5 },
            content: {
              label: "Signups this week",
              value: "1,284",
              detail: "Up from 960 last week",
            },
          },
        },
      }),
      overlay(),
      captions,
    ],
  },
  {
    id: "big-picture",
    category: "split",
    name: "Big picture",
    summary:
      "A clip or screenshot on the top two thirds of the frame, you along the bottom.",
    layers: [
      layout({
        styleId: "splits.half-and-half",
        options: { splitAt: 1250 },
        slots: {
          top: { styleId: "overlays.media", content: { src: SAMPLE_CLIP } },
        },
      }),
      overlay(),
      captions,
    ],
  },
  {
    id: "banner",
    category: "split",
    name: "Banner",
    summary:
      "You on most of the frame, a clip or screenshot across the top third, captions low on the speaker.",
    layers: [
      layout({
        styleId: "splits.half-and-half",
        options: { splitAt: 640 },
        slots: {
          top: { styleId: "overlays.media", content: { src: SAMPLE_CLIP } },
        },
      }),
      overlay(),
      // Set by hand: at the seam they would sit across the speaker's forehead.
      { ...captions, block: { ...captions.block!, options: { y: 1440 } } },
    ],
  },
  {
    id: "picture-card",
    category: "split",
    name: "Picture card",
    summary:
      "A clip or screenshot as a card with a margin around it on the dotted grid, you in the bottom half.",
    layers: [
      layout({
        styleId: "splits.half-and-half",
        options: { visualInset: 60 },
        slots: {
          top: { styleId: "overlays.media", content: { src: SAMPLE_CLIP } },
        },
      }),
      overlay(),
      captions,
    ],
  },
  {
    id: "small-speaker",
    category: "card",
    name: "Small speaker",
    summary:
      "You in a small card at the bottom, a big picture or clip above on the dotted grid.",
    layers: [
      layout({
        styleId: "splits.speaker-below",
        options: {
          backdrop: "dots",
          speakerScale: 0.6,
          speakerTop: 1240,
          visualTop: 120,
          edgeLine: false,
        },
        slots: {
          visual: { styleId: "overlays.media", content: { src: SAMPLE_CLIP } },
        },
      }),
      overlay(),
      captions,
    ],
  },
  {
    id: "face-cam",
    category: "overClip",
    name: "Face cam",
    summary:
      "A clip or screen recording on the whole frame, you in a rounded card in the bottom right corner.",
    layers: [
      layout({
        styleId: "splits.face-cam",
        slots: {
          screen: {
            styleId: "overlays.media",
            content: { src: SAMPLE_CLIP_TALL },
          },
        },
      }),
      overlay(),
      captions,
    ],
  },
  {
    id: "face-bubble",
    category: "overClip",
    name: "Face bubble",
    summary:
      "A clip or screen recording on the whole frame, you in a circle in the bottom left corner.",
    layers: [
      layout({
        styleId: "splits.face-cam",
        options: { shape: "circle", corner: "bottomLeft", speakerWidth: 340 },
        slots: {
          screen: {
            styleId: "overlays.media",
            content: { src: SAMPLE_CLIP_TALL },
          },
        },
      }),
      overlay(),
      captions,
    ],
  },
  {
    id: "you-on-top",
    category: "split",
    name: "You on top",
    summary:
      "You in the top half, a clip or screenshot in the bottom half, captions just above the seam.",
    layers: [
      layout({
        styleId: "splits.half-and-half",
        options: { cameraSide: "top" },
        slots: {
          top: { styleId: "overlays.media", content: { src: SAMPLE_CLIP } },
        },
      }),
      overlay(),
      captions,
    ],
  },
  {
    id: "framed",
    category: "you",
    name: "Framed",
    summary:
      "You in a rounded card with a margin around it, on the blurred take. No clip needed.",
    layers: [layout({ styleId: "layouts.framed" }), overlay(), captions],
  },
  {
    id: "two-up",
    category: "sideBySide",
    name: "Two up",
    summary:
      "Two clips or screenshots next to each other on the dotted grid, you below. For a before and after.",
    layers: [
      layout({
        styleId: "splits.two-up",
        slots: {
          left: { styleId: "overlays.media", content: { src: SAMPLE_CLIP } },
          right: { styleId: "overlays.media", content: { src: SAMPLE_CLIP } },
        },
      }),
      overlay(),
      captions,
    ],
  },
  {
    id: "side-by-side",
    category: "sideBySide",
    name: "Side by side",
    summary:
      "You on the left for the whole height of the frame, a clip on the right. For reacting to something as it plays.",
    layers: [
      layout({
        styleId: "splits.side-by-side",
        slots: {
          side: {
            styleId: "overlays.media",
            content: { src: SAMPLE_CLIP_NARROW },
          },
        },
      }),
      overlay(),
      captions,
    ],
  },
];

export const getTemplate = (id: string): Template | undefined =>
  TEMPLATES.find((template) => template.id === id);
