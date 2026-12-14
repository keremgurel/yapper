import {
  AbsoluteFill,
  Loop,
  OffthreadVideo,
  interpolate,
  staticFile,
  useVideoConfig,
} from "remotion";

const SPEAKER = "style-samples/speaker.mp4";
const SCREEN = "style-samples/stand-in-screen.mp4";
/** The stand-in presenter is eight seconds long. */
const SPEAKER_S = 8;

interface Props {
  /** Zoom on the presenter's face, 1 is the full frame. */
  zoom: number;
  /** 0 to 1: how far the cutaway has come in over the presenter. */
  cutaway: number;
}

/** The stand-in presenter, zoomed toward her face, with a cutaway on top. */
export const Presenter: React.FC<Props> = ({ zoom, cutaway }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill
        style={{ transform: `scale(${zoom})`, transformOrigin: "50% 34%" }}
      >
        <Loop durationInFrames={SPEAKER_S * fps}>
          <OffthreadVideo
            src={staticFile(SPEAKER)}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 30%",
            }}
          />
        </Loop>
      </AbsoluteFill>
      {cutaway > 0 && (
        <AbsoluteFill
          style={{
            opacity: interpolate(cutaway, [0, 1], [0, 1]),
            backgroundColor: "#07070a",
          }}
        >
          <Loop durationInFrames={6 * fps}>
            <OffthreadVideo
              src={staticFile(SCREEN)}
              muted
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </Loop>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
