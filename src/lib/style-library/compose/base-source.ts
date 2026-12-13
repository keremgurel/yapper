import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * A recipe's own source, for the model to start from: every file in its
 * entry folder except tests, with the path above each. The compose route
 * ships the entries folder with it (`outputFileTracingIncludes`).
 */

const ENTRIES = join(process.cwd(), "src/lib/style-library/entries");
export const BASE_SOURCE_LIMIT = 60_000;

let folders: Promise<Map<string, string>> | null = null;

/** styleId (`cards.versus`) to its entry folder, read from each index.ts. */
function entryFolders(): Promise<Map<string, string>> {
  folders ??= (async () => {
    const map = new Map<string, string>();
    for (const folder of await readdir(ENTRIES)) {
      const index = await readFile(
        join(ENTRIES, folder, "index.ts"),
        "utf8",
      ).catch(() => "");
      const id = /\bid:\s*"([a-z-]+\.[a-z0-9-]+)"/.exec(index)?.[1];
      if (id) map.set(id, folder);
    }
    return map;
  })();
  return folders;
}

export async function baseSource(styleId: string): Promise<string | null> {
  const folder = (await entryFolders()).get(styleId);
  if (!folder) return null;
  const files = (await readdir(join(ENTRIES, folder), { recursive: true }))
    .filter((file) => /\.(ts|tsx)$/.test(file) && !/\.test\./.test(file))
    .sort();
  let text = "";
  for (const file of files) {
    const body = await readFile(join(ENTRIES, folder, file), "utf8");
    const next = `// ${folder}/${file}\n${body}\n`;
    if (text.length + next.length > BASE_SOURCE_LIMIT) break;
    text += next;
  }
  return text;
}
