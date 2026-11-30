import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { editTemplate } from "../templates/edit-template";
import { getTemplate } from "../templates/registry";
import { compileTemplate, nativeStyleCatalog } from "./compile-template";

/**
 * The catalog the Mac app bundles. Regenerate it after changing a template or
 * a block the editor draws:
 *
 *   UPDATE_NATIVE_STYLES=1 npx vitest run src/lib/style-library/native
 */
const BUNDLED = join(
  process.cwd(),
  "native-macos/Sources/YapperNative/Resources/StyleTemplates/templates.json",
);

const half = () => {
  const template = getTemplate("half-and-half");
  if (!template) throw new Error("half-and-half is missing");
  return template;
};

describe("native style catalog", () => {
  it("matches the file bundled with the Mac app", () => {
    const fresh = nativeStyleCatalog();
    if (process.env.UPDATE_NATIVE_STYLES) {
      writeFileSync(BUNDLED, `${JSON.stringify(fresh, null, 2)}\n`);
    }
    // Compared as data: the commit hook reformats the file.
    expect(JSON.parse(readFileSync(BUNDLED, "utf8"))).toEqual(fresh);
  });

  it("puts the camera below the seam and the visual above it", () => {
    const plan = compileTemplate(half());
    if ("skipped" in plan) throw new Error(plan.skipped);
    expect(plan.layout).toMatchObject({
      kind: "split",
      camera: { x: 0, y: 0.5, width: 1, height: 0.5 },
      top: { x: 0, y: 0, width: 1, height: 0.5 },
    });
    expect(plan.backdrop).toEqual({
      preset: "shapeGrid",
      presetColors: ["#0A0A0A"],
    });
  });

  it("moves captions to the seam unless their height was set", () => {
    const plan = compileTemplate(half());
    if ("skipped" in plan) throw new Error(plan.skipped);
    expect(plan.captions?.style.y).toBe(0.525);
    expect(plan.captions?.style.fontScale).toBe(0.026);
    expect(plan.captions?.wordsPerCard).toBe(3);

    const edited = editTemplate(half(), {
      op: "setOptions",
      at: "captions",
      options: { y: 1500 },
    });
    if (!edited.ok) throw new Error(edited.message);
    const moved = compileTemplate(edited.template);
    if ("skipped" in moved) throw new Error(moved.skipped);
    expect(moved.captions?.style.y).toBe(0.7813);
  });

  it("follows an edited seam and backdrop", () => {
    const edited = editTemplate(half(), {
      op: "setOptions",
      at: "layout",
      options: { splitAt: 768, backdrop: "color", backdropColor: "#1e3a8a" },
    });
    if (!edited.ok) throw new Error(edited.message);
    const plan = compileTemplate(edited.template);
    if ("skipped" in plan) throw new Error(plan.skipped);
    expect(plan.layout).toMatchObject({
      camera: { y: 0.4, height: 0.6 },
      top: { height: 0.4 },
    });
    expect(plan.backdrop).toEqual({ color: "#1E3A8A" });
    expect(plan.captions?.style.y).toBe(0.425);
  });

  it("compiles every first-party template, the speaker card included", () => {
    const catalog = nativeStyleCatalog();
    expect(catalog.templates.map((item) => item.id)).toEqual([
      "talking-head",
      "half-and-half",
      "speaker-card",
      "speaker-below",
      "big-picture",
      "banner",
      "picture-card",
      "small-speaker",
      "face-cam",
      "face-bubble",
      "you-on-top",
      "framed",
      "two-up",
      "side-by-side",
    ]);
    expect(catalog.skipped).toEqual([]);
    const below = catalog.templates.find((item) => item.id === "speaker-below");
    expect(below?.unsupported.join(" ")).toContain("cards.smoked-glass");
  });

  const plan = (id: string) => {
    const template = getTemplate(id);
    if (!template) throw new Error(`${id} is missing`);
    const compiled = compileTemplate(template);
    if ("skipped" in compiled) throw new Error(compiled.skipped);
    return compiled;
  };

  it("puts the face cam in a corner over a clip that fills the frame", () => {
    const cam = plan("face-cam");
    expect(cam.layout).toEqual({
      kind: "boxes",
      take: {
        x: 0.6037,
        y: 0.6172,
        width: 0.3519,
        height: 0.2474,
        fit: "fill",
        zoom: 1,
        focusX: 0.5,
        focusY: 0.3,
        cornerRadius: 0.0407,
      },
      layers: [
        {
          x: 0,
          y: 0,
          width: 1,
          height: 1,
          fit: "fill",
          zoom: 1,
          focusX: 0.5,
          focusY: 0.5,
          cornerRadius: 0,
          behindTake: true,
        },
      ],
      background: { kind: "grid", color: "#0A0A0A" },
    });
    // The layout carries its own background, so the project's is left alone.
    expect(cam.backdrop).toBeNull();
    // Over the clip, above the speaker's card.
    expect(cam.captions?.style.y).toBe(0.5547);
  });

  it("makes the bubble a circle on the other side", () => {
    const bubble = plan("face-bubble");
    if (bubble.layout.kind !== "boxes") throw new Error(bubble.layout.kind);
    const { take } = bubble.layout;
    expect(take.x).toBe(0.0444);
    // As tall as it is wide on a 9:16 frame, and rounded by half its width.
    expect(take.width * 1080).toBeCloseTo(take.height * 1920, 0);
    expect(take.cornerRadius).toBe(0.1574);
  });

  it("puts the camera above the seam when asked", () => {
    const top = plan("you-on-top");
    expect(top.layout).toMatchObject({
      kind: "split",
      camera: { x: 0, y: 0, width: 1, height: 0.5 },
      top: { x: 0, y: 0.5, width: 1, height: 0.5 },
    });
    // Just above the seam, on the camera.
    expect(top.captions?.style.y).toBe(0.45);
  });

  it("frames the take on its own blurred copy with no clip box", () => {
    const framed = plan("framed");
    expect(framed.layout).toMatchObject({
      kind: "boxes",
      take: { x: 0.0593, y: 0.0885, width: 0.8815, height: 0.7292 },
      layers: [],
      background: { kind: "blurredTake" },
    });
  });

  it("gives two up two equal boxes over the camera", () => {
    const two = plan("two-up");
    if (two.layout.kind !== "boxes") throw new Error(two.layout.kind);
    const [left, right] = two.layout.layers;
    expect(two.layout.layers).toHaveLength(2);
    expect(left.width).toBe(right.width);
    expect(left.x + left.width).toBeLessThan(right.x);
    expect(two.layout.take).toMatchObject({ x: 0, y: 0.4479, width: 1 });
  });

  it("cuts the frame down the middle for side by side", () => {
    const side = plan("side-by-side");
    expect(side.layout).toMatchObject({
      kind: "boxes",
      take: { x: 0, y: 0, width: 0.5, height: 1 },
      layers: [{ x: 0.5, y: 0, width: 0.5, height: 1, behindTake: false }],
    });
  });

  it("puts the speaker in a rounded card that breaks out of its edge", () => {
    const card = getTemplate("speaker-card");
    if (!card) throw new Error("speaker-card is missing");
    const plan = compileTemplate(card);
    if ("skipped" in plan) throw new Error(plan.skipped);
    expect(plan.layout).toMatchObject({
      kind: "card",
      camera: { x: 0.09, y: 0.5208, width: 0.82, height: 0.4792 },
      cameraTop: -0.1196,
      cornerRadius: 0.0444,
      popOut: true,
      visual: { x: 0.037, y: 0.1094, width: 0.9259, height: 0.401 },
    });
    expect(plan.backdrop).toEqual({
      preset: "shapeGrid",
      presetColors: ["#0A0A0A"],
    });
    expect(plan.captions?.style.y).toBe(0.5234);
  });
});
