# SEO experiment ledger

This folder is the source of truth for SEO changes shipped on **Yapper** (`ypr.app`).

`marketing/seo/scripts/seo.py` reads and writes the ledger (see the [SEO README](../README.md)). The old box scripts in `/workspace/seo-experiments` are retired.

## Files

- `ledger.jsonl` (in the private project folder, `/mnt/project-files/seo/yapper/experiments/`, because this repo is public) — one JSON object per change: ship date (Pacific), URL(s), type, commit SHA, hypothesis, target queries, a 28-day Search Console baseline (page, queries and site total) and the review dates.
- `reports/` (private folder too): evaluations written before December 16, 2026. New verdicts are stored on each ledger row under `reviews` and summarized in the weekly scorecard in `/mnt/project-files/seo/yapper/reports/`.

## Waiting rules

| Change type                                                       | First look                    | Final judgment |
| ----------------------------------------------------------------- | ----------------------------- | -------------- |
| `title_meta`, `content_refresh`, `data_refresh`, `internal_links` | 4 weeks                       | 8 weeks        |
| `new_post`, `tool_page`                                           | 4-week _read_ (not a verdict) | 12 weeks       |
| `redirect`                                                        | 2 weeks (coverage / indexing) | 4 weeks        |

Search Console finalized data lags 2–3 days. A window with fewer than about 100 impressions is inconclusive. Official verdicts are never issued before the first review date. Recommended actions (`keep`, `iterate`, `revert`, `expand the pattern`) are advice only — do not revert a live page without an explicit go-ahead.

## How to log a change

As soon as a post, title/meta edit, refresh, redirect or tool page is _live_, run from the repository root:

```bash
python3 marketing/seo/scripts/seo.py log-change \
  --url https://ypr.app/some-page \
  --type new_post \
  --title "Short name" \
  --sha <commit> \
  --shipped-date YYYY-MM-DD \
  --hypothesis "What this should do, and for which queries." \
  --queries "primary query, secondary query"
```

It records a 28-day Search Console baseline if this week's data is fetched; otherwise the next `gsc-fetch` and `weekly` run add it. If a page is committed but not yet deployed, log it on the live date, not the commit date. The ledger lives in the private project folder because this repo is public.

The weekly loop (`seo.py weekly`) evaluates every row past a review date and writes the verdicts back to the ledger.
