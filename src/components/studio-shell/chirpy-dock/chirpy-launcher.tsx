"use client";

import { forwardRef, useState } from "react";
import { GlassButton } from "@/components/liquid-glass";
import { Chirpy, type ChirpyExpression } from "@/components/brand/chirpy";
import styles from "@/components/studio-shell/chirpy-dock/chirpy-dock.module.css";

export const LAUNCHER_SIZE = 72;

type DragHandlers = {
  onPointerDown: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerMove: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerUp: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerCancel: (event: React.PointerEvent<HTMLElement>) => void;
};

/**
 * The bird itself: a glass button that opens Chirpy, can be dragged anywhere,
 * and dances when it says hello. Its face follows the conversation (the
 * parent's expression) unless the creator is touching it.
 */
const ChirpyLauncher = forwardRef<
  HTMLButtonElement,
  {
    open: boolean;
    expression: ChirpyExpression;
    talking: boolean;
    dancing: boolean;
    dragging: boolean;
    drag: DragHandlers;
    onActivate: () => void;
  }
>(function ChirpyLauncher(
  { open, expression, talking, dancing, dragging, drag, onActivate },
  ref,
) {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const face: ChirpyExpression = dragging
    ? "happy"
    : pressed
      ? "wink"
      : dancing
        ? "happy"
        : hovered && expression === "idle"
          ? "curious"
          : expression;

  return (
    <GlassButton
      type="button"
      // The launcher has its own drag to move it; the glass pull would fight it.
      pull={false}
      ref={ref}
      aria-label={open ? "Close Chirpy" : "Ask Chirpy"}
      aria-expanded={open}
      aria-controls={open ? "chirpy-panel" : undefined}
      title={open ? "Close Chirpy · ⌘K" : "Ask Chirpy · ⌘K · drag to move"}
      onClick={onActivate}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false);
        setPressed(false);
      }}
      onPointerDown={(event: React.PointerEvent<HTMLElement>) => {
        setPressed(true);
        // Docked in the open panel it is a close button, not a handle.
        if (!open) drag.onPointerDown(event);
      }}
      onPointerMove={drag.onPointerMove}
      onPointerUp={(event: React.PointerEvent<HTMLElement>) => {
        setPressed(false);
        drag.onPointerUp(event);
      }}
      onPointerCancel={(event: React.PointerEvent<HTMLElement>) => {
        setPressed(false);
        drag.onPointerCancel(event);
      }}
      onFocus={() => setHovered(true)}
      onBlur={() => {
        setHovered(false);
        setPressed(false);
      }}
      className={`pointer-events-auto size-[72px]! touch-none rounded-full! px-0! select-none ${
        open ? "cursor-pointer" : dragging ? "cursor-grabbing" : "cursor-grab"
      } motion-safe:transition-transform motion-safe:duration-150 ${
        dragging ? "scale-105" : "motion-safe:active:scale-95"
      }`}
    >
      <LauncherFace look={{ face, talking: talking || dancing, dancing }} />
    </GlassButton>
  );
});

/**
 * The bird inside the glass. GlassButton blurs in a new label whenever its
 * child changes, remounting it; a face change on press would then detach the
 * pressed element and the browser would drop the click. Its state rides in
 * one object prop, which the swap does not compare, so the bird stays put.
 */
function LauncherFace({
  look,
}: {
  look: { face: ChirpyExpression; talking: boolean; dancing: boolean };
}) {
  return (
    <span
      className={`pointer-events-none grid place-items-center ${look.dancing ? styles.dance : ""}`}
    >
      <Chirpy
        expression={look.face}
        talking={look.talking}
        size={54}
        className="size-[54px]!"
      />
    </span>
  );
}

export default ChirpyLauncher;
