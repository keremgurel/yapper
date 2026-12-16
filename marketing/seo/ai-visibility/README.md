# AI visibility — Yapper

Whether ChatGPT, Google's AI Overviews and AI Mode, and Perplexity name or cite ypr.app for the questions our buyers and readers ask. It feeds the weekly scorecard and is part of the same weekly measurement loop.

<!-- ai-visibility-tracker:start -->

## Multi-engine tracker (since 2026-11-23)

Run weekly by `python3 marketing/seo/scripts/seo.py weekly` (or `seo.py ai` alone) from the repository root. The box script `ai_visibility.py` is retired; snapshots from 2026-12-16 on are written to `/mnt/project-files/seo/yapper/ai-visibility/` and summarized in the weekly scorecard.
It asks every prompt in [`tracked-prompts.json`](tracked-prompts.json) (30 prompts) on four engines through the DataForSEO REST API and writes a normalized snapshot (one row per prompt) and a readable report with changes against the previous run.

| Engine                                             | Endpoint                                             | Cost per prompt |
| -------------------------------------------------- | ---------------------------------------------------- | --------------: |
| ChatGPT (chatgpt.com answer and its sources)       | `ai_optimization/chat_gpt/llm_scraper/live/advanced` |          $0.004 |
| Google organic top 20 + AI Overview (async loaded) | `serp/google/organic/live/advanced`                  |        ~$0.0055 |
| Google AI Mode                                     | `serp/google/ai_mode/live/advanced`                  |          $0.004 |
| Perplexity Sonar, web search on                    | `ai_optimization/perplexity/llm_responses/live`      |         ~$0.006 |

About $0.02 per prompt, so a full run for this site costs about $0.58. Gemini (`--engines ... gemini`) is optional at ~$0.03 per prompt.
LLM Mentions (`ai_optimization/llm_mentions/*`, $0.10+ per call) returned no data for our domains in November 2026, so it is not used.

**How to read it.** _Cited_ means the answer links our domain (the strong signal). _Named_ means the brand appears in the text; _named #n_ is our rank among the tracked brands by first appearance.
_Visible_ is named or cited. _Share of voice_ is our visible-prompt count over the sum for every tracked brand. Google AI Overview sources that come back as `google.com/goto` links are resolved to the real URL.
AI answers vary run to run, so treat a change of one or two prompts as noise; look for moves of three or more, or the same move two runs in a row.

**Comparability.** Prompt ids never change meaning. To retire a prompt, leave it and add a new id. Prompts marked `legacy:` come from the earlier checks in this folder so the series stay comparable.

**Tie-in with experiments.** Each report lists every URL in the experiment ledger shipped in the last 150 days with its AI citation count, so a new post or title rewrite can be judged on AI citations as well as Google rank.

Results, snapshots and reports are kept in the private project folder (`/mnt/project-files/seo/yapper/ai-visibility/`) because this repository is public. The weekly scorecard there summarizes the latest run.

<!-- ai-visibility-tracker:end -->
