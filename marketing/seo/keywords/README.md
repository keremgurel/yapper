# Keywords: Yapper

This repository is public, so the keyword datasets and research write-ups that include Yapper's own Search Console figures and ranks are kept in the private SEO project folder, `/mnt/project-files/seo/yapper/keywords/`:

| Private file                                           | What it holds                                                                                                                    |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `keyword-research-2026-12.md`, `keywords-2026-12.json` | December 2026 refresh: 1,615 keywords with volume, KD, CPC, intent, cluster, fit, Yapper position and impressions, and `covered` |
| `keyword-research-2026-10.md`, `keywords-2026-10.json` | October 2026 research and field reference                                                                                        |
| `page-keyword-matrix-2026-10-01.md`                    | One row per public page with its target and evidence (October 1, 2026)                                                           |
| `rank-tracking/`, `gaps/`, `intel/`                    | DataForSEO rank tracking, keyword gaps and keyword intel, from November 25, 2026                                                 |

The keywords we track every week are in [`rank-tracking/tracked-keywords.json`](rank-tracking/tracked-keywords.json).

## What the research found

Volumes are US market data from DataForSEO, not Yapper's traffic.

- **Speech-practice topics belong to speakingpractice.ai.** Yapper covers creator work: ideas, inspiration-to-script, scripting, teleprompter, editing, captions and cross-posting. Yapper still gets most of its non-brand search clicks from older speech-topic posts, and no creator-workflow query had reached page one by October 2026.
- **The creator clusters are large and easy.** "How to write a video script" and its variants, "video script template", "hook ideas", "content ideas", "capcut alternative" and "talking head video" have weak first pages: generic guides, screenplay-format articles, forums and old posts.
- **Teleprompter is the biggest cluster, but mostly hardware and apps.** "Teleprompter" and "teleprompter app" are too competitive to win soon. Informational terms ("what is a teleprompter", "how teleprompter works") are easy but far from purchase. "Teleprompter app for mac" is a fair specific page for the app that ships today; it is not the brand position.
- **Brand CTR is a problem.** The bare "yapper" and "yapper website" queries rank, but below other products named Yapper, and get very few clicks. This is a homepage title and brand-entity issue, not a blog topic.
- **Wrong-intent cluster.** "youtube transcript", "video to script" and "youtube to script" are transcription-tool SERPs (checked live 2026-12-13). Skip them.
- DataForSEO positions undercount what Search Console sees, so treat them as a floor.

## How to use this when writing content

1. Follow the publishing order in the [topical authority plan](../research/topical-authority-plan-2026-11.md#10-publishing-order-12-weeks) and pick the primary keyword and variants for that week's piece from the private December dataset.
2. Prefer high-fit keywords with KD ≤ 30. Variants with the same volume and CPC are one Google Ads group; do not add them up.
3. Never call Yapper Mac-only or desktop-only, and do not claim features the plan marks as not shipped.
4. After publishing, add a row to the [blog post log](../content/blog-post-log.md), set `covered` on the keywords in the private dataset, and log the change with `seo.py log-change`.
