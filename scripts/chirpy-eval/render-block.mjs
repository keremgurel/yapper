import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { ROOT } from "./env.mjs";
import { blockSpec } from "./looks.mjs";

const run = promisify(execFile);

/**
 * Draw a placed block over a frame of the stand-in presenter
 * (public/style-samples/speaker.mp4) with the same style host page the Mac
 * app draws it with, in headless Chrome instead of a WKWebView. Each block is
 * drawn at the three moments ChirpyPickAcceptanceTests draws (a quarter, a
 * little past half, and near the end of its run) and the three are put side
 * by side in one PNG, so a judge sees the motion's key states in one image.
 *
 * Content handling follows StyleHostFrame.Block: content the planner left
 * empty shows the block's sample, and numbers and switches are coerced to
 * the field's kind the way HostedBlockFieldValue does.
 */
const HOST = path.join(
  ROOT,
  "native-macos/Sources/YapperNative/Resources/StyleHost/style-host.html",
);
const SPEAKER = path.join(ROOT, "public/style-samples/speaker.mp4");
const CHROME =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const WIDTH = 540;
const HEIGHT = 960;
export const SHARES = [0.25, 0.55, 0.9];

let hostHTML;
let frameData;

/** A PNG of the block over the presenter at three moments, side by side. */
export async function renderPlaced(args, outFile) {
  const block = blockSpec(args.styleID);
  if (!block) throw new Error(`unknown block ${args.styleID}`);
  hostHTML ??= await fs.readFile(HOST, "utf8");
  frameData ??= await speakerFrame();
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "chirpy-render-"));
  try {
    const content = Object.fromEntries(
      Object.entries(coerce(block.content, args.content)).filter(
        ([, v]) => v !== "",
      ),
    );
    const filled = Object.keys(content).length > 0;
    const options = coerce(block.options, args.options);
    const shots = [];
    for (const share of SHARES) {
      const frame = {
        width: WIDTH,
        height: HEIGHT,
        fps: 30,
        blocks: [
          {
            key: "eval",
            styleId: block.id,
            options,
            content: filled ? content : { ...block.sampleContent },
            time: block.durationS * share,
            durationS: block.durationS,
          },
        ],
      };
      const page = path.join(dir, `frame-${share}.html`);
      const shot = path.join(dir, `frame-${share}.png`);
      const script = `<script>document.documentElement.style.background="#000 url(${frameData}) 0 0 / ${WIDTH}px ${HEIGHT}px no-repeat";window.yapperStyleHost.render(${JSON.stringify(frame)});</script>`;
      await fs.writeFile(
        page,
        hostHTML.replace(/<\/body>/i, `${script}</body>`),
      );
      await run(CHROME, [
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--no-first-run",
        "--force-device-scale-factor=1",
        `--window-size=${WIDTH},${HEIGHT}`,
        "--virtual-time-budget=2500",
        `--screenshot=${shot}`,
        `file://${page}`,
      ]);
      shots.push(shot);
    }
    await run("ffmpeg", [
      "-v",
      "error",
      "-y",
      ...shots.flatMap((s) => ["-i", s]),
      "-filter_complex",
      `hstack=inputs=${shots.length}`,
      outFile,
    ]);
    return { outFile, usedSample: !filled };
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}

async function speakerFrame() {
  const file = path.join(os.tmpdir(), "chirpy-eval-speaker.jpg");
  await run("ffmpeg", [
    "-v",
    "error",
    "-y",
    "-ss",
    "2",
    "-i",
    SPEAKER,
    "-frames:v",
    "1",
    "-vf",
    `scale=${WIDTH}:${HEIGHT}`,
    file,
  ]);
  return `data:image/jpeg;base64,${(await fs.readFile(file)).toString("base64")}`;
}

/** Field values from the plan, typed the way the block expects them. */
function coerce(fields, entries = []) {
  const out = {};
  for (const { field, value } of entries ?? []) {
    const spec = fields.find((f) => f.id === field);
    if (!spec) continue;
    const text = String(value ?? "");
    if (
      spec.kind === "number" &&
      text.trim() !== "" &&
      Number.isFinite(Number(text))
    )
      out[field] = Number(text);
    else if (spec.kind === "boolean")
      out[field] = /^(true|on|yes)$/i.test(text);
    else out[field] = text;
  }
  return out;
}
