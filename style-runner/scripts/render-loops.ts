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
import { getCompositions, renderMedia, renderStill } from "@remotion/renderer";
import { useOneReact } from "../webpack-override.ts";

// Renders a short silent loop of every template and recipe block for galleries where
// every card plays at once (the Mac style browser).
//
// A block is first drawn alone on transparency (no stand-in presenter) and
// cropped to the area its animation covers over the whole clip. That area
// is then placed, opaque, on a lit backdrop (PreviewStage) at one of three
// shapes: wide, square or tall, picked from the area's own shape. Captions
// are always wide. A block that fills the frame plays at full size.
//
// The loops are opaque on purpose. Soft transparency (a glow, the shade a
// hook lays behind its words) breaks up into visible blobs once a video
// encoder compresses it, so the backdrop is baked in instead.
//
// Templates keep their presenter render and are only re-rendered when named.
//
// Writes loops.json next to the loops: the pixel size of every loop, keyed
// by preview id, so the gallery can size each card before the video loads.
//
//   node scripts/render-loops.ts [id ...]   e.g. cards.list-reveal template.half-and-half
//   STYLE_LOOPS_OUT=/tmp/draft node scripts/render-loops.ts hooks.blur-focus

const root = path.resolve(
  path.dirname(new URL(import.meta.url).pathname),
  "..",
);
/** STYLE_LOOPS_OUT renders somewhere else, for a draft look under review. */
const outDir = process.env.STYLE_LOOPS_OUT
  ? path.resolve(process.env.STYLE_LOOPS_OUT)
  : path.resolve(
      root,
      "../native-macos/Sources/YapperNative/Resources/StyleLoops",
    );
const only = new Set(process.argv.slice(2));
/** Templates: a third of 1080 x 1920. */
const TEMPLATE_SCALE = 1 / 3;
/** Blocks are drawn at full size, then fitted down onto the stage. */
const BLOCK_SCALE = 1;
/** Alpha at or under this (of 255) counts as empty when finding the crop. */
const ALPHA_FLOOR = 4;
/**
 * Alpha over this counts as the block's solid part. Only the solid part
 * running off the frame sets a side against the stage edge; a faint glow
 * that reaches the edge fades out instead.
 */
const SOLID_FLOOR = 200;
/** Room left around the block on the stage, as a share of each side. */
const PADDING = 0.1;
/** Never blow a block up past its drawn size, or it goes soft. */
const MAX_UPSCALE = 1;
/** A block covering this share of the frame each way plays full size. */
const FULL_FRAME = 0.94;

/** Looks whose only part off the frame is a cursor coming in: centred anyway. */
const PLACE_CENTRED = new Set<string>([]);
/**
 * Looks framed on where they come to rest, because a brief burst (an impact
 * ring) would otherwise leave the look small in a mostly empty tile. The
 * burst runs out to the tile's edges.
 */
const FRAME_REST = new Set([
  "cards.score-slam",
  "overlays.toggle-hero",
  "overlays.prompt-send",
]);

/** The loop shapes, in pixels. */
const SHAPES = {
  wide: { w: 768, h: 432 },
  square: { w: 540, h: 540 },
  tall: { w: 432, h: 768 },
} as const;
type Shape = keyof typeof SHAPES;

/**
 * The stage lights, as "r, g, b", taken in turn down the gallery so
 * neighbours differ: amber, blue, violet, teal, rose.
 */
const LIGHTS = [
  "255, 150, 70",
  "90, 130, 255",
  "160, 110, 255",
  "40, 190, 170",
  "255, 95, 140",
];

const isTemplate = (id: string) => id.startsWith("template.");
interface RecipeEntry {
  id: string;
  shelf: string;
}
/** The recipes the Mac gallery lists, in gallery order: the blocks that get a loop. */
const recipes: RecipeEntry[] = (
  JSON.parse(
    readFileSync(
      path.resolve(
        root,
        "../native-macos/Sources/YapperNative/Resources/StyleTemplates/recipes.json",
      ),
      "utf8",
    ),
  ) as { blocks: RecipeEntry[] }
).blocks;
const recipeIds = new Set(recipes.map((recipe) => recipe.id));

mkdirSync(outDir, { recursive: true });
const workDir = mkdtempSync(path.join(tmpdir(), "style-loops-"));

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Bounds {
  /** Everything drawn, glows included. */
  soft: Box;
  /** The solid part, or the soft box when nothing is solid. */
  solid: Box;
  /** The last frame's solid part: where the look comes to rest. */
  rest: Box;
}

/** The union of every frame's drawn pixels, soft and solid, or null when the clip is empty. */
async function alphaBounds(
  file: string,
  width: number,
  height: number,
): Promise<Bounds | null> {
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
  const soft = { x0: width, y0: height, x1: -1, y1: -1 };
  const solid = { x0: width, y0: height, x1: -1, y1: -1 };
  let rest = { x0: width, y0: height, x1: -1, y1: -1 };
  const grow = (b: typeof soft, x: number, y: number) => {
    if (x < b.x0) b.x0 = x;
    if (x > b.x1) b.x1 = x;
    if (y < b.y0) b.y0 = y;
    if (y > b.y1) b.y1 = y;
  };
  for await (const chunk of ffmpeg.stdout) {
    carry = carry.length ? Buffer.concat([carry, chunk]) : chunk;
    while (carry.length >= frameBytes) {
      const frame = { x0: width, y0: height, x1: -1, y1: -1 };
      for (let y = 0; y < height; y++) {
        const row = y * width;
        for (let x = 0; x < width; x++) {
          const a = carry[row + x];
          if (a <= ALPHA_FLOOR) continue;
          grow(soft, x, y);
          if (a <= SOLID_FLOOR) continue;
          grow(solid, x, y);
          grow(frame, x, y);
        }
      }
      if (frame.x1 >= 0) rest = frame;
      carry = carry.subarray(frameBytes);
    }
  }
  const code: number = await new Promise((resolve) =>
    ffmpeg.on("close", resolve),
  );
  if (code !== 0) throw new Error(`ffmpeg could not read alpha of ${file}`);
  if (soft.x1 < 0) return null;
  const box = (b: typeof soft): Box => ({
    x: b.x0,
    y: b.y0,
    w: b.x1 - b.x0 + 1,
    h: b.y1 - b.y0 + 1,
  });
  return {
    soft: box(soft),
    solid: solid.x1 < 0 ? box(soft) : box(solid),
    rest: rest.x1 < 0 ? box(soft) : box(rest),
  };
}

/** The shape a block's area reads best at. */
function shapeFor(box: Box, height: number, shelf: string): Shape {
  if (shelf === "captions") return "wide";
  const aspect = box.w / box.h;
  if (box.h >= height * FULL_FRAME || aspect < 0.75) return "tall";
  if (aspect >= 1.15) return "wide";
  return "square";
}

interface Placement {
  w: number;
  h: number;
  x: number;
  y: number;
  /** Sides to fade out, in pixels: where the block was cut off by the frame edge but now sits inside the stage. */
  fade: { left: number; right: number; top: number; bottom: number };
}

/**
 * Where the cropped area goes on the stage. A side the block runs off the
 * frame at (a shade along the bottom, a card sliding in from the edge) is
 * set against the same side of the stage, so it still runs off. Free sides
 * get padding. If a cut-off side still ends up inside the stage, it fades
 * out instead of showing a hard edge.
 */
function placement(
  bounds: Bounds,
  width: number,
  height: number,
  shape: Shape,
): Placement {
  const stage = SHAPES[shape];
  const box = bounds.soft;
  const edge = 2;
  const runsOff = (b: Box) => ({
    left: b.x <= edge,
    right: b.x + b.w >= width - edge,
    top: b.y <= edge,
    bottom: b.y + b.h >= height - edge,
  });
  // Sides held against the stage edge: where the solid part runs off.
  const { left, right, top, bottom } = runsOff(bounds.solid);
  // Sides cut by the frame at all, glow included: these fade if inside.
  const cut = runsOff(box);
  const availW = stage.w * (1 - (left ? 0 : PADDING) - (right ? 0 : PADDING));
  const availH = stage.h * (1 - (top ? 0 : PADDING) - (bottom ? 0 : PADDING));
  const scale = Math.min(availW / box.w, availH / box.h, MAX_UPSCALE);
  const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);
  const w = Math.min(stage.w, even(box.w * scale));
  const h = Math.min(stage.h, even(box.h * scale));
  const along = (
    start: boolean,
    end: boolean,
    size: number,
    room: number,
    pad: number,
  ) => {
    if (start && !end) return 0;
    if (end && !start) return room - size;
    if (start && end) return Math.round((room - size) / 2);
    // Free on both sides: centred in the room the padding leaves.
    return Math.round(pad + (room - 2 * pad - size) / 2);
  };
  const x = along(left, right, w, stage.w, stage.w * PADDING);
  const y = along(top, bottom, h, stage.h, stage.h * PADDING);
  const feather = (cut: boolean, inside: boolean, size: number) =>
    cut && inside ? Math.max(8, Math.round(size * 0.12)) : 0;
  return {
    w,
    h,
    x,
    y,
    fade: {
      left: feather(cut.left, x > 0, w),
      right: feather(cut.right, x + w < stage.w, w),
      top: feather(cut.top, y > 0, h),
      bottom: feather(cut.bottom, y + h < stage.h, h),
    },
  };
}

/** An alpha ramp over the sides to fade, as a geq expression, or nothing. */
function fadeFilter({ left, right, top, bottom }: Placement["fade"]): string {
  const ramps = [
    left && `min(1,X/${left})`,
    right && `min(1,(W-1-X)/${right})`,
    top && `min(1,Y/${top})`,
    bottom && `min(1,(H-1-Y)/${bottom})`,
  ].filter(Boolean);
  if (ramps.length === 0) return "";
  return `,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='alpha(X,Y)*${ramps.join("*")}'`;
}

/** Lays the cropped block over the stage still and encodes an opaque loop. */
function encodeStagedLoop(
  input: string,
  stage: string,
  output: string,
  box: Box,
  place: Placement,
) {
  execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-y",
      "-loop",
      "1",
      "-i",
      stage,
      "-i",
      input,
      "-filter_complex",
      `[1:v]crop=${box.w}:${box.h}:${box.x}:${box.y},scale=${place.w}:${place.h}:flags=lanczos,format=rgba${fadeFilter(place.fade)}[block];` +
        `[0:v]format=rgba[stage];[stage][block]overlay=${place.x}:${place.y}:shortest=1,format=yuv420p`,
      "-c:v",
      "libx264",
      "-crf",
      "22",
      "-preset",
      "slow",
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
  const stageComposition = compositions.find(
    (composition) => composition.id === "preview-stage",
  );
  if (!stageComposition) throw new Error("No preview-stage composition.");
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
        scale: TEMPLATE_SCALE,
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
      scale: BLOCK_SCALE,
      muted: true,
      outputLocation: master,
      inputProps: props,
    });
    const width = Math.round(composition.width * BLOCK_SCALE);
    const height = Math.round(composition.height * BLOCK_SCALE);
    const whole = { x: 0, y: 0, w: width, h: height };
    const bounds = (await alphaBounds(master, width, height)) ?? {
      soft: whole,
      solid: whole,
      rest: whole,
    };
    const recipe = recipes.findIndex((entry) => entry.id === previewId);
    const shape = shapeFor(
      FRAME_REST.has(previewId)
        ? bounds.rest
        : PLACE_CENTRED.has(previewId)
          ? bounds.soft
          : bounds.solid,
      height,
      recipes[recipe].shelf,
    );
    if (PLACE_CENTRED.has(previewId))
      bounds.solid = { x: width / 2, y: height / 2, w: 2, h: 2 };
    if (FRAME_REST.has(previewId)) {
      // A window of the stage's shape around the resting look, with the
      // padding around it, filling the whole stage.
      const stage = SHAPES[shape];
      const fit = Math.max(
        bounds.rest.w / (stage.w * (1 - 2 * PADDING)),
        bounds.rest.h / (stage.h * (1 - 2 * PADDING)),
      );
      const w = Math.min(width, Math.round(stage.w * fit));
      const h = Math.min(height, Math.round(stage.h * fit));
      const cx = bounds.rest.x + bounds.rest.w / 2;
      const cy = bounds.rest.y + bounds.rest.h / 2;
      const window = {
        x: Math.max(0, Math.min(width - w, Math.round(cx - w / 2))),
        y: Math.max(0, Math.min(height - h, Math.round(cy - h / 2))),
        w,
        h,
      };
      bounds.soft = window;
      bounds.solid = window;
    }
    const box = bounds.soft;
    const still = path.join(workDir, `${previewId}.png`);
    const stageProps = {
      previewId: "preview-stage",
      posterS: 0,
      light: LIGHTS[recipe % LIGHTS.length],
    };
    await renderStill({
      composition: {
        ...stageComposition,
        width: SHAPES[shape].w,
        height: SHAPES[shape].h,
        props: stageProps,
      },
      serveUrl,
      output: still,
      inputProps: stageProps,
    });
    const place: Placement = FRAME_REST.has(previewId)
      ? {
          ...SHAPES[shape],
          x: 0,
          y: 0,
          fade: { left: 0, right: 0, top: 0, bottom: 0 },
        }
      : placement(bounds, width, height, shape);
    encodeStagedLoop(master, still, outputLocation, box, place);
    rmSync(master, { force: true });
    rmSync(still, { force: true });
    console.log(
      `Rendered ${previewId} ${shape} (block ${place.w} x ${place.h}, fade ${JSON.stringify(place.fade)})`,
    );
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
