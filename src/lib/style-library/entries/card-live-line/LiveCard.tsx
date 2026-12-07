import { lerp } from "../../runtime/easing";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import type { ChartModel } from "./chart-model";
import { LivePill } from "./LivePill";
import type { LandingState, SpikeState, StreamState } from "./live-motion";
import { Plot, type PlotColors } from "./Plot";
import { CARD_H, CARD_W, PAD } from "./plot-geometry";
import { Readout } from "./Readout";

const SHEEN =
  "linear-gradient(180deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.01) 100%)";

/** The dark glass card: label and status on top, the big readout, the scope under them. */
export function LiveCard({
  chart,
  stream,
  spike,
  landing,
  colors,
  label,
  liveText,
  finalText,
  left,
  top,
}: {
  chart: ChartModel;
  stream: StreamState;
  spike: SpikeState;
  landing: LandingState;
  colors: PlotColors;
  label: string;
  liveText: string;
  finalText: string;
  left: number;
  top: number;
}) {
  const rise = lerp(18, 0, stream.enter) + stream.kick;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: CARD_W,
        height: CARD_H,
        boxSizing: "border-box",
        borderRadius: 36,
        background: `${SHEEN}, ${rgba(colors.card, 0.88)}`,
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow:
          "0 30px 70px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08)",
        opacity: stream.enter,
        transform: `translateY(${rise.toFixed(2)}px) scale(${landing.push.toFixed(5)})`,
        fontFamily: interStack,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: PAD,
          right: PAD,
          top: 36,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
          opacity: stream.on,
        }}
      >
        <div
          style={{
            fontSize: 28,
            fontWeight: 600,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.62)",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {label}
        </div>
        <LivePill live={stream.live} pulse={stream.pulse} color={colors.line} />
      </div>
      <div
        style={{
          position: "absolute",
          left: PAD - 4,
          top: 96,
          opacity: stream.on,
        }}
      >
        <Readout
          live={liveText}
          final={chart.final?.head ?? finalText}
          tail={chart.final?.tail ?? ""}
          hot={spike.hot}
          scale={spike.readScale}
          lock={finalText ? landing.lock : 0}
          spikeColor={colors.spike}
        />
      </div>
      <Plot
        chart={chart}
        stream={stream}
        spike={spike}
        landing={landing}
        colors={colors}
        finalText={finalText}
      />
    </div>
  );
}
