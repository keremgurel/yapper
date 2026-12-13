import { execFileSync } from "node:child_process";
import { readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

/** Pixel size of every loop in the folder, sorted by id, for the gallery to lay out cards. */
export function writeLoopSizes(outDir: string) {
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
