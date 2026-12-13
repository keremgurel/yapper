import path from "node:path";
import { bundle } from "@remotion/bundler";
import { getCompositions, renderMedia } from "@remotion/renderer";
import { useOneReact } from "../webpack-override.ts";
import { writeLoopSizes } from "./loop-sizes.ts";

// Renders the before and after loop of every editing technique
// (src/lib/style-library/techniques) on the stand-in presenter, for the Mac
// style browser, then rewrites loops.json with every loop's size.
//
//   node scripts/render-technique-loops.ts [id ...]   e.g. techniques.punch-in
//   STYLE_LOOPS_OUT=/tmp/draft node scripts/render-technique-loops.ts

const root = path.resolve(
  path.dirname(new URL(import.meta.url).pathname),
  "..",
);
const outDir = process.env.STYLE_LOOPS_OUT
  ? path.resolve(process.env.STYLE_LOOPS_OUT)
  : path.resolve(
      root,
      "../native-macos/Sources/YapperNative/Resources/StyleLoops",
    );
const only = new Set(process.argv.slice(2));

const serveUrl = await bundle({
  entryPoint: path.join(root, "src/index.ts"),
  publicDir: path.join(root, "public"),
  webpackOverride: useOneReact,
});
for (const composition of await getCompositions(serveUrl)) {
  const { previewId } = composition.defaultProps as { previewId: string };
  if (!previewId.startsWith("techniques.")) continue;
  if (only.size > 0 && !only.has(previewId)) continue;
  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    crf: 28,
    muted: true,
    outputLocation: path.join(outDir, `${previewId}.mp4`),
    inputProps: composition.defaultProps,
  });
  console.log(`Rendered ${previewId}`);
}
writeLoopSizes(outDir);
