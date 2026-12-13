# Yapper (ypr.app) keyword research — US, December 2026

Refresh of the [October 2026 research](keyword-research-2026-10.md), pulled 2026-12-13 (Pacific). Every keyword in the October dataset was re-measured: Google Ads search volume (DataForSEO `keywords_data/google_ads/search_volume`, US, English), DataForSEO bulk keyword difficulty, and DataForSEO ranked keywords for ypr.app. Search Console windows: last 28 days 2026-11-13 to 2026-12-11, previous 28 days 2026-10-16 to 2026-11-12, last 90 days 2026-09-13 to 2026-12-11 (`dataState: all`; the last two days are provisional). Read it together with the [topical authority plan](topical-authority-plan-2026-11.md), which sets the publishing order, and the [creator research](research/creator-yapping-best-practices-2026-11.md).

- **Dataset:** [`keywords-2026-12.json`](./keywords-2026-12.json): 1,615 keywords in the October schema plus `volPrev` (October volume) and `added`. 32 keywords were added on 2026-12-13 (inspiration, swipe file, transcript, hooks and framework terms).
- **Published posts and their keywords:** [blog-post-log.md](blog-post-log.md). The `covered` field names the post that targets a keyword.
- **Topic split:** speech-practice topics belong to speakingpractice.ai. Yapper covers creator work: ideas, inspiration-to-script, scripting, teleprompter, editing, captions and cross-posting.

## What changed since October

- **Volumes:** 652 re-measured keywords moved (321 up, 331 down). Notable: "teleprompter" 40,500 → 49,500; the how-to-write-a-video-script family 2,900 → 3,600; "teleprompter mac" 170 → 1,300; "cross post" 1,000 → 1,900; "content ideas" family regrouped to 1,000. Several YouTube-script and transcript-extractor variants collapsed to 40 after Google regrouped them, so compare intents rather than single rows.
- **Positions:** DataForSEO sees ypr.app for 19 keywords in this dataset (194 ranked keywords for the domain in total). Search Console shows 1,334 queries with impressions in 28 days, so DataForSEO positions are a floor.
- **Clicks are still mostly legacy speech-topic posts.** `/blog/1-minute-speech-topics`, `/blog/good-speech-topics` and `/blog/speech-topic-ideas-for-practice` carry more than half of non-brand clicks. Studio posts are gaining impressions (`/blog/how-to-memorize-a-script` 910, `/blog/what-is-a-teleprompter` 1,068, `/blog/tiktok-script` 735, `/blog/talking-head-video` 512 in 28 days) but few clicks yet.
- **Brand demand is visible again:** "yapper" 1,198 impressions at 8.5 and "yapper website" 783 at 7.0, both with near-zero CTR. The homepage ranks but is not the result people pick for the bare brand term.

## How to use this when writing content

1. Follow the publishing order in the [topical authority plan](topical-authority-plan-2026-11.md#10-publishing-order-12-weeks); use this file to pick the primary keyword and variants for that week's piece.
2. Prefer high-fit keywords with KD ≤ 30. Variants with the same volume and CPC are one Google Ads group; do not add them up.
3. Skip the "Transcript extraction (wrong intent)" cluster: "youtube transcript" (110,000), "video to script" (3,600 / 27) and "youtube to script" (590 / 18) are transcription-tool SERPs (checked live 2026-12-13).
4. Never call Yapper Mac-only or desktop-only, and do not claim features the plan marks as not shipped.
5. After publishing, add a row to the blog post log and set `covered` on the keywords here.

## Field reference

Same fields as October (`kw`, `cluster`, `fit`, `vol`, `kd`, `kdEst`, `cpc`, `intent`, `trend`, `question`, `variantGroup`, `pos`, `url`, `gscImpr90`, `opp`, `covered`; see the [October field reference](keyword-research-2026-10.md#field-reference)), with these changes: `vol`, `kd`, `cpc` and `opp` re-measured on 2026-12-13; `pos` / `url` from DataForSEO ranked keywords on 2026-12-13; `gscImpr90` from Search Console, 2026-09-13 to 2026-12-11; `volPrev` is the October volume; `trend` is carried from October; `added` marks keywords added after October.

## Search Console context (sc-domain:ypr.app)

Totals use page rows without `#fragment` URLs, which Search Console reports separately for sitelinks.

| Window                           | Clicks | Impressions | Avg position |   CTR |
| -------------------------------- | -----: | ----------: | -----------: | ----: |
| Last 28 days (Nov 13–Dec 11)     |    223 |      24,735 |         12.6 | 0.90% |
| Previous 28 days (Oct 16–Nov 12) |    149 |      11,134 |         11.9 | 1.34% |
| Last 90 days (Sep 13–Dec 11)     |    579 |      46,199 |         11.6 | 1.25% |

### Pages (28 days, top 20 by impressions)

| Page                                           | Clicks | Impressions | Position | Prev 28d clicks / impr |
| ---------------------------------------------- | -----: | ----------: | -------: | ---------------------- |
| `/blog/1-minute-speech-topics`                 |     71 |       4,866 |      8.9 | 70 / 4,227             |
| `/blog/good-speech-topics`                     |     31 |       3,656 |     13.9 | 5 / 695                |
| `/`                                            |     20 |       3,491 |      8.3 | 10 / 1,073             |
| `/blog/speech-topic-ideas-for-practice`        |     25 |       1,289 |     10.0 | 7 / 597                |
| `/blog/what-is-a-teleprompter`                 |      3 |       1,068 |     22.6 | 0 / 362                |
| `/blog/how-to-memorize-a-script`               |      1 |         910 |      7.4 | 0 / 183                |
| `/blog/best-teleprompter-apps`                 |      1 |         755 |     25.1 | 0 / 0                  |
| `/blog/tiktok-script`                          |      6 |         735 |     10.0 | 0 / 0                  |
| `/blog/how-to-start-a-speech`                  |      1 |         706 |     36.3 | 1 / 186                |
| `/blog/topics-to-talk-about-speaking-practice` |     18 |         653 |      9.1 | 3 / 238                |
| `/terms`                                       |      4 |         646 |      4.3 | 20 / 875               |
| `/blog/filler-words-examples`                  |      0 |         566 |     23.9 | 0 / 206                |
| `/blog/random-topic-generator`                 |     11 |         525 |     16.6 | 12 / 472               |
| `/blog/talking-head-video`                     |      0 |         512 |     11.6 | 0 / 0                  |
| `/blog/table-topics-questions`                 |      2 |         467 |     17.0 | 0 / 78                 |
| `/about`                                       |      2 |         422 |      7.4 | 0 / 0                  |
| `/blog/random-topic-generator-with-timer`      |      3 |         316 |     27.4 | 4 / 147                |
| `/pricing`                                     |      1 |         303 |      4.9 | 1 / 211                |
| `/blog/presentation-practice`                  |      2 |         251 |      7.9 | 1 / 118                |
| `/features/ai-script-writer`                   |      4 |         229 |      8.5 | 1 / 90                 |

### Striking distance (28 days, positions 5–20, ≥ 30 impressions, non-brand)

| Query                                         | Page                                    | Clicks | Impressions | Position |
| --------------------------------------------- | --------------------------------------- | -----: | ----------: | -------: |
| random topics to talk about for 1 minute      | `/blog/1-minute-speech-topics`          |      1 |         194 |      9.6 |
| good speech topics                            | `/blog/good-speech-topics`              |      0 |         154 |     11.4 |
| speaking on a random topic for 1 minute       | `/blog/1-minute-speech-topics`          |      2 |         146 |      6.9 |
| speak on a random topic for 1 minute          | `/blog/1-minute-speech-topics`          |      0 |          99 |      9.4 |
| impromptu table topics questions              | `/blog/table-topics-questions`          |      0 |          81 |      9.4 |
| what is a talking head video                  | `/blog/talking-head-video`              |      0 |          62 |     12.4 |
| random topic to talk about for 1 minute       | `/blog/1-minute-speech-topics`          |      0 |          50 |      9.7 |
| talking head video                            | `/blog/talking-head-video`              |      0 |          50 |     16.4 |
| the easiest speeches to mimic in an oral task | `/blog/good-speech-topics`              |      0 |          50 |      8.5 |
| talk about random topic for 1 minute          | `/blog/1-minute-speech-topics`          |      2 |          46 |      8.6 |
| what are filler words                         | `/blog/filler-words-examples`           |      0 |          45 |     11.5 |
| random topic generator off the cuff           | `/blog/random-topic-generator`          |      0 |          41 |      8.6 |
| random topic for speaking                     | `/blog/1-minute-speech-topics`          |      2 |          37 |      9.2 |
| one minute speech topics                      | `/blog/1-minute-speech-topics`          |      0 |          36 |      8.2 |
| random topic for speaking                     | `/blog/speech-topic-ideas-for-practice` |      1 |          35 |      9.5 |
| good speech ideas                             | `/blog/good-speech-topics`              |      0 |          35 |     13.9 |
| public speaking topics                        | `/blog/good-speech-topics`              |      0 |          35 |     12.0 |
| 1 minute speech topics                        | `/blog/1-minute-speech-topics`          |      0 |          33 |      9.8 |
| give me a random topic to speak               | `/blog/1-minute-speech-topics`          |      0 |          33 |     10.0 |
| what is talking head video                    | `/blog/talking-head-video`              |      0 |          33 |     11.4 |

### High impressions, low CTR (28 days, ≥ 50 impressions, CTR < 1%)

| Query                                                        | Clicks | Impressions | Position |
| ------------------------------------------------------------ | -----: | ----------: | -------: |
| yapper                                                       |      0 |        1198 |      8.5 |
| yapper website                                               |      1 |         783 |      7.0 |
| random topics to talk about for 1 minute                     |      1 |         199 |      9.5 |
| teleprompter                                                 |      0 |         164 |     23.3 |
| filler words                                                 |      0 |         154 |     29.9 |
| good speech topics                                           |      0 |         154 |     11.4 |
| yapper.website                                               |      0 |         119 |      9.2 |
| speech topics                                                |      1 |         118 |     20.5 |
| impromptu table topics                                       |      0 |         100 |     21.2 |
| speak on a random topic for 1 minute                         |      0 |         100 |     10.3 |
| teleprompters                                                |      0 |          94 |     50.1 |
| does yapper publish terms of service?                        |      0 |          84 |      2.2 |
| impromptu table topics questions                             |      0 |          81 |      9.4 |
| teleprompter app                                             |      0 |          80 |     36.4 |
| how does yapper handle customer billing and refund concerns? |      0 |          67 |      2.4 |
| are yapper's subscription prices publicly available?         |      0 |          65 |      2.6 |
| is the company operating yapper publicly identified?         |      0 |          64 |      2.6 |
| what is a talking head video                                 |      0 |          62 |     12.4 |
| yapper ai                                                    |      0 |          55 |     16.5 |
| how do yapper's subscription plans and credits work?         |      0 |          53 |      2.2 |

Notes: the brand rows ("yapper", "yapper website", "yapper.website") are the largest CTR gap and a homepage title question for Can, not a blog topic. The "does yapper publish terms of service?" family ranks `/terms` at 2–3 and looks like AI-assistant or agent traffic, not people. "teleprompter" (164 at 23.3) and "what is a teleprompter" sit on `/blog/what-is-a-teleprompter`, whose title is on hold for Can's look per the plan.

### Ranked queries with no dedicated page

- "impromptu table topics" / "impromptu table topics questions" (100 and 81 impressions at 9–21): speech-practice intent, owned by speakingpractice.ai under the topic split. No Yapper page.
- "the easiest speeches to mimic in an oral task" (51 at 8.5): legacy speech intent; no Yapper page.
- "what is a textprompter" (23 at 69): a misspelling of teleprompter; covered by the teleprompter post.
- No studio-intent query with real impressions lacks a page; the studio gap is ranking depth, which the 12-week plan addresses.

## Cluster summary (December volumes, variants deduplicated)

| Cluster                                                | Keywords | Dedup volume | Median KD | Covered keywords |
| ------------------------------------------------------ | -------: | -----------: | --------: | ---------------: |
| Transcript extraction (wrong intent)                   |       23 |      135,160 |        33 |                0 |
| Teleprompter                                           |      371 |      129,780 |        25 |               18 |
| Faceless content                                       |       19 |       37,590 |        18 |                0 |
| Video scripts & templates                              |      298 |       31,790 |         7 |               64 |
| Captions & subtitles                                   |      197 |       21,920 |        13 |                0 |
| Content calendar & planning                            |      183 |       20,610 |        28 |                0 |
| Content ideas                                          |      117 |       17,600 |         0 |                6 |
| Speech topics & random topic generator (SP.ai overlap) |      121 |       16,560 |         0 |                0 |
| Silence & filler removal / text-based editing          |        7 |        6,720 |         2 |                0 |
| AI script writer & generators                          |       45 |        6,240 |         9 |                4 |
| Hooks                                                  |       35 |        5,780 |         1 |                0 |
| Short-form video (general)                             |       78 |        4,850 |        17 |                0 |
| Cross-posting & scheduling                             |       50 |        4,620 |         5 |                0 |
| Competitor alternatives                                |       19 |        4,310 |         0 |                0 |
| Talking to camera & on-camera confidence               |       52 |        2,350 |         0 |               26 |

## Top 30 content quick wins (high fit, KD ≤ 30, volume ≥ 100, not covered, variants deduped)

| Keyword                          | Cluster                                  | Volume |  KD | Oct volume | GSC impr 90d | Plan week                  |
| -------------------------------- | ---------------------------------------- | -----: | --: | ---------: | -----------: | -------------------------- |
| autocue teleprompter             | Teleprompter                             | 49,500 |  30 |     40,500 |            – | 4 (title pass, on hold)    |
| how to make a script for a video | Video scripts & templates                |  3,600 |  10 |      2,900 |            – | 5, 9, 10 (framework pages) |
| video ideas                      | Content ideas                            |  3,600 |  12 |          – |            – | 7                          |
| hook ideas                       | Hooks                                    |  3,600 |  14 |      3,600 |            – | 6                          |
| video script                     | Video scripts & templates                |  3,600 |  27 |      3,600 |            8 | 5, 9, 10 (framework pages) |
| teleprompter glass               | Teleprompter                             |  1,900 |   0 |      1,600 |            – | 4 (title pass, on hold)    |
| elgato teleprompter              | Teleprompter                             |  1,900 |   4 |      2,400 |            – | 4 (title pass, on hold)    |
| script writing video             | Video scripts & templates                |  1,900 |  15 |      1,600 |            – | 5, 9, 10 (framework pages) |
| script for youtube               | Video scripts & templates                |  1,900 |  17 |      1,900 |            – | 5, 9, 10 (framework pages) |
| video script writer              | AI script writer & generators            |  1,900 |  17 |      1,600 |            – | feature page               |
| tutorial video script            | Video scripts & templates                |  1,600 |   3 |      1,300 |            – | 5, 9, 10 (framework pages) |
| cross post                       | Cross-posting & scheduling               |  1,900 |  21 |      1,000 |            – | later                      |
| youtube captions                 | Captions & subtitles                     |  1,300 |  10 |          – |            – | 12                         |
| teleprompter cue                 | Teleprompter                             |  1,600 |  30 |      1,300 |            – | 4 (title pass, on hold)    |
| capcut auto captions             | Captions & subtitles                     |  1,300 |  21 |      1,300 |            – | 12                         |
| content ideas                    | Content ideas                            |  1,000 |   0 |        880 |            – | 7                          |
| podcast script                   | Video scripts & templates                |  1,000 |   0 |          – |            – | 5, 9, 10 (framework pages) |
| teleprompter for mac             | Teleprompter                             |  1,300 |  24 |      1,000 |            – | 4 (title pass, on hold)    |
| teleprompter program             | Teleprompter                             |  1,300 |  30 |      1,000 |            8 | 4 (title pass, on hold)    |
| video talking head               | Talking to camera & on-camera confidence |    880 |   0 |        320 |            – | 2 (shipped)                |
| auto captions youtube            | Captions & subtitles                     |  1,000 |  18 |      1,000 |            – | 12                         |
| bigvu teleprompter app           | Teleprompter                             |  1,000 |  22 |      1,600 |            – | 4 (title pass, on hold)    |
| teleprompter premium             | Teleprompter                             |  1,000 |  24 |        880 |            – | 4 (title pass, on hold)    |
| ai script writer                 | AI script writer & generators            |  1,000 |  25 |      1,000 |            – | feature page               |
| teleprompter with powerpoint     | Teleprompter                             |    720 |   0 |        590 |            – | 4 (title pass, on hold)    |
| bigvu teleprompter               | Teleprompter                             |  1,000 |  30 |      1,300 |            – | 4 (title pass, on hold)    |
| macbook teleprompter app         | Teleprompter                             |    880 |  22 |         90 |            – | 4 (title pass, on hold)    |
| script to video ai               | Video scripts & templates                |    880 |  23 |        880 |            – | 5, 9, 10 (framework pages) |
| neewer teleprompter              | Teleprompter                             |    720 |  10 |        720 |            – | 4 (title pass, on hold)    |
| teleprompter mirror              | Teleprompter                             |    880 |  30 |        880 |            – | 4 (title pass, on hold)    |

Reading the table: hardware and brand rows (teleprompter glass, mirror, Elgato, Neewer, BIGVU) are products, not post targets. Script rows such as "how to make a script for a video" and "script for youtube" are variants already served by `/blog/how-to-write-a-video-script` and `/blog/youtube-script`; strengthen those posts before writing new ones. The real open gaps are hooks (week 6), captions (week 12), content ideas (week 7) and the framework library (weeks 4, 5, 9, 10).

## Methodology

- Volumes: DataForSEO `keywords_data/google_ads/search_volume/live`, US (2840), English, two batches. Keywords Ads rejects (symbols or more than 10 words, 5 rows) keep October values.
- KD: DataForSEO `dataforseo_labs/google/bulk_keyword_difficulty/live`.
- Positions: DataForSEO `dataforseo_labs/google/ranked_keywords/live` for ypr.app (194 keywords).
- Search Console: service account, `searchanalytics.query` by page, query and query+page.
- Spend: about $0.43 for this file's refresh; the week's volume pulls, keyword suggestions and live SERPs for both sites added about $0.45.

## Dated keyword research updates

### December 13, 2026 update: turn an inspiration video into your own script (plan week 3)

Research date: December 13, 2026, Pacific. DataForSEO US (Google Ads volume and KD for 60 inspiration, transcript, hook and script terms, keyword suggestions for "swipe file", "video inspiration", "recreate video" and "content inspiration", live SERPs for "video to script", "youtube to script" and "turn video into script"), Search Console 28 and 90 days to Dec 11. Logged in the [blog post log](blog-post-log.md).

**Keywords targeted by [`/blog/turn-a-video-into-your-own-script`](https://ypr.app/blog/turn-a-video-into-your-own-script) (US, volume / KD):** **turn video into script 50 / 23**; swipe file 480 / 13; what is a swipe file 260 / 21; swipe file meaning 70 / 0; content inspiration 30 / 0; recreate viral videos 10 / –; remix content 10 / –. About 910 searches a month at average KD 11. This is the plan's product-story week, not a volume play.

**Measured and rejected:** video to script 3,600 / 27, youtube to script 590 / 18, youtube video to script 210 / 40 and tiktok transcript 9,900 / 22 are transcription-tool SERPs (Kapwing, VMEG, Flixier, TranscribeYT and similar), so the post does not chase them. "inspiration video" 1,300 / 4 and "videos for inspiration" 1,300 / 4 mean motivational videos. "steal like an artist" 5,400 / 25 is the book.

**SERP (Google US, Dec 13):** "turn video into script" and "video to script" are free transcription tools and YouTube tutorials on transcribing; no result explains how to turn someone else's video into your own script. Related editorial pages found in a wider web search (DejaViral's remix guide, conthunt's swipe-file post) are vendor posts without a worked example or the platform originality rules.

**Threads worth a reply from Can (not posted; for manual review):** r/contentcreation "Is copying viral videos unethical?" (https://www.reddit.com/r/contentcreation/comments/1tq23lo/is_copying_viral_videos_unethical/), r/contentcreation "How do you organize your saved reels/videos for content inspiration?" (https://www.reddit.com/r/contentcreation/comments/1twngss/how_do_you_organize_your_saved_reelsvideos_for/), r/CreatorsHQ "Is there anything like 'Ethical cloning'?" (https://www.reddit.com/r/CreatorsHQ/comments/1u362o1/is_there_anything_like_ethical_cloning_how/), r/InstagramMarketing "How do you manage all the IG/TikTok posts you save for content ideas?" (https://www.reddit.com/r/InstagramMarketing/comments/1pj585f/how_do_you_manage_all_the_igtiktok_posts_you_save/).
