import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import type { HostFrame } from "./host-frame";
import { HostStage } from "./HostStage";
import { keyedForRedraw, type RedrawState } from "./redraw-generation";

/**
 * The page the Mac editor loads into its transparent web view. The editor
 * calls `yapperStyleHost.render(frame)` for each picture; the call returns
 * once React has committed it, so a snapshot taken right after shows exactly
 * that frame.
 */

declare global {
  interface Window {
    yapperStyleHost: { render: (frame: HostFrame) => boolean };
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
};
