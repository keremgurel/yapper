# Competitor notes: Yapper, November 2026

Written 2026-11-25 from the November AI-visibility run, DataForSEO and direct fetches of competitor pages. The full teardown, with Yapper's own citation counts, link counts and Search Console context, is in the private SEO project folder (`/mnt/project-files/seo/yapper/research/competitor-teardown-2026-11.md`).

## Who gets cited in AI answers, and why

- **teleprompter.com** is the default answer for teleprompter prompts: a product homepage with many H2s, an FAQ, SoftwareApplication and AggregateRating JSON-LD, llms.txt and a large link profile.
- **Roundups with the year in the title** (BIGVU's and Jupitrr's best-teleprompter-apps pages) win list prompts. They use FAQPage and a list format. ChatGPT's fan-out searched "best teleprompter apps iOS Android 2026 reviews features pricing".
- **canva.com/docs/video-script** wins script-writing prompts on depth: a long guide with HowTo schema.
- **"Captions alternatives" pages** (frameos.studio, ezugc.ai, aiagentsdirectory.com) capture brand-alternative fan-outs.
- YouTube talk-to-camera videos are heavily cited by Google AI Mode.
- captions.ai and teleprompter.com have far larger link profiles than ypr.app.

## Entity confusion

AI engines confuse Yapper with yapper.website and topyapper, and homepage search queries are entity questions ("is yapper safe", how plans and credits work, whether it generates videos from text). An explicit entity page and consistent naming are the fix.

## Shipped in response (November 2026)

- `/about` entity page (AboutPage, Organization, SoftwareApplication, FAQPage), linked from the footer, plus `/llms.txt`.
- A sourced "best teleprompter apps" comparison at `/blog/best-teleprompter-apps`, with Yapper labelled as ours.
- The old "Yapper Train" entry in `src/app/home-json-ld.tsx` is dead code (only `studio` is rendered).

## Topic boundary

Yapper covers creator studio, scripts, teleprompter and talking-head video. SpeakingPractice.ai covers speaking practice.
