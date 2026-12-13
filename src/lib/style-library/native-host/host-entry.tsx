import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { defineComposed } from "./composed-blocks";
import type { HostFrame } from "./host-frame";
import { HostStage } from "./HostStage";
import { keyedForRedraw, type RedrawState } from "./redraw-generation";

/**
 * The page the Mac editor loads into its transparent web view. The editor
 * calls `yapperStyleHost.render(frame)` for each picture; the call returns
 * once React has committed it, so a snapshot taken right after shows exactly
 * that frame. `yapperStyleHost.define(key, factory)` adds a block Chirpy
 * wrote before a frame names it by `sourceKey`.
 */

declare global {
  interface Window {
    yapperStyleHost: {
      render: (frame: HostFrame) => boolean;
      define: (
        key: string,
        factory: Parameters<typeof defineComposed>[1],
      ) => boolean;
    };
  }
}

const mount = document.getElementById("stage");
if (!mount) throw new Error("The style host page has no stage.");
const root = createRoot(mount);
const redraws = new Map<string, RedrawState>();

window.yapperStyleHost = {
  render(frame) {
    const blocks = keyedForRedraw(frame.blocks, redraws);
    flushSync(() => root.render(<HostStage frame={{ ...frame, blocks }} />));
    return true;
  },
  // The editor passes the factory as a function literal in its own script,
  // so the page never turns a string into code (its policy forbids that).
  define: defineComposed,
};
