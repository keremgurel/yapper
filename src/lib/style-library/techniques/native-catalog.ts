import { techniqueSlashName, type TechniqueDefinition } from "./format";
import { TECHNIQUES } from "./registry";

/**
 * The techniques as the Mac app reads them (`StyleTemplates/techniques.json`):
 * everything Chirpy is told when one is named with `/`, and what the gallery
 * card says. The demo stays here; the app plays its rendered loop instead.
 */
export type NativeTechnique = Omit<TechniqueDefinition, "demo"> & {
  slashName: string;
};

export const nativeTechnique = (
  technique: TechniqueDefinition,
): NativeTechnique => {
  const copy: Partial<TechniqueDefinition> = { ...technique };
  delete copy.demo;
  return {
    ...(copy as Omit<TechniqueDefinition, "demo">),
    slashName: techniqueSlashName(technique),
  };
};

export function nativeTechniqueCatalog(
  techniques: readonly TechniqueDefinition[] = TECHNIQUES,
) {
  return { version: 1, techniques: techniques.map(nativeTechnique) };
}
