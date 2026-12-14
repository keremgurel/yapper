import { createHash } from "node:crypto";
import { transform } from "esbuild";

/**
 * Checks a block module a model wrote and turns it into the factory the
 * sealed style host runs.
 *
 * The host is the real wall: no network, no navigation, no messages out (see
 * `StyleHostPage.swift`). This is the fence in front of it, so a module that
 * reaches for the network, timers or the page never gets that far, and the
 * creator hears why instead of seeing a blank block.
 */

import { BLOCK_KIT, BLOCK_KIT_JSX } from "./kit-names";

export { BLOCK_KIT, BLOCK_KIT_JSX };
const ALLOWED_IMPORTS = new Set([BLOCK_KIT, BLOCK_KIT_JSX]);

export const MODULE_LIMITS = { sourceChars: 40_000, scriptChars: 80_000 };

/**
 * Names a block has no business touching: the network, code from strings,
 * other windows, timers (blocks are drawn from the clock they are given,
 * frame by frame), the page and storage, and the ways back to `Function`.
 */
/**
 * Globals a block may not name. They count only as a bare name: `.top` and a
 * style's `top:` key are a property, and "top" in a string is a CSS value.
 */
const FORBIDDEN_GLOBALS = new Set([
  "fetch",
  "XMLHttpRequest",
  "WebSocket",
  "EventSource",
  "navigator",
  "eval",
  "Function",
  "AsyncFunction",
  "WebAssembly",
  "Worker",
  "SharedWorker",
  "importScripts",
  "postMessage",
  "open",
  "opener",
  "setTimeout",
  "setInterval",
  "setImmediate",
  "requestAnimationFrame",
  "requestIdleCallback",
  "queueMicrotask",
  "window",
  "self",
  "top",
  "parent",
  "frames",
  "globalThis",
  "document",
  "location",
  "history",
  "localStorage",
  "sessionStorage",
  "indexedDB",
  "caches",
  "cookieStore",
  "Reflect",
  "Proxy",
  "require",
]);

/**
 * Names that reach code or the page from any object, so they count anywhere:
 * as a property, a key or a string (`x["constructor"]`). `this` is how a
 * sloppy function finds the page; a ref or an event's element finds it
 * through `ownerDocument`. A block is a pure function of time and needs none.
 */
const FORBIDDEN_ANYWHERE = new Set([
  "constructor",
  "__proto__",
  "prototype",
  "__defineGetter__",
  "__lookupGetter__",
  "this",
  "ownerDocument",
  "defaultView",
  "contentWindow",
  "getRootNode",
  "ref",
  "postMessage",
]);

/** The previous and next characters around a name that are not spaces. */
function around(code: string, start: number, end: number) {
  let before = start - 1;
  while (before >= 0 && /\s/.test(code[before])) before--;
  let after = end;
  while (after < code.length && /\s/.test(code[after])) after++;
  return { before: code[before] ?? "", after: code[after] ?? "" };
}

/** True when the name at this spot is a bare use, not a property or a key. */
function isBareName(code: string, start: number, end: number): boolean {
  const { before, after } = around(code, start, end);
  if (before === ".") return false;
  if (after === ":" && (before === "{" || before === ",")) return false;
  return true;
}

export type ModuleCheck =
  | { ok: true; script: string; hash: string }
  | { ok: false; problems: string[] };

/**
 * The code with its comments gone and every string replaced by an empty one,
 * and the strings it had. A forbidden name only counts as code, but a string
 * that is one (`x["constructor"]`) is caught as well.
 */
export function codeAndStrings(js: string): {
  code: string;
  strings: string[];
} {
  let code = "";
  const strings: string[] = [];
  let i = 0;
  while (i < js.length) {
    const c = js[i];
    const next = js[i + 1];
    if (c === "/" && next === "/") {
      while (i < js.length && js[i] !== "\n") i++;
    } else if (c === "/" && next === "*") {
      const end = js.indexOf("*/", i + 2);
      i = end < 0 ? js.length : end + 2;
    } else if (c === '"' || c === "'" || c === "`") {
      let value = "";
      i++;
      while (i < js.length && js[i] !== c) {
        if (js[i] === "\\") {
          value += js[i + 1] ?? "";
          i += 2;
          continue;
        }
        // A template's ${...} is code: hand it back to the scanner whole.
        if (c === "`" && js[i] === "$" && js[i + 1] === "{") {
          let depth = 1;
          let j = i + 2;
          while (j < js.length && depth > 0) {
            if (js[j] === "{") depth++;
            else if (js[j] === "}") depth--;
            j++;
          }
          const inner = codeAndStrings(js.slice(i + 2, j - 1));
          code += ` ${inner.code} `;
          strings.push(...inner.strings);
          i = j;
          continue;
        }
        value += js[i];
        i++;
      }
      i++;
      strings.push(value);
      code += '""';
    } else {
      code += c;
      i++;
    }
  }
  return { code, strings };
}

const IMPORT =
  /^\s*(?:import|export)\b[^;]*?\bfrom\s*"([^"]+)"|^\s*import\s*"([^"]+)"/gm;

/** Checks the module and builds its factory: `(function (require) { ... })`. */
export async function checkBlockModule(source: string): Promise<ModuleCheck> {
  if (source.length > MODULE_LIMITS.sourceChars)
    return {
      ok: false,
      problems: [
        `The module is ${source.length} characters; the limit is ${MODULE_LIMITS.sourceChars}.`,
      ],
    };
  let esm: string;
  try {
    esm = (
      await transform(source, {
        loader: "tsx",
        format: "esm",
        jsx: "automatic",
        jsxImportSource: BLOCK_KIT,
        target: "safari17",
        logLevel: "silent",
      })
    ).code;
  } catch (error) {
    const message =
      error instanceof Error ? error.message.split("\n")[0] : "unknown";
    return { ok: false, problems: [`It does not compile: ${message}`] };
  }

  const problems: string[] = [];
  for (const match of esm.matchAll(IMPORT)) {
    const from = match[1] ?? match[2];
    if (!ALLOWED_IMPORTS.has(from))
      problems.push(`It imports "${from}"; only ${BLOCK_KIT} is allowed.`);
  }
  const { code, strings } = codeAndStrings(esm.replace(IMPORT, ""));
  if (/\bimport\s*\(/.test(code)) problems.push("It loads code with import().");
  if (/\bimport\s*\.\s*meta\b/.test(code))
    problems.push("It reads import.meta.");
  const found = new Set<string>();
  for (const match of code.matchAll(/[A-Za-z_$][\w$]*/g)) {
    const word = match[0];
    const start = match.index ?? 0;
    if (FORBIDDEN_ANYWHERE.has(word)) found.add(word);
    else if (
      FORBIDDEN_GLOBALS.has(word) &&
      isBareName(code, start, start + word.length)
    )
      found.add(word);
  }
  for (const value of strings)
    if (FORBIDDEN_ANYWHERE.has(value)) found.add(value);
  for (const name of found)
    problems.push(`It uses ${name}, which blocks may not.`);
  // JSX text does not read escapes: `<span>\u2192</span>` shows the six
  // characters, which compile to a doubled backslash.
  const escaped = esm.match(/\\\\u[0-9a-fA-F]{4}/);
  if (escaped)
    problems.push(
      `Its text shows ${escaped[0].slice(1)} as typed: JSX text does not read escapes, so write the character itself.`,
    );
  if (!/\bexport\s+default\b|\bas\s+default\b/.test(esm))
    problems.push("It has no default export (the block's component).");
  if (problems.length) return { ok: false, problems };

  const cjs = (
    await transform(esm, {
      loader: "js",
      format: "cjs",
      target: "safari17",
      logLevel: "silent",
    })
  ).code;
  const script = `(function (require) {\n"use strict";\nvar module = { exports: {} }, exports = module.exports;\n${cjs}\nreturn module.exports;\n})`;
  if (script.length > MODULE_LIMITS.scriptChars)
    return {
      ok: false,
      problems: [
        `The built module is ${script.length} characters; the limit is ${MODULE_LIMITS.scriptChars}.`,
      ],
    };
  const hash = createHash("sha256").update(script).digest("hex").slice(0, 16);
  return { ok: true, script, hash };
}
