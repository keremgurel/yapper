import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { promptSendContent } from "./content";
import { promptSendOptions } from "./options";
import { PromptSend } from "./PromptSend";
import { promptSendRules } from "./rules";

export const promptSend = defineStyle({
  id: "overlays.prompt-send",
  version: 1,
  name: "Prompt and send",
  category: "overlays",
  weight: "produced",
  cue: {
    moment: "product",
    when: "say what I asked an AI tool",
    listen: [
      "prompt",
      "asked",
      "typed",
      "chatgpt",
      "claude",
      "gemini",
      "ai",
      "search",
      "googled",
    ],
  },
  summary:
    "For showing what you asked an AI tool or typed into a search: a frosted prompt box lands, the prompt types in, the camera pushes in on the send button, a cursor clicks it with a small burst, and the box pulls back sending.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([500])],
  options: promptSendOptions,
  content: promptSendContent,
  rules: promptSendRules,
  gallery: "product",
  preview: {
    durationS: 5.5,
    posterS: 1.9,
    content: {
      prompt: "Build a booking page for my coaching calls",
      placeholder: "Ask anything",
    },
  },
  Component: PromptSend,
});
