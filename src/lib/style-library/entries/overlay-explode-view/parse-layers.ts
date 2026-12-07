export interface LayerLabel {
  title: string;
  detail: string;
}

export const MAX_LAYERS = 4;

/** One label per line, `title | detail`, top layer first. Blank lines are skipped and anything past four is dropped. */
export function parseLayers(text: string): LayerLabel[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [title, ...rest] = line.split("|");
      return { title: title.trim(), detail: rest.join("|").trim() };
    })
    .filter((label) => label.title.length > 0)
    .slice(0, MAX_LAYERS);
}
