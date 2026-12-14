import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { ROOT } from "../env.mjs";
import { blockSpec } from "../looks.mjs";

const run = promisify(execFile);

/**
 * look for the eval: the blocks a SimProject has on screen at each moment,
 * drawn by the Mac's own style host page in headless Chrome over a frame of
 * the stand-in presenter (public/style-samples/speaker.mp4), as JPEG. The
 * layout and captions are not drawn; the Mac's ChirpyStill draws those.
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

let hostHTML;
let background;

export async function runLook(project, call) {
  hostHTML ??= await fs.readFile(HOST, "utf8");
  background ??= await speakerFrame();
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "chirpy-look-"));
  try {
    const frames = [];
    for (const at of call.at) {
      const blocks = (project.context.hostedBlocks ?? [])
        .filter(
          (b) =>
            (!call.overlayID || b.overlayID === call.overlayID) &&
            at >= b.start &&
            at < b.end,
        )
        .flatMap((placed) => {
          const spec = blockSpec(placed.styleID);
          if (!spec) return [];
          const content = typed(spec.content, placed.content);
          return [
            {
              key: placed.overlayID,
              styleId: spec.id,
              options: typed(spec.options, placed.options),
              content: Object.keys(content).length
                ? content
                : { ...spec.sampleContent },
              time: at - placed.start,
              durationS: placed.end - placed.start,
            },
          ];
        });
      frames.push({
        at,
        jpeg: await draw(dir, blocks, frames.length),
        width: WIDTH,
        height: HEIGHT,
      });
    }
    return { id: call.id, ok: true, frames };
  } catch (error) {
    return {
      id: call.id,
      ok: false,
      error: `could not draw: ${error.message}`,
    };
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}

async function draw(dir, blocks, index) {
  const page = path.join(dir, `look-${index}.html`);
  const png = path.join(dir, `look-${index}.png`);
  const jpg = path.join(dir, `look-${index}.jpg`);
  const frame = { width: WIDTH, height: HEIGHT, fps: 30, blocks };
  const script = `<script>document.documentElement.style.background="#000 url(${background}) 0 0 / ${WIDTH}px ${HEIGHT}px no-repeat";window.yapperStyleHost.render(${JSON.stringify(frame)});</script>`;
  await fs.writeFile(page, hostHTML.replace(/<\/body>/i, `${script}</body>`));
  await run(CHROME, [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--no-first-run",
    "--force-device-scale-factor=1",
    `--window-size=${WIDTH},${HEIGHT}`,
    "--virtual-time-budget=2500",
    `--screenshot=${png}`,
    `file://${page}`,
  ]);
  await run("ffmpeg", ["-v", "error", "-y", "-i", png, "-q:v", "4", jpg]);
  return (await fs.readFile(jpg)).toString("base64");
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

/** Field values typed the way the block expects them (render-block.mjs coerce). */
function typed(specs, values = {}) {
  const out = {};
  for (const [field, raw] of Object.entries(values ?? {})) {
    const spec = specs.find((s) => s.id === field);
    if (!spec || raw === "") continue;
    const text = String(raw);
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
