"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { useStyleClock } from "../../runtime/style-runtime";
import { interStack } from "../../shared/ink";
import { RisingWords } from "../../shared/RisingWords";
import { Backdrop } from "./Backdrop";
import { Callouts } from "./Callouts";
import type { ExplodeViewContentSpecs } from "./content";
import { cameraAt, FPS, layerLift, stackBeats } from "./explode-motion";
import type { ExplodeViewOptionSpecs } from "./options";
import { scenePalette } from "./palette";
import { parseLayers } from "./parse-layers";
import { PHONE_LAYERS, risingLayers } from "./phone-layers";
import { PhoneStack } from "./PhoneStack";

/**
 * A full-screen cutaway: a drawn phone app tilted flat on a table, its
 * layers springing apart with a label on each while the camera orbits, then
 * snapping back into one phone. For "here is what is inside".
 */
export function ExplodeView({
  options,
  content,
}: StyleProps<ExplodeViewOptionSpecs, ExplodeViewContentSpecs>) {
  const { time } = useStyleClock();
  const labels = useMemo(() => parseLayers(content.layers), [content.layers]);
  const palette = scenePalette(options.background, options.accent);
  const f = time * FPS;

  const rising = risingLayers(labels.length || PHONE_LAYERS.length);
  const lifts = PHONE_LAYERS.map((_, i) => {
    const rank = rising.indexOf(i);
    return rank < 0 ? 0 : layerLift(f, rank, rising.length);
  });
  // The first label is the top layer.
  const layerOf = labels.map((_, k) => rising[rising.length - 1 - k]);
  const camera = cameraAt(f);
  const beats = stackBeats(f, rising.length);

  return (
    <DesignFrame>
      <Backdrop palette={palette} />
      <PhoneStack
        camera={camera}
        beats={beats}
        lifts={lifts}
        rising={rising}
        palette={palette}
      />
      <Callouts
        f={f}
        camera={camera}
        labels={labels}
        layerOf={layerOf}
        lifts={lifts}
        palette={palette}
      />
      {content.title ? (
        <RisingWords
          text={content.title}
          size={84}
          startS={144 / FPS}
          gapS={5 / FPS}
          wordS={18 / FPS}
          style={{
            position: "absolute",
            left: 80,
            right: 80,
            top: 250,
            fontFamily: interStack,
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
            color: palette.text,
          }}
        />
      ) : null}
    </DesignFrame>
  );
}
