import { Composition } from "remotion";
import { TECHNIQUES } from "../../../src/lib/style-library/techniques/registry";
import { LOOP_SIZE } from "./look";
import { TechniqueLoop } from "./TechniqueLoop";
import { loopTiming } from "./timing";

/** One before and after loop per editing technique, ids like `techniques-punch-in`. */
export const TechniqueCompositions: React.FC = () => (
  <>
    {TECHNIQUES.map((technique) => (
      <Composition
        key={technique.id}
        id={technique.id.replace(/\./g, "-")}
        component={TechniqueLoop}
        {...LOOP_SIZE}
        durationInFrames={Math.round(
          loopTiming(technique.demo).duration * LOOP_SIZE.fps,
        )}
        defaultProps={{ previewId: technique.id, techniqueId: technique.id }}
      />
    ))}
  </>
);
