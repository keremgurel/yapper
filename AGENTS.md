<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Project operations

Start with [operations](operations/README.md) for scheduled checks, product ownership, new ideas and handoffs. Follow the linked topic records before starting work. For customer cases, read the [support guide](support/README.md) and the relevant scenario before drafting.

# Testing a change

- Any agent can run [local QA](docs/testing.md#local-qa-from-a-fresh-checkout) from the repo root. Run `npm ci` and `npm run qa:local` without credentials, then exercise the affected behavior and rerun the checks. Use `npm run qa:dev` for a provisioned development server. Report fixture, signed-in and production results separately.
- Follow `docs/testing.md`. Test on dev before opening the PR and write the prod steps for after deploy, using `the.ypr.app+clerk_test@gmail.com` on dev (code 424242) and `the.ypr.app+qa@gmail.com` on prod (real email verification). Do not use Clerk’s reserved test-address suffix in production.
- For signed-in checks in a trusted worktree, first run `bash scripts/link-worktree-env.sh` and verify the linked services are development-only.
- Agents may sign in independently on prod as `the.ypr.app+qa@gmail.com` and retrieve the matching code from the connected `the.ypr.app@gmail.com` inbox. Follow `docs/testing.md`.

# Analytics access

Yapper's PostHog project is separate from the CELPIP one, so the PostHog connector may not reach it. Query it directly:

```bash
node scripts/posthog-query.mjs "select event, count() from events where timestamp > now() - interval 7 day group by event order by 2 desc limit 20"
```

It needs `POSTHOG_PERSONAL_API_KEY` and `POSTHOG_PROJECT_ID` in `.env.local` (gitignored, never commit the key). The script only sends SELECT queries. If either value is empty, ask the user to fill it in; do not look for the key elsewhere.

Search Console for `sc-domain:ypr.app` is read through the helper in the celpip-practice repo (`marketing/organic/seo-geo/gsc_query.py`). Current SEO docs, the experiment ledger and the topical authority plan live in `marketing/organic/seo-geo/`. Historical pulls stay in `docs/seo/`.

# Speaking practice

Yapper Train moved to its own product on October 9, 2026: speakingpractice.ai, repo `keremgurel/speaking-practice` (Cloudflare Workers). Its practice stage, feedback and Azure pronunciation scoring live there now. ypr.app 301s the old practice URLs to it; `/history` stays here because it is Studio's video manager.
