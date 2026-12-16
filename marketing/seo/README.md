# SEO and AI visibility: Yapper

This folder is the single source of truth for SEO and AI-search (AEO) work on
ypr.app. The same layout is used in all four OCX product repos
(CELPIP Practice, TEF Practice, Yapper, Speaking Practice).

This repository is public, so no performance numbers are committed here. The ledger, scorecards, AI snapshots and keyword data live in the private project folder `/mnt/project-files/seo/yapper/`. This folder keeps learnings, prompts and code.

## Yapper's position

Yapper is everything you need to talk to the camera and post: capture an idea,
shape a script, record, edit without over-editing, and cross-post. It runs on
the web and the Mac app today; a mobile app with the same workflow is coming.
Do not position the product as Mac-only. Speech-practice topics belong to
[speakingpractice.ai](https://speakingpractice.ai).

Start with the [topical authority plan](research/topical-authority-plan-2026-11.md)
before choosing a new post or changing a legacy page, then the
[keyword notes](keywords/README.md), the [blog post log](content/blog-post-log.md)
(add a row when a post goes live) and the creator research in [`research/`](research/).

Do not redirect, delete or noindex a live page without an explicit go-ahead.
The plan's legacy-page recommendations are advice only until then.

## Layout

| Folder                 | What it holds                                                                                                     |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `site.json`            | Site name, domain, Search Console property, PostHog project                                                       |
| [`scripts/`](scripts/) | The weekly loop (`seo.py`), its tests and the other SEO tools                                                     |
| `experiments/`         | The rules for logging and judging changes; the ledger is `/mnt/project-files/seo/yapper/experiments/ledger.jsonl` |
| `reports/`             | Weekly scorecards (`/mnt/project-files/seo/yapper/reports/`)                                                      |
| `ai-visibility/`       | `tracked-prompts.json` (the prompts we check every week) and its history                                          |
| `keywords/`            | Keyword research, rank tracking and gaps                                                                          |
| `links/`               | Backlinks and outreach                                                                                            |
| `technical/`           | Crawl, indexing and site audits                                                                                   |
| `content/`             | Blog post log, blog conventions and content reviews                                                               |
| `research/`            | Dated one-off investigations and competitor work                                                                  |
| `archive/`             | Stale material kept for history. Do not act on it without checking current data                                   |

Keep new SEO material inside these folders. Do not start another SEO folder elsewhere in the repo.

## The weekly loop

The step-by-step runbook for all four sites is in keremgurel/speaking-practice,
`marketing/seo/README.md`, under "Weekly runbook".

Run from the repository root in the seo-agent cloud session, once a week (Monday, Pacific):

```sh
python3 marketing/seo/scripts/seo.py gsc-fetch     # one Search Console run for all four sites
python3 marketing/seo/scripts/seo.py posthog-sql   # run the printed query with the PostHog connector, save the result where it says
python3 marketing/seo/scripts/seo.py posthog-sql --landing   # AI landing pages and conversions, saved the same way
python3 marketing/seo/scripts/seo.py dfs-plan      # this week's DataForSEO requests, with cost
python3 marketing/seo/scripts/seo.py dfs-actions   # once, in speaking-practice: run them in GitHub Actions
python3 marketing/seo/scripts/seo.py dfs-ingest    # parse the saved responses into AI citations
python3 marketing/seo/scripts/seo.py weekly        # experiments, AI citations, scorecard
```

**Search Console** needs no Google key here. `gsc-fetch` dispatches `search-console-report.yml` in
keremgurel/speaking-practice twice a week, both with `app=all` and `cloud_report=true`, then reads the
sanitized `OCX_GSC` lines from the private run logs (see that repo's
`marketing/search-console/README.md`). The first run (`dimensions=date`, last 56 finalized days) holds
daily totals for all four sites, which give the 7- and 28-day windows and their previous periods. The
second (`dimensions=page`, last 28 days, top 250 pages per site) scores the experiments. Both are
cached in `/mnt/project-files/seo/_gsc/`, so the other sites reuse them the same day and start no run.
The credentials stay in GitHub. Query rows (visibility counts, page movers and CTR openings) need
more runs with `gsc-fetch --detail`, which is off by default.
It needs `gh` with Actions access to keremgurel/speaking-practice.

**PostHog** is read with the PostHog connector (project 383795): `posthog-sql` prints the
query and the file to save its result rows to.

`weekly` then does the rest and skips any step whose data is missing, saying so in the scorecard:

1. **Search.** Finalized 7-day and 28-day clicks, impressions, CTR and position against the
   previous period. With `--detail` data also the count of queries in the top 3, 10 and 20, page
   movers and CTR openings.
2. **AI citations.** Every prompt in `ai-visibility/tracked-prompts.json` on ChatGPT
   (three runs; cited when a majority cite us), Google AI Overview,
   Google AI Mode and Perplexity, run in GitHub Actions with the DataForSEO
   secret in coglyde/ocx-software (`dfs-plan`, `dfs-actions`, `dfs-ingest`) and compared with the last run. A cited ChatGPT page is one of its
   sources, not every page it fetched. Google results that come back as `google.com/goto` links
   are matched on their breadcrumb or site name.
3. **Experiments.** Every ledger row past a review date gets a verdict (winning, losing, neutral,
   inconclusive or an early read) with the numbers, written back into the ledger. Rows logged
   without a baseline get one. Verdicts use the weekly page run: a new post is scored from its
   publish day, and other changes once the 28-day window is clean of pre-change days. A page
   outside the top 250, a page changed again before its review, or a baseline taken while the page
   was new gives `inconclusive` with the reason. Each verdict's action is logged in
   `experiments/actions.jsonl`; only a final losing verdict is `rollback due`.
4. **Scorecard.** One Markdown report with the above, visitors by source (Google, Bing, ChatGPT,
   Perplexity and others) and the number of new posts this week (target: one).

Other commands:

```sh
python3 marketing/seo/scripts/seo.py gsc-fetch --dry-run   # list the workflow runs it would start
python3 marketing/seo/scripts/seo.py weekly --skip-ai      # no paid calls
python3 marketing/seo/scripts/seo.py dfs-plan --dry-run     # this week's DataForSEO cost, writes nothing
python3 marketing/seo/scripts/seo.py dfs-plan --max-prompts 10 --chatgpt-runs 1   # light week: 10 prompts, one ChatGPT run (about US$0.22 a site)
python3 marketing/seo/scripts/seo.py ai --estimate         # REST fallback only: print its cost
python3 marketing/seo/scripts/seo.py evaluate              # judge due experiments only
python3 -m unittest discover -s marketing/seo/scripts -p 'test_seo.py'
```

### Environment

| Variable                                               | Used for                                                                                   |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| `DATAFORSEO_LOGIN`, `DATAFORSEO_PASSWORD`              | Optional REST fallback; the loop uses the DataForSEO connector                             |
| `SEO_RAW_ROOT`                                         | Raw output root, default `/mnt/project-files/seo`                                          |
| `SEO_DATAFORSEO_MONTHLY_CAP_USD`                       | Monthly DataForSEO cap across all four sites, default 30                                   |
| `GSC_SERVICE_ACCOUNT_JSON`, `POSTHOG_PERSONAL_API_KEY` | Optional. If set, the API is called directly instead of the Actions route or the connector |

Secrets live in the cloud environment or the connectors, never in the repo. Every DataForSEO call
logs its estimated and actual cost in `/mnt/project-files/seo/dataforseo-spend.jsonl` (this loop's
calls only), and a plan that would take the month past the cap is refused. The weekly connector run
costs about US$3.40 for all four sites (112 prompts, 676 requests).

## Logging a change

Log every SEO change on the day it goes live (not the commit date), so it gets judged later:

```sh
python3 marketing/seo/scripts/seo.py log-change --url https://ypr.app/some-page \
  --type title_meta --title "Short name" --hypothesis "What should move, for which queries" \
  --queries "query one, query two" --sha <commit>
```

Types and review dates (days after shipping, first look / verdict): `title_meta`,
`content_refresh`, `data_refresh`, `internal_links`, `canonical`, `technical_fix` 28/56;
`new_post`, `tool_page` 28/84; `redirect` 14/28. `conversion_experiment`, `infra` and
`disavow` rows are listed for a manual check. A window under about 100 impressions is
inconclusive. A verdict is advice: act on it (keep, iterate, revert, expand the pattern) through
a normal PR, and log the follow-up change.
