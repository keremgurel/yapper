# DataForSEO capabilities

The full capability map, official prices, cadence proposal and monthly cost estimate live in the CELPIP repo:

[keremgurel/celpip-practice — marketing/seo/scripts/dataforseo-capabilities.md](https://github.com/keremgurel/celpip-practice/blob/main/marketing/seo/scripts/dataforseo-capabilities.md)

This repository is public, so this site's DataForSEO baselines (from November 25, 2026) are kept in the private SEO project folder, `/mnt/project-files/seo/yapper/`:

- `keywords/rank-tracking/`: weekly Google ranks, SERP features and AI Overview presence
- `keywords/gaps/`: Labs ranked keywords, competitor gaps and traffic estimates
- `links/profile/`: our DataForSEO backlink index and the disavow file
- `technical/`: Lighthouse and Instant Pages
- `keywords/intel/`: search intent, clickstream volume, AI keyword volume, Trends and YouTube SERPs

The weekly loop is [`seo.py`](seo.py) (see the [SEO README](../README.md)); the box scripts at `/workspace/seo-experiments/` are retired. Search Console remains the source of truth for whether a change worked. DataForSEO spend is capped at US$30 a month across the four OCX sites.
