import { rgba } from "../../shared/rgba";
import { CARD_W, PAD, SEAM_PAD } from "./card-layout";
import { mixHex } from "../../shared/mix-hex";
import type { CardPose, VerdictPose } from "./versus-motion";
import { WinnerCheck } from "./WinnerCheck";

export type CardRole = "winner" | "loser" | "even";

/**
 * One side: a dark glass card with the option's title and its detail line,
 * flown in at `pose` and mirrored for the right side. Once the verdict is in,
 * the winner takes the accent outline, a glow and the check; the loser dims.
 */
export function VersusCard({
  side,
  title,
  detail,
  titleSize,
  pose,
  role,
  verdict,
  check,
  accent,
}: {
  side: "left" | "right";
  title: string;
  detail: string;
  titleSize: number;
  pose: CardPose;
  role: CardRole;
  verdict: VerdictPose;
  check: { scale: number; rotateDeg: number };
  accent: string;
}) {
  const dir = side === "left" ? 1 : -1;
  const win = role === "winner" ? verdict.amount : 0;
  const lose = role === "loser" ? verdict.amount : 0;
  return (
    <div
      style={{
        position: "relative",
        width: CARD_W,
        boxSizing: "border-box",
        opacity: pose.opacity * (1 - 0.38 * lose),
        transformOrigin: side === "left" ? "100% 50%" : "0% 50%",
        transform: [
          `translateX(${(dir * pose.inward).toFixed(2)}px)`,
          `skewX(${(-dir * pose.skewDeg).toFixed(3)}deg)`,
          `scale(${(pose.squashX * verdict.scale).toFixed(4)}, ${(pose.squashY * verdict.scale).toFixed(4)})`,
        ].join(" "),
        filter:
          [
            pose.blur > 0.3 ? `blur(${pose.blur.toFixed(2)}px)` : "",
            lose > 0.01
              ? `saturate(${(1 - 0.7 * lose).toFixed(3)}) brightness(${(1 - 0.2 * lose).toFixed(3)})`
              : "",
          ]
            .filter(Boolean)
            .join(" ") || undefined,
      }}
    >
      <div
        style={{
          height: "100%",
          boxSizing: "border-box",
          padding:
            side === "left"
              ? `${PAD + 4}px ${SEAM_PAD}px ${PAD + 6}px ${PAD}px`
              : `${PAD + 4}px ${PAD}px ${PAD + 6}px ${SEAM_PAD}px`,
          borderRadius: 40,
          background: `linear-gradient(180deg, ${rgba("#FFFFFF", 0.1)} 0%, ${rgba("#FFFFFF", 0.02)} 60%), ${rgba("#131418", 0.86)}`,
          backdropFilter: "blur(24px) saturate(1.3)",
          WebkitBackdropFilter: "blur(24px) saturate(1.3)",
          border: `2px solid ${win > 0 ? mixHex("#3A3C44", accent, win) : rgba("#FFFFFF", 0.13)}`,
          boxShadow: [
            `inset 0 1.5px 0 ${rgba("#FFFFFF", 0.22)}`,
            `0 30px 70px -20px ${rgba("#000000", 0.7)}`,
            `0 0 ${(70 * win).toFixed(1)}px ${rgba(accent, 0.42 * win)}`,
          ].join(", "),
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 18,
          textAlign: side === "left" ? "left" : "right",
          alignItems: side === "left" ? "flex-start" : "flex-end",
        }}
      >
        <div
          style={{
            fontSize: titleSize,
            fontWeight: 800,
            lineHeight: 1.02,
            letterSpacing: "-0.04em",
            color: "#FFFFFF",
            textWrap: "balance",
          }}
        >
          {title}
        </div>
        {detail ? (
          <div
            style={{
              fontSize: 40,
              fontWeight: 500,
              lineHeight: 1.2,
              letterSpacing: "-0.015em",
              color: rgba("#FFFFFF", 0.62),
            }}
          >
            {detail}
          </div>
        ) : null}
      </div>
      {role === "winner" ? (
        <WinnerCheck
          side={side}
          scale={check.scale}
          rotateDeg={check.rotateDeg}
          accent={accent}
        />
      ) : null}
    </div>
  );
}
