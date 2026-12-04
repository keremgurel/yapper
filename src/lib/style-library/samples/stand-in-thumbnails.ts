import { svgDataUri } from "./svg-data-uri";

/**
 * Two drawn stand-ins for a before and after: the same video thumbnail with
 * the same words in the same places, first plain, then polished. Same layout
 * on purpose, so a comparison reads as one picture getting better.
 */
const thumbnail = (look: {
  background: string;
  title: string;
  titleWeight: number;
  pill: string;
  pillText: string;
  track: string;
  clips: readonly string[];
  playhead: string;
}) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 680" font-family="Helvetica, Arial, sans-serif">
  ${look.background}
  <text x="100" y="272" font-size="104" font-weight="${look.titleWeight}" fill="${look.title}" letter-spacing="-3">EDIT IN</text>
  <rect x="86" y="300" width="720" height="140" rx="24" fill="${look.pill}"/>
  <text x="118" y="408" font-size="104" font-weight="${look.titleWeight}" fill="${look.pillText}" letter-spacing="-3">10 MINUTES</text>
  <text x="102" y="530" font-size="42" font-weight="${Math.min(look.titleWeight, 600)}" fill="${look.title}" opacity="0.7">my whole workflow, start to post</text>
  <rect x="960" y="170" width="540" height="400" rx="30" fill="${look.track}"/>
  ${look.clips
    .map(
      (fill, i) =>
        `<rect x="${1000 + (i % 2) * 40}" y="${214 + i * 84}" width="${[300, 380, 240, 420][i]}" height="54" rx="14" fill="${fill}"/>`,
    )
    .join("")}
  <rect x="1300" y="196" width="8" height="350" rx="4" fill="${look.playhead}"/>
  <circle cx="1304" cy="196" r="18" fill="${look.playhead}"/>
</svg>`;

export const STAND_IN_THUMBNAIL_PLAIN = svgDataUri(
  thumbnail({
    background: `<rect width="1600" height="680" fill="#CFCFCB"/>`,
    title: "#5E5F62",
    titleWeight: 400,
    pill: "#C2C2BE",
    pillText: "#5E5F62",
    track: "#BDBDB9",
    clips: ["#A9A9A5", "#A3A3A0", "#ABABA7", "#A6A6A2"],
    playhead: "#8E8E8B",
  }),
);

export const STAND_IN_THUMBNAIL_POLISHED = svgDataUri(
  thumbnail({
    background: `<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1B1446"/><stop offset="0.6" stop-color="#3A1C7A"/><stop offset="1" stop-color="#E0457B"/></linearGradient><radialGradient id="glow" cx="0.78" cy="0.45" r="0.45"><stop offset="0" stop-color="#FFB547" stop-opacity="0.55"/><stop offset="1" stop-color="#FFB547" stop-opacity="0"/></radialGradient></defs><rect width="1600" height="680" fill="url(#bg)"/><rect width="1600" height="680" fill="url(#glow)"/>`,
    title: "#FFFFFF",
    titleWeight: 900,
    pill: "#FFD23F",
    pillText: "#1B1446",
    track: "#120C33",
    clips: ["#5B8CFF", "#FF5C8A", "#3DDC97", "#FFB547"],
    playhead: "#FFFFFF",
  }),
);
