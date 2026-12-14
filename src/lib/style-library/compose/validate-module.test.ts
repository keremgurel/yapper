import { describe, expect, it } from "vitest";
import {
  checkBlockModule,
  codeAndStrings,
  MODULE_LIMITS,
} from "./validate-module";

const good = `
import { DesignFrame, useStyleClock, presence } from "@yapper/block-kit";

export default function Wheel({ options, content }: { options: { accent: string }; content: { items: string } }) {
  const { time, durationS } = useStyleClock();
  const shown = presence(time, durationS, 0.2, 0.3);
  const items = String(content.items ?? "").split("\\n").filter(Boolean);
  return (
    <DesignFrame style={{ opacity: shown }}>
      {items.map((item, i) => (
        <div key={i} style={{ color: options.accent, transform: \`rotate(\${time * 90 + i * 30}deg)\` }}>{item}</div>
      ))}
    </DesignFrame>
  );
}
`;

describe("checkBlockModule", () => {
  it("builds a factory for a module that only uses the kit", async () => {
    const result = await checkBlockModule(good);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.script.startsWith("(function (require) {")).toBe(true);
    expect(result.script).toContain('require("@yapper/block-kit")');
    expect(result.script).toContain('require("@yapper/block-kit/jsx-runtime")');
    expect(result.hash).toMatch(/^[0-9a-f]{16}$/);
    // The factory runs: it hands back the component as the default export.
    const kit = {
      DesignFrame: () => null,
      useStyleClock: () => ({ time: 0, durationS: 1 }),
      presence: () => 1,
    };
    const jsx = { jsx: () => null, jsxs: () => null, Fragment: "f" };
    // Runs the factory the checker just built from the fixed source above,
    // the way the style host does, to show it loads. No outside input.
    const factory = (0, eval)(result.script) as (r: (n: string) => unknown) => {
      default: unknown;
    };
    const exports = factory((name) =>
      name === "@yapper/block-kit" ? kit : jsx,
    );
    expect(typeof exports.default).toBe("function");
  });

  it.each([
    [`import x from "react"; export default () => x;`, 'imports "react"'],
    [`import fs from "node:fs"; export default () => fs;`, 'imports "node:fs"'],
    [`export default () => { fetch("https://x.y"); return null; };`, "fetch"],
    [
      `export default () => { setTimeout(() => {}, 1); return null; };`,
      "setTimeout",
    ],
    [`export default () => { window.open("x"); return null; };`, "window"],
    [
      `export default () => { parent.postMessage(1, "*"); return null; };`,
      "postMessage",
    ],
    [`export default () => eval("1");`, "eval"],
    [`export default () => new Function("return 1")();`, "Function"],
    [
      `export default () => ({}).constructor.constructor("return 1")();`,
      "constructor",
    ],
    [`export default () => ({})["constructor"];`, "constructor"],
    [`export default () => ({})[\`constructor\`];`, "constructor"],
    [`export default async () => import("x");`, "import()"],
    [`export default () => document.cookie;`, "document"],
    [`export default () => globalThis;`, "globalThis"],
    [`export default () => require("fs");`, "require"],
    [`export default () => \`\${fetch}\`;`, "fetch"],
    [`export default function B() { return this; }`, "this"],
    [`export default () => <div ref={(el) => el} />;`, "ref"],
    [`export default (p) => p.el.ownerDocument;`, "ownerDocument"],
    [`export default () => \\u0065val("1");`, "eval"],
    [`const { top } = { top: 1 }; export default () => top;`, "top"],
  ])("refuses %s", async (source, problem) => {
    const result = await checkBlockModule(source);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.problems.join(" ")).toContain(problem);
  });

  it("refuses an escape typed into JSX text, which shows as typed", async () => {
    const typed = good.replace(
      "{item}</div>",
      "{item}<span>\\u2192</span></div>",
    );
    const result = await checkBlockModule(typed);
    expect(result).toEqual({
      ok: false,
      problems: [expect.stringContaining("\\u2192 as typed")],
    });
    const asCode = good.replace(
      "{item}</div>",
      '{item}<span>{"\\u2192"}</span><span>→</span></div>',
    );
    expect((await checkBlockModule(asCode)).ok).toBe(true);
  });

  it("refuses a module with no component", async () => {
    const result = await checkBlockModule(`export const x = 1;`);
    expect(result.ok).toBe(false);
  });

  it("refuses a module that does not compile", async () => {
    const result = await checkBlockModule(`export default () => <div>`);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.problems[0]).toContain("does not compile");
  });

  it("refuses a module over the size limit", async () => {
    const big = `export default () => null;\n// ${"x".repeat(MODULE_LIMITS.sourceChars)}`;
    const result = await checkBlockModule(big);
    expect(result.ok).toBe(false);
  });

  it("lets a style use top, left and open as keys and values", async () => {
    const result = await checkBlockModule(
      `export default (p) => <div style={{ top: 10, verticalAlign: "top", position: "absolute" }}>{p.state.open ? "open" : "shut"}</div>;`,
    );
    expect(result.ok).toBe(true);
  });

  it("lets a forbidden word sit inside text the block shows", async () => {
    const result = await checkBlockModule(
      `export default () => "Open the window and fetch the paper";`,
    );
    expect(result.ok).toBe(true);
  });
});

describe("codeAndStrings", () => {
  it("keeps template expressions as code and drops comments", () => {
    const { code, strings } = codeAndStrings(
      "const a = `x${b + 'c'}y`; // fetch\n/* eval */ d",
    );
    expect(code).toContain("b +");
    expect(code).not.toContain("fetch");
    expect(code).not.toContain("eval");
    expect(strings).toEqual(expect.arrayContaining(["c", "xy"]));
  });
});
