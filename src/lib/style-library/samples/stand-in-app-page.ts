import { svgDataUri } from "./svg-data-uri";

/**
 * A drawn stand-in for a creator's app page: a phone-sized channel dashboard
 * with a range picker, a chart, a few switches and a publish button. Made-up
 * figures, no product. Drawn on a 1000 x 2000 page, the size the cursor tour
 * lays a page out at, and its controls sit where the tour's default stops are
 * (`STAND_IN_APP_PAGE_STOPS`).
 */
export const STAND_IN_APP_PAGE_SIZE = { width: 1000, height: 2000 } as const;

/** Where the controls are, as fractions of the page: range picker, chart point, a switch, the publish button. */
export const STAND_IN_APP_PAGE_STOPS = [
  { x: 0.764, y: 0.135 },
  { x: 0.66, y: 0.335 },
  { x: 0.85, y: 0.585 },
  { x: 0.5, y: 0.867 },
] as const;

const toggle = (y: number, on: boolean) => `
  <rect x="790" y="${y - 30}" width="120" height="60" rx="30" fill="${on ? "#2F6BFF" : "#D7DCE5"}"/>
  <circle cx="${on ? 880 : 820}" cy="${y}" r="24" fill="#FFFFFF"/>`;

const row = (y: number, title: string, detail: string, on: boolean) => `
  <text x="90" y="${y - 6}" font-size="36" font-weight="600" fill="#151922">${title}</text>
  <text x="90" y="${y + 38}" font-size="26" fill="#7A8291">${detail}</text>
  ${toggle(y + 4, on)}`;

export const STAND_IN_APP_PAGE = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 2000" font-family="Inter, Helvetica, Arial, sans-serif">
  <defs>
    <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2F6BFF" stop-opacity="0.24"/>
      <stop offset="1" stop-color="#2F6BFF" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="thumb" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFB38A"/>
      <stop offset="1" stop-color="#F0627A"/>
    </linearGradient>
  </defs>
  <rect width="1000" height="2000" fill="#F3F5F8"/>
  <text x="60" y="78" font-size="28" fill="#7A8291">Good morning</text>
  <text x="60" y="134" font-size="52" font-weight="700" fill="#151922">Your channel</text>
  <circle cx="900" cy="104" r="42" fill="#FFD6B8"/>
  <circle cx="900" cy="94" r="16" fill="#E9A57E"/>
  <path d="M872 132 Q900 108 928 132" fill="#E9A57E"/>

  <rect x="40" y="180" width="920" height="580" rx="36" fill="#FFFFFF"/>
  <text x="90" y="262" font-size="30" font-weight="500" fill="#7A8291">Views this week</text>
  <rect x="590" y="236" width="340" height="68" rx="20" fill="#EEF1F6"/>
  <rect x="712" y="242" width="104" height="56" rx="16" fill="#FFFFFF"/>
  <text x="648" y="281" font-size="26" font-weight="600" fill="#7A8291" text-anchor="middle">7D</text>
  <text x="764" y="281" font-size="26" font-weight="700" fill="#151922" text-anchor="middle">30D</text>
  <text x="878" y="281" font-size="26" font-weight="600" fill="#7A8291" text-anchor="middle">90D</text>
  <text x="86" y="398" font-size="112" font-weight="800" fill="#151922" letter-spacing="-4">48.2K</text>
  <rect x="440" y="336" width="140" height="52" rx="26" fill="#E3F7EE"/>
  <text x="510" y="371" font-size="28" font-weight="700" fill="#14935F" text-anchor="middle">+18%</text>
  <g stroke="#ECEFF4" stroke-width="3">
    <path d="M90 470 H910 M90 560 H910 M90 650 H910 M90 730 H910"/>
  </g>
  <path d="M90 700 L180 690 L270 704 L360 650 L450 668 L540 610 L660 670 L760 560 L850 520 L910 470 L910 730 L90 730 Z" fill="url(#area)"/>
  <path d="M90 700 L180 690 L270 704 L360 650 L450 668 L540 610 L660 670 L760 560 L850 520 L910 470" fill="none" stroke="#2F6BFF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="660" cy="670" r="14" fill="#FFFFFF" stroke="#2F6BFF" stroke-width="7"/>

  <rect x="40" y="800" width="920" height="600" rx="36" fill="#FFFFFF"/>
  <text x="90" y="880" font-size="36" font-weight="700" fill="#151922">New post defaults</text>
  ${row(960, "Cut long pauses", "Trim silences over half a second", true)}
  <path d="M90 1030 H910" stroke="#ECEFF4" stroke-width="3"/>
  ${row(1070, "Chapter titles", "A title card at every new point", true)}
  <path d="M90 1140 H910" stroke="#ECEFF4" stroke-width="3"/>
  ${row(1166, "Auto captions", "Two words at a time, burned in", false)}
  <path d="M90 1236 H910" stroke="#ECEFF4" stroke-width="3"/>
  ${row(1276, "Music under voice", "Ducks when you start talking", false)}

  <rect x="40" y="1440" width="920" height="400" rx="36" fill="#FFFFFF"/>
  <text x="90" y="1516" font-size="30" font-weight="500" fill="#7A8291">Next post</text>
  <rect x="90" y="1548" width="120" height="96" rx="18" fill="url(#thumb)"/>
  <text x="240" y="1590" font-size="34" font-weight="700" fill="#151922">How I plan a week of videos</text>
  <text x="240" y="1634" font-size="26" fill="#7A8291">Tomorrow, 9:00 · 0:48</text>
  <rect x="90" y="1684" width="820" height="100" rx="28" fill="#151922"/>
  <text x="500" y="1747" font-size="36" font-weight="700" fill="#FFFFFF" text-anchor="middle">Publish</text>

  <rect x="350" y="1930" width="300" height="10" rx="5" fill="#C9CED8"/>
</svg>`);
