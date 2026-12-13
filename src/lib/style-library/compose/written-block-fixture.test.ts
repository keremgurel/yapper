import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { hostedSpec } from "./compose-input";
import { checkBlockModule } from "./validate-module";

/**
 * The written block the Mac's compose tests draw (ChirpyComposeTests): built
 * by the same checker the compose route uses, so the Swift side tests a real
 * module. `UPDATE_NATIVE_STYLES=1` rewrites it.
 */
const dir = join(__dirname, "fixtures");

describe("written block fixture", () => {
  it("is the checker's build of fixtures/written-block.tsx", async () => {
    const source = await readFile(join(dir, "written-block.tsx"), "utf8");
    const built = await checkBlockModule(source);
    expect(built.ok).toBe(true);
    if (!built.ok) return;
    const fixture = `${JSON.stringify(
      {
        hash: built.hash,
        script: built.script,
        spec: hostedSpec(
          {
            name: "Bar",
            summary: "A solid bar with a title.",
            durationS: 3,
            options: [
              {
                id: "color",
                label: "Colour",
                help: "",
                kind: "color",
                default: "#FF0000",
              },
              {
                id: "centerY",
                label: "Height",
                help: "",
                kind: "number",
                default: 960,
                min: 300,
                max: 1600,
              },
            ],
            content: [
              {
                id: "title",
                label: "Title",
                help: "",
                kind: "text",
                default: "",
                maxLength: 40,
              },
            ],
            sampleContent: { title: "Course" },
          },
          built.hash,
        ),
      },
      null,
      2,
    )}\n`;
    const path = join(dir, "written-block.json");
    if (process.env.UPDATE_NATIVE_STYLES === "1")
      await writeFile(path, fixture);
    expect(await readFile(path, "utf8")).toBe(fixture);
  });
});
