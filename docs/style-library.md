# Style library

A library of editorial looks for talking-head video, in two layers. Building blocks are single styles: a caption look, a split screen, a card, a cover. Templates arrange blocks into a whole video look, for example a camera-below split with a clip on top and captions on the seam. Every part of a template can be changed or swapped, by hand, by Chirpy, or by Claude or ChatGPT through a connector, and all three go through the same edit path. Started November 22, 2026 from the Ep. 15 edit.

The code is in `src/lib/style-library/`. The renderer that turns blocks and templates into pictures is in `style-runner/`.

## Building blocks

One folder under `entries/`, ending in a definition made with `defineStyle`:

| Field                | What it holds                                                                                                                                              |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`, `version`      | `<category>.<name>`, for example `splits.half-and-half`. Templates, variants and actions point at the id. Raise the version when an option changes meaning |
| `category`, `weight` | The gallery shelf, and whether the look is `native` (could have been made in Instagram or TikTok) or `produced` (the heavier, edited look)                 |
| `output`, `layer`    | A video or a still. `frame` draws the whole picture, the take included; `overlay` is transparent and sits over the take                                    |
| `options`            | The taste. Typed specs (number, enum, colour, boolean, text, media) with a default, a range and an optional `showWhen`. This is what a variant saves       |
| `content`            | What the block shows: a picture, a title. The take and the transcript are never stored in a block. The project hands them over when it is drawn            |
| `slots`              | Open areas another block fills, with the shelves each accepts. The top of a split is a slot                                                                |
| `captionY`           | For a layout: where captions belong while it is on screen                                                                                                  |
| `rules`              | The decisions behind the defaults, each with the correction or measurement it came from                                                                    |
| `preview`            | Sample options, content and slot blocks, and the moment used for the still                                                                                 |
| `Component`          | A React component that draws the block from `options`, `content`, its filled `slots` and its `placement` (on the frame, or inside a slot)                  |

The blocks today:

| Id                     | What it is                                                                                      | Where its defaults come from                   |
| ---------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `captions.plain-white` | Two or three heavy white words at a time                                                        | Ep. 15                                         |
| `captions.blur-slide`  | Each word rises out of soft focus the moment it is said                                         | video-shotcraft `blur-slide`                   |
| `hooks.flying-words`   | The take darkens, the hook holds in the middle, keywords fly past the camera                    | video-shotcraft `flying-words`                 |
| `layouts.full-frame`   | The take on the whole frame, optional punch-in                                                  | Not measured                                   |
| `splits.speaker-below` | The speaker as a card at the bottom, aspect kept, a visual above                                | Ep. 15                                         |
| `splits.half-and-half` | The camera fills the bottom half, cropped to fit, and the top half is one open area             | Kerem's description. No reference measured yet |
| `cards.smoked-glass`   | A dark glass card with a number on it                                                           | Ep. 15                                         |
| `cards.card-stack`     | A short list dealt up as cards, stacked, fanned, the middle card lifted                         | video-shotcraft `card-stack`                   |
| `overlays.media`       | A screenshot, picture or clip. Fills a slot, covers the frame, or floats whole over the speaker | Ep. 15 for the floating case                   |
| `covers.series`        | The cover every episode of a series shares                                                      | Ep. 15, measured off Ep. 9                     |

Both splits share one set of backdrop options (`shared/backdrop/`): blurred take, lit stage, dotted grid, flat colour, your image, your video. The lit stage (near black, lit blue from above, a faint warm light low on the right) is the default for the clip layouts, so a box with nothing dropped in yet still looks finished. "Change the background" is the same edit whichever split is on screen.

Lengths are pixels on a 1080 x 1920 frame. `DesignFrame` scales that frame to the real output, so the measured values from a reference stay in the code as they were measured. Colours accept a hex value or a brand token (`brand.primary`), resolved with the palette code the overlay scenes use (`src/lib/studio/scene/scene-colors.ts`).

### Recipes ported from video-shotcraft

Three blocks are ports of motion recipes from [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) (Apache-2.0, read at commit `4f1fa2d`, December 3, 2026). Each recipe there is a card with exact timings and a Remotion demo. The ports keep the card's numbers (frames at 30 fps, spring damping and stiffness, offsets, the shared ease-out, which is the same curve as our `easeOutSettle`) and change what a 16:9 promo needed and a 9:16 talking head does not. Each entry's `rules` say what was kept and what changed. The recipes' code was rewritten against `useStyleClock`; nothing from Remotion is imported, and `runtime/spring.ts` solves Remotion's spring in closed form so the springs feel the same.

What changed for the vertical frame: blur-slide's rise and blur became fractions of the type size and run per caption word as it is spoken. The flying-words tunnel stands upright, sits on a darkened take, and its words dim near the hook. Card-stack fans at most seven cards with a step that shrinks to stay in frame, lifts its middle card, sits on the chest instead of the middle of the frame, and drops the recipe's camera push, which would move the speaker too.

The blur-slide entrance is shared (`shared/blur-rise.ts`, `shared/RisingWords.tsx`), so any title can use it. Other cards in that repository worth porting next are in its `typography` and `ui-entrance` folders.

The card stack and the flying-words hook are drawn in the Mac editor by the web view overlay host ("The overlay host" below), placed on words by Chirpy. Blur-slide is not: captions there come from the project caption style, which has no per-word entrance.

## Recipes in Chirpy

Decided December 3, 2026: a look is a recipe, used and changed through Chirpy, not a panel of settings. Kerem's reasoning: every look grew its own knobs and the Styles tab got confusing, while asking Claude for a look in words had no such limit.

Typing `/` in Chirpy's box opens the looks the way `/` opens skills in Claude (`RecipeSlash`, `RecipeQuery`, `RecipeSuggestionList`). Accepting one writes `/half-and-half ` into the message. A `/` only counts at the start of the text or after a space, and ends at the next space, since ids never contain one. Files keep `@`.

When the message is sent, every look named with `/` anywhere in what the creator has said so far goes to the planner as `context.recipes` (`RecipeContext`): id, name, what it does, its shelf and its switches. With the Styles tab or a timeline block on a stretch, `context.focusedLayoutSpanID` says which one "this part" means. The planner's system prompt applies a named recipe with `editor.styles.apply` instead of offering cards, then makes the changes described on top of it with the layout, background, caption and overlay actions. A later "instead of the grid put @beach.jpg behind it" edits the stretch already laid out.

What went: the Styles tab's settings for the look on screen (box list, box controls, background, timing, colour well) and the style browser's switches and corner picker. What stayed: the line of looks (a click applies a framing, caption or background at the playhead; an overlay starts a message, below), the browser for looking at them properly, now with an Ask Chirpy button that starts a message with the look named, the timeline block, the Add clip chip, and dragging boxes on the preview. The Styles tab shows the look on screen with what its boxes hold, and a Change with Chirpy button.

Only looks the Mac editor can draw are offered: the templates, and the blocks the overlay host draws (`/card-stack`, `/flying-words`). A block is typed without its shelf. Its entry in `context.recipes` names `editor.styles.placeBlock` as its action and lists the fields it shows, so Chirpy places it on the words it belongs to and writes its content from what the creator said. The list is `RecipeEntry.library()`.

### Picking an overlay starts a message, it never places one

Decided December 8, 2026, after Kerem picked an overlay in the Styles tab and got a block of sample words dropped on the timeline. In his words: "why the FUCK would user wanna overlay something that's not relevant to their fucking video". An overlay is only worth having on a moment of the creator's video, with their words in it, so nothing in the Styles tab or the recipe browser puts one on by itself any more. Framings, captions and backgrounds still go on at the playhead with a click.

Clicking an overlay tile, pressing Use in my video (or Return) on an overlay in the browser, or Use in Chirpy on a selection opens Chirpy with one line per overlay, like `Use /stat-roll when I say “…people who plan on Sunday finish 40% more” (0:18).` The creator edits it and sends it; Chirpy places the look from there. Clicking another tile while the message is open adds a line for that one, so several can be picked, and the picked tiles show a ring. Clicking a picked tile again, or the x on its chip above the box, unpicks it. That takes out the line Yapper wrote for it, but only while the line still reads exactly as written. A line the creator typed or changed stays, even one that names the same look, and only the chip goes. Each pick keeps its suggested line for this (`ChirpyDraftPick`), so removal never searches the message for a `/name`. New lines go under whatever is already typed (`ChirpyDraftText`), and a pick is let go of once the message stops naming its look, as when it is sent or cleared.

### A picked overlay is a style, not a copy of its preview

Decided December 9, 2026. Kerem, on what Chirpy does with a picked look: "it should also not apply the thing the EXACT same way unless use explicitly says. like it should try to match that visual style but dispkay things in the sense that matches the context the MOST".

A block keeps its look and motion, and everything it shows comes from what the creator says at that moment. Chirpy writes every field from the words there, gives a list as many items as the point has, and leaves a field empty rather than invent it. It moves the block off its default height only when the layout on that stretch has the creator there. The examples in a block's summary and field help ("like Index funds") show the shape of a field and are never copied. Chirpy does not ask the creator to type a block's fields. When no moment fits a picked look, it places the others and says which one it left out. The sample shows only when the creator asks for the look exactly as shown and Chirpy sends no content. The rule is the block paragraph of `CHIRPY_SYSTEM`.

Before this, on a captured request from a stand-in take with `/versus`, `/stat-roll` and `/timeline` picked, gpt-5.4 placed nothing in three runs out of three and asked the creator to type every field. With the rule it puts Consistency against Perfection on "Consistency beats perfection" and builds the timeline from the creator's own story. `context.recipes` lists the values a choice field takes (`choices`, such as Versus's winner), because without them Chirpy wrote the winning side's title there and the app refused it. A block placed without an end stays up to the end of the sentence it starts in, and never ends before its own motion has played out. Before, it always played for the length of its demo loop.

`ChirpyPickAcceptanceTests` checks this on a real project. It is opt-in: `CHIRPY_PICK_QA_PROJECT` (a `project.json`), `CHIRPY_PICK_QA_OUTPUT` and `CHIRPY_PICK_QA_LOOKS` (`versus,stat-roll`) write the drafted message and the request Chirpy would get. Running `scripts/chirpy-eval/run.mjs --payload <output>/context.json` plans it, and `CHIRPY_PICK_QA_PLAN` (a saved reply) places the plan and draws every placed block at three moments. The eval cases tagged `recipes` hold the same take.

### Chirpy sees the moment before it places a block

Added December 13, 2026. Chirpy used to read only the transcript and a text description of the layout, so it had no idea where the creator's face was or which part of the frame was empty. Now, on a turn that places or changes a drawn block, the Mac sends up to two small stills of the edit with the request (`context.momentFrames`).

Which moments: the time Yapper writes on a picked look's line (`(0:18)`, plus half a second), then any words quoted in the message, found in the kept speech. With no block named, a selected block or one under the playhead is looked at, so "make it gold" sees what it changes. Otherwise the playhead (`ChirpyMoments`). A turn with no block in it sends no still.

Each still (`ChirpyStill`) is the take with its layout from the player's own composition, the caption card and text on screen built the way the export builds them, and the drawn blocks already there from the style host, 640 px on the long side, a JPEG of about 50 KB. Picture overlays are not drawn. Beside it go the face boxes Vision finds on the take, the caption's centre, and `freeY`: the stretches of the frame's height, in block pixels, with no face, caption, text or block on them (`ChirpyFreeSpace`). The planner sends the stills to the model at low detail, which is a fixed few tokens each, after the selected overlay's image if there is one. When a request is over the 512 KB limit the overlay image goes first, then the stills.

What it changed, measured on the stand-in split screen take with `/versus`, `/stat-roll` and `/timeline` picked, gpt-5.4, four runs: the content and moments were as good as before, and the stills added 600 to 800 prompt tokens. The height did not get better. The speaker sits in the lower half of that layout, Versus's default height is on her face, and gpt-5.4 left it there in four runs out of four with the stills and the free heights in front of it. So the height cannot be left to the planner, and has to be checked on the Mac after the block is placed.

### Look before it lands

Added December 13, 2026. After a Chirpy turn places or changes drawn blocks, the Mac looks at them in the finished frame before Chirpy says it is done (`Session/Actions/ChirpyLook/`).

First the fit. Each touched block is drawn at 25, 55 and 90 percent of its time on screen over the real take, with captions, text and the other blocks (`ChirpyStill`, one composition and one style host for every block in the turn). The rows the block actually draws are compared with the padded face boxes, the caption and text bands and the other blocks. One that covers any of them moves by its height setting to the nearest stretch that is clear at all three moments, kept off the top and bottom of a feed where the app's own buttons sit (`ChirpyBlockFit`). One with no clear stretch is taken out, and Chirpy says there was no free part of the frame for it.

Then the review. The same three stills of each block, 512 px on the long side, go with what the creator asked, the recipe, what the block shows and the words said from four seconds before it appears until it leaves, to `POST /api/chirpy/review` (`src/lib/chirpy/look-review.ts`). It answers pass, fix or fail per block: does it show the creator's own point, is any text clipped, does it read as the recipe's style, does its shape fit the point. A fix is a change to the block's own fields, applied once, and the fixed blocks get a second look that only checks whether those problems are gone. A block that still fails is taken out, and its reasons go in Chirpy's reply ("I took out Timeline: ..."). A review that cannot be reached, such as an older server, leaves the placement as the fit left it.

Where a block sits is the measurement's call, never the review's. On the stand-in take the review called Versus "on her eyes" when the measured stills showed it clear above her head, and moved it down onto her mouth in the split layout. So the review is told not to judge height, and any height it sends is dropped; a fix left with nothing else in it is a pass.

Every change runs the plan again: the turn's edit is undone and the rewritten steps run in its place, so the whole turn is still one step for ⌘Z. If history refuses the undo (busy, or a save failed), the turn stays as it is rather than stacking a second copy.

Measured on the split screen stand-in with a real gpt-5.4 plan (Versus at its default height on her face, Timeline on her face with its text over the take), six runs once the review stopped judging height: both blocks moved clear every time. The review passed both on the first look once. Four times it shortened a Timeline stop and then passed it on the second look (three of those second looks were refused by the gateway, which leaves the fix in place, and passed when replayed by hand). Once it took Timeline out over panning stops it read as clipped, before the prompt said a panning style's edges are motion. One review call took 1.5 to 5.2 s and cost $0.005 to $0.009 at list price ($0.0012 to $0.0023 settled), about 2,500 prompt tokens for two blocks. The fit and its stills add about 3.6 s, so a two block turn went from about 6 s to 14 to 18 s with a fix round. The review is not charged a credit; that needs Kerem's decision.

`ChirpyPickAcceptanceTests` checks this on a real take: `CHIRPY_PICK_QA_LOOK=off` draws the plan as placed, `fit` adds the fit, and `model` adds the real review through `node scripts/chirpy-look/review.mjs` (node from `CHIRPY_PICK_QA_NODE`), writing each request, verdict, latency and cost next to the stills. It works on an APFS clone of the project package, so undo can find the media.

Text that runs past a field's limit no longer fails the turn (the picked-overlay eval found 18 such turns in 183, where a whole sentence went into a 40 to 60 character field). Before the plan runs, `ChirpyFieldFit` cuts each over-long field to fit: a list loses details after a bar first, then words from its longest line, and one line is cut at a clause or a word, never ending on a small word like "the" or "that". The block lands, and the first look tells the review which fields were cut (`cut`), each text field's limit (`textLimits`), and whether the block shows its sample (`showsSample`) or has fields left empty (`emptyFields`), so it rewrites a cut in the creator's words and fills what the plan left empty. A review's own rewrite is kept inside the limit too. With no review, the cut stays and Chirpy says it shortened that field.

The parts are callable on their own (`EditorSession+ChirpyLookTool.swift`) for the v2 agent loop: `chirpyLookBlocks` draws the three stills and gathers the words for placed blocks by overlay id, `chirpyFit` says whether one covers something and where its height setting should go, and `chirpyReview` asks the review route. None of them edits the project. On the server, `reviewLook` (`src/lib/chirpy/look-review.ts`) and `composeBlock` (`src/lib/style-library/compose/compose-block.ts`) are plain functions.

### Reshape: Chirpy writes a block

Added December 13, 2026. When the creator wants a shape or motion no library block has ("like the card stack but as a wheel that lands on the course"), Chirpy writes one with `editor.styles.composeBlock`: a brief in the creator's words, the recipe it starts from (`baseStyleID`), and where it goes. `setBlock` stays the cheap path for words, colours and sizes.

`POST /api/chirpy/compose` (`src/lib/style-library/compose/`) sends the recipe's own source files, its fields and the brief to a model (`AI_CHIRPY_COMPOSE_MODEL`, default `gpt-6.2-sol`, picked on three briefs for passing all three in under 30 s at under a cent settled; `claude-opus-4.8` timed out on two) and asks for one TSX module plus its fields in the `blocks.json` shape. The module may import only `@yapper/block-kit` (`compose/block-kit.ts`): the design frame, the style clock, presence, springs and easing, the type stack and colours the library's own blocks use. `checkBlockModule` compiles it with esbuild and refuses it if it imports anything else, loads code (`import()`, `eval`, `Function`), names a page global as a bare name (`fetch`, `window`, timers, storage and so on), touches `constructor`, `prototype`, `this`, refs or `ownerDocument` anywhere, has no default export, or runs over 40,000 characters (80,000 built). Fields are checked too: camelCase ids, a number `centerY` so the fit can move it, at most eight of each. A refused reply gets one repair call with the problems; a second refusal is a 422 and Chirpy says why.

The built module travels as `(function (require) { "use strict"; ... })` and is stored in the project with the block (`HostedBlockRecord.source`: its hash, the built script, its fields and the TSX), so it draws and exports offline and reopens unchanged. The style host defines it once per page under its hash (`yapperStyleHost.define`, passed as a function literal so the page never turns a string into code) and draws it inside an error boundary, so a block that throws draws nothing and the rest still draw. The page itself is the wall: `default-src 'none'`, no network, no navigation, no message bridge. A written block is an ordinary placed block after that: the fit and the look review run on it, `setBlock` changes its fields, and a look fix that reruns the plan reuses the block already written rather than paying for it twice (`ChirpyComposeCache`).

Not charged yet. The plan proposes 3 credits a compose and 1 a revise; that waits on a measured call and Kerem's decision. The route has its own rate limit (`chirpy-compose`: 4 in a burst, 20 an hour).

Each overlay says what kind of moment it belongs on with a `cue` in its definition (`format/style-cue.ts`): a moment such as `number`, `comparison`, `source` or `opening`, a `when` phrase that finishes "Use it when I ...", and optional `listen` words that point at that look in particular ("prompt", "chatgpt" for the prompt box). The catalog test fails if an overlay has none. On the Mac, `TranscriptSentence` splits the kept transcript into sentences with their timeline start, `CueMoment.match` scores each one and picks the word it turns on, and `ChirpyDraftLine` quotes up to 14 words around that word. Two looks picked together never share a sentence. When nothing scores high enough the line says so and falls back to the `when` phrase, like `Use /source-card when I cite a study or an article (nothing like that in the transcript yet).` It never invents a moment.

That matching is the quick line: about 8 ms to split a 1,100 word transcript and under 2 ms to write three lines, so the message is there the moment the panel opens. It is also dumb about borderline picks. On a stand-in take it missed "three short videos a week" as a number and put Timeline on a take with no dates.

### A model writes the line, the quick line holds the place

Built December 13, 2026, after Kerem asked for picking to act like an editor adapting a reference to his video. Right after the quick line goes in, the Mac sends the picked looks (summary, cue, every field with its help) and the kept transcript as sentences to `POST /api/chirpy/draft` (`src/lib/chirpy/draft/`). Looks picked together are one request. claude-haiku-5.5 on the chirpy Surplus key reads the whole take and answers, per look, the sentence it belongs on, the creator's words there and a few words of what the look will show, or that nothing fits, what the take is missing and the closest moment if one comes near. Sentences other suggestions already quote are sent as taken, so a later pick goes elsewhere unless that sentence is its only real fit. The server throws out any quote that is not the creator's words, and moves one the model put on the wrong sentence when only one sentence holds it.

The answer becomes a line in the same shape as the quick one, quoting the creator's exact words at the second the first of them is said, like `Use /versus when I say “Consistency beats perfection” (0:06), consistency against perfection, consistency wins.` or `Use /timeline when I tell the story in dates (nothing in the take fits this, no dates or steps in time; closest is “after two weeks” (0:00)).` It replaces the quick line only while that line still reads exactly as Yapper wrote it and the look is still picked; the pick then remembers the new line, so unpicking takes the right one out. The caret stays where the creator left it. A changed line, an unpick, a look the model got wrong, an error, a 402 or no network all leave the quick line, and nothing is shown.

It is not charged. Measured on December 13 with `scripts/chirpy-draft-eval/run.mjs` over three stand-in takes and 16 picks, five of which have no moment that fits: 32 of 32 right picked together (two runs, about 7 s, $0.0002 a pick at list price) and 32 of 32 right picked one at a time (two runs, about 3 s, $0.00037 a pick). The route has its own rate limit (20 at once, 120 an hour) and does not draw on the shared provider budget, since the creator clicked a tile rather than asked for a model call.

## Editing techniques

Added December 13, 2026. Kerem wanted references Chirpy can copy for how a video is cut and paced, not only for how it looks. A look says what to draw; a technique says what to do to the take. Both are recipes, picked and named with `/` in the same places.

A technique (`src/lib/style-library/techniques/format.ts`) has a name, a `/name`, when to use it, what the creator gets, a scope (the whole video, or a kind of moment from the same `cue` moments the overlays use), what to read in the transcript to find where it applies, steps, rules with the reason for each, and a list of things that must never happen. Each step is a sentence plus the action ids it is made of, and the catalog test fails if an id is not in `protocol/actions` as a reversible client edit, if a step names an action it does not list, or if a rule has no reason. `plans` is 2 when a step needs a clip that only exists after a split runs, because v1 has no ID for a clip created inside the same plan. `UPDATE_NATIVE_STYLES=1 npx vitest run src/lib/style-library/techniques` writes `StyleTemplates/techniques.json` for the Mac app.

| Recipe                 | Name                        | What it does                                                                                 | Actions                                                   | Scope       | Plans |
| ---------------------- | --------------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ----------- | ----- |
| /cut-filler            | Cut the ums                 | Takes out ums, doubled words and dropped starts, and keeps every word that means something.  | `transcript.setWordRangesKept`                            | whole video | 1     |
| /best-take             | Keep the best take          | When a line was said more than once, keeps the one clean take and cuts the others.           | `transcript.setWordRangesKept`                            | whole video | 1     |
| /tighten-pauses        | Tighten pauses              | Cuts dead air inside sentences and trims long gaps between them down to a breath.            | `transcript.setPauseKept`                                 | whole video | 1     |
| /start-mid-thought     | Start mid-thought           | Cuts the hello and the run-up so the video opens on the first real line.                     | `transcript.setWordRangesKept`, `transcript.setPauseKept` | opening     | 1     |
| /text-hook             | Text hook on the first line | A short line of text over the opening that adds to what is said instead of repeating it.     | `text.add`                                                | opening     | 1     |
| /open-on-payoff        | Open on the payoff          | Moves the strongest line to the very start, then lets the video tell how it got there.       | `timeline.split`, `clips.reorder`                         | change      | 2     |
| /punch-in              | Punch in on the point       | A quick cut closer on the words that carry the line, and back out at the next sentence.      | `video.animateFraming`                                    | claim       | 1     |
| /beat-before-punchline | Beat before the punchline   | Holds half a second of silence before the line the setup builds to, then punches in on it.   | `transcript.setPauseKept`, `video.animateFraming`         | cut         | 1     |
| /pattern-interrupt     | Reframe every few seconds   | Switches between a close and a wide frame at sentence starts through a long talking stretch. | `video.animateFraming`                                    | whole video | 1     |
| /speed-setup           | Speed through the setup     | Plays the background part of a story a little faster so the video reaches the point sooner.  | `timeline.split`, `clips.setSpeed`                        | story       | 2     |
| /chapter-beats         | Chapter beats               | A numbered label comes on as each point of a list starts.                                    | `text.add`                                                | whole       | 1     |
| /l-cut                 | Cutaway over the voice      | The creator's clip covers the picture while they keep talking.                               | `overlays.add`                                            | product     | 1     |
| /sound-on-beats        | Sound on the beats          | A soft pop or whoosh under each thing that comes on screen.                                  | `audio.addAt`                                             | whole video | 1     |
| /key-line-captions     | Colour the key line         | Turns the caption cards that hold the key numbers or words to one accent colour.             | `captions.setStyle`                                       | whole video | 1     |
| /loop-ending           | Loop ending                 | Cuts the sign-off so the last line runs straight back into the first on replay.              | `transcript.setWordRangesKept`, `transcript.setPauseKept` | whole video | 1     |

### What the actions cannot do yet

The starting list had a speed ramp and a J-cut. Neither is honest with today's actions, so neither is in the catalog. `editor.clips.setSpeed` sets one rate for a whole clip, so there is no ramp into a reveal; `/speed-setup` splits out the setup and plays it at 1.2 instead. A J-cut needs the next shot's sound to start before its picture, and main-track audio cannot lead its own picture in one plan. Extracting the audio and shifting it would need the IDs the extraction creates, which v1 has no way to name inside the plan. `/l-cut` is the half that works: a cutaway over a voice that keeps going.

Other gaps the techniques work around: no action inserts silence or holds a frame, so `/beat-before-punchline` only trims or restores a pause the take already has. Captions are styled per card, not per word, so `/key-line-captions` colours a whole card. Nothing copies a stretch of the take, so `/open-on-payoff` moves the payoff instead of repeating it at the start. Reordering or speeding up part of a clip takes two messages, because the split clips have no ID until the first plan runs.

### Picking a technique

Techniques are a fifth category, Techniques, in the Styles tab (`TechniqueRow`) and the recipe browser (`TechniqueRecipeDetail`). Every one plays a before and after loop on the stand-in presenter. Clicking a technique, or Use in my video in the browser, opens Chirpy with a drafted line the creator edits and sends: `Use /cut-filler on the whole video.` for a whole-video technique, and a quoted moment for the rest, written by the same `ChirpyDraftLine` the overlays use (`Use /text-hook on my opening line, “Meal prep Sundays are ruining your week” (0:00).`). Picks go through the overlays' pick tracking (`chirpyPicks`, `ChirpyDraftPick`), so a second click unpicks and techniques and overlays can be picked into one message. Unlike overlays, a technique's line is never rewritten by a model.

Chirpy gets a named technique through `context.recipes` like any recipe: `RecipeContext` with no `action` and a `technique` field holding the scope, what to read, steps, rules and the never list. One paragraph of `CHIRPY_SYSTEM` tells it to carry out the steps with the actions they name, keep the rules, and split now and finish in the next message when `plans` is 2.

### Loops

`style-runner/scripts/render-technique-loops.ts` renders each technique's loop at 540 by 675 into `StyleLoops/techniques.<name>.mp4` and rewrites `loops.json`. The composition is `style-runner/src/technique-loop/`. A technique's `demo` is a line from a stand-in take with marks on the words the technique changes (`{cut}`, `[moved to the front]`, `<faster>`, `(cutaway)`, `*punch*`, `!accent!`, `^sound`, `|1.4>0.3|` for a pause before and after, `#Label#` for a chapter); `techniques/demo.ts` parses it. The loop plays the line as recorded, with cut words struck through in red and the take as a strip of word blocks along the bottom, then plays it as the technique leaves it, where the strip is as long as what is left.

## The gallery: recipes

Decided December 3 to 7, 2026, after Kerem pointed at the video-shotcraft gallery. Every look Yapper can make is a recipe: a named look with placeholder content a creator can picture their own material in, browsed in a gallery where every card plays at once, hearted, copied or selected as `/names`, and used by naming it in Chirpy. Changing a recipe is a sentence to Chirpy ("make the cards gold", "my face in the bottom right", "start it when I say the price"), never a control.

**The Mac gallery** (`Views/Styles/Browser/`) is laid out like a shot gallery: a category rail with counts (All looks, Favorites, then a shelf per kind of look), a header with the title, counts and search, and a grid of cards. Each card plays its loop and shows its `/name`, one line on what it is for, Select, Copy (puts `/name` on the clipboard) and a heart; Expand opens it large, where a layout plays on the creator's own video and a block plays its sample, each with Use and Ask Chirpy. Selecting several brings up a floating bar: Copy selected, or Use in Chirpy, which opens Chirpy with `/a /b ` typed. The Styles tab shows the featured layouts and the creator's favorites as small playing cards (a click uses one at the playhead) and opens the gallery with All recipes.

**Shelves** (`RecipeShelf`, from a block's `gallery` field): Talking head, Captions, Text and hooks, Cards and lists, Numbers and data, Product and UI, Scenes (full-screen moments that cover the take, like a cutaway), Transitions and backgrounds, Light and emphasis. Empty shelves stay hidden.

**Talking head is three layouts.** Kerem, December 7: recipes have to differ enough that the list does not fill up with near copies. The gallery and the `/` list offer half and half, the speaker card (the Kallaway look) and face cam (`StyleTemplateCatalog.featuredIDs`). Every other layout stays in `templates.json` so Chirpy can still reach it by id when a creator describes it, but it is not offered by name. For the same reason `/pill-slot` left the gallery for `/pill-swap` and `/word-roll`, and near duplicates among the picks (an avatar word bracket, a filmstrip word relay, a deck deal, a picker carousel, a surface glide, an aurora bloom) were folded into one recipe each or left out.

**No properties panel for style items.** A selected style block shows its name, its `/name`, when it plays, what it shows, and Change with Chirpy (`StyleBlockInspector`); a laid-out stretch shows the same kind of summary (`StyleSpanChatPrompt`). Backdrop, depth, crop, position and keyframe controls stay only on pictures and clips the creator imported. A block's length is set by dragging its edges on the timeline or by saying it.

**Loops** are rendered by `style-runner/scripts/render-loops.ts` (`npm run loops`, or pass ids) at a third of the design frame into `native-macos/Sources/YapperNative/Resources/StyleLoops/` and bundled. Previews never sit still: the stand-in take is `public/style-samples/speaker.mp4`, the stand-in presenter still with a slow handheld-like push (ffmpeg zoompan), and a layout's picture box plays `stand-in-screen.mp4` (a made-up dashboard counting up and drawing its line, from `style-runner/src/SampleScreen.tsx`; the tall dark version is for full-frame layouts so captions stay readable). A layout's loop starts on the plain talking head and cuts to the layout at 0.9 s, because the cut is what shows what the look changes.

**Catalogs.** `native/block-catalog.ts` writes `StyleTemplates/recipes.json`: every gallery recipe with its slots and settings by label. The overlay host's `StyleHost/blocks.json` lists the blocks the editor can draw (`HOSTED_BLOCK_IDS`). `UPDATE_NATIVE_STYLES=1 npx vitest run src/lib/style-library/native src/lib/style-library/native-host` regenerates both and the host page.

**Chirpy** is told every setting of a block named with `/` (colours and sizes included), and `context.hostedBlocks` lists the blocks already on the timeline with what they show and how they look. `editor.styles.placeBlock` puts one on; `editor.styles.setBlock` changes one in place.

### The recipes

Rebuilt as Yapper's own looks (our names, copy, colours and 9:16 composition) from motion techniques studied in video-shotcraft (Apache-2.0); each entry's `rules.ts` credits the card it learned from. Recipes that need the transcript (captions) or the creator's media (line carry, before and after) are in the gallery but cannot be placed until the overlay host hands them that material.

| Shelf                       | Recipes                                                                                                    |
| --------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Captions                    | blur-slide, karaoke                                                                                        |
| Text and hooks              | flying-words, big-first-word, word-roll, pill-swap, ring-words, beat-words (scene), dictation-pill, retype |
| Cards and lists             | card-stack, step-list, flip-reveal, orbit-carousel, hub-map, chip-select, before-after                     |
| Numbers and data            | dial-countdown, live-line, funnel-merge, flyline, gauge, score-slam                                        |
| Product and UI              | cursor-tour (scene), cursor-crowd, toggle-hero, gap-dial, table-to-cards                                   |
| Scenes                      | space-tour, explode-view                                                                                   |
| Transitions and backgrounds | blinds, gradient-shift (scene), line-carry                                                                 |
| Light and emphasis          | trace-circle, marker-underline                                                                             |

## Templates

A template (`templates/template.ts`) is plain JSON: an ordered list of layers, each holding one block, and blocks hold more blocks in their slots.

```json
{
  "id": "half-and-half",
  "layers": [
    {
      "id": "layout",
      "accepts": ["layouts", "splits"],
      "block": {
        "styleId": "splits.half-and-half",
        "slots": {
          "top": {
            "styleId": "overlays.media",
            "content": { "src": "clip.mp4" }
          }
        }
      }
    },
    {
      "id": "overlay",
      "accepts": ["cards", "overlays", "hooks"],
      "block": null
    },
    {
      "id": "captions",
      "accepts": ["captions"],
      "block": { "styleId": "captions.plain-white" }
    }
  ]
}
```

Three ship in `templates/registry.ts`: `talking-head`, `half-and-half` and `speaker-below`. A template is only a starting arrangement. Each layer and each slot is a place with a dotted path (`layout`, `layout.top`, `captions`), and `listPlaces` returns them all.

Captions follow the layout. A split says where its seam is through `captionY`, and the captions in the same template sit there unless someone set their height.

`TemplateView` draws a template on a project's take and words. `StyleBlockView` draws one block and the blocks in its slots, and it is the only place a block becomes pixels.

## Editing

`editTemplate(template, edit)` in `templates/edit-template.ts` takes one of four edits and returns a new template:

| Edit         | What it does                                             | Example                                                                    |
| ------------ | -------------------------------------------------------- | -------------------------------------------------------------------------- |
| `setOptions` | Changes the look of the block at a place                 | `at: "layout"`, `options: { backdrop: "color", backdropColor: "#1E3A8A" }` |
| `setContent` | Changes what the block shows                             | `at: "layout.top"`, `content: { src: "screenshot.png" }`                   |
| `setBlock`   | Swaps the block for another style from an accepted shelf | `at: "layout.top"`, `styleId: "cards.smoked-glass"`                        |
| `clear`      | Empties the place                                        | `at: "overlay"`                                                            |

Swapping a layout keeps what was in its slots when the new layout accepts it, so going from `splits.half-and-half` to `splits.speaker-below` carries the top visual across.

Values are checked the way the scene validator checks them: numbers are clamped, unknown keys are dropped, and each change comes back as a note. A refused edit says why and lists what would have worked: the places that exist, or the styles that place takes. That list is what lets a model correct itself in one more call.

`describeTemplate` returns each place with the block in it, the styles that could go there, and every setting with its value and limits. Controls hidden by `showWhen` are left out, as they would be in an inspector.

`templates/template-tools.ts` runs the same edits on a template held in memory, with no account or storage. The runner and tests use it.

## Saved looks: by hand, Chirpy and a connector

A look is a template a creator saved, with their own changes. It lives in `style_looks` (migration `0043`) as the template's layers, and three callers reach it through one set of operations in `operations/`:

| Caller          | How it gets in                                                                                              | Where                                      |
| --------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| By hand         | `GET /api/styles`, `POST /api/styles/looks`, `PATCH` and `DELETE /api/styles/looks/[id]`                    | `src/app/api/styles/`                      |
| Chirpy          | `studio.styles.save`, `studio.styles.edit`, `studio.styles.delete` in `protocol/actions/studio-styles.json` | `src/lib/chirpy/studio/styles/`            |
| Claude, ChatGPT | Model Context Protocol at `POST /api/mcp`                                                                   | `src/lib/mcp/`, `src/app/api/mcp/route.ts` |

The route body, the Chirpy plan and the connector call are all checked against the same definitions in the action contract, then go to `saveLook`, `editLook` or `deleteLook`, which end in `editTemplate`. Edits apply in order and all or nothing.

The connector has no tool list of its own. `src/lib/mcp/offered-actions.ts` is a filter over the contract, and each offered action becomes a tool with the contract's description and schema, run by the executor a Chirpy turn uses. Today the filter offers `studio.styles.save` and `studio.styles.edit`. Actions that spend credits, post to a platform, set a standing rule or ask the creator to confirm in the app are left out until someone decides how a connector should handle each. Offering the Ideas or Brain actions later is a change to that filter.

Chirpy does not look things up with tools. The server reads the account and puts it in the prompt (`styles/reads.ts`, only when the request is about looks). A connector's model has no such prompt, so the same reader is offered as the read-only tool `studio_styles_context`, with `studio_styles_describe_look` for one look in full.

The connector is off unless `YAPPER_MCP=1`. It accepts a Clerk OAuth access token or the app's session, answers 401 with a pointer to `/.well-known/oauth-protected-resource`, and that route names Clerk as the authorization server. `src/lib/mcp/mcp.test.ts` runs a whole session (handshake, tools, save, edit, refusals, a second account) against PGlite with the real migrations.

A saved variant of one block (`format/style-variant.ts`) is the base id, the base version and only the options that differ. Nothing stores block variants yet. Looks cover the whole arrangement.

## The gallery

`/studio/styles` (`src/components/styles/`) is where a person does this by hand. A list of templates, saved looks and blocks sits beside a live preview and an inspector. Opening an item plays it. The inspector lists the item's parts, and for the selected part shows which block is in it, what it shows and every option as a control. Each control calls `editTemplate` in the browser, the same function the server runs, so the preview shows what a save will store. Saving a template makes a look; saving a look sends the edits made since it was opened.

The preview does not use Remotion. `stage/style-stage.tsx` hands blocks a clock that advances on animation frames and plain `<video>` and `<img>` elements, which is all a block asks of its host. The same stage would run inside a web view in the Mac or iPhone app.

Where a block has no content yet, the preview shows the block's sample content and the field shows it as a hint, so an empty card or picture never looks broken.

The page has no sidebar entry yet. It is reached by its address.

## Blocks do not import a render engine

A component gets time and media from `runtime/style-runtime.tsx`: `useStyleClock()` for the current second, frame rate and size, and `useStyleMedia()` for a `Video` and an `Image` element. Easing and entrances are plain functions in `runtime/`.

Remotion supplies those through one adapter (`style-runner/src/remotion-media.tsx` and `use-remotion-runtime.ts`). Moving to Hyperframes, or to a renderer of our own, means writing that adapter again and leaves every block alone.

## Running it

```bash
cd style-runner && npm install
```

```bash
npm run studio
```

```bash
npm run previews
```

`studio` opens Remotion Studio with one composition per template and per block (also the `style-studio` entry in `.claude/launch.json`). A block shows its options as live controls. A template shows its JSON, which can be edited in place. Studio shows a "cannot update default props" notice when a control changes, because it tries to write the value back into `Root.tsx`. The preview still updates and nothing is written.

`previews` renders a still of every template and block into `public/style-previews/` for the gallery list. To render an edited template, pass it with `--props`:

```bash
npx remotion still template-half-and-half out.jpg --props=edited-template.json
```

Every preview is drawn on a stand-in made for the library: a generated still of a presenter who does not exist (`public/style-samples/speaker.jpg`, made through Surplus's image endpoint), a drawn dashboard in SVG and a made-up line (`samples/`). No creator's footage is used.

## Adding a block

Copy the closest folder in `entries/`. Write the options with the reference's measured values as defaults, the content, the components, and the rules with the reason for each decision. Add the definition to `registry.ts`. `registry.test.ts` then checks the id, the defaults, the `showWhen` wiring, the preview slots and the copy. Render it, look at the first frame, the last frame and the middle, and compare against the reference before calling it done.

## Render engine

The Mac editor draws with AVFoundation, Core Animation and its own Core Image compositor. The web app has no video renderer. Neither Remotion nor Hyperframes was a dependency before this.

The library uses Remotion 4.0.545 as its first renderer, kept inside `style-runner/` so the web app's own dependencies are unchanged.

|                             | Remotion                                                                                                                                    | Hyperframes                                                 |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Licence                     | Source-available Remotion License                                                                                                           | Apache 2.0                                                  |
| Cost for Yapper today       | Free. The free licence covers companies of up to 3 people, including a commercial product and automated renders                             | Free                                                        |
| Cost past 3 people          | $0.01 per render with a $100 a month minimum (Automators). $25 a seat a month for hand-made videos (Creators). Enterprise from $500 a month | Free. HeyGen's hosted cloud renders are billed in credits   |
| Authoring                   | React components with props                                                                                                                 | HTML with data attributes and typed variables               |
| Age                         | Version 4.0.545. The player has been on npm since 2021                                                                                      | 0.9.83, first published March 2026                          |
| Preview in a web page       | `@remotion/player`, props change live                                                                                                       | `<hyperframes-player>`, no documented way to pass variables |
| Final render in the browser | Yes, stable since 4.0.491                                                                                                                   | Not documented. Needs Node, Chrome and FFmpeg               |

Remotion fits because the styles are React, the reference they come from is Remotion, and the player gives the gallery its live preview. Two things to know before leaning on it harder. Its licence does not allow users to upload their own Remotion code to be rendered on our service, so user-made styles have to stay option sets on our components unless the engine changes. And from Remotion 5.0 a company on the paid automated plan must set a licence key and send render telemetry.

Hyperframes is the natural second renderer, and its variable declarations (`id`, `type`, `label`, `default`) map onto the option specs here almost one to one.

Sources, read November 22, 2026: [Remotion licence](https://www.remotion.dev/docs/license), [pricing](https://www.remotion.dev/docs/license/pricing), [licence FAQ](https://www.remotion.dev/docs/license/faq), [telemetry](https://www.remotion.dev/docs/telemetry), [LICENSE.md](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md), [client-side rendering](https://www.remotion.dev/docs/client-side-rendering); [Hyperframes repository and licence](https://github.com/heygen-com/hyperframes), [FAQ](https://hyperframes.heygen.com/faq), [variables](https://hyperframes.heygen.com/concepts/variables.md), [rendering](https://hyperframes.heygen.com/guides/rendering.md), [player](https://hyperframes.heygen.com/packages/player.md), [comparison with Remotion](https://hyperframes.heygen.com/guides/hyperframes-vs-remotion). The remotion.pro pricing page redirected to a dashboard and was not read.

## In the Mac editor

Decided November 25, 2026: a template reaches the Mac editor as the editor's own project values, compiled from the React entries. The entries stay the design source and keep drawing the gallery. `src/lib/style-library/native/` turns each template into a plan the editor already knows how to store and draw, and writes the plans to `native-macos/Sources/YapperNative/Resources/StyleTemplates/templates.json`, which ships inside the app. `native-catalog.test.ts` fails when that file is out of date; `UPDATE_NATIVE_STYLES=1 npx vitest run src/lib/style-library/native` rewrites it.

| Template part                         | Becomes in the editor                                                                                                                                                                  |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `splits.half-and-half`                | A layout span: the take in a box over the bottom half, cropped to fill, and an empty picture box above it                                                                              |
| `overlays.media` in the top slot      | An ordinary overlay that the span keeps on its picture box, cropped the way the box says                                                                                               |
| The shared backdrop options           | The project backdrop: the lit stage is the navy glow preset (the Midnight gradient for a box layout's own background), the dotted grid is the Grid preset, a flat colour is the colour |
| `captions.plain-white`                | The project caption style and words per card, in the same fields `editor.captions.setStyle` takes                                                                                      |
| Drawn graphics (cards, the seam line) | Overlay scene JSON (`docs/overlay-scene-format.md`). Not compiled yet                                                                                                                  |

Why not overlay scene JSON for everything, which was the first lean: a scene draws shapes, text and pictures inside one overlay's box. A layout moves where the camera itself is drawn, which no overlay can do. Captions are timed to words and already have their own style system. The picture in a split is the creator's own clip or screenshot, and a scene's pictures are limited to `brand.logo` and generated `image:<key>`, with no video. So scene JSON stays the target for drawn graphics only.

Why not rewrite each block in Swift: two copies of every design drift apart, and a marketplace item written by someone outside could never be rewritten by us for every release. Compiling keeps one source, and the editor gains a new primitive only when a block needs something it cannot do yet. The layout box is the first.

Checked before deciding: the player and the export both draw the main track through the same composition instructions and `StudioVideoCompositor`, so placing the take in its box in one place reaches both. `LayoutBoxTests` and `StyleTemplateActionTests` render layouts through the player's composition and through a real export and check the pixels. A project with a layout always uses the editor's own compositor, because AVFoundation's cannot clip a layer after placing it.

### Layouts are boxes

Reworked November 30, 2026. The first version (November 25 to 29) gave each template its own settings: a seam, a margin around the top picture, a card's headroom, one top slot. Kerem tried tailoring a split with those and pointed out the problem: every look needs its own knobs, the panel fills up, and still nothing outside the knobs can be done, such as "make my face cam bigger and centred at the start". When he asked Claude for the Kallaway layout by hand, Claude had no such limit, because it was placing boxes on a canvas. The editor now works the same way.

A layout span (`LayoutSpan`) is a stretch of the take with a take box, any number of other boxes (`LayoutLayer`), and a background. Every box is a `LayoutBox`: where it sits as fractions of the frame, fill (crop to cover) or fit (show it whole), zoom, the point kept in view, and corner rounding. A picture box holds an overlay, a flat colour, or nothing yet, and can sit behind the take or in front of it. `LayoutPlacement.place` works out where a picture of any shape lands in a box and which part of it shows, and both the take and every picture are placed with it, so "show the whole chart" and "show all of me" are the same property. A split, a speaker card, a face cam over a screen recording and a podcast clip with the take in two places are all values of this, not separate features.

Templates are a small starting set that fills those values in, and the gallery is for browsing what is possible. After a template, or with none, any box can be changed. `editor.layout.create` gives any words a layout of their own, starting from the take filling the frame. `editor.layout.setTake` moves, resizes and reframes the take. `editor.layout.addLayer`, `setLayer` and `removeLayer` change the other boxes. `editor.styles.setBackground`, `setTiming` and `remove` act on the stretch as a whole, and `editor.styles.apply` and `offer` lay a template down. Chirpy's context lists each stretch with its take, its boxes and what they hold, in the same units, so a request in words maps onto these. Everything else a template sets is an ordinary project value with an action it already had, so "make the captions yellow" after a template is `editor.captions.setStyle`. Applying a template is one undo step.

Reworked again later on November 30, after Kerem said the tab still looked terrible. The gallery is one line of cards that scrolls sideways, each card the video's own shape and drawn on the take, with a pale block and a picture mark wherever a picture box waits to be filled. Before that the cards were 76 points wide and three of the four looked the same, because an empty box drew nothing. Under the gallery, the layout on screen lists what is in it as rows with a small picture each; an empty box says so and has an Add clip button (called Add picture until the same day, when Kerem pointed out a box takes video too) that opens the project's media and a file chooser. Fill or whole, zoom, corners, what a box holds and the timing are folded away until asked for, and the background stays open because it is picked by eye. On the preview an empty box says "Drop a clip or picture here".

The starter set grew from four to eight. The four new ones are the existing blocks with different options, so they needed no new drawing code: Big picture (`splits.half-and-half` with the seam at 65%), Banner (the seam at a third, captions kept low), Picture card (the top picture inset as a card) and Small speaker (`splits.speaker-below` with a 60% speaker card under a tall picture).

The Styles tab shows the stretch under the playhead, or the one last picked on the timeline: a list of its boxes, then the same five controls for whichever box is picked (fill or whole, zoom, left to right, top to bottom, corners), what a picture box holds and whether it sits behind you, the background, and the timing. On the preview, while paused, every box has a faint outline; clicking one picks it, dragging moves it, and dragging a corner of the picked one resizes it. The box handles sit under the captions and text, which keep their clicks. A picture or clip dropped on a box, from Finder or the Media tab, fills it. A picture in a box picked on the timeline and moved by its own handles moves its box.

On the timeline, every laid-out stretch is one block that sits on the take it styles. The block has a head right above the clip, with the style's name and a chip for each thing the style puts on screen: you, every box with what it holds, and the style's own background when it has one. An empty box is a dashed "Add clip" chip, and pressing it opens the same picker as the Styles tab. Under the head, the stretch of the take the style covers is tinted and outlined, so the head and that part of the clip read as one thing. A stretch built from nothing, by Chirpy or by hand, is named "Custom style".

A clip in one of a style's boxes is stored as an overlay, because that is what the compositor draws, but it is on no overlay lane. Its chip in the block is the only place it shows on the timeline. For one day it also had a cell on a lane, and Kerem chose to drop that so a style lives in one place. The overlay carries `inLayout`, its `lane` reads as `OverlayTracks.none` (-1), and every lane helper works from `lane`, so counting lanes, finding a free one, dropping onto one, hiding one and deleting one all skip it with no change at the call sites. It draws under every lane, so a cutaway laid over a styled stretch covers the style's clip. `fitLayerOverlays` sets the mark, and `markLayoutOverlays` sets it for projects saved earlier when they are opened (called from `PackagedMediaLayout.relocated`, which every open goes through). An edit that slides or trims such an overlay from Chirpy or a connector retimes the whole style, because the clip's timing is the style's timing.

The Styles tab has no scope switch. Until November 30 it had "Whole video / This sentence / This layout" above the cards, and Kerem found it confusing, most of all with a style already picked. A click on a card now changes the style the pane is showing. With none showing, the look starts at the playhead and runs to the next style or the end of the video (`EditorProject.openStyleStretch`), and its block's edges on the timeline set the rest. With the playhead at the start of an unstyled video that is the whole video. Less than a second from the end of the free stretch, the look takes the whole free stretch. Changing a look keeps the clips that were in its boxes (`layoutMedia(replacedBy:)` and `carryLayoutMedia`), first clip into the first empty box; before, the swap threw them away.

"Browse all" in the Styles tab's header opens every look over the whole editor (`Views/Styles/Browser/`, #390, after Kerem asked for previews he could look at properly, the way reactbits.dev shows its components). Shelves down the left, a search, a grid of cards drawn on the creator's own video that play the look under the pointer, and the picked look large on the right. The previews are built from a copy of the project the way the editor's preview is, and the caption card on screen is drawn over them in the look's caption style, because the editor's canvas draws captions rather than the composition.

The picked look's switches sit under its preview and change the preview as they are set: Face cam's corner (four small frames, one per corner) and shape, the camera side of a split, a card's break-out, and the background. They come from the React entries' options. `native/compile-choices.ts` offers an option when it has a handful of values (an enum or a boolean, never a length), the template does not set it itself (Face bubble's circle is what makes it Face bubble), and it changes what the editor draws. A value the editor would draw as something else is left out, such as the blurred take on a card layout, which comes out flat. The catalog then carries the look compiled for every combination (`variants`, 48 at most), so the Mac editor never works out a layout itself. `editor.styles.apply` takes them as `settings`, Chirpy can set them the same way, and the stretch remembers what was changed (`LayoutSpan.templateSettings`) so the browser opens on it. Lengths, zoom and focus are left to dragging the boxes once the look is on.

Clicking the head picks the stretch, brings the playhead onto it and opens the Styles tab on its settings. The pick lets go when the playhead leaves the stretch (`followLayoutPick`), so the tab and a click on a look are always about what the playhead is on. Until the scope switch went, a picked stretch stayed up while the playhead sat on a full-frame moment; with no switch that made a clicked look change a stretch that was not on screen. Dragging a block's edge past a resting playhead keeps the block picked. Dragging an end changes when the stretch starts or stops and dragging the middle moves it. With a transcript the ends land on words (a start where a word begins, an end where one finishes), and Option drags freely, as it does for every other cell. Dragging over a neighbour cuts the neighbour back. Delete removes the picked block when nothing else is selected and Escape lets go of it. Right-clicking the head swaps its template, sets a backdrop preset, or gives the frame back. When another clip sits in the middle of a stretch the stretch shows as two blocks, with the start handle on the first and the end handle on the last.

Captions spoken inside a stretch sit just under the top of the take's box, unless the take starts at the top of the frame, when they stay where the project has them. A span saved before November 30 is read into a take box and one layer (`LayoutSpan+Decoding.swift`), so older projects open looking the same.

What the editor leaves out today: a video as a background, boxes moving between one layout and the next (each layout cuts in), a line drawn between boxes, and the caption weight (the editor's caption font has one weight). Moving the take does not move the other boxes; Chirpy or a drag moves each.

The connector at `/api/mcp` cannot reach any of this. It runs server actions, and editor actions run inside the Mac app on the open project. Letting Claude or ChatGPT edit an open project needs an MCP server in the Mac app over `AppActionRegistry`, which is not built.

### Marketplace items: React rendered to alpha video

Kerem widened the scope on November 25, 2026: not only a style marketplace but marketplaces for overlays, sound effects and music, with whole edits like the Ep. 15 shiplog made by talking to Chirpy or to Claude or ChatGPT over a connector. Items that outside people submit have to be code, and the library's entries already are React with typed options. That changes the answer for overlays, though not for the parts that touch the camera.

|                                                                                   | Overlay scene JSON                                                                               | Rewritten in Swift            | React, live preview, alpha video on export                                                                        |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ----------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Who can write an item                                                             | Us, or a model inside the format's node list                                                     | Only us, one item at a time   | Anyone who can write a React component against `useStyleClock` and the option specs                               |
| Ep. 15 cards (counting numbers, a comparison that relabels, chips, a rail of ads) | Counters and simple cards fit. A rail of real videos and a card that rebuilds its columns do not | Possible, slow to build       | Already written as React in the Ep. 15 code                                                                       |
| Edited later by hand, Chirpy or a connector                                       | Yes, the scene is data                                                                           | Yes, options are data         | Yes, as long as the project stores the item id, version and options and treats the rendered video as a cache      |
| Preview matches export                                                            | Same Core Animation renderer for both                                                            | Same Swift code for both      | Same WebKit engine for both, a better match than the editor's SwiftUI preview against Core Animation export today |
| Cost                                                                              | None at export                                                                                   | None at export                | A render per changed overlay at export, frame by frame in an offscreen web view                                   |
| Risk                                                                              | Limits what can be drawn                                                                         | Never scales past first-party | Running outside code, which needs a sandboxed web view with no network and reviewed submissions                   |

Decision: overlays in the library and the marketplace are React items. The Mac editor previews each one in a transparent web view laid over the player and driven by the player's clock. On export it steps the same clock frame by frame, captures the web view with its alpha, writes a short ProRes 4444 or HEVC-with-alpha file, and composites that as an overlay in `StudioVideoCompositor`, which already composites video overlays and already puts an overlay behind the speaker with the person matte. The project keeps the item, its version, its options and its timing anchored to words, so changing a number reruns the render instead of editing pixels. Renders are cached by those values.

What stays native, because it is not a picture laid on top: the layout (the camera region moves the take itself), captions (timed to words, with their own style system and actions), the grade (a LUT on the main track, which the editor's filter path would need to learn), the person matte, and sound. A sound effect or music marketplace is audio files with metadata on the editor's existing audio layers, not code. Overlay scene JSON stays the format Chirpy designs new graphics in; it can later be drawn by the same web view host so that every overlay shares one renderer.

Remotion is not part of this. Blocks reach time and media through `runtime/style-runtime.tsx`, so the web view host supplies its own clock and media, and Remotion's rule against rendering user-submitted Remotion code on our service does not come up.

### The overlay host

First slice built December 3, 2026. A block from the library with `layer: "overlay"` sits on the timeline as an ordinary overlay whose media has the kind `hostedBlock`. That media holds a `HostedBlockRecord`: the block's id, version, the options that differ from its defaults, and its content. No pixels are stored. Its file is the record written into the package under `generated/<mediaID>/`, the way generated scenes are kept, so it travels with the package and is never reported offline. The overlay covers the whole frame, draws without a card, and never takes the backdrop new cutaways inherit, which would cover the take.

The page that draws blocks is `src/lib/style-library/native-host/`, bundled by esbuild into one HTML file with its script inline (`Resources/StyleHost/style-host.html`), beside `blocks.json`, the list of hosted blocks with their fields that the editor validates against. `native-host.test.ts` fails when either file is stale; `UPDATE_NATIVE_STYLES=1 npx vitest run src/lib/style-library/native-host` rewrites both. The page provides `StyleRuntimeProvider` with a clock the editor sets and media elements that never play by themselves, and draws each block through `StyleBlockView`, the same path as the gallery. The editor calls `yapperStyleHost.render(frame)` with the blocks on screen and each one's time, and the call returns once React has committed the frame.

The page gets no network. The script is inline, a content security policy in the page allows only inline script and style and `data:` pictures, a content rule list blocks every URL with a scheme, navigation away from the page is cancelled, and the data store is not persistent.

In the preview, `HostedBlockCanvasPreview` puts a transparent `WKWebView` in the overlay's box on the canvas and sends it a frame whenever the player's clock moves, as `SceneCanvasPreview` does for scenes. On export, `HostedBlockExport.prepared` runs before the source snapshot: for each visible block it steps the same page frame by frame at 30 fps in an off-screen window (`StyleHostCapture`), reads each frame back with its alpha, and writes an HEVC movie with alpha (`AlphaMovieWriter`; ProRes 4444 was about 250 MB for a full-size card stack, HEVC about 2 MB). The overlay is pointed at that movie, the project then needs the editor's own compositor, and `StudioVideoCompositor` lays it over the take like any video overlay. Movies are cached in the user's caches folder by the block, version, options, content, size, frame rate, length and a fingerprint of the page (`HostedBlockRenderKey`), so an unchanged block renders once. The cache is pruned at launch and after every export (`HostedBlockCachePruning`): a render unused for 14 days goes, then the least recently used past 2 GB. The poster sync's background render is the master that gets posted, so it keeps its blocks and renders them like any export.

`StyleBlockPreview(styleID:options:content:)` plays any hosted block on a loop away from the timeline, through the same web view, for cards in the style browser and the `/` list. `RecipeEntry.isPlaceable` says whether the editor can put a look on a project.

`editor.styles.placeBlock` places one. It takes the block's id (or the short form after `/`), where it starts and ends as phrase anchors, and content and options as field and value pairs sent as text. Values are checked against `blocks.json`: a choice by value or label, a switch as on or off, a number clamped to its range, a colour as hex, and text to its length. An unknown block, field or value is refused with the ones that would work. Content left out entirely draws the block's sample, so a placed block never shows nothing. Chirpy sends none only when the creator asks for the look exactly as shown (above). A field left empty beside written ones draws empty, and the inspector shows it that way too. With no `until`, the block runs to the end of the sentence `at` falls in, and at least its own length.

`HostedBlockTests` places both blocks through the action, checks the refusals, the `/` list and what Chirpy is told, captures a frame off screen and checks its alpha, and exports a project with both blocks over a green take: the cards cover the take where the stack sits, the take shows untouched above it, and the flying-words scrim darkens it without covering it.

Not done yet. Inter is not bundled, so the page draws with the system font. The block is drawn at the 1080 x 1920 design frame, so on a project that is not 9:16 it is scaled to the width and may run off the frame. Blocks are timed in timeline seconds, not anchored to words, so a cut before one does not carry it along. A block cannot be edited after it is placed except by deleting it and placing it again; there is no `editor.styles.editBlock` and no inspector. Each block on screen has its own web view, which loads the 250 KB page when the block comes on screen. Blocks that need media or the transcript (blur-slide, `overlays.media`) are not hosted, because the page cannot load project files yet. The export renders blocks before it reports progress, so a long block shows no progress while it renders.

### An edit is a timeline of beats

Ep. 15 is not one template. It has six split windows that come and go, a backdrop that alternates between the blurred take and the dotted grid from one split to the next, captions that jump to the seam only while a split is on, and floating cards on the full frame in between. Its speaker in a split is the take scaled to 82% with 48 px corners, which is the `speaker-below` shape, not half-and-half.

So the project needs layouts as spans on the timeline, each with its own camera region, fit (cover, or scaled with corners) and backdrop, and overlay items placed at words. `cameraRegion` on the project today is the single-span case of that, and moves into the first span when spans exist. A template then becomes a starting storyboard: a set of spans and items placed against a transcript, which Chirpy or a connector can lay down and then edit beat by beat.

## Not built yet

Spans can only be made from the Styles tab or Chirpy. Drawing a new one straight onto the timeline, and dragging a block onto another take, are not built. A style's clips cannot be timed apart from the style. Dropping a file on the block does nothing; drops go to the box on the preview.

Not verified: the connector against a real Claude or ChatGPT client, and Clerk's OAuth sign-in for it. Turning it on needs dynamic client registration enabled in the Clerk dashboard, `YAPPER_MCP=1`, and migration `0043` applied. The `/api/styles` routes and Chirpy's planner have not been run against a live database or a live model either, and Chirpy has no eval cases for looks.

Also not built: putting a look on a video, picking your own take or media in the gallery (it takes a pasted link today), a sidebar entry for the gallery, a preview a connector could show, and a limit on which media URLs a look may point at (needed before anything renders on a server). Inter is fetched from Google Fonts by the runner, and the Mac editor has system fonts only.
