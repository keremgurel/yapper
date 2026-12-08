import { AbsoluteFill } from "remotion";
import { getStyle } from "../../src/lib/style-library/registry";
import { StyleRuntimeProvider } from "../../src/lib/style-library/runtime/style-runtime";
import { StyleBlockView } from "../../src/lib/style-library/StyleBlockView";
import { SAMPLE_CLIP_TALL } from "../../src/lib/style-library/samples/sample-take";
import { SAMPLE_MATERIAL } from "./sample-material";
import { useRemotionRuntime } from "./use-remotion-runtime";

// A type, not an interface: Remotion needs props assignable to a plain record.
export type StylePreviewProps = {
  /** Names the rendered files. The component ignores it. */
  previewId: string;
  /** Read by the preview script to pick the still. The component ignores it. */
  posterS: number;
  styleId: string;
  options: Record<string, unknown>;
  content: Record<string, unknown>;
  /**
   * What the block draws over. `presenter` (the default, used for the web
   * stills) puts an overlay on the stand-in presenter over black. `none`
   * draws the block alone on transparency, for the Mac gallery loops that
   * show the concept without a person, and tells the block it is on a
   * preview stage so it leaves out the shade it lays over footage.
   */
  surface?: "presenter" | "none";
};

/**
 * Looks that point at something on screen, with what they point at when
 * there is no take behind them: a stand-in screen where the take had one,
 * in design-frame pixels.
 */
const STAGE_SUBJECTS: Record<
  string,
  { left: number; top: number; width: number; height: number }
> = {
  "overlays.trace-circle": { left: 838, top: 436, width: 160, height: 208 },
};

/** One building block on the sample take, with the sample blocks in its slots. */
export const StylePreview: React.FC<StylePreviewProps> = ({
  styleId,
  options,
  content,
  surface = "presenter",
}) => {
  const runtime = useRemotionRuntime();
  const style = getStyle(styleId);
  if (!style) throw new Error(`No style called '${styleId}'.`);
  const presenter = surface === "presenter";
  const subject = presenter ? undefined : STAGE_SUBJECTS[styleId];
  return (
    <AbsoluteFill
      style={presenter ? { backgroundColor: "#000000" } : undefined}
    >
      <StyleRuntimeProvider
        value={presenter ? runtime : { ...runtime, stage: true }}
      >
        {presenter && style.layer === "overlay" ? (
          <StyleBlockView
            block={{ styleId: "layouts.full-frame" }}
            material={SAMPLE_MATERIAL}
          />
        ) : null}
        {subject ? (
          <div
            style={{
              position: "absolute",
              ...subject,
              borderRadius: 22,
              overflow: "hidden",
              boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
            }}
          >
            <runtime.media.Video
              src={SAMPLE_CLIP_TALL}
              muted
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
        ) : null}
        <StyleBlockView
          block={{ styleId, options, content, slots: style.preview.slots }}
          material={SAMPLE_MATERIAL}
          samples
        />
      </StyleRuntimeProvider>
    </AbsoluteFill>
  );
};
