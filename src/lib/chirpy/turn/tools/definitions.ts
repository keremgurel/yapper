/**
 * The tools Chirpy's turn loop offers the model. Reads run on the server
 * over the snapshot the Mac sent with the step; `act` and `look` go to the
 * Mac, which runs them through the same action registry and renderer the
 * editor uses, and sends back what really happened.
 */
export interface ToolDefinition {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

export const CLIENT_TOOLS = new Set(["act", "look"]);

const object = (
  properties: Record<string, unknown>,
  required: string[] = [],
) => ({ type: "object", properties, required, additionalProperties: false });

const seconds = { type: "number", minimum: 0 };

function tool(
  name: string,
  description: string,
  parameters: Record<string, unknown>,
): ToolDefinition {
  return { type: "function", function: { name, description, parameters } };
}

export const TOOL_DEFINITIONS: ToolDefinition[] = [
  tool(
    "read_transcript",
    "Read the creator's speech. With from/to (timeline seconds) it returns each sentence with its timeline start and end; with firstWord/lastWord it returns the numbered words (the numbers editor.transcript.setWordRangesKept takes; [n:word] is already cut). With nothing it returns the whole take as sentences. Read the stretch a block or edit covers, not only the sentence it starts on.",
    object({
      from: seconds,
      to: seconds,
      firstWord: { type: "integer", minimum: 0 },
      lastWord: { type: "integer", minimum: 0 },
    }),
  ),
  tool(
    "read_timeline",
    "List timeline items (clip, caption, text, overlay, sound) with ids and timeline spans, optionally only some kinds or a time window.",
    object({
      kinds: {
        type: "array",
        items: {
          type: "string",
          enum: ["clip", "caption", "text", "overlay", "sound"],
        },
      },
      from: seconds,
      to: seconds,
    }),
  ),
  tool(
    "read_project",
    "Read parts of the current project state as JSON. Sections: captionStyle, layoutSpans, hostedBlocks, overlays, masks, animationEvents, media, clips, sounds, textLayers, soundLibrary, savedAudioLibrary, projectLibrary, dictionary, recentResults, recipes, selection, settings.",
    object(
      {
        sections: {
          type: "array",
          items: { type: "string" },
          minItems: 1,
          maxItems: 8,
        },
      },
      ["sections"],
    ),
  ),
  tool(
    "find_actions",
    "Search every app action this Mac can run by words (for example 'caption size', 'cut words', 'zoom'). Returns ids with what each does.",
    object({ query: { type: "string", maxLength: 200 } }, ["query"]),
  ),
  tool(
    "describe_actions",
    "Get the exact argument schema of actions before calling them with act. Describe any action whose arguments you have not seen in this turn.",
    object(
      {
        ids: {
          type: "array",
          items: { type: "string" },
          minItems: 1,
          maxItems: 8,
        },
      },
      ["ids"],
    ),
  ),
  tool(
    "find_recipes",
    "Search Yapper's library of looks the creator can copy: drawn blocks (cards, hooks, lists, numbers; placed with editor.styles.placeBlock) and layouts (split screen, face bubble; applied with editor.styles.apply). With no query, lists every one by shelf. Nothing is hidden by relevance: an empty query lists all.",
    object({
      query: { type: "string", maxLength: 200 },
      shelf: { type: "string", maxLength: 40 },
    }),
  ),
  tool(
    "describe_recipes",
    "Get a recipe's full description: for a block its fields (with maxLength and what each holds), switches and settings; for a layout its boxes and captions. Read it before placing or reshaping a look.",
    object(
      {
        ids: {
          type: "array",
          items: { type: "string" },
          minItems: 1,
          maxItems: 6,
        },
      },
      ["ids"],
    ),
  ),
  tool(
    "brand_kit",
    "Read the creator's brand kit: colours in order (first is primary) and logo names. Use it when they ask for their colours or brand look.",
    object({}),
  ),
  tool(
    "act",
    "Run app actions on the open project as one atomic edit (one Undo step), in order, at most 8. Returns the real receipts and the updated project summary; ids of anything created are in the updated project, so a later act can change it. Workflows (editor.designOverlays and other workflow actions) and app.* actions run alone. Never claim a change the receipts do not show.",
    object(
      {
        actions: {
          type: "array",
          minItems: 1,
          maxItems: 8,
          items: object(
            {
              action: { type: "string" },
              arguments: { type: "object" },
            },
            ["action", "arguments"],
          ),
        },
      },
      ["actions"],
    ),
  ),
  tool(
    "look",
    "See stills of the edit as the creator will see it (the take with its layout, captions, text and drawn blocks) at up to 4 timeline seconds. Use it after a visual change to check it: the creator's words, readable at phone size, nothing clipped, clear of the face, reads as the intended look. overlayID draws only that block over the take.",
    object(
      {
        at: { type: "array", items: seconds, minItems: 1, maxItems: 4 },
        overlayID: { type: "string" },
      },
      ["at"],
    ),
  ),
];
