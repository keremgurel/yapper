import { mkdirSync } from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { getCompositions, renderMedia } from "@remotion/renderer";
import { useOneReact } from "../webpack-override.ts";

// Renders a short silent loop of every template and building block on the
// stand-in presenter, for galleries where every card plays at once (the
// Mac style browser). Small on purpose: a third of the design frame, h264.
//   node scripts/render-loops.ts [id ...]   e.g. cards.list-reveal template.half-and-half

const root = path.resolve(
  path.dirname(new URL(import.meta.url).pathname),
  "..",
);
const outDir = path.resolve(
  root,
  "../native-macos/Sources/YapperNative/Resources/StyleLoops",
);
const only = new Set(process.argv.slice(2));
/** A third of 1080 x 1920: sharp on a card, a few hundred kilobytes a loop. */
const SCALE = 1 / 3;

mkdirSync(outDir, { recursive: true });

const serveUrl = await bundle({
  entryPoint: path.join(root, "src/index.ts"),
  publicDir: path.join(root, "public"),
  webpackOverride: useOneReact,
});

for (const composition of await getCompositions(serveUrl)) {
  const { previewId } = composition.defaultProps as { previewId: string };
  if (only.size > 0 && !only.has(previewId)) continue;
  // Stills (covers) have nothing to loop.
  if (composition.durationInFrames <= 1) continue;

  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    crf: 30,
    scale: SCALE,
    muted: true,
    outputLocation: path.join(outDir, `${previewId}.mp4`),
    inputProps: composition.defaultProps,
  });
  console.log(`Rendered ${previewId}`);
}
