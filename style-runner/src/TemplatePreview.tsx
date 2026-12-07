import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { getTemplate } from "../../src/lib/style-library/templates/registry";
import { StyleRuntimeProvider } from "../../src/lib/style-library/runtime/style-runtime";
import type { Template } from "../../src/lib/style-library/templates/template";
import { TemplateView } from "../../src/lib/style-library/templates/TemplateView";
import { SAMPLE_MATERIAL } from "./sample-material";
import { useRemotionRuntime } from "./use-remotion-runtime";

export type TemplatePreviewProps = {
  previewId: string;
  posterS: number;
  /** The whole template as JSON. Edit it in Studio, or pass an edited one with --props. */
  template: Template;
};

/** Seconds of plain talking head before the layout cuts in. */
const CUT_IN_S = 0.9;

/**
 * A template on the sample take and words, the way it happens in an edit:
 * the creator talks full frame, then the layout cuts in and holds. The cut
 * is what tells someone browsing what the look changes.
 */
export const TemplatePreview: React.FC<TemplatePreviewProps> = ({
  template,
}) => {
  const runtime = useRemotionRuntime();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const plain = getTemplate("talking-head");
  const showing =
    template.id !== "talking-head" && plain && frame < CUT_IN_S * fps
      ? plain
      : template;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <StyleRuntimeProvider value={runtime}>
        <TemplateView template={showing} material={SAMPLE_MATERIAL} samples />
      </StyleRuntimeProvider>
    </AbsoluteFill>
  );
};
