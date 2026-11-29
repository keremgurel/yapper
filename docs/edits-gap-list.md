# What Edits does that Yapper Studio doesn't yet

Taken from Edits for Mac on 2026-11-28, going through every toolbar button, popover and menu. "Done" means it landed in the PR that added this file.

## Shell and layout

| Edits                                                                                              | Yapper today                           | Status                                                                  |
| -------------------------------------------------------------------------------------------------- | -------------------------------------- | ----------------------------------------------------------------------- |
| "Layout prioritizes" popover: timeline, libraries or attributes spans the window                   | Two layouts, chosen from the View menu | Done: popover next to Export with Timeline, Panels and Preview          |
| Library panel closes to an icon rail; the rail stays                                               | Tabs always take their full panel      | Done: panels fold to a rail (⌘\\) and reopen on the tab you click       |
| Inspector on the right for whatever is selected, in cards (Speed, Opacity, Mask, Adjust) that fold | Inspectors live in tabs on the left    | Open: needs a call on whether tabs can dock on the right of the preview |
| Pop out the preview into its own window                                                            | Full screen preview only               | Open                                                                    |
| Search tools field that finds any action                                                           | ⌘K opens Chirpy                        | Open: could search the action registry                                  |
| Keyboard shortcuts popover with presets for Edits, CapCut, Final Cut Pro and DaVinci               | Fixed shortcuts                        | Open                                                                    |

## Preview

| Edits                                                                                | Yapper today                    | Status                                                      |
| ------------------------------------------------------------------------------------ | ------------------------------- | ----------------------------------------------------------- |
| Show guides: the feed post's buttons, name and caption drawn over the video          | Nothing                         | Done: View menu (⌘'), the preview bar and timeline settings |
| Aspect ratio popover naming the platforms (Reels, TikTok, Shorts, YouTube, carousel) | A menu with the ratios          | Open: small change                                          |
| Quality popover: resolution, frame rate, SDR or HDR, quality, estimated size         | Chosen at export                | Open                                                        |
| Main volume meter in the bar, with output level and a limiter                        | Nothing                         | Open                                                        |
| Zoom preview in, out, fit and actual size in the View menu                           | Zoom control in the preview bar | Open: menu items only                                       |

## Timeline

| Edits                                                                                  | Yapper today                                                          | Status                                                     |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------- |
| One bar: play, play from start and timecode left, tools centre, zoom right             | Title and labelled buttons above the timeline, play under the preview | Done                                                       |
| Icon buttons with a quick label and key on hover                                       | System tooltips after a second                                        | Done                                                       |
| Timeline settings popover: snapping, magnetic timeline, loop playback, show guides     | A Snap button                                                         | Done for snapping and guides; loop and magnetic still open |
| Tool modes: select (A), range, blade (B), hand (H)                                     | Select only                                                           | Open                                                       |
| Group clips                                                                            | Nothing                                                               | Open                                                       |
| Ripple targets: edits to the main track also move visual clips, sound effects or audio | Fixed behaviour                                                       | Open                                                       |
| Adjustment layers on their own track                                                   | Filters are per clip or whole video                                   | Open                                                       |

## Panels Edits has that we don't

Voiceover with a teleprompter script and a countdown, a large gallery of text styles, transitions, Adjust with a histogram, white balance, HSL and colour wheels, speed curves, masks, bilingual captions, and Clip menu commands for freeze frame, reverse, extract audio and cutout. These are the benchmark gaps that should come in through the style galleries rather than as more tabs.
