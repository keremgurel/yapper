import { useMemo } from "react";
import type { StyleBlock } from "../format/style-block";
import type { ProjectMaterial } from "../project-material";
import {
  StyleRuntimeProvider,
  type StyleRuntime,
} from "../runtime/style-runtime";
import { StyleBlockView } from "../StyleBlockView";
import type { HostBlock, HostFrame } from "./host-frame";
import { hostMedia } from "./host-media";
import { ComposedBlock, isComposed } from "./composed-blocks";
import { HOSTED_BLOCK_IDS } from "./hosted-blocks";

const hosted = new Set<string>(HOSTED_BLOCK_IDS);
const noMaterial: ProjectMaterial = { take: null, words: [] };

function HostedBlockLayer({
  block,
  frame,
}: {
  block: HostBlock;
  frame: HostFrame;
}) {
  const runtime = useMemo<StyleRuntime>(
    () => ({
      clock: {
        time: block.time,
        fps: frame.fps,
        width: frame.width,
        height: frame.height,
        durationS: block.durationS,
      },
      media: hostMedia,
    }),
    [block.time, block.durationS, frame.fps, frame.width, frame.height],
  );
  const styleBlock = useMemo<StyleBlock>(
    () => ({
      styleId: block.styleId,
      options: block.options,
      content: block.content,
    }),
    [block.styleId, block.options, block.content],
  );
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <StyleRuntimeProvider value={runtime}>
        {block.sourceKey && isComposed(block.sourceKey) ? (
          <ComposedBlock
            sourceKey={block.sourceKey}
            options={block.options}
            content={block.content}
            placement="frame"
          />
        ) : (
          <StyleBlockView block={styleBlock} material={noMaterial} />
        )}
      </StyleRuntimeProvider>
    </div>
  );
}

/** Every block on screen at one moment, back to front, on a transparent page. */
export function HostStage({ frame }: { frame: HostFrame }) {
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: frame.width,
        height: frame.height,
        overflow: "hidden",
      }}
    >
      {frame.blocks
        .filter(
          (block) => hosted.has(block.styleId) || isComposed(block.sourceKey),
        )
        .map((block) => (
          <HostedBlockLayer key={block.key} block={block} frame={frame} />
        ))}
    </div>
  );
}
