import { build } from "esbuild";
import { join } from "node:path";

/**
 * Bundles the host page into one HTML file with its script inline, so the
 * web view never fetches anything. The content security policy repeats that:
 * nothing but the inline script, inline styles and data: pictures may load.
 */

export const HOST_DIR = join(
  process.cwd(),
  "native-macos/Sources/YapperNative/Resources/StyleHost",
);
export const HOST_PAGE = join(HOST_DIR, "style-host.html");
export const HOST_CATALOG = join(HOST_DIR, "blocks.json");

const POLICY = [
  "default-src 'none'",
  "script-src 'unsafe-inline'",
  "style-src 'unsafe-inline'",
  "img-src data:",
  "media-src data:",
  "font-src data:",
].join("; ");

export async function bundleHostScript(): Promise<string> {
  const result = await build({
    entryPoints: [
      join(process.cwd(), "src/lib/style-library/native-host/host-entry.tsx"),
    ],
    bundle: true,
    write: false,
    format: "iife",
    platform: "browser",
    target: "safari17",
    minify: true,
    legalComments: "none",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
    tsconfig: join(process.cwd(), "tsconfig.json"),
    logLevel: "silent",
  });
  return result.outputFiles[0].text;
}

/** `</script` inside the bundle would end the tag early. */
const inline = (script: string) => script.replace(/<\/script/gi, "<\\/script");

export function hostPage(script: string): string {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${POLICY}">
<style>html,body{margin:0;padding:0;background:transparent;overflow:hidden}#stage{position:absolute;inset:0}</style>
</head>
<body>
<div id="stage"></div>
<script>${inline(script)}</script>
</body>
</html>
`;
}
