import { execFileSync, spawn } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { getCompositions, renderMedia } from "@remotion/renderer";
import { useOneReact } from "../webpack-override.ts";

// Renders a short silent loop of every template and recipe block for galleries where
// every card plays at once (the Mac style browser). Small on purpose: a
// third of the design frame.
//
// A block is drawn alone on transparency (no stand-in presenter), cropped to
// the area its animation covers over the whole clip plus a margin, and
// encoded as HEVC with alpha so the card shows it on its own surface.
// Templates keep their presenter render as h264 and are only re-rendered
// when named.
//
// Writes loops.json next to the loops: the pixel size of every loop, keyed
// by preview id, so the gallery can size each card before the video loads.
//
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
/** Alpha at or under this (of 255) counts as empty when finding the crop. */
const ALPHA_FLOOR = 4;
/** Margin around the animated area, as a share of its larger side. */
const MARGIN = 0.08;
/**
 * VideoToolbox constant quality (0 to 100) and alpha quality (0 to 1). A
 * target bitrate does not hold here: the alpha layer is spent on top of it,
 * so a soft shadow or a fading scrim could triple the file.
 */
const QUALITY = "50";
const ALPHA_QUALITY = "0.6";

const isTemplate = (id: string) => id.startsWith("template.");
/** The recipes the Mac gallery lists: the blocks that get a loop. */
const recipeIds = new Set(
  (
    JSON.parse(
      readFileSync(
        path.resolve(
          root,
          "../native-macos/Sources/YapperNative/Resources/StyleTemplates/recipes.json",
        ),
        "utf8",
      ),
    ) as { blocks: { id: string }[] }
  ).blocks.map((block) => block.id),
);

mkdirSync(outDir, { recursive: true });
const workDir = mkdtempSync(path.join(tmpdir(), "style-loops-"));

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The union of every frame's non-transparent pixels, or null when the clip is empty. */
async function alphaBounds(
  file: string,
  width: number,
  height: number,
): Promise<Box | null> {
  const ffmpeg = spawn(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      file,
      "-vf",
      "alphaextract,format=gray",
      "-f",
      "rawvideo",
      "-",
    ],
    { stdio: ["ignore", "pipe", "inherit"] },
  );
  const frameBytes = width * height;
  let carry = Buffer.alloc(0);
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for await (const chunk of ffmpeg.stdout) {
    carry = carry.length ? Buffer.concat([carry, chunk]) : chunk;
    while (carry.length >= frameBytes) {
      for (let y = 0; y < height; y++) {
        const row = y * width;
        for (let x = 0; x < width; x++) {
          if (carry[row + x] <= ALPHA_FLOOR) continue;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
      carry = carry.subarray(frameBytes);
    }
  }
  const code: number = await new Promise((resolve) =>
    ffmpeg.on("close", resolve),
  );
  if (code !== 0) throw new Error(`ffmpeg could not read alpha of ${file}`);
  if (maxX < 0) return null;
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

/** Grows the box by the margin, keeps it on the frame, and makes every edge even. */
function padBox(box: Box, width: number, height: number): Box {
  const pad = Math.round(Math.max(box.w, box.h) * MARGIN);
  const even = (n: number) => n - (n % 2);
  const x0 = even(Math.max(0, box.x - pad));
  const y0 = even(Math.max(0, box.y - pad));
  const x1 = Math.min(width, box.x + box.w + pad);
  const y1 = Math.min(height, box.y + box.h + pad);
  return { x: x0, y: y0, w: even(x1 - x0), h: even(y1 - y0) };
}

function encodeAlphaLoop(input: string, output: string, box: Box) {
  execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-y",
      "-i",
      input,
      "-vf",
      `crop=${box.w}:${box.h}:${box.x}:${box.y},format=bgra`,
      "-c:v",
      "hevc_videotoolbox",
      "-q:v",
      QUALITY,
      "-alpha_quality",
      ALPHA_QUALITY,
      "-tag:v",
      "hvc1",
      "-allow_sw",
      "1",
      "-an",
      "-movflags",
      "+faststart",
      output,
    ],
    { stdio: "inherit" },
  );
}

/** Pixel size of every loop in the folder, sorted by id, for the gallery to lay out cards. */
function writeSizes() {
  const sizes: Record<string, { w: number; h: number }> = {};
  for (const file of readdirSync(outDir)
    .filter((f) => f.endsWith(".mp4"))
    .sort()) {
    const [w, h] = execFileSync("ffprobe", [
      "-v",
      "error",
      "-select_streams",
      "v:0",
      "-show_entries",
      "stream=width,height",
      "-of",
      "csv=p=0",
      path.join(outDir, file),
    ])
      .toString()
      .trim()
      .split(",")
      .map(Number);
    sizes[file.slice(0, -".mp4".length)] = { w, h };
  }
  writeFileSync(
    path.join(outDir, "loops.json"),
    `${JSON.stringify(sizes, null, 2)}\n`,
  );
}

try {
  const serveUrl = await bundle({
    entryPoint: path.join(root, "src/index.ts"),
    publicDir: path.join(root, "public"),
    webpackOverride: useOneReact,
  });

  const compositions = await getCompositions(serveUrl);
  const looped = new Set<string>();

  for (const composition of compositions) {
    const { previewId } = composition.defaultProps as { previewId: string };
    // Stills (covers) have nothing to loop, and only recipes and templates get one.
    if (composition.durationInFrames <= 1) continue;
    if (!isTemplate(previewId) && !recipeIds.has(previewId)) continue;
    looped.add(previewId);
    if (only.size > 0 ? !only.has(previewId) : isTemplate(previewId)) continue;
    const outputLocation = path.join(outDir, `${previewId}.mp4`);

    if (isTemplate(previewId)) {
      await renderMedia({
        composition,
        serveUrl,
        codec: "h264",
        crf: 30,
        scale: SCALE,
        muted: true,
        outputLocation,
        inputProps: composition.defaultProps,
      });
      console.log(`Rendered ${previewId}`);
      continue;
    }

    const master = path.join(workDir, `${previewId}.mov`);
    // Remotion draws `composition.props`, so the surface goes there as well
    // as in the input props.
    const props = { ...composition.props, surface: "none" };
    await renderMedia({
      composition: { ...composition, props },
      serveUrl,
      codec: "prores",
      proResProfile: "4444",
      pixelFormat: "yuva444p10le",
      imageFormat: "png",
      scale: SCALE,
      muted: true,
      outputLocation: master,
      inputProps: props,
    });
    const width = Math.round(composition.width * SCALE);
    const height = Math.round(composition.height * SCALE);
    const bounds = await alphaBounds(master, width, height);
    const box = bounds
      ? padBox(bounds, width, height)
      : { x: 0, y: 0, w: width, h: height };
    encodeAlphaLoop(master, outputLocation, box);
    rmSync(master, { force: true });
    console.log(`Rendered ${previewId} at ${box.w} x ${box.h}`);
  }

  const orphans = readdirSync(outDir)
    .filter((f) => f.endsWith(".mp4"))
    .map((f) => f.slice(0, -".mp4".length))
    .filter((id) => !looped.has(id));
  if (orphans.length > 0) {
    console.warn(
      `Loops with no composition (left in place): ${orphans.join(", ")}`,
    );
  }

  writeSizes();
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
