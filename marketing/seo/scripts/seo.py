#!/usr/bin/env python3
"""Weekly SEO and AI-visibility loop for one OCX site.

Run from the repository root, in the seo-agent cloud session:

    python3 marketing/seo/scripts/seo.py gsc-fetch          # Search Console through GitHub Actions
    python3 marketing/seo/scripts/seo.py posthog-sql        # query to run with the PostHog connector
    python3 marketing/seo/scripts/seo.py posthog-sql --landing   # AI landing pages and conversions (28 days)
    python3 marketing/seo/scripts/seo.py gsc-ai-save --start D --end D --clicks N --impressions N   # Search Console AI report, read by hand
    python3 marketing/seo/scripts/seo.py weekly             # experiments, AI check, scorecard
    python3 marketing/seo/scripts/seo.py weekly --skip-ai   # no paid DataForSEO calls
    python3 marketing/seo/scripts/seo.py dfs-plan           # DataForSEO requests for the connector, with cost
    python3 marketing/seo/scripts/seo.py dfs-save --id ID [--from FILE]   # after each connector call
    python3 marketing/seo/scripts/seo.py dfs-ingest         # parse saved responses into the AI-citation results
    python3 marketing/seo/scripts/seo.py ai --estimate      # REST fallback: print the cost, spend nothing
    python3 marketing/seo/scripts/seo.py evaluate           # score due experiments only
    python3 marketing/seo/scripts/seo.py log-change --url URL --type title_meta \\
        --title "..." --hypothesis "..." --queries "q1, q2" --sha abc123

Search Console. No Google key is held here. `gsc-fetch` dispatches the
`search-console-report.yml` workflow in keremgurel/speaking-practice TWICE a week,
each with app=all and cloud_report=true (credentials stay in GitHub): once with
dimensions=date over the last 56 finalized days (daily totals for all four sites,
which give the 7- and 28-day windows and their prior periods), and once with
dimensions=page over the last 28 days (top 250 pages per site, which scores the
experiments). It reads the sanitized OCX_GSC lines from the private run logs and
caches them in $SEO_RAW_ROOT/_gsc/, so the other three sites reuse the same runs
that week. Query detail and exact per-experiment windows need more runs
(`gsc-fetch --detail`), which is off by default. It needs `gh` with Actions access to that repo. If
GSC_SERVICE_ACCOUNT_JSON (or GSC_SERVICE_ACCOUNT_JSON_<SITE>) is set, the API is
called directly instead.

PostHog. `posthog-sql` prints a HogQL query and the file to save its result to;
run it with the PostHog connector. POSTHOG_PERSONAL_API_KEY, if set, is used
directly instead. `posthog-sql --landing` prints a second query: where people
whose first referrer was an AI assistant (or Google, for comparison) first
landed over the last 28 days, and how many of them then fired the site's
conversion events (site.json `posthog_conversion_events`).

Google AI features. The Search Console API has no breakdown for Google's
AI answers (a searchAppearance run on Dec 16 2026 returned only rich-result
types), but the Search Console page Performance > Generative AI does. A live
session reads its 28-day totals and saves them with `gsc-ai-save`; `weekly`
reports the latest saved read next to the site's own totals for that window.

DataForSEO. The loop calls DataForSEO through the DataForSEO MCP connector
(mcp__DataForSEO__api_request), which holds the credentials. `dfs-plan` writes
this week's exact request bodies and their cost to
$SEO_RAW_ROOT/<site>/dfs/<week Monday>/requests.json and refuses to plan past the
monthly cap. The session makes each call through the connector with noAiMode true
and saves the raw response with `dfs-save`, which logs the actual cost once.
`dfs-ingest` parses the saved responses into the AI-citation results that
`weekly` reports. A request that was already paid for this week is never
planned again. DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD, if set, are an optional
REST fallback (`weekly` without a connector run, or `ai`). Spend is logged in
$SEO_RAW_ROOT/dataforseo-spend.jsonl and capped per calendar month across all
sites (SEO_DATAFORSEO_MONTHLY_CAP_USD, default 30).

Every step skips with a clear message when its data or credentials are missing.
Site settings live in marketing/seo/site.json. Raw results go to
$SEO_RAW_ROOT/<site>/ (default /mnt/project-files/seo/<site>/). The scorecard
goes to marketing/seo/reports/<date>.md, or to the raw folder for a public repo.
"""

from __future__ import annotations

import argparse
import base64
import json
import copy
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from datetime import date, datetime, timedelta
from pathlib import Path
from urllib.parse import parse_qs, quote, urlparse
from zoneinfo import ZoneInfo

SEO_DIR = Path(__file__).resolve().parents[1]
CONFIG_PATH = SEO_DIR / "site.json"
PACIFIC = ZoneInfo("America/Vancouver")
GSC_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly"
DATAFORSEO_API = "https://api.dataforseo.com/v3"

# DataForSEO endpoints and list prices per call (USD, dataforseo.com/pricing, December 2026).
# chatgpt: LLM Scraper live $0.004. google: organic live advanced $0.002 per 10 results
# at depth 20, plus $0.002 for load_async_ai_overview (billed $0.0075 in the Dec 15 smoke test). ai_mode: live $0.004.
# perplexity: LLM Responses live $0.0006 plus Perplexity's own charge (sonar was about
# $0.0053 a call in Grok's Dec 15 run). labs: $0.012 a task plus $0.00012 an item.
ENGINES = {
    "chatgpt": ("ai_optimization/chat_gpt/llm_scraper/live/advanced", 0.004),
    "google": ("serp/google/organic/live/advanced", 0.0075),
    "ai_mode": ("serp/google/ai_mode/live/advanced", 0.004),
    "perplexity": ("ai_optimization/perplexity/llm_responses/live", 0.0065),
}
LABS_ENDPOINT = ("dataforseo_labs/google/domain_rank_overview/live", 0.0122)
ENGINE_LABELS = {
    "chatgpt": "ChatGPT",
    "google": "Google AI Overview",
    "ai_mode": "Google AI Mode",
    "perplexity": "Perplexity",
}

# Waiting rules: days after shipping for each review.
WAITING_RULES = {
    "title_meta": {"first_review": 28, "judge": 56},
    "content_refresh": {"first_review": 28, "judge": 56},
    "data_refresh": {"first_review": 28, "judge": 56},
    "internal_links": {"first_review": 28, "judge": 56},
    "canonical": {"first_review": 28, "judge": 56},
    "technical_fix": {"first_review": 28, "judge": 56},
    "new_post": {"first_review": 28, "judge": 84},
    "tool_page": {"first_review": 28, "judge": 84},
    "redirect": {"first_review": 14, "judge": 28},
}
NOT_SCORED_BY_GSC = {"conversion_experiment", "infra", "disavow"}
MIN_IMPRESSIONS = 100
LIFT = 0.15


# ---------------------------------------------------------------- helpers


def today() -> date:
    override = os.environ.get("SEO_TODAY")
    return date.fromisoformat(override) if override else datetime.now(PACIFIC).date()


def load_config() -> dict:
    config = json.loads(CONFIG_PATH.read_text())
    for key in ("site", "name", "domain", "gsc_property"):
        if not config.get(key):
            raise SystemExit(f"{CONFIG_PATH} is missing '{key}'.")
    return config


def raw_dir(config: dict) -> Path:
    root = Path(os.environ.get("SEO_RAW_ROOT", "/mnt/project-files/seo"))
    path = root / config["site"]
    path.mkdir(parents=True, exist_ok=True)
    return path


def ledger_path(config: dict) -> Path:
    if config.get("public_repo"):
        return raw_dir(config) / "experiments" / "ledger.jsonl"
    return SEO_DIR / "experiments" / "ledger.jsonl"


def reports_dir(config: dict) -> Path:
    path = raw_dir(config) / "reports" if config.get("public_repo") else SEO_DIR / "reports"
    path.mkdir(parents=True, exist_ok=True)
    return path


def write_json(path: Path, data) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")
    return path


def read_ledger(path: Path) -> list[dict]:
    if not path.exists():
        return []
    return [json.loads(line) for line in path.read_text().splitlines() if line.strip()]


def write_ledger(path: Path, rows: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("".join(json.dumps(row, ensure_ascii=False) + "\n" for row in rows))


def metrics(rows: list[dict]) -> dict:
    clicks = sum(r.get("clicks", 0) for r in rows)
    impressions = sum(r.get("impressions", 0) for r in rows)
    weighted = sum(r.get("position", 0) * r.get("impressions", 0) for r in rows)
    return {
        "clicks": float(clicks),
        "impressions": float(impressions),
        "ctr": clicks / impressions if impressions else 0.0,
        "position": weighted / impressions if impressions else None,
    }


def change(new, old):
    if old in (None, 0) or new is None:
        return None
    return new / old - 1


def pct(value, signed=True) -> str:
    if value is None:
        return "–"
    return f"{value:+.1%}" if signed else f"{value:.2%}"


def num(value, digits=0) -> str:
    if value is None:
        return "–"
    return f"{value:,.{digits}f}"


def host_matches(url: str, domain: str) -> bool:
    host = (urlparse(url).hostname or "").lower()
    domain = domain.lower()
    return host == domain or host.endswith("." + domain)


# ---------------------------------------------------------------- Search Console


class SearchConsole:
    def __init__(self, property_url: str, session):
        self.property_url = property_url
        self.session = session
        self.cache: dict = {}

    @classmethod
    def from_env(cls, property_url: str, site: str = ""):
        site_var = f"GSC_SERVICE_ACCOUNT_JSON_{site.upper()}" if site else ""
        raw = (os.environ.get(site_var, "") if site_var else "").strip() or os.environ.get("GSC_SERVICE_ACCOUNT_JSON", "").strip()
        if not raw:
            return None, "GSC_SERVICE_ACCOUNT_JSON is not set, so Search Console was skipped."
        try:
            info = json.loads(Path(raw).read_text() if not raw.startswith("{") else raw)
        except (OSError, ValueError):
            return None, "GSC_SERVICE_ACCOUNT_JSON is not valid JSON or a readable file, so Search Console was skipped."
        try:
            from google.auth.transport.requests import AuthorizedSession
            from google.oauth2 import service_account
        except ImportError:
            return None, "google-auth is not installed (python3 -m pip install 'google-auth[requests]'), so Search Console was skipped."
        credentials = service_account.Credentials.from_service_account_info(info, scopes=[GSC_SCOPE])
        return cls(property_url, AuthorizedSession(credentials)), None

    def query(self, start: date, end: date, dimensions=(), row_limit=25000, max_rows=100000) -> list[dict]:
        key = (start, end, tuple(dimensions))
        if key in self.cache:
            return self.cache[key]
        endpoint = (
            "https://www.googleapis.com/webmasters/v3/sites/"
            f"{quote(self.property_url, safe='')}/searchAnalytics/query"
        )
        rows, start_row = [], 0
        while True:
            body = {
                "startDate": start.isoformat(),
                "endDate": end.isoformat(),
                "dimensions": list(dimensions),
                "rowLimit": row_limit,
                "startRow": start_row,
                "dataState": "final",
            }
            response = self.session.post(endpoint, json=body, timeout=60)
            if not response.ok:
                raise RuntimeError(f"Search Console returned HTTP {response.status_code} for {self.property_url}.")
            batch = response.json().get("rows", [])
            for row in batch:
                keys = row.pop("keys", [])
                row.update(dict(zip(dimensions, keys)))
            rows.extend(batch)
            if len(batch) < row_limit or len(rows) >= max_rows:
                break
            start_row += row_limit
        self.cache[key] = rows
        return rows

    def totals(self, start: date, end: date) -> dict:
        return metrics(self.query(start, end))


GSC_WORKFLOW_REPO = "keremgurel/speaking-practice"
GSC_WORKFLOW = "search-console-report.yml"
GSC_PAGE_ROWS = 250  # the workflow's cap per app for cloud readers


class GSCNotFetched(Exception):
    """The cached Actions data does not cover a request yet."""


def gsc_cache_dir() -> Path:
    return Path(os.environ.get("SEO_RAW_ROOT", "/mnt/project-files/seo")) / "_gsc"


def gsc_cache_name(start: date, end: date, dimensions, start_row: int) -> str:
    dims = "-".join(dimensions) or "totals"
    return f"{start.isoformat()}_{end.isoformat()}_{dims}_{start_row}.json"


class CachedSearchConsole:
    """Search Console rows read from OCX_GSC records cached by `gsc-fetch`."""

    def __init__(self, property_url: str, app: str, cache: Path | None = None):
        self.property_url = property_url
        self.app = app
        self.cache_dir = cache or gsc_cache_dir()
        self.truncated: set = set()

    def _page(self, start, end, dimensions, start_row):
        path = self.cache_dir / gsc_cache_name(start, end, dimensions, start_row)
        if not path.exists():
            return None
        data = json.loads(path.read_text())
        rows = []
        for row in data.get("rows", {}).get(self.app, []):
            out = {k: row[k] for k in ("clicks", "impressions", "ctr", "position") if k in row}
            out.update(dict(zip(dimensions, row.get("keys", []))))
            rows.append(out)
        return rows

    def query(self, start: date, end: date, dimensions=(), **_) -> list[dict]:
        dimensions = list(dimensions)
        if not dimensions:
            return [self.totals(start, end)]
        rows, start_row = [], 0
        while True:
            page = self._page(start, end, dimensions, start_row)
            if page is None:
                if start_row == 0:
                    raise GSCNotFetched((start, end, tuple(dimensions)))
                self.truncated.add((start.isoformat(), end.isoformat(), tuple(dimensions)))
                break
            rows.extend(page)
            if len(page) < GSC_PAGE_ROWS:
                break
            start_row += GSC_PAGE_ROWS
        return rows

    def totals(self, start: date, end: date) -> dict:
        for path in sorted(self.cache_dir.glob("*_date_0.json")):
            a, b = path.name.split("_")[:2]
            if date.fromisoformat(a) <= start and date.fromisoformat(b) >= end:
                rows = self._page(date.fromisoformat(a), date.fromisoformat(b), ["date"], 0) or []
                return metrics([r for r in rows if start.isoformat() <= r["date"] <= end.isoformat()])
        raise GSCNotFetched((start, end, ()))


class GSCRecorder:
    """Stands in for Search Console to learn which requests a run will make."""

    property_url = "(planning)"

    def __init__(self):
        self.requests: set = set()

    def query(self, start: date, end: date, dimensions=(), **_) -> list[dict]:
        self.requests.add((start, end, tuple(dimensions)))
        return []

    def totals(self, start: date, end: date) -> dict:
        self.requests.add((start, end, ()))
        return metrics([])


def get_gsc(config: dict):
    """Direct API when a key is set, otherwise the cached Actions data."""
    site_var = f"GSC_SERVICE_ACCOUNT_JSON_{config['site'].upper()}"
    if os.environ.get(site_var) or os.environ.get("GSC_SERVICE_ACCOUNT_JSON"):
        return SearchConsole.from_env(config["gsc_property"], config["site"])
    if not config.get("gsc_app"):
        return None, "site.json has no gsc_app, so Search Console was skipped."
    return CachedSearchConsole(config["gsc_property"], config["gsc_app"]), None


def plan_gsc_requests(config: dict, rows: list[dict], day: date) -> list[tuple]:
    """Every (start, end, dimensions) the weekly run needs, totals folded into one date pull."""
    recorder = GSCRecorder()
    pull_gsc(recorder, day)
    scratch = copy.deepcopy(rows)
    backfill_baselines(recorder, scratch, day)
    evaluate(recorder, scratch, day)
    totals = [r for r in recorder.requests if not r[2]]
    planned = sorted({r for r in recorder.requests if r[2]})
    if totals:
        first = min(r[0] for r in totals)
        last = max(r[1] for r in totals)
        while first <= last:  # date rows: at most GSC_PAGE_ROWS days per request
            chunk_end = min(last, first + timedelta(days=GSC_PAGE_ROWS - 1))
            planned.append((first, chunk_end, ("date",)))
            first = chunk_end + timedelta(days=1)
    return planned


def gh_json(args: list[str]):
    out = subprocess.run(["gh", "api", *args], check=True, capture_output=True, text=True).stdout
    return json.loads(out) if out.strip() else None


def run_log(run_id: str, repo: str | None = None) -> str:
    """The private run log, through `gh run view` or the jobs API."""
    repo = repo or GSC_WORKFLOW_REPO
    try:
        return subprocess.run(["gh", "run", "view", str(run_id), "--repo", repo, "--log"],
                              check=True, capture_output=True, text=True).stdout
    except (subprocess.CalledProcessError, FileNotFoundError):
        jobs = gh_json([f"repos/{repo}/actions/runs/{run_id}/jobs"]) or {}
        text = ""
        for job in jobs.get("jobs", []):
            text += subprocess.run(["gh", "api", f"repos/{repo}/actions/jobs/{job['id']}/logs"],
                                   check=True, capture_output=True, text=True).stdout
        return text


def parse_ocx_gsc(log: str) -> dict:
    """OCX_GSC records from a run log, checked for completeness."""
    records = []
    for line in log.splitlines():
        if "OCX_GSC " in line:
            records.append(json.loads(line.split("OCX_GSC ", 1)[1]))
    if len(records) < 2 or not records[-1].get("complete") or records[-1].get("rows") != len(records) - 2:
        raise RuntimeError("the run log has no complete OCX_GSC report")
    rows: dict = {}
    for rec in records[1:-1]:
        rows.setdefault(rec["app"], []).append({k: rec[k] for k in ("keys", "clicks", "impressions", "ctr", "position")})
    return {"request": records[0]["request"], "apps": records[0]["apps"], "rows": rows}


class ActionsDispatcher:
    """Runs search-console-report.yml with cloud_report=true and reads its log."""

    def __init__(self, poll_seconds=10, timeout_seconds=600):
        self.poll_seconds = poll_seconds
        self.timeout_seconds = timeout_seconds

    def start(self, start: date, end: date, dimensions, start_row: int) -> str:
        args = [
            "--method", "POST", "-H", "X-GitHub-Api-Version: 2026-03-10",
            f"repos/{GSC_WORKFLOW_REPO}/actions/workflows/{GSC_WORKFLOW}/dispatches",
            "-f", "ref=main", "-f", "inputs[app]=all", "-f", "inputs[cloud_report]=true",
            "-f", f"inputs[start_date]={start.isoformat()}", "-f", f"inputs[end_date]={end.isoformat()}",
            "-f", f"inputs[dimensions]={','.join(dimensions)}",
            "-f", f"inputs[row_limit]={GSC_PAGE_ROWS}", "-f", f"inputs[start_row]={start_row}",
        ]
        run = gh_json(args) or {}
        if not run.get("workflow_run_id"):
            raise RuntimeError("the dispatch returned no run id")
        return str(run["workflow_run_id"])

    def finish(self, run_id: str) -> dict:
        waited = 0
        while True:
            run = gh_json([f"repos/{GSC_WORKFLOW_REPO}/actions/runs/{run_id}"]) or {}
            if run.get("status") == "completed":
                break
            if waited >= self.timeout_seconds:
                raise RuntimeError(f"run {run_id} did not finish in {self.timeout_seconds} seconds")
            time.sleep(self.poll_seconds)
            waited += self.poll_seconds
        if run.get("conclusion") != "success":
            raise RuntimeError(f"run {run_id} ended with {run.get('conclusion')}")
        data = parse_ocx_gsc(run_log(run_id))
        data["run_id"] = run_id
        return data


def weekly_totals_request(day: date) -> tuple:
    """Run one of two a week: daily rows for every site over both 28-day windows."""
    windows = gsc_windows(day)
    return (windows["prior_28d"][0], windows["last_28d"][1], ("date",))


def weekly_page_request(day: date) -> tuple:
    """Run two of two a week: page rows for every site over the last 28 days, for experiment verdicts."""
    start, end = gsc_windows(day)["last_28d"]
    return (start, end, ("page",))


# A review may score from the weekly page window when at most this many of its days fall before the change.
PAGE_WINDOW_SLACK_DAYS = 3
# Changes with no traffic before they shipped: the page window holds only post-change data.
NO_PRIOR_TRAFFIC = {"new_post", "tool_page"}


def gsc_fetch(config: dict, rows: list[dict], day: date, dispatcher, max_pages=4, dry_run=False, detail=False) -> list[str]:
    """Fetch the weekly totals run, plus page/query runs when detail is set. Returns log lines."""
    cache = gsc_cache_dir()
    cache.mkdir(parents=True, exist_ok=True)
    lines = []
    plan = plan_gsc_requests(config, rows, day) if detail else [weekly_totals_request(day), weekly_page_request(day)]
    queue = [(a, b, d, 0) for a, b, d in plan]
    while queue:
        todo = [q for q in queue if not (cache / gsc_cache_name(*q)).exists()]
        done_now = [q for q in queue if q not in todo]
        for q in done_now:
            lines.append(f"cached  {gsc_cache_name(*q)}")
        if dry_run:
            lines += [f"would fetch  {gsc_cache_name(*q)}" for q in todo]
            break
        started = []
        for q in todo:
            try:
                started.append((q, dispatcher.start(*q)))
            except (RuntimeError, subprocess.CalledProcessError) as error:
                lines.append(f"failed  {gsc_cache_name(*q)}: {error}")
        next_queue = []
        for q, run_id in started:
            try:
                data = dispatcher.finish(run_id)
            except (RuntimeError, subprocess.CalledProcessError) as error:
                lines.append(f"failed  {gsc_cache_name(*q)} (run {run_id}): {error}")
                continue
            write_json(cache / gsc_cache_name(*q), data)
            lines.append(f"fetched {gsc_cache_name(*q)} (run {run_id})")
            a, b, dims, start_row = q
            full = any(len(r) >= GSC_PAGE_ROWS for r in data["rows"].values())
            if detail and dims and dims != ("date",) and full and start_row // GSC_PAGE_ROWS + 1 < max_pages:
                next_queue.append((a, b, dims, start_row + GSC_PAGE_ROWS))
        for q in done_now:  # cached full pages may still need their next page
            a, b, dims, start_row = q
            data = json.loads((cache / gsc_cache_name(*q)).read_text())
            full = any(len(r) >= GSC_PAGE_ROWS for r in data.get("rows", {}).values())
            if detail and dims and dims != ("date",) and full and start_row // GSC_PAGE_ROWS + 1 < max_pages:
                next_queue.append((a, b, dims, start_row + GSC_PAGE_ROWS))
        queue = next_queue
    return lines


def gsc_windows(day: date) -> dict:
    end = day - timedelta(days=3)
    return {
        "last_7d": (end - timedelta(days=6), end),
        "prior_7d": (end - timedelta(days=13), end - timedelta(days=7)),
        "last_28d": (end - timedelta(days=27), end),
        "prior_28d": (end - timedelta(days=55), end - timedelta(days=28)),
    }


def pull_gsc(gsc: SearchConsole, day: date) -> dict:
    windows = gsc_windows(day)
    data = {"property": gsc.property_url, "windows": {k: [a.isoformat(), b.isoformat()] for k, (a, b) in windows.items()}}
    data["totals"] = {name: gsc.totals(*span) for name, span in windows.items()}
    data["detail"] = True
    try:
        for dim in ("page", "query"):
            for name in ("last_28d", "prior_28d"):
                data[f"{dim}_{name}"] = gsc.query(*windows[name], dimensions=[dim])
    except GSCNotFetched:  # totals only this week; page and query detail need `gsc-fetch --detail`
        data["detail"] = False
        for dim in ("page", "query"):
            for name in ("last_28d", "prior_28d"):
                data.pop(f"{dim}_{name}", None)
        return data
    data["visibility"] = visibility(data["query_last_28d"])
    data["visibility_prior"] = visibility(data["query_prior_28d"])
    return data


def visibility(query_rows: list[dict]) -> dict:
    out = {"queries": len(query_rows), "top3": 0, "top10": 0, "top20": 0, "impressions_top10": 0.0}
    for row in query_rows:
        pos = row.get("position", 999)
        out["top3"] += pos <= 3
        out["top10"] += pos <= 10
        out["top20"] += pos <= 20
        if pos <= 10:
            out["impressions_top10"] += row.get("impressions", 0)
    return out


def page_movers(data: dict, limit=5) -> tuple[list, list]:
    prior = {r["page"]: r for r in data["page_prior_28d"]}
    moves = []
    for row in data["page_last_28d"]:
        before = prior.get(row["page"], {}).get("clicks", 0)
        moves.append((row["clicks"] - before, row["page"], before, row["clicks"]))
    current = {r["page"] for r in data["page_last_28d"]}
    for page, row in prior.items():
        if page not in current:
            moves.append((-row["clicks"], page, row["clicks"], 0))
    moves.sort()
    losers = [m for m in moves[:limit] if m[0] < 0]
    gainers = [m for m in reversed(moves[-limit:]) if m[0] > 0]
    return gainers, losers


def ctr_opportunities(data: dict, limit=8) -> list[dict]:
    """Queries on page one or just off it with many impressions and a weak CTR."""
    rows = [
        r
        for r in data["query_last_28d"]
        if 3 < r.get("position", 99) <= 12 and r.get("impressions", 0) >= 200 and r.get("ctr", 1) < 0.02
    ]
    return sorted(rows, key=lambda r: -r["impressions"])[:limit]


# ---------------------------------------------------------------- experiments


def page_metrics(gsc: SearchConsole, start: date, end: date, urls: list[str]) -> dict:
    wanted = {u.rstrip("/") for u in urls}
    rows = [r for r in gsc.query(start, end, dimensions=["page"]) if r["page"].rstrip("/") in wanted]
    return metrics(rows)


def query_metrics(gsc: SearchConsole, start: date, end: date, queries: list[str]) -> dict:
    wanted = {q.lower() for q in queries}
    rows = {r["query"]: r for r in gsc.query(start, end, dimensions=["query"]) if r["query"].lower() in wanted}
    return {q: metrics([rows[q]]) if q in rows else metrics([]) for q in queries}


def make_baseline(gsc, shipped: date, urls: list[str], queries: list[str], day: date) -> dict:
    end = min(shipped - timedelta(days=1), day - timedelta(days=3))
    start = end - timedelta(days=27)
    return {
        "window": {"start": start.isoformat(), "end": end.isoformat(), "days": 28},
        "page": page_metrics(gsc, start, end, urls),
        "pages": {u: page_metrics(gsc, start, end, [u]) for u in urls},
        "queries": query_metrics(gsc, start, end, queries),
        "site": gsc.totals(start, end),
        "fetched_at": datetime.now(PACIFIC).isoformat(timespec="seconds"),
    }


def backfill_baselines(gsc, rows: list[dict], day: date) -> list[str]:
    """Add the 28-day pre-change baseline to rows logged without one."""
    filled = []
    for row in rows:
        if (row.get("baseline") or {}).get("page") or not row.get("shipped_date") or row.get("change_type") in NOT_SCORED_BY_GSC:
            continue
        urls = row.get("destination_urls") or row.get("urls") or []
        if not urls:
            continue
        try:
            row["baseline"] = make_baseline(gsc, date.fromisoformat(row["shipped_date"]), urls, row.get("target_queries") or [], day)
            filled.append(row["id"])
        except GSCNotFetched:
            continue
    return filled


def due_review(row: dict, day: date):
    done = row.get("reviews") or {}
    due = sorted(
        ((d, name) for name, d in (row.get("review_dates") or {}).items() if d and date.fromisoformat(d) <= day),
    )
    # A review written today is redone, so running the loop twice in a day gives the same scorecard.
    pending = [(d, name) for d, name in due if name not in done or done[name].get("date") == day.isoformat()]
    return pending[-1][1] if pending else None


def judge(row: dict, stage: str, pre: dict, post: dict, pre_days: int, post_days: int, site_pre: dict, site_post: dict) -> dict:
    daily = lambda m, days: (m["clicks"] / days, m["impressions"] / days)  # noqa: E731
    pre_clicks, pre_impr = daily(pre, pre_days)
    post_clicks, post_impr = daily(post, post_days)
    site_pre_clicks, _ = daily(site_pre, pre_days) if site_pre else (None, None)
    site_post_clicks, _ = daily(site_post, post_days)
    page_change = change(post_clicks, pre_clicks)
    site_change = change(site_post_clicks, site_pre_clicks)
    relative = None
    if page_change is not None and site_change is not None and site_change > -1:
        relative = (1 + page_change) / (1 + site_change) - 1
    ctr_change = change(post["ctr"], pre["ctr"])
    pos_delta = None
    if post["position"] is not None and pre["position"] is not None:
        pos_delta = post["position"] - pre["position"]
    final = stage == "judge"
    result = {
        "relative_clicks_vs_site": relative,
        "page_clicks_change": page_change,
        "site_clicks_change": site_change,
        "ctr_change": ctr_change,
        "position_delta": pos_delta,
    }
    impressions_28d = post_impr * 28
    if post["impressions"] < MIN_IMPRESSIONS and pre["impressions"] < MIN_IMPRESSIONS:
        verdict, why = "inconclusive", f"Fewer than {MIN_IMPRESSIONS} impressions in both windows."
    elif pre["clicks"] == 0 or pre_clicks == 0:
        clicks_28d = post_clicks * 28
        if not final:
            verdict, why = "early_read", f"No pre-change clicks. About {clicks_28d:.0f} clicks and {impressions_28d:.0f} impressions per 28 days so far."
        elif clicks_28d >= 20:
            verdict, why = "winning", f"About {clicks_28d:.0f} clicks per 28 days from a zero baseline."
        elif impressions_28d < MIN_IMPRESSIONS:
            verdict, why = "losing", f"Under {MIN_IMPRESSIONS} impressions per 28 days at the final review."
        else:
            verdict, why = "neutral", f"About {clicks_28d:.0f} clicks and {impressions_28d:.0f} impressions per 28 days."
    else:
        better_ctr = ctr_change is not None and ctr_change >= LIFT and (pos_delta is None or pos_delta <= 1)
        gained = (relative is not None and relative >= LIFT) or better_ctr
        lost = (relative is not None and relative <= -LIFT) or (pos_delta is not None and pos_delta >= 2)
        verdict = "neutral" if gained == lost else ("winning" if gained else "losing")
        why = (
            f"Clicks per day {pct(page_change)} (site {pct(site_change)}, so {pct(relative)} against the site); "
            f"CTR {pct(ctr_change)}; position {'–' if pos_delta is None else f'{pos_delta:+.1f}'}."
        )
    action = {
        "winning": "keep and expand the pattern",
        "losing": "revert or rewrite" if final else "iterate",
        "neutral": "keep",
        "inconclusive": "wait for more data",
        "early_read": "keep",
    }[verdict]
    if not final and verdict in ("winning", "losing", "neutral"):
        why = "Preliminary. " + why
    result.update({"verdict": verdict, "action": action, "why": why})
    return result


def evaluate(gsc, rows: list[dict], day: date) -> tuple[list[dict], list[dict]]:
    """Score every row whose review date has passed. Returns (results, manual)."""
    results, manual = [], []
    end = day - timedelta(days=3)
    for row in rows:
        stage = due_review(row, day)
        if not stage:
            continue
        if row.get("change_type") in NOT_SCORED_BY_GSC:
            manual.append({"id": row["id"], "stage": stage, "change_type": row.get("change_type"), "success_metric": row.get("success_metric")})
            continue
        if gsc is None:
            manual.append({"id": row["id"], "stage": stage, "change_type": row.get("change_type"), "success_metric": "needs Search Console"})
            continue
        baseline = row.get("baseline") or {}
        shipped = date.fromisoformat(row["shipped_date"])
        start = max(shipped + timedelta(days=1), end - timedelta(days=27))
        post_days = (end - start).days + 1
        urls = row.get("destination_urls") or row.get("urls") or []
        review = {"date": day.isoformat(), "stage": stage, "window": {"start": start.isoformat(), "end": end.isoformat(), "days": post_days}}
        later, new_in_base = overlapping_changes(row, rows, start, end)
        if not baseline.get("page") or post_days < 7:
            review.update({"verdict": "inconclusive", "action": "wait for more data", "why": "No baseline recorded." if not baseline.get("page") else "Fewer than 7 finalized days since shipping."})
        elif new_in_base:
            review.update({"verdict": "inconclusive", "action": "wait for more data", "why": f"The page was new during the baseline (`{new_in_base[0]['id']}`), so the before numbers are not comparable."})
        elif later and row.get("change_type") not in NO_PRIOR_TRAFFIC:
            first = min(later, key=lambda o: o["shipped_date"])
            reverted = any("revert" in o["id"] for o in later)
            review.update({"verdict": "inconclusive", "action": "already rolled back" if reverted else "wait for more data",
                           "why": f"`{first['id']}` changed the same page on {first['shipped_date']}, before this review, so the two cannot be told apart. Test it again on its own if it still matters."})
            if reverted:
                review["taken"] = "already rolled back"
        else:
            try:
                post, start, post_days, caveat = post_page_metrics(gsc, row, start, end, urls)
            except GSCNotFetched:
                manual.append({"id": row["id"], "stage": stage, "change_type": row.get("change_type"), "success_metric": "needs page-level Search Console data (run `gsc-fetch` for this week's page run)"})
                continue
            except WindowMismatch as why:
                review.update({"verdict": "inconclusive", "action": "wait for more data", "why": str(why)})
                review["taken"] = action_taken(review)
                row.setdefault("reviews", {})[stage] = review
                results.append({"id": row["id"], "title": row.get("title"), "urls": urls, "change_type": row.get("change_type"), "pre": baseline.get("page"), **review})
                continue
            review["window"] = {"start": start.isoformat(), "end": end.isoformat(), "days": post_days}
            site_post = gsc.totals(start, end)
            try:
                queries = query_metrics(gsc, start, end, row["target_queries"][:10]) if row.get("target_queries") else None
            except GSCNotFetched:
                queries = None
            pre_days = (baseline.get("window") or {}).get("days") or 28
            review.update(judge(row, stage, baseline["page"], post, pre_days, post_days, baseline.get("site"), site_post))
            if later:
                caveat = f"{caveat} Later changes on this page: {', '.join(o['id'] for o in later)}.".strip()
            if caveat:
                review["why"] = f"{review['why']} {caveat}"
            review["page"] = post
            review["site"] = site_post
            if queries is not None:
                review["queries"] = queries
        review.setdefault("taken", action_taken(review))
        row.setdefault("reviews", {})[stage] = review
        results.append({"id": row["id"], "title": row.get("title"), "urls": urls, "change_type": row.get("change_type"), "pre": baseline.get("page"), **review})
    return results, manual


def overlapping_changes(row: dict, rows: list[dict], start: date, end: date) -> tuple[list[dict], list[dict]]:
    """Other logged changes on the same pages: (shipped after this one and before the review, new pages inside the baseline window)."""
    pages = {u.rstrip("/") for u in (row.get("destination_urls") or row.get("urls") or [])}
    base = (row.get("baseline") or {}).get("window") or {}
    later, new_in_base = [], []
    for other in rows:
        if other is row or other.get("change_type") in NOT_SCORED_BY_GSC:
            continue
        if not pages & {u.rstrip("/") for u in (other.get("destination_urls") or other.get("urls") or [])}:
            continue
        shipped = date.fromisoformat(other["shipped_date"])
        if shipped <= end and other["shipped_date"] > row["shipped_date"]:  # changed again before this review
            later.append(other)
        if other.get("change_type") in NO_PRIOR_TRAFFIC and base and base["start"] <= other["shipped_date"] <= base["end"]:
            new_in_base.append(other)
    return later, new_in_base


def action_taken(review: dict) -> str:
    """What the loop does with a verdict. Only a final losing verdict rolls a change back."""
    if review.get("verdict") == "losing" and review.get("action") == "revert or rewrite":
        return "rollback due"
    if review.get("verdict") == "losing":
        return "kept; rewrite candidate, the next review decides"
    if review.get("verdict") == "inconclusive":
        return "kept; waiting for data"
    return "kept"


def log_actions(config: dict, results: list[dict], day: date) -> None:
    """Append one line per verdict to experiments/actions.jsonl beside the ledger."""
    if not results:
        return
    path = ledger_path(config).parent / "actions.jsonl"
    path.parent.mkdir(parents=True, exist_ok=True)
    seen = set()
    if path.exists():
        for line in path.read_text().splitlines():
            if line.strip():
                old = json.loads(line)
                seen.add((old["date"], old["id"], old["stage"]))
    with path.open("a") as fh:
        for r in results:
            if (day.isoformat(), r["id"], r["stage"]) in seen:
                continue
            fh.write(json.dumps({"date": day.isoformat(), "id": r["id"], "stage": r["stage"], "verdict": r["verdict"], "taken": r.get("taken")}) + "\n")


class WindowMismatch(Exception):
    """The weekly page window cannot stand in for this review's post-change window."""


def post_page_metrics(gsc, row: dict, start: date, end: date, urls: list[str]):
    """Page metrics for the post-change window: exact if cached, else the weekly 28-day page run.

    Returns (metrics, start, days, caveat). Raises GSCNotFetched when neither is cached and
    WindowMismatch when the weekly window cannot fairly stand in for the exact one."""
    wanted = {u.rstrip("/") for u in urls}

    def pick(rows):
        matched = [r for r in rows if r["page"].rstrip("/") in wanted]
        if not matched and len(rows) >= GSC_PAGE_ROWS:
            raise WindowMismatch(f"The page is not among the {len(rows)} pages Search Console returned this window, so its numbers are unknown.")
        return metrics(matched)

    try:
        return pick(gsc.query(start, end, dimensions=["page"])), start, (end - start).days + 1, ""
    except GSCNotFetched:
        pass
    window_start = end - timedelta(days=27)
    rows = gsc.query(window_start, end, dimensions=["page"])  # raises GSCNotFetched when the page run is missing
    before = (start - window_start).days  # days of the window that fall before the change
    if before <= 0:
        return pick(rows), window_start, 28, ""
    if row.get("change_type") in NO_PRIOR_TRAFFIC:
        return pick(rows), start, (end - start).days + 1, ""
    if before <= PAGE_WINDOW_SLACK_DAYS:
        return pick(rows), window_start, 28, f"The window includes {before} day(s) before the change."
    raise WindowMismatch(f"The 28-day window includes {before} days from before the change, so it is scored once the window is clean.")


def upcoming(rows: list[dict], day: date, days=14) -> list[tuple]:
    out = []
    for row in rows:
        for name, d in (row.get("review_dates") or {}).items():
            if d and day < date.fromisoformat(d) <= day + timedelta(days=days) and name not in (row.get("reviews") or {}):
                out.append((d, name, row["id"]))
    return sorted(out)


# ---------------------------------------------------------------- DataForSEO


class DataForSEO:
    def __init__(self, login: str, password: str, opener=urllib.request.urlopen):
        token = base64.b64encode(f"{login}:{password}".encode()).decode()
        self.auth = f"Basic {token}"
        self.opener = opener
        self.cost = 0.0

    @classmethod
    def from_env(cls):
        login, password = os.environ.get("DATAFORSEO_LOGIN"), os.environ.get("DATAFORSEO_PASSWORD")
        if not login or not password:
            return None, ("No AI citation results this week. Run `seo.py dfs-plan`, make its calls through the DataForSEO connector, "
                          "then `seo.py dfs-ingest`. (DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD are only an optional REST fallback.)")
        return cls(login, password), None

    def live(self, path: str, task: dict):
        request = urllib.request.Request(
            f"{DATAFORSEO_API}/{path}",
            data=json.dumps([task]).encode(),
            headers={"Authorization": self.auth, "Content-Type": "application/json"},
            method="POST",
        )
        try:
            with self.opener(request, timeout=180) as response:
                body = json.loads(response.read())
        except urllib.error.HTTPError as error:
            raise RuntimeError(f"{path}: HTTP {error.code}") from None
        self.cost += float(body.get("cost") or 0)
        task_result = (body.get("tasks") or [{}])[0]
        if task_result.get("status_code") != 20000:
            raise RuntimeError(f"{path}: {task_result.get('status_code')} {task_result.get('status_message')}")
        return (task_result.get("result") or [None])[0]


def spend_log_path() -> Path:
    root = Path(os.environ.get("SEO_RAW_ROOT", "/mnt/project-files/seo"))
    root.mkdir(parents=True, exist_ok=True)
    return root / "dataforseo-spend.jsonl"


def month_spend(day: date) -> float:
    path = spend_log_path()
    if not path.exists():
        return 0.0
    total = 0.0
    for line in path.read_text().splitlines():
        if line.strip():
            entry = json.loads(line)
            if entry.get("date", "")[:7] == day.isoformat()[:7]:
                total += float(entry.get("actual_usd") or entry.get("estimated_usd") or 0)
    return total


def log_spend(day: date, site: str, estimated: float, actual: float, note: str, **extra) -> None:
    entry = {"date": day.isoformat(), "site": site, "estimated_usd": round(estimated, 4), "actual_usd": round(actual, 4), "note": note}
    entry.update(extra)
    with spend_log_path().open("a") as handle:
        handle.write(json.dumps(entry) + "\n")


def spend_entries() -> list[dict]:
    path = spend_log_path()
    if not path.exists():
        return []
    return [json.loads(line) for line in path.read_text().splitlines() if line.strip()]


def load_prompts(config: dict) -> dict:
    path = SEO_DIR / "ai-visibility" / "tracked-prompts.json"
    if config.get("public_repo") and (raw_dir(config) / "ai-visibility" / "tracked-prompts.json").exists():
        path = raw_dir(config) / "ai-visibility" / "tracked-prompts.json"
    return json.loads(path.read_text())


def estimate_cost(prompt_set: dict, engines: list[str], chatgpt_runs: int, labs: bool) -> float:
    per_prompt = sum(ENGINES[e][1] * (chatgpt_runs if e == "chatgpt" else 1) for e in engines)
    return len(prompt_set["prompts"]) * per_prompt + (LABS_ENDPOINT[1] if labs else 0)


GOOGLE_HOST = re.compile(r"(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$")
REDIRECT_PATHS = ("/goto", "/url", "/aclk")
DOMAIN_IN_TEXT = re.compile(r"^\s*(?:https?://)?(?:www\.)?([a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,})", re.IGNORECASE)
# Keys that hold pages the engine fetched but did not cite (ChatGPT's search_results).
NOT_CITED_KEYS = {"search_results", "fan_out_queries"}


def is_google_redirect(url: str) -> bool:
    parsed = urlparse(url)
    return bool(GOOGLE_HOST.search((parsed.hostname or "").lower())) and parsed.path in REDIRECT_PATHS


def breadcrumb_domain(text) -> str | None:
    match = DOMAIN_IN_TEXT.match(text) if isinstance(text, str) else None
    if not match:
        return None
    domain = match.group(1).lower()
    return None if GOOGLE_HOST.search(domain) else domain


def resolve_result_url(item: dict, key: str = "url") -> str | None:
    """The real URL of a result. DataForSEO now returns many Google results as
    google.com/goto?... redirects with domain google.com; the real site is then in
    the redirect's own url/q parameter, the breadcrumb, the domain field, or (for AI
    Overview references, from Dec 18 2026) the `source` field when it is a domain."""
    url = item.get(key)
    if not isinstance(url, str) or not url.startswith("http"):
        return None
    if not is_google_redirect(url):
        return url
    query = parse_qs(urlparse(url).query)
    for name in ("url", "q", "adurl"):
        target = (query.get(name) or [None])[0]
        if target and target.startswith("http") and not is_google_redirect(target) and not GOOGLE_HOST.search((urlparse(target).hostname or "").lower()):
            return target
    for field in ("breadcrumb", "domain", "source"):
        domain = breadcrumb_domain(item.get(field))
        if domain:
            return f"https://{domain}/"
    return None


def walk(node, urls: list, texts: list) -> None:
    if isinstance(node, dict):
        for key, value in node.items():
            if isinstance(value, str):
                if value.startswith("http") and key in ("url", "source_url", "link", "href", "cited_url"):
                    resolved = resolve_result_url(node, key)
                    if resolved:
                        urls.append(resolved)
                elif key in ("text", "markdown", "answer", "content", "title", "description", "snippet", "source", "domain"):
                    texts.append(value)
            elif key not in NOT_CITED_KEYS:
                walk(value, urls, texts)
    elif isinstance(node, list):
        for item in node:
            walk(item, urls, texts)


def organic_is_ours(item: dict, brand: dict) -> bool:
    url = resolve_result_url(item)
    if url and host_matches(url, brand["domain"]):
        return True
    if url:
        return False
    # Unresolved redirect: fall back to the site name Google shows.
    name = (item.get("website_name") or "").strip().lower()
    if not name:
        return False
    return name in (brand.get("name", "").lower(), brand["domain"].lower()) or any(re.fullmatch(p, name, re.IGNORECASE) for p in brand.get("patterns", []))


URL_IN_TEXT = re.compile(r"https?://[^\s)\]\"'>]+")


def extract(engine: str, result, domain: str, brand: dict | None = None) -> dict:
    if result is None:
        return {"answered": False, "urls": [], "text": "", "organic_rank": None}
    brand = brand or {"name": "", "domain": domain}
    organic_rank = None
    if engine == "google":
        items = result.get("items") or []
        overview = [i for i in items if i.get("type") == "ai_overview"]
        for item in items:
            if item.get("type") == "organic" and organic_rank is None and organic_is_ours(item, brand):
                organic_rank = item.get("rank_group")
        urls, texts = [], []
        walk(overview, urls, texts)
        text = "\n".join(texts)
        urls.extend(URL_IN_TEXT.findall(text))
        # A Google answer is the SERP itself; the AI Overview may be absent.
        return {"answered": True, "urls": sorted(set(urls)), "text": text, "organic_rank": organic_rank, "ai_overview": bool(overview)}
    urls, texts = [], []
    walk(result, urls, texts)
    text = "\n".join(texts)
    urls.extend(URL_IN_TEXT.findall(text))
    return {"answered": bool(urls or text.strip()), "urls": sorted(set(urls)), "text": text, "organic_rank": None, "ai_overview": None}


def brand_hits(brand: dict, extracted: dict) -> dict:
    domain = (brand.get("domain") or "").strip().lower()
    # A brand with no domain is matched on its name patterns only ("" is in every text).
    cited_urls = [u for u in extracted["urls"] if domain and host_matches(u, domain)]
    named = any(re.search(p, extracted["text"], re.IGNORECASE) for p in brand.get("patterns", [])) or bool(domain and domain in extracted["text"].lower())
    return {"cited": bool(cited_urls), "named": named, "urls": cited_urls}


def task_for(engine: str, prompt: dict, location: int) -> dict:
    lang = prompt.get("lang", "en")
    if engine == "chatgpt":
        task = {"keyword": prompt["text"], "location_code": location, "language_code": lang, "force_web_search": True}
    elif engine == "google":
        task = {"keyword": prompt["text"], "location_code": location, "language_code": lang, "depth": 20, "load_async_ai_overview": True}
    elif engine == "ai_mode":
        task = {"keyword": prompt["text"], "location_code": location, "language_code": lang}
    else:
        task = {"user_prompt": prompt["text"], "model_name": "sonar"}
    return task


def ask(client: DataForSEO, engine: str, prompt: dict, location: int):
    return client.live(ENGINES[engine][0], task_for(engine, prompt, location))


def attempt_from(engine: str, result, prompt_set: dict) -> dict:
    brand = prompt_set["brand"]
    extracted = extract(engine, result, brand["domain"], brand)
    ours = brand_hits(brand, extracted)
    others = {c["name"]: brand_hits(c, extracted) for c in prompt_set.get("competitors", [])}
    return {
        "answered": extracted["answered"],
        "cited": ours["cited"],
        "named": ours["named"],
        "our_urls": ours["urls"],
        "organic_rank": extracted["organic_rank"],
        "ai_overview": extracted.get("ai_overview"),
        "competitors_visible": sorted(n for n, h in others.items() if h["cited"] or h["named"]),
        "cited_domains": sorted({(urlparse(u).hostname or "").removeprefix("www.") for u in extracted["urls"]} - {""}),
    }


def combine(attempts: list[dict]) -> dict:
    good = [a for a in attempts if "error" not in a]
    if not good:
        return {"answered": False, "errors": [a["error"] for a in attempts]}
    majority = len(good) // 2 + 1
    cited_runs = sum(a["cited"] for a in good)
    named_runs = sum(a["named"] for a in good)
    return {
        "answered": any(a["answered"] for a in good),
        "cited": cited_runs >= majority,
        "named": named_runs >= majority,
        "cited_any_run": cited_runs > 0,
        "runs": len(good),
        "our_urls": sorted({u for a in good for u in a["our_urls"]}),
        "organic_rank": good[0]["organic_rank"],
        "ai_overview": good[0]["ai_overview"],
        "competitors_visible": sorted({n for a in good for n in a["competitors_visible"]}),
        "cited_domains": sorted({d for a in good for d in a["cited_domains"]}),
    }


def run_ai(client: DataForSEO, prompt_set: dict, engines: list[str], chatgpt_runs: int) -> dict:
    brand = prompt_set["brand"]
    location = prompt_set.get("location_code", 2840)
    rows = []
    for prompt in prompt_set["prompts"]:
        row = {"id": prompt["id"], "text": prompt["text"], "intent": prompt.get("intent"), "engines": {}}
        for engine in engines:
            runs = chatgpt_runs if engine == "chatgpt" else 1
            attempts = []
            for _ in range(runs):
                try:
                    attempts.append(attempt_from(engine, ask(client, engine, prompt, location), prompt_set))
                except RuntimeError as error:
                    attempts.append({"error": str(error)})
            row["engines"][engine] = combine(attempts)
        rows.append(row)
    return {"brand": brand, "location_code": location, "engines": engines, "chatgpt_runs": chatgpt_runs, "results": rows, "summary": summarise_ai(rows, engines, brand["name"])}


def summarise_ai(rows: list[dict], engines: list[str], brand_name: str) -> dict:
    summary = {"prompts": len(rows), "engines": {}}
    our_urls: dict[str, int] = {}
    for engine in engines:
        answers = [r["engines"].get(engine, {}) for r in rows]
        answered = [a for a in answers if a.get("answered")]
        visible = [a for a in answered if a.get("cited") or a.get("named")]
        brands: dict[str, int] = {brand_name: len(visible)}
        for a in answered:
            for name in a.get("competitors_visible", []):
                brands[name] = brands.get(name, 0) + 1
            for url in a.get("our_urls", []):
                our_urls[url] = our_urls.get(url, 0) + 1
        total = sum(brands.values())
        summary["engines"][engine] = {
            "answered": len(answered),
            "cited": sum(bool(a.get("cited")) for a in answered),
            "named": sum(bool(a.get("named")) for a in answered),
            "visible": len(visible),
            "share_of_voice": len(visible) / total if total else 0.0,
            "top_brands": sorted(brands.items(), key=lambda kv: -kv[1])[:8],
        }
        if engine == "google":
            summary["engines"][engine]["ai_overview_present"] = sum(bool(a.get("ai_overview")) for a in answered)
            summary["engines"][engine]["organic_top10"] = sum(1 for a in answered if (a.get("organic_rank") or 99) <= 10)
    summary["any_engine_cited"] = sum(any(r["engines"].get(e, {}).get("cited") for e in engines) for r in rows)
    summary["any_engine_visible"] = sum(any(r["engines"].get(e, {}).get("cited") or r["engines"].get(e, {}).get("named") for e in engines) for r in rows)
    summary["top_our_urls"] = sorted(our_urls.items(), key=lambda kv: -kv[1])[:10]
    return summary


def previous_ai_summary(config: dict, day: date):
    """Latest AI snapshot before today: the raw folder first, then the repo's history."""
    candidates = []
    for folder in (raw_dir(config) / "ai-visibility", SEO_DIR / "ai-visibility" / "snapshots"):
        if folder.exists():
            candidates += [p for p in folder.glob("20*.json") if p.stem < day.isoformat()]
    if not candidates:
        return None, None
    latest = max(candidates, key=lambda p: p.stem)
    data = json.loads(latest.read_text())
    return latest.stem, data.get("summary")


def labs_overview(client: DataForSEO, domain: str, location: int):
    return labs_from(client.live(LABS_ENDPOINT[0], {"target": domain, "location_code": location, "language_code": "en"}))


def labs_from(result):
    items = (result or {}).get("items") or []
    organic = (items[0].get("metrics") or {}).get("organic") if items else None
    if not organic:
        return None
    keys = ("count", "etv", "pos_1", "pos_2_3", "pos_4_10", "pos_11_20")
    return {k: organic.get(k) for k in keys}


# ---------------------------------------------------------------- DataForSEO through the connector
#
# The session that runs the loop holds the DataForSEO MCP connector, not REST
# credentials. dfs-plan writes the week's requests; the session sends each one
# with mcp__DataForSEO__api_request (method POST, the request's path and data,
# noAiMode true) and hands the raw response to dfs-save; dfs-ingest parses them.

DEFAULT_WEEKLY_PROMPTS = 0  # 0 = every tracked prompt
DEFAULT_CHATGPT_RUNS = 3
MCP_REQUESTS = "requests.json"


def week_start(day: date) -> date:
    return day - timedelta(days=day.weekday())


def dfs_week_dir(config: dict, day: date) -> Path:
    return raw_dir(config) / "dfs" / week_start(day).isoformat()


def weekly_prompts(prompt_set: dict, limit: int | None) -> list[dict]:
    """The prompts asked every week: `weekly_core` ids if the prompt file names
    them, otherwise buyer-intent prompts first, then file order."""
    prompts = prompt_set["prompts"]
    core = prompt_set.get("weekly_core")
    if core:
        by_id = {p["id"]: p for p in prompts}
        chosen = [by_id[i] for i in core if i in by_id]
    else:
        chosen = [p for p in prompts if p.get("intent") == "buyer"] + [p for p in prompts if p.get("intent") != "buyer"]
    return chosen if not limit else chosen[:limit]


def request_id(site: str, week: date, engine: str, key: str) -> str:
    return re.sub(r"[^a-z0-9-]+", "-", f"{site}-{week.isoformat()}-{engine}-{key}".lower()).strip("-")


def saved_requests() -> dict[str, list[dict]]:
    """Spend-log entries written by dfs-save, by request id."""
    out: dict[str, list[dict]] = {}
    for entry in spend_entries():
        if entry.get("request_id"):
            out.setdefault(entry["request_id"], []).append(entry)
    return out


def request_state(entry: dict, saved: dict) -> str:
    logged = saved.get(entry["id"], [])
    if any(e.get("status") == "ok" for e in logged):
        return "done"
    if any(float(e.get("actual_usd") or 0) > 0 for e in logged):
        return "error_paid"  # charged and failed: not asked again this week
    return "pending"


def read_plan(folder: Path):
    path = folder / MCP_REQUESTS
    return json.loads(path.read_text()) if path.exists() else None


def reserved_elsewhere(config: dict, day: date, saved: dict) -> float:
    """Cost of requests other sites planned this month and have not run yet."""
    root = Path(os.environ.get("SEO_RAW_ROOT", "/mnt/project-files/seo"))
    total = 0.0
    for path in root.glob(f"*/dfs/*/{MCP_REQUESTS}"):
        plan = json.loads(path.read_text())
        if plan.get("site") == config["site"] or plan.get("month") != day.isoformat()[:7]:
            continue
        total += sum(r["estimate_usd"] for r in plan["requests"] if request_state(r, saved) == "pending")
    return total


def plan_requests(config: dict, prompt_set: dict, day: date, engines: list[str], max_prompts: int | None, labs: bool, chatgpt_runs: int = DEFAULT_CHATGPT_RUNS) -> list[dict]:
    week = week_start(day)
    location = prompt_set.get("location_code", 2840)
    folder = dfs_week_dir(config, day)
    out = []
    for prompt in weekly_prompts(prompt_set, max_prompts):
        for engine in engines:
            runs = max(1, chatgpt_runs) if engine == "chatgpt" else 1
            for run in range(1, runs + 1):
                # ChatGPT answers vary, so it is sampled several times; each run is its own request.
                rid = request_id(config["site"], week, engine, prompt["id"] + (f"-r{run}" if runs > 1 else ""))
                out.append({
                    "id": rid, "engine": engine, "prompt_id": prompt["id"], "run": run,
                    "method": "POST", "path": f"/v3/{ENGINES[engine][0]}", "noAiMode": True,
                    "data": [task_for(engine, prompt, location)],
                    "estimate_usd": ENGINES[engine][1],
                    "response_path": str(folder / "responses" / f"{rid}.json"),
                })
    if labs:
        rid = request_id(config["site"], week, "labs", "domain-rank-overview")
        out.append({
            "id": rid, "engine": "labs", "prompt_id": None,
            "method": "POST", "path": f"/v3/{LABS_ENDPOINT[0]}", "noAiMode": True,
            "data": [{"target": config["domain"], "location_code": location, "language_code": "en"}],
            "estimate_usd": LABS_ENDPOINT[1],
            "response_path": str(folder / "responses" / f"{rid}.json"),
        })
    return out


def dfs_plan(config: dict, day: date, engines: list[str], max_prompts: int | None, labs: bool, cap: float, dry_run=False,
             chatgpt_runs: int = DEFAULT_CHATGPT_RUNS) -> tuple[dict, str | None]:
    prompt_set = load_prompts(config)
    saved = saved_requests()
    requests = plan_requests(config, prompt_set, day, engines, max_prompts, labs, chatgpt_runs)
    for r in requests:
        r["status"] = request_state(r, saved)
    pending = [r for r in requests if r["status"] == "pending"]
    estimate = round(sum(r["estimate_usd"] for r in pending), 4)
    spent = round(month_spend(day), 4)
    reserved = round(reserved_elsewhere(config, day, saved), 4)
    plan = {
        "site": config["site"], "domain": config["domain"], "week": week_start(day).isoformat(), "month": day.isoformat()[:7],
        "generated_at": datetime.now(PACIFIC).isoformat(timespec="seconds"),
        "tool": "mcp__DataForSEO__api_request", "cap_usd": cap, "chatgpt_runs": max(1, chatgpt_runs) if "chatgpt" in engines else 0,
        "month_spend_usd": spent, "reserved_other_sites_usd": reserved, "estimate_pending_usd": estimate,
        "counts": {"total": len(requests), "pending": len(pending), "done": sum(r["status"] == "done" for r in requests)},
        "requests": requests,
    }
    if spent + reserved + estimate > cap + 1e-9:
        return plan, (f"Refused: this plan would cost about ${estimate:.2f}, ${spent:.2f} is spent this month and ${reserved:.2f} "
                      f"is planned by other sites, which passes the ${cap:.0f} monthly cap. Nothing was written; plan fewer prompts (--max-prompts).")
    if not dry_run:
        write_json(dfs_week_dir(config, day) / MCP_REQUESTS, plan)
    return plan, None


def find_request(config: dict, day: date, rid: str):
    plan = read_plan(dfs_week_dir(config, day))
    if not plan:
        raise SystemExit("No requests.json for this week. Run `seo.py dfs-plan` first.")
    for r in plan["requests"]:
        if r["id"] == rid:
            return plan, r
    raise SystemExit(f"{rid} is not in this week's plan.")


def unwrap(envelope: dict):
    """(status, cost, result, task data) from a saved response. Accepts the full
    API response (noAiMode true) and, as a fallback, the connector's compact form."""
    if "tasks" in envelope:
        task = (envelope.get("tasks") or [{}])[0]
        cost = float(task.get("cost") if task.get("cost") is not None else envelope.get("cost") or 0)
        status = "ok" if task.get("status_code") == 20000 else "error"
        return status, cost, (task.get("result") or [None])[0], task.get("data") or {}, task.get("status_message")
    if "items" in envelope or "result" in envelope:
        ok = envelope.get("status_code") in (None, 20000)
        result = (envelope.get("result") or [None])[0] if "result" in envelope else {"items": envelope.get("items") or []}
        return ("ok" if ok else "error"), None, result, {}, envelope.get("status_message")
    return "error", 0.0, None, {}, "not a DataForSEO response"


CHECKED_FIELDS = ("keyword", "user_prompt", "target", "location_code", "language_code", "model_name")


def verify_response(request: dict, envelope: dict) -> list[str] | None:
    """Differences between a saved response and the request that was planned:
    endpoint, location, language and prompt or keyword. None when the response
    carries no echo of its request (the connector's compact form)."""
    if "tasks" not in envelope:
        return None
    task = (envelope.get("tasks") or [{}])[0]
    problems = []
    path = task.get("path")
    if isinstance(path, list) and path:
        got = "/" + "/".join(str(part) for part in path)
        if got.rstrip("/") != request["path"].rstrip("/"):
            problems.append(f"endpoint {got}, planned {request['path']}")
    else:
        problems.append("no endpoint in the response")
    data = task.get("data") or {}
    planned = request["data"][0]
    for field in CHECKED_FIELDS:
        if field in planned and data.get(field) != planned[field]:
            problems.append(f"{field} {data.get(field)!r}, planned {planned[field]!r}")
    return problems


def read_response(path: Path) -> dict:
    """A saved connector response. When the session saves a large tool result to
    a file, the file holds the MCP content list ([{"type": "text", "text": "..."}]),
    not the API JSON itself, so unwrap that first."""
    data = json.loads(path.read_text())
    if isinstance(data, list) and data and all(isinstance(x, dict) and x.get("type") == "text" for x in data):
        data = json.loads("".join(x.get("text", "") for x in data))
    if not isinstance(data, dict):
        raise ValueError("not a DataForSEO response")
    return data


def dfs_save(config: dict, day: date, rid: str, source: Path | None, cap: float, extra: dict | None = None) -> tuple[int, str]:
    plan, request = find_request(config, day, rid)
    saved = saved_requests()
    if request_state(request, saved) == "done":
        return 0, f"{rid} was already saved and paid for; nothing logged again."
    target = Path(request["response_path"])
    path = source or target
    if not path.exists():
        return 1, f"No response at {path}. Save the connector's output there, or pass --from with the file the tool saved."
    try:
        envelope = read_response(path)
    except (json.JSONDecodeError, ValueError):
        return 1, f"{path} is not a DataForSEO response. Save the connector's raw output."
    status, cost, result, data, message = unwrap(envelope)
    problems = verify_response(request, envelope)
    task_id = ((envelope.get("tasks") or [{}])[0].get("id")) if "tasks" in envelope else envelope.get("id")
    cost_known = cost is not None
    actual = cost if cost_known else request["estimate_usd"]
    # The same DataForSEO task is never charged twice in the ledger.
    if task_id and any(e.get("task_id") == task_id and float(e.get("actual_usd") or 0) > 0 for e in spend_entries()):
        actual = 0.0
    note = f"mcp {request['engine']} {request.get('prompt_id') or ''}".strip()
    if problems:
        # Paid for but not what was planned: log the cost, keep it out of the results.
        log_spend(day, config["site"], request["estimate_usd"], actual, note, request_id=rid, status="mismatch",
                  cost_known=cost_known, task_id=task_id, problems=problems, **{"via": "mcp", **(extra or {})})
        rejected = target.parent.parent / "rejected" / f"{rid}.json"
        rejected.parent.mkdir(parents=True, exist_ok=True)
        rejected.write_text(json.dumps(envelope, ensure_ascii=False))
        return 1, f"{rid}: rejected, the response does not match the plan ({'; '.join(problems)}). Cost ${actual:.4f} logged; not used and not asked again this week."
    if problems is None and status == "ok":
        status = "unverified"  # no request echo, so it cannot be checked; kept out of the results
    target.parent.mkdir(parents=True, exist_ok=True)
    if path != target:
        target.write_text(json.dumps(envelope, ensure_ascii=False))
    log_spend(day, config["site"], request["estimate_usd"], actual, note,
              request_id=rid, status=status, cost_known=cost_known, task_id=task_id, **{"via": "mcp", **(extra or {})})
    total = month_spend(day)
    line = f"{rid}: {status}, ${actual:.4f}" + ("" if cost_known else " (estimated; the response had no cost, so call with noAiMode true)") + f". Month to date ${total:.2f} of ${cap:.0f}."
    if status == "unverified":
        line += " It carries no copy of its request, so it is not used in the results; call with noAiMode true."
    elif status != "ok":
        line += f" DataForSEO said: {message}."
    if total >= cap:
        return 3, line + " STOP: the monthly cap is reached; make no more DataForSEO calls this month."
    return 0, line


def dfs_ingest(config: dict, day: date) -> tuple[dict | None, str]:
    plan = read_plan(dfs_week_dir(config, day))
    if not plan:
        return None, "No requests.json for this week. Run `seo.py dfs-plan` first."
    prompt_set = load_prompts(config)
    saved = saved_requests()
    by_prompt: dict[str, dict[str, list]] = {}
    labs, cost, missing, done = None, 0.0, [], 0
    for r in plan["requests"]:
        state = request_state(r, saved)
        path = Path(r["response_path"])
        cost += sum(float(e.get("actual_usd") or 0) for e in saved.get(r["id"], []))
        if state != "done" or not path.exists():
            missing.append(r["id"])
            if r["engine"] != "labs":
                by_prompt.setdefault(r["prompt_id"], {}).setdefault(r["engine"], []).append({"error": "not run" if state == "pending" else "failed"})
            continue
        envelope = json.loads(path.read_text())
        if verify_response(r, envelope):  # checked again before anything is read from it
            missing.append(r["id"])
            if r["engine"] != "labs":
                by_prompt.setdefault(r["prompt_id"], {}).setdefault(r["engine"], []).append({"error": "does not match the plan"})
            continue
        done += 1
        _, _, result, _, _ = unwrap(envelope)
        if r["engine"] == "labs":
            labs = labs_from(result)
        else:
            by_prompt.setdefault(r["prompt_id"], {}).setdefault(r["engine"], []).append(attempt_from(r["engine"], result, prompt_set))
    engines = [e for e in ENGINES if any(r["engine"] == e for r in plan["requests"])]
    prompts = {p["id"]: p for p in prompt_set["prompts"]}
    rows = [{"id": pid, "text": prompts.get(pid, {}).get("text", pid), "intent": prompts.get(pid, {}).get("intent"), "engines": {e: combine(a) for e, a in by_prompt[pid].items()}}
            for pid in dict.fromkeys(r["prompt_id"] for r in plan["requests"] if r["engine"] != "labs")]
    ai = {
        "brand": prompt_set["brand"], "location_code": prompt_set.get("location_code", 2840), "engines": engines,
        "chatgpt_runs": plan.get("chatgpt_runs", 1), "results": rows, "summary": summarise_ai(rows, engines, prompt_set["brand"]["name"]),
        "site": config["site"], "date": day.isoformat(), "week": plan["week"], "source": "mcp",
        "cost_usd": round(cost, 4), "labs": labs,
        "coverage": {"planned": len(plan["requests"]), "saved": done, "missing": missing},
    }
    write_json(raw_dir(config) / "ai-visibility" / f"{day}.json", ai)
    s = ai["summary"]
    parts = [f"{ENGINE_LABELS[e]} {v['cited']}/{v['answered']} cited" for e, v in s["engines"].items()]
    return ai, (f"{len(rows)} prompts; " + "; ".join(parts) + f". Saved {done}/{len(plan['requests'])} responses, cost ${cost:.2f}."
                + (f" Missing: {len(missing)}." if missing else ""))


DFS_WORKFLOW_REPO = "coglyde/ocx-software"
DFS_WORKFLOW = "dataforseo-ai-citations.yml"


def pending_plans(day: date, sites: list[str] | None = None) -> list[tuple[str, dict]]:
    """(site, request) for every request still to call this week, across all sites."""
    root = Path(os.environ.get("SEO_RAW_ROOT", "/mnt/project-files/seo"))
    saved = saved_requests()
    out = []
    for path in sorted(root.glob(f"*/dfs/{week_start(day).isoformat()}/{MCP_REQUESTS}")):
        plan = json.loads(path.read_text())
        if sites and plan["site"] not in sites:
            continue
        out += [(plan["site"], r) for r in plan["requests"] if request_state(r, saved) == "pending"]
    return out


def actions_payload(requests: list[dict]) -> str:
    import gzip
    compact = [{"id": r["id"], "path": r["path"], "data": r["data"]} for r in requests]
    return base64.b64encode(gzip.compress(json.dumps(compact, separators=(",", ":")).encode(), 9)).decode()


def parse_ocx_dfs(log: str) -> tuple[dict, list[dict], dict]:
    header, records, summary = {}, [], {}
    for line in log.splitlines():
        if "OCX_DFS " not in line:
            continue
        rec = json.loads(line.split("OCX_DFS ", 1)[1])
        if "plan" in rec:
            header = rec
        elif "complete" in rec:
            summary = rec
        elif "id" in rec:
            records.append(rec)
    return header, records, summary


class DFSActions:
    """Runs dataforseo-ai-citations.yml in coglyde/ocx-software and reads its log."""

    def __init__(self, poll_seconds=30, timeout_seconds=95 * 60):
        self.poll_seconds, self.timeout_seconds = poll_seconds, timeout_seconds

    def start(self, payload: str, month_spend: float, cap: float) -> str:
        run = gh_json(["--method", "POST", "-H", "X-GitHub-Api-Version: 2026-03-10",
                       f"repos/{DFS_WORKFLOW_REPO}/actions/workflows/{DFS_WORKFLOW}/dispatches",
                       "-f", "ref=main", "-f", f"inputs[plan]={payload}",
                       "-f", f"inputs[month_spend_usd]={month_spend:.4f}", "-f", f"inputs[cap_usd]={cap:g}"]) or {}
        if not run.get("workflow_run_id"):
            raise RuntimeError("the dispatch returned no run id")
        return str(run["workflow_run_id"])

    def finish(self, run_id: str) -> tuple[str, str]:
        waited = 0
        while True:
            run = gh_json([f"repos/{DFS_WORKFLOW_REPO}/actions/runs/{run_id}"]) or {}
            if run.get("status") == "completed":
                break
            if waited >= self.timeout_seconds:
                raise RuntimeError(f"run {run_id} did not finish in {self.timeout_seconds // 60} minutes")
            time.sleep(self.poll_seconds)
            waited += self.poll_seconds
        # A run stopped at the cap still holds paid responses, so its log is read either way.
        return run_log(run_id, DFS_WORKFLOW_REPO), run.get("conclusion") or "unknown"


def dfs_actions(day: date, dispatcher, cap: float, sites: list[str] | None = None, dry_run: bool = False) -> tuple[int, list[str]]:
    pending = pending_plans(day, sites)
    if not pending:
        return 0, ["Nothing to call: no site has pending requests this week. Run `seo.py dfs-plan` in each repo first."]
    estimate = round(sum(r["estimate_usd"] for _, r in pending), 4)
    spent = round(month_spend(day), 4)
    by_site: dict[str, int] = {}
    for site, _ in pending:
        by_site[site] = by_site.get(site, 0) + 1
    lines = [f"{len(pending)} requests ({', '.join(f'{s} {n}' for s, n in sorted(by_site.items()))}), estimate ${estimate:.2f}; "
             f"month to date ${spent:.2f} of ${cap:.0f}."]
    if spent + estimate > cap + 1e-9:
        return 2, lines + ["Refused: that would pass the monthly cap. Plan fewer prompts."]
    payload = actions_payload([r for _, r in pending])
    if len(payload) > 60000:
        return 2, lines + [f"Refused: the plan is {len(payload)} characters, too long for one dispatch. Run it per site (--sites)."]
    if dry_run:
        return 0, lines + [f"Dry run: dispatch payload {len(payload)} characters; nothing started."]
    run_id = dispatcher.start(payload, spent, cap)
    log, conclusion = dispatcher.finish(run_id)
    header, records, summary = parse_ocx_dfs(log)
    site_of = {r["id"]: site for site, r in pending}
    saved = rejected = skipped = 0
    stop = False
    with tempfile_dir() as tmp:
        for rec in records:
            rid = rec["id"]
            if rec.get("skipped"):
                skipped += 1
                continue
            if rid not in site_of:
                lines.append(f"{rid}: not in this week's plan, ignored.")
                continue
            path = Path(tmp) / f"{rid}.json"
            path.write_text(json.dumps(rec.get("response") or {}))
            code, line = dfs_save({"site": site_of[rid]}, day, rid, path, cap, extra={"via": "actions", "run_id": run_id})
            if code == 1:
                rejected += 1
                lines.append(line)
            else:
                saved += 1
                stop = stop or code == 3
    missing = len(pending) - saved - rejected - skipped
    lines.insert(0, f"Run {run_id} ({conclusion}): saved {saved}, rejected {rejected}, skipped at the cap {skipped}, missing {missing}; "
                    f"run cost ${float(summary.get('cost') or 0):.4f}. Month to date now ${month_spend(day):.2f} of ${cap:.0f}.")
    if header.get("error") or summary.get("error"):
        lines.append(f"The workflow said: {header.get('error') or summary.get('error')}")
    if stop:
        lines.append("STOP: the monthly cap is reached.")
    return (0 if saved == len(pending) else 1), lines


def tempfile_dir():
    import tempfile
    return tempfile.TemporaryDirectory()


def week_ai(config: dict, day: date):
    """This week's connector results, if dfs-ingest has run."""
    folder = raw_dir(config) / "ai-visibility"
    week = week_start(day).isoformat()
    for path in sorted(folder.glob("20*.json"), reverse=True) if folder.exists() else []:
        data = json.loads(path.read_text())
        if data.get("source") == "mcp" and data.get("week") == week and path.stem <= day.isoformat():
            return data
    return None


# ---------------------------------------------------------------- PostHog

POSTHOG_SQL = """
SELECT
  multiIf(
    match(src, 'chatgpt|openai'), 'ChatGPT',
    match(src, 'perplexity'), 'Perplexity',
    match(src, 'gemini|bard\\\\.google'), 'Gemini',
    match(src, 'copilot'), 'Copilot',
    match(src, 'claude\\\\.ai'), 'Claude',
    match(src, 'meta\\\\.ai'), 'Meta AI',
    match(src, 'google'), 'Google (organic and ads)',
    match(src, 'bing'), 'Bing',
    match(src, 'duckduckgo|yahoo|ecosia|brave|yandex|baidu|qwant'), 'Other search',
    src = '' OR src = '$direct', 'Direct or unknown',
    'Other referral') AS source,
  if(timestamp >= now() - INTERVAL 7 DAY, 'last_7d', 'prior_7d') AS period,
  count(DISTINCT person_id) AS visitors
FROM (
  SELECT timestamp, person_id,
    lower(coalesce(toString(properties.$referring_domain), toString(properties.$initial_referring_domain),
                   toString(person.properties.$initial_referring_domain), '')) AS src
  FROM events
  WHERE event = '$pageview' AND timestamp >= now() - INTERVAL 14 DAY
    AND endsWith(coalesce(toString(properties.$host), ''), '{domain}')
)
GROUP BY source, period
ORDER BY period, visitors DESC
"""
AI_SOURCES = {"ChatGPT", "Perplexity", "Gemini", "Copilot", "Claude", "Meta AI"}

# First-touch landing pages over 28 days. Some sites send no $referring_domain on
# pageviews (TEF), so the first-touch $initial_* properties come first and the
# pageview's own referrer is the fallback. Google is kept for comparison, with its
# pages other than the homepage folded into one row to keep the result small.
POSTHOG_LANDING_SQL = """
WITH landings AS (
  SELECT person_id, min(timestamp) AS first_t, argMin(pth, timestamp) AS landing_path,
         argMin(lbl, timestamp) AS landing_source
  FROM (
    SELECT person_id, timestamp,
      coalesce(nullIf(toString(properties.$initial_pathname), ''), toString(properties.$pathname), '') AS pth,
      multiIf(
        match(src, 'chatgpt|openai'), 'ChatGPT',
        match(src, 'perplexity'), 'Perplexity',
        match(src, 'gemini|bard\\\\.google'), 'Gemini',
        match(src, 'copilot'), 'Copilot',
        match(src, 'claude\\\\.ai'), 'Claude',
        match(src, 'meta\\\\.ai'), 'Meta AI',
        match(src, 'google'), 'Google',
        '') AS lbl
    FROM (
      SELECT person_id, timestamp, properties,
        lower(coalesce(nullIf(toString(properties.$initial_referring_domain), ''), toString(properties.$referring_domain), '')) AS src
      FROM events
      WHERE event = '$pageview' AND timestamp >= now() - INTERVAL 28 DAY
        AND endsWith(coalesce(toString(properties.$host), ''), '{domain}')
    )
  )
  GROUP BY person_id
  HAVING landing_source != ''
),
conv AS (
  SELECT person_id, min(timestamp) AS conv_t
  FROM events
  WHERE event IN ({events}) AND timestamp >= now() - INTERVAL 28 DAY
  GROUP BY person_id
)
SELECT l.landing_source AS source,
  if(l.landing_source = 'Google' AND l.landing_path != '/', '(other pages)', l.landing_path) AS path,
  count() AS visitors,
  countIf(c.conv_t >= l.first_t) AS converted
FROM landings AS l LEFT JOIN conv AS c ON l.person_id = c.person_id
GROUP BY source, path
ORDER BY source, visitors DESC
"""
MIN_LANDING_VISITORS = 30  # below this a conversion rate is noise


def posthog_sql(config: dict) -> str:
    return POSTHOG_SQL.replace("{domain}", config["domain"])


def posthog_result_path(config: dict, day: date) -> Path:
    return raw_dir(config) / "posthog" / f"{day.isoformat()}-connector.json"


def posthog_landing_sql(config: dict) -> str | None:
    events = config.get("posthog_conversion_events") or []
    if not events:
        return None
    quoted = ", ".join("'" + re.sub(r"[^A-Za-z0-9_$]", "", e) + "'" for e in events)
    return POSTHOG_LANDING_SQL.replace("{domain}", config["domain"]).replace("{events}", quoted)


def posthog_landing_path(config: dict, day: date) -> Path:
    return raw_dir(config) / "posthog" / f"{day.isoformat()}-landing.json"


def summarise_landing(results) -> dict:
    """Per source: visitors, conversions and homepage landings; top AI landing pages."""
    sources: dict = {}
    pages = []
    for source, path, visitors, converted in results:
        s = sources.setdefault(source, {"visitors": 0, "converted": 0, "home": 0, "home_converted": 0})
        s["visitors"] += visitors
        s["converted"] += converted
        if path == "/":
            s["home"] += visitors
            s["home_converted"] += converted
        if source in AI_SOURCES:
            pages.append((visitors, converted, source, path))
    ai = {"visitors": 0, "converted": 0, "home": 0, "home_converted": 0}
    for source, s in sources.items():
        if source in AI_SOURCES:
            for k in ai:
                ai[k] += s[k]
    pages.sort(key=lambda r: (-r[0], -r[1], r[3]))
    return {"sources": sources, "ai": ai, "top_ai_pages": pages[:8]}


def read_landing(config: dict, day: date):
    """A landing result saved from the PostHog connector in the last three days."""
    folder = raw_dir(config) / "posthog"
    for back in range(0, 4):
        path = folder / f"{(day - timedelta(days=back)).isoformat()}-landing.json"
        if path.exists():
            data = json.loads(path.read_text())
            results = data.get("results", data) if isinstance(data, dict) else data
            return summarise_landing(results)
    return None


# ---------------------------------------------------------------- Search Console AI features (read by hand)


def gsc_ai_dir(config: dict) -> Path:
    return raw_dir(config) / "gsc-ai"


def save_gsc_ai(config: dict, day: date, start: date, end: date, clicks: int, impressions: int, pages: list | None = None) -> Path:
    if end < start or clicks < 0 or impressions < clicks:
        raise ValueError("Check the dates, and that clicks are at most impressions.")
    data = {"source": "Search Console > Performance > Generative AI (Beta), read in a live session",
            "read_on": day.isoformat(), "start": start.isoformat(), "end": end.isoformat(),
            "clicks": clicks, "impressions": impressions, "pages": pages or []}
    return write_json(gsc_ai_dir(config) / f"{day.isoformat()}.json", data)


def read_gsc_ai(config: dict, day: date, max_age_days: int = 7) -> tuple:
    """(latest read within max_age_days, the read before it) from gsc-ai/."""
    folder = gsc_ai_dir(config)
    files = sorted(p for p in folder.glob("20*.json") if p.stem <= day.isoformat()) if folder.exists() else []
    if not files:
        return None, None
    latest = json.loads(files[-1].read_text())
    if (day - date.fromisoformat(files[-1].stem)).days > max_age_days:
        return None, latest
    previous = json.loads(files[-2].read_text()) if len(files) > 1 else None
    return latest, previous


def site_totals_for(gsc, start: date, end: date):
    """Site totals for a window from the cached date rows, or None if not covered."""
    try:
        return gsc.totals(start, end) if gsc else None
    except (GSCNotFetched, RuntimeError):
        return None


def bucket_posthog(results) -> dict:
    out: dict = {}
    for source, period, visitors in results:
        out.setdefault(source, {"last_7d": 0, "prior_7d": 0})[period] = visitors
    return out


def read_posthog_file(config: dict, day: date):
    """A result saved from the PostHog connector in the last three days."""
    folder = raw_dir(config) / "posthog"
    for back in range(0, 4):
        path = folder / f"{(day - timedelta(days=back)).isoformat()}-connector.json"
        if path.exists():
            data = json.loads(path.read_text())
            results = data.get("results", data) if isinstance(data, dict) else data
            return bucket_posthog(results)
    return None


def pull_posthog(config: dict, opener=urllib.request.urlopen, day: date | None = None):
    saved = read_posthog_file(config, day or today())
    if saved is not None:
        return saved, None
    key = os.environ.get("POSTHOG_PERSONAL_API_KEY")
    project = config.get("posthog_project_id")
    if not key:
        return None, ("No PostHog result was saved for this week, so referral visitors were skipped. "
                      "Run `seo.py posthog-sql` with the PostHog connector first.")
    if not project:
        return None, "site.json has no posthog_project_id, so referral visitors were skipped."
    host = os.environ.get("POSTHOG_HOST", "https://us.posthog.com").rstrip("/")
    body = {"query": {"kind": "HogQLQuery", "query": posthog_sql(config)}}
    request = urllib.request.Request(
        f"{host}/api/projects/{project}/query/",
        data=json.dumps(body).encode(),
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with opener(request, timeout=120) as response:
            payload = json.loads(response.read())
    except urllib.error.HTTPError as error:
        return None, f"PostHog returned HTTP {error.code} for project {project}, so referral visitors were skipped."
    return bucket_posthog(payload.get("results", [])), None


# ---------------------------------------------------------------- scorecard


def scorecard(config: dict, day: date, gsc_data, ai, ai_prev, labs, posthog, results, manual, coming, rows, notes, spend, gsc_ai=None, landing=None) -> str:
    lines = [f"# {config['name']} SEO scorecard, {day.isoformat()}", ""]
    lines.append(f"Generated {datetime.now(PACIFIC):%Y-%m-%d %H:%M} Pacific by `marketing/seo/scripts/seo.py weekly`. Search Console uses finalized data, which lags about three days.")
    lines.append("")
    if notes:
        lines += ["## Missing this week", ""] + [f"- {n}" for n in notes] + [""]

    if gsc_data:
        t = gsc_data["totals"]
        w = gsc_data["windows"]
        lines += [
            "## Search", "",
            f"Windows: last 7 days {w['last_7d'][0]} to {w['last_7d'][1]}; last 28 days {w['last_28d'][0]} to {w['last_28d'][1]}.", "",
            "| Window | Clicks | Change | Impressions | Change | CTR | Avg position |",
            "|---|---:|---:|---:|---:|---:|---:|",
        ]
        for cur, prev, label in (("last_7d", "prior_7d", "7 days"), ("last_28d", "prior_28d", "28 days")):
            a, b = t[cur], t[prev]
            lines.append(
                f"| {label} | {num(a['clicks'])} | {pct(change(a['clicks'], b['clicks']))} | {num(a['impressions'])} | "
                f"{pct(change(a['impressions'], b['impressions']))} | {pct(a['ctr'], False)} (was {pct(b['ctr'], False)}) | "
                f"{num(a['position'], 1)} (was {num(b['position'], 1)}) |"
            )
        if not gsc_data.get("detail", True):
            lines += ["", "Query detail was not fetched this week (totals only), so visibility, page movers and click-through opportunities are left out. Experiment verdicts use the weekly page run."]
        else:
            v, vp = gsc_data["visibility"], gsc_data["visibility_prior"]
            lines += [
                "", "### Overall visibility (queries by average position, 28 days)", "",
                "| | Queries | Top 3 | Top 10 | Top 20 |", "|---|---:|---:|---:|---:|",
                f"| Now | {v['queries']} | {v['top3']} | {v['top10']} | {v['top20']} |",
                f"| Prior 28 days | {vp['queries']} | {vp['top3']} | {vp['top10']} | {vp['top20']} |",
            ]
            gainers, losers = page_movers(gsc_data)
            if gainers or losers:
                lines += ["", "### Pages that moved (clicks, 28 days against the prior 28)", ""]
                lines += [f"- Up: {p} {num(b)} → {num(a)}" for _, p, b, a in gainers]
                lines += [f"- Down: {p} {num(b)} → {num(a)}" for _, p, b, a in losers]
            opps = ctr_opportunities(gsc_data)
            if opps:
                lines += ["", "### Click-through opportunities (position 4 to 12, CTR under 2%)", "",
                          "| Query | Impressions | Clicks | CTR | Position |", "|---|---:|---:|---:|---:|"]
                lines += [f"| {r['query']} | {num(r['impressions'])} | {num(r['clicks'])} | {pct(r['ctr'], False)} | {num(r['position'], 1)} |" for r in opps]
        lines.append("")

    if gsc_ai:
        read, previous, site = gsc_ai.get("read"), gsc_ai.get("previous"), gsc_ai.get("site")
        ctr = read["clicks"] / read["impressions"] if read["impressions"] else 0
        lines += ["## Google AI features (Search Console page, read by hand)", "",
                  f"{read['start']} to {read['end']}, read on {read['read_on']}. The Search Console API has no AI breakdown, "
                  "so this comes from the Performance > Generative AI page (Beta). Google does not say exactly how it counts these.", "",
                  "| | Clicks | Impressions | CTR |", "|---|---:|---:|---:|",
                  f"| AI features | {num(read['clicks'])} | {num(read['impressions'])} | {pct(ctr, False)} |"]
        if site:
            lines.append(f"| Whole site, same days | {num(site['clicks'])} | {num(site['impressions'])} | {pct(site['ctr'], False)} |")
        if previous:
            lines += ["", f"Previous read ({previous['start']} to {previous['end']}): {num(previous['clicks'])} clicks, {num(previous['impressions'])} impressions "
                      f"({pct(change(read['clicks'], previous['clicks']))} clicks)."]
        if site and site["clicks"]:
            lines += ["", f"AI features carry {read['clicks'] / site['clicks']:.0%} of the site's clicks for these days."]
        if read.get("pages"):
            lines += ["", "Top pages in AI features:"] + [f"- {p['page']}: {num(p['clicks'])} clicks, {num(p['impressions'])} impressions" for p in read["pages"][:5]]
        lines.append("")

    if ai:
        s = ai["summary"]
        prev_date, prev = ai_prev
        lines += ["## AI citations", "",
                  f"{s['prompts']} tracked prompts. Cited means the answer links our domain; visible means cited or named. "
                  f"ChatGPT is asked {ai['chatgpt_runs']} time(s) per prompt and counts as cited when a majority of runs cite us. "
                  "Moves of one or two prompts are noise." + (f" Compared with {prev_date}." if prev_date else ""), "",
                  "| Engine | Cited | Change | Visible | Share of voice |", "|---|---:|---:|---:|---:|"]
        for engine, e in s["engines"].items():
            before = ((prev or {}).get("engines") or {}).get(engine, {}).get("cited")
            delta = "–" if before is None else f"{e['cited'] - before:+d}"
            lines.append(f"| {ENGINE_LABELS[engine]} | {e['cited']}/{e['answered']} | {delta} | {e['visible']}/{e['answered']} | {e['share_of_voice']:.0%} |")
        before_any = (prev or {}).get("any_engine_cited")
        lines += ["", f"Cited by at least one engine: {s['any_engine_cited']}/{s['prompts']}" + ("" if before_any is None else f" (was {before_any})") + "."]
        never = [r["text"] for r in ai["results"] if not any(r["engines"].get(e, {}).get("cited") or r["engines"].get(e, {}).get("named") for e in ai["engines"])]
        if never:
            lines += ["", "Not visible on any engine:"] + [f"- {t}" for t in never[:10]]
        if s["top_our_urls"]:
            lines += ["", "Our most-cited pages:"] + [f"- {u} ({n})" for u, n in s["top_our_urls"][:5]]
        lines.append("")
    if labs:
        lines += ["## Estimated Google visibility (DataForSEO Labs)", "",
                  f"{num(labs.get('count'))} ranking keywords, about {num(labs.get('etv'))} estimated monthly visits, "
                  f"{num((labs.get('pos_1') or 0) + (labs.get('pos_2_3') or 0) + (labs.get('pos_4_10') or 0))} keywords in the top 10.", ""]

    if posthog:
        lines += ["## Visitors by source (PostHog, distinct people, last 7 days)", "",
                  "| Source | Last 7 days | Prior 7 days | Change |", "|---|---:|---:|---:|"]
        for source, v in sorted(posthog.items(), key=lambda kv: -kv[1]["last_7d"]):
            lines.append(f"| {source} | {v['last_7d']} | {v['prior_7d']} | {pct(change(v['last_7d'], v['prior_7d']))} |")
        ai_now = sum(v["last_7d"] for s_, v in posthog.items() if s_ in AI_SOURCES)
        ai_before = sum(v["prior_7d"] for s_, v in posthog.items() if s_ in AI_SOURCES)
        lines += ["", f"AI assistants together: {ai_now} (was {ai_before}).", ""]

    if landing:
        events = ", ".join(f"`{e}`" for e in config.get("posthog_conversion_events") or [])
        lines += ["## Where AI visitors land (PostHog, last 28 days)", "",
                  f"People by first referrer, the first page they landed on, and how many then fired {events}. "
                  f"A rate on fewer than {MIN_LANDING_VISITORS} people is noise.", "",
                  "| Source | People | Converted | Rate | Landed on homepage |", "|---|---:|---:|---:|---:|"]
        rows_ = [("AI assistants together", landing["ai"])] + sorted(landing["sources"].items(), key=lambda kv: -kv[1]["visitors"])
        for source, v in rows_:
            if not v["visitors"]:
                continue
            rate = v["converted"] / v["visitors"]
            flag = "" if v["visitors"] >= MIN_LANDING_VISITORS else " (few)"
            lines.append(f"| {source} | {v['visitors']} | {v['converted']} | {rate:.0%}{flag} | {v['home'] / v['visitors']:.0%} |")
        if landing["top_ai_pages"]:
            lines += ["", "Top AI landing pages:"] + [f"- {path} ({source}): {n} people, {c} converted" for n, c, source, path in landing["top_ai_pages"]]
        lines.append("")

    lines += ["## Experiments", ""]
    if results:
        counts = {}
        for r in results:
            counts[r["verdict"]] = counts.get(r["verdict"], 0) + 1
        lines += ["Verdicts: " + ", ".join(f"{n} {v}" for v, n in sorted(counts.items())) + ".", ""]
        lines += ["| Change | Stage | Verdict | Taken | Why |", "|---|---|---|---|---|"]
        for r in results:
            lines.append(f"| `{r['id']}` | {r['stage']} | **{r['verdict']}** | {r.get('taken') or r['action']} | {r['why']} |")
        lines.append("")
        rollbacks = [r["id"] for r in results if r.get("taken") == "rollback due"]
        lines += ["Rollbacks due (ship a revert and log it with `log-change`): " + ", ".join(f"`{i}`" for i in rollbacks) if rollbacks else "No rollbacks due.", ""]
    else:
        lines += ["No Search Console reviews were due this week.", ""]
    if manual:
        lines += ["Due, scored outside Search Console (read PostHog or the change itself):"]
        lines += [f"- `{m['id']}` ({m['change_type']}, {m['stage']}): {m['success_metric']}" for m in manual]
        lines.append("")
    if coming:
        lines += ["Coming due in the next 14 days:"] + [f"- {d} {name}: `{rid}`" for d, name, rid in coming] + [""]
    week_ago = day - timedelta(days=7)
    posts = [r for r in rows if r.get("change_type") == "new_post" and week_ago < date.fromisoformat(r["shipped_date"]) <= day]
    lines += ["## Publishing", "", f"New posts logged in the last 7 days: {len(posts)} (target: 1 a week)."]
    lines += [f"- {r.get('title') or r['id']}" for r in posts]
    lines.append("")
    if spend is not None:
        lines += ["## DataForSEO spend", "", spend, ""]
    return "\n".join(lines).rstrip() + "\n"


# ---------------------------------------------------------------- commands


def cmd_weekly(args) -> int:
    config = load_config()
    day = today()
    out = raw_dir(config)
    notes, gsc_data, ai, labs, posthog, spend_line = [], None, None, None, None, None
    rows_path = ledger_path(config)
    rows = read_ledger(rows_path)

    gsc, missing = get_gsc(config)
    missing_gsc = bool(missing)
    if missing:
        notes.append(missing)
    else:
        try:
            gsc_data = pull_gsc(gsc, day)
            write_json(out / "gsc" / f"{day}.json", gsc_data)
        except GSCNotFetched:
            notes.append("Search Console data for this week is not fetched yet, so the search section was skipped. Run `seo.py gsc-fetch` first.")
        except RuntimeError as error:
            notes.append(f"Search Console failed: {error}")
            gsc = None

    filled = backfill_baselines(gsc, rows, day) if gsc else []
    results, manual = evaluate(gsc, rows, day)
    if getattr(gsc, "truncated", None):
        notes.append(f"Search Console returned a full page of {GSC_PAGE_ROWS} rows for {len(gsc.truncated)} request(s), so pages beyond it count as unknown; totals are unaffected.")
    if (results or filled) and not args.dry_run:
        write_ledger(rows_path, rows)
        log_actions(config, results, day)
        write_json(out / "experiments" / f"{day}.json", {"results": results, "manual": manual})

    if args.skip_ai:
        notes.append("The AI citation check was skipped on request (--skip-ai).")
    elif week_ai(config, day):
        ai = week_ai(config, day)
        labs = ai.get("labs")
        coverage = ai.get("coverage") or {}
        if coverage.get("missing"):
            notes.append(f"{len(coverage['missing'])} of this week's {coverage.get('planned')} DataForSEO requests were not run, so those answers count as unanswered.")
        spend_line = (f"Connector run this week: ${ai.get('cost_usd', 0):.2f} for {coverage.get('saved')}/{coverage.get('planned')} requests. "
                      f"Month to date ${month_spend(day):.2f} of the ${monthly_cap():.0f} cap, across all sites.")
    elif read_plan(dfs_week_dir(config, day)):
        notes.append("This week's DataForSEO plan exists but `seo.py dfs-ingest` has not run, so the AI citation section was skipped (no REST run, so nothing is asked twice).")
    else:
        client, missing = DataForSEO.from_env()
        if missing:
            notes.append(missing)
        else:
            ai, labs, spend_line = run_ai_with_cap(client, config, day, args, notes)

    posthog, missing = pull_posthog(config)
    if missing:
        notes.append(missing)
    elif posthog:
        write_json(out / "posthog" / f"{day}.json", posthog)

    landing = None
    if not config.get("posthog_conversion_events"):
        notes.append("site.json has no posthog_conversion_events, so AI landing pages were skipped.")
    else:
        landing = read_landing(config, day)
        if landing is None:
            notes.append("No PostHog landing result was saved this week, so AI landing pages were skipped. Run `seo.py posthog-sql --landing` with the PostHog connector.")

    gsc_ai = None
    read, previous = read_gsc_ai(config, day)
    if read:
        site = site_totals_for(gsc, date.fromisoformat(read["start"]), date.fromisoformat(read["end"])) if not missing_gsc else None
        gsc_ai = {"read": read, "previous": previous, "site": site}
    else:
        notes.append("No Search Console AI-features read in the last 7 days (Performance > Generative AI has no API; a live session saves it with `seo.py gsc-ai-save`).")

    ai_prev = previous_ai_summary(config, day) if ai else (None, None)
    text = scorecard(config, day, gsc_data, ai, ai_prev, labs, posthog, results, manual, upcoming(rows, day), rows, notes, spend_line, gsc_ai, landing)
    if args.dry_run:
        print(text)
        return 0
    target = reports_dir(config) / f"{day}.md"
    target.write_text(text)
    print(f"Scorecard: {target}")
    print(f"Raw data: {out}")
    for note in notes:
        print(f"Missing: {note}")
    return 0


def run_ai_with_cap(client, config, day, args, notes):
    prompt_set = load_prompts(config)
    engines = args.engines or list(ENGINES)
    runs = args.chatgpt_runs
    estimate = estimate_cost(prompt_set, engines, runs, labs=not args.no_labs)
    cap = monthly_cap()
    spent = month_spend(day)
    if read_plan(dfs_week_dir(config, day)):
        notes.append("The REST AI check was skipped: this week already has a connector plan, so the same prompts are not asked twice.")
        return None, None, None
    if spent + estimate > cap:
        notes.append(f"The AI citation check was skipped: it would cost about ${estimate:.2f} and ${spent:.2f} of the ${cap:.0f} monthly cap is already spent.")
        return None, None, f"Skipped. Month to date ${spent:.2f} of ${cap:.0f}; this run would cost about ${estimate:.2f}."
    if args.dry_run:
        return None, None, f"Dry run. This run would cost about ${estimate:.2f}; month to date ${spent:.2f} of ${cap:.0f}."
    ai = run_ai(client, prompt_set, engines, runs)
    labs = None
    if not args.no_labs:
        try:
            labs = labs_overview(client, config["domain"], prompt_set.get("location_code", 2840))
        except RuntimeError as error:
            notes.append(f"DataForSEO Labs overview failed: {error}")
    ai.update({"site": config["site"], "date": day.isoformat(), "cost_usd": round(client.cost, 4), "labs": labs})
    write_json(raw_dir(config) / "ai-visibility" / f"{day}.json", ai)
    log_spend(day, config["site"], estimate, client.cost, "weekly AI citation check")
    total = spent + (client.cost or estimate)
    return ai, labs, f"This run cost ${client.cost:.2f} (estimate ${estimate:.2f}). Month to date ${total:.2f} of the ${cap:.0f} cap, across all sites."


def monthly_cap() -> float:
    return float(os.environ.get("SEO_DATAFORSEO_MONTHLY_CAP_USD", "30"))


def cmd_dfs_plan(args) -> int:
    config = load_config()
    day = today()
    engines = args.engines or list(ENGINES)
    plan, refused = dfs_plan(config, day, engines, args.max_prompts or None, labs=not args.no_labs, cap=monthly_cap(), dry_run=args.dry_run, chatgpt_runs=args.chatgpt_runs)
    c = plan["counts"]
    print(f"{config['name']}, week of {plan['week']}: {c['total']} requests ({c['pending']} to call, {c['done']} already saved). "
          f"Estimate ${plan['estimate_pending_usd']:.2f}. Month to date ${plan['month_spend_usd']:.2f}, other sites planned "
          f"${plan['reserved_other_sites_usd']:.2f}, cap ${plan['cap_usd']:.0f}.")
    if refused:
        print(refused)
        return 2
    if args.dry_run:
        print("Dry run: nothing written.")
        return 0
    path = dfs_week_dir(config, day) / MCP_REQUESTS
    print(f"Plan: {path}")
    print("For each request with status pending: call mcp__DataForSEO__api_request with its method, path, data and noAiMode true,")
    print("then `seo.py dfs-save --id ID` (add --from FILE when the tool saved its output to a file). Stop if dfs-save says STOP.")
    return 0


def cmd_dfs_save(args) -> int:
    config = load_config()
    code, line = dfs_save(config, today(), args.id, Path(args.from_file) if args.from_file else None, monthly_cap())
    print(line)
    return code


def cmd_dfs_actions(args) -> int:
    sites = [s.strip() for s in (args.sites or "").split(",") if s.strip()] or None
    code, lines = dfs_actions(today(), DFSActions(), monthly_cap(), sites, args.dry_run)
    for line in lines:
        print(line)
    return code


def cmd_dfs_ingest(args) -> int:
    config = load_config()
    ai, line = dfs_ingest(config, today())
    print(line)
    return 0 if ai else 1


def cmd_ai(args) -> int:
    config = load_config()
    prompt_set = load_prompts(config)
    engines = args.engines or list(ENGINES)
    estimate = estimate_cost(prompt_set, engines, args.chatgpt_runs, labs=not args.no_labs)
    day = today()
    print(f"{len(prompt_set['prompts'])} prompts × {', '.join(engines)}: about ${estimate:.2f}. Month to date: ${month_spend(day):.2f}.")
    if args.estimate:
        return 0
    client, missing = DataForSEO.from_env()
    if missing:
        print(missing)
        return 1
    notes: list[str] = []
    ai, _, line = run_ai_with_cap(client, config, day, args, notes)
    if line:
        print(line)
    for note in notes:
        print(note)
    return 0 if ai else 1


def cmd_evaluate(args) -> int:
    config = load_config()
    day = today()
    gsc, missing = get_gsc(config)
    if missing:
        print(missing)
        return 1
    rows_path = ledger_path(config)
    rows = read_ledger(rows_path)
    filled = backfill_baselines(gsc, rows, day)
    results, manual = evaluate(gsc, rows, day)
    if not args.dry_run and (results or filled):
        write_ledger(rows_path, rows)
        log_actions(config, results, day)
    for r in results:
        print(f"{r['id']}: {r['stage']} {r['verdict']} ({r.get('taken') or r['action']}). {r['why']}")
    for m in manual:
        print(f"{m['id']}: {m['stage']} due, score it by hand ({m['success_metric']}).")
    if not results and not manual:
        print("Nothing due.")
    return 0


def cmd_log_change(args) -> int:
    config = load_config()
    shipped = date.fromisoformat(args.shipped_date) if args.shipped_date else today()
    if args.type not in WAITING_RULES and args.type not in NOT_SCORED_BY_GSC:
        raise SystemExit(f"Unknown --type. Use one of: {', '.join(sorted(set(WAITING_RULES) | NOT_SCORED_BY_GSC))}.")
    queries = [q.strip() for q in (args.queries or "").split(",") if q.strip()]
    slug = re.sub(r"[^a-z0-9]+", "-", (args.slug or urlparse(args.url[0]).path or "home").lower()).strip("-") or "home"
    row = {
        "id": f"{config['site']}-{shipped}-{slug}",
        "batch_id": args.batch or f"{shipped}",
        "shipped_date": shipped.isoformat(),
        "shipped_at": datetime.now(PACIFIC).isoformat(timespec="seconds") if not args.shipped_date else None,
        "site": config["site"],
        "property": config["gsc_property"],
        "repo": config.get("repo"),
        "urls": args.url,
        "change_type": args.type,
        "commit_sha": args.sha,
        "title": args.title,
        "hypothesis": args.hypothesis,
        "target_queries": queries,
        "success_metric": args.success_metric or "Clicks, CTR and position on the page and its target queries, against the rest of the site",
        "waiting_rule": args.type,
        "review_dates": {name: (shipped + timedelta(days=n)).isoformat() for name, n in WAITING_RULES.get(args.type, {}).items()},
        "baseline": None,
        "notes": args.notes,
        "logged_at": datetime.now(PACIFIC).isoformat(timespec="seconds"),
    }
    gsc, missing = get_gsc(config)
    try:
        if missing:
            raise GSCNotFetched(missing)
        row["baseline"] = make_baseline(gsc, shipped, args.url, queries, today())
    except GSCNotFetched:
        print("The row is logged without a baseline. The next gsc-fetch and weekly run add it.")
    rows_path = ledger_path(config)
    rows = read_ledger(rows_path)
    if any(r["id"] == row["id"] for r in rows):
        raise SystemExit(f"{row['id']} is already in the ledger. Pass --slug to name this change.")
    rows.append(row)
    write_ledger(rows_path, rows)
    print(f"Logged {row['id']} in {rows_path}. Reviews: {row['review_dates'] or 'score by hand'}.")
    return 0


def cmd_gsc_fetch(args) -> int:
    config = load_config()
    day = today()
    rows = read_ledger(ledger_path(config))
    lines = gsc_fetch(config, rows, day, ActionsDispatcher(), max_pages=args.max_pages, dry_run=args.dry_run, detail=args.detail)
    for line in lines:
        print(line)
    return 1 if any(line.startswith("failed") for line in lines) else 0


def cmd_posthog_sql(args) -> int:
    config = load_config()
    if args.landing:
        sql = posthog_landing_sql(config)
        if not sql:
            print("site.json has no posthog_conversion_events, so there is no landing query.", file=sys.stderr)
            return 1
        print(f"-- Run in PostHog project {config.get('posthog_project_id')} with the connector (execute-sql).")
        print("-- Save the rows as {\"results\": [[source, path, visitors, converted], ...]} to:")
        print(f"-- {posthog_landing_path(config, today())}")
        print(sql)
        return 0
    print(f"-- Run in PostHog project {config.get('posthog_project_id')} with the connector (execute-sql).")
    print(f"-- Save the result rows ([source, period, visitors], or the connector's JSON with 'results') to:")
    print(f"-- {posthog_result_path(config, today())}")
    print(posthog_sql(config))
    return 0


def cmd_gsc_ai_save(args) -> int:
    config = load_config()
    pages = []
    for item in args.page or []:
        url, clicks, impressions = item
        pages.append({"page": url, "clicks": int(clicks), "impressions": int(impressions)})
    try:
        path = save_gsc_ai(config, today(), date.fromisoformat(args.start), date.fromisoformat(args.end),
                           args.clicks, args.impressions, pages)
    except ValueError as error:
        print(error, file=sys.stderr)
        return 1
    print(f"Saved {path}")
    return 0


def parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="command", required=True)

    def ai_flags(sp):
        sp.add_argument("--engines", nargs="*", choices=list(ENGINES))
        sp.add_argument("--chatgpt-runs", type=int, default=3)
        sp.add_argument("--no-labs", action="store_true", help="skip the DataForSEO Labs domain overview")
        sp.add_argument("--dry-run", action="store_true", help="print, write nothing, spend nothing")

    weekly = sub.add_parser("weekly", help="pull everything and write the scorecard")
    weekly.add_argument("--skip-ai", action="store_true", help="skip the paid DataForSEO calls")
    ai_flags(weekly)
    weekly.set_defaults(func=cmd_weekly)

    ai = sub.add_parser("ai", help="run only the AI citation check")
    ai.add_argument("--estimate", action="store_true", help="print the cost and stop")
    ai_flags(ai)
    ai.set_defaults(func=cmd_ai)

    ev = sub.add_parser("evaluate", help="score experiments whose review date has passed")
    ev.add_argument("--dry-run", action="store_true")
    ev.set_defaults(func=cmd_evaluate)

    fetch = sub.add_parser("gsc-fetch", help="pull this week's Search Console data through GitHub Actions")
    fetch.add_argument("--max-pages", type=int, default=4, help=f"pages of {GSC_PAGE_ROWS} rows per page/query request")
    fetch.add_argument("--dry-run", action="store_true", help="print the plan, dispatch nothing")
    fetch.add_argument("--detail", action="store_true", help="also fetch page and query rows (several more workflow runs)")
    fetch.set_defaults(func=cmd_gsc_fetch)

    plan = sub.add_parser("dfs-plan", help="write this week's DataForSEO requests for the connector, with their cost")
    plan.add_argument("--engines", nargs="*", choices=list(ENGINES))
    plan.add_argument("--max-prompts", type=int, default=DEFAULT_WEEKLY_PROMPTS, help="prompts per site this week (default 0 = every tracked prompt)")
    plan.add_argument("--chatgpt-runs", type=int, default=DEFAULT_CHATGPT_RUNS, help=f"ChatGPT samples per prompt (default {DEFAULT_CHATGPT_RUNS}; cited = a majority)")
    plan.add_argument("--no-labs", action="store_true", help="leave out the Labs domain overview")
    plan.add_argument("--dry-run", action="store_true", help="print the cost, write nothing")
    plan.set_defaults(func=cmd_dfs_plan)

    save = sub.add_parser("dfs-save", help="check and save one connector response, and log its cost")
    save.add_argument("--id", required=True)
    save.add_argument("--from", dest="from_file", help="file holding the raw response (for example the one the tool saved)")
    save.set_defaults(func=cmd_dfs_save)

    act = sub.add_parser("dfs-actions", help="run every site's pending DataForSEO requests in GitHub Actions and save the responses")
    act.add_argument("--sites", help="comma-separated site keys (default: all with a plan this week)")
    act.add_argument("--dry-run", action="store_true", help="print the count, cost and payload size, start nothing")
    act.set_defaults(func=cmd_dfs_actions)

    ingest = sub.add_parser("dfs-ingest", help="parse this week's saved responses into the AI-citation results")
    ingest.set_defaults(func=cmd_dfs_ingest)

    phq = sub.add_parser("posthog-sql", help="print the visitors-by-source query for the PostHog connector")
    phq.add_argument("--landing", action="store_true", help="print the AI landing-pages and conversions query instead")
    phq.set_defaults(func=cmd_posthog_sql)

    gai = sub.add_parser("gsc-ai-save", help="save a read of Search Console's Generative AI report (no API, read by hand)")
    gai.add_argument("--start", required=True, help="first day shown (YYYY-MM-DD)")
    gai.add_argument("--end", required=True, help="last day shown (YYYY-MM-DD)")
    gai.add_argument("--clicks", type=int, required=True)
    gai.add_argument("--impressions", type=int, required=True)
    gai.add_argument("--page", nargs=3, action="append", metavar=("URL", "CLICKS", "IMPRESSIONS"), help="a top page; repeat")
    gai.set_defaults(func=cmd_gsc_ai_save)

    log = sub.add_parser("log-change", help="add a shipped change to the experiment ledger")
    log.add_argument("--url", action="append", required=True)
    log.add_argument("--type", required=True)
    log.add_argument("--title", required=True)
    log.add_argument("--hypothesis", required=True)
    log.add_argument("--queries")
    log.add_argument("--sha")
    log.add_argument("--shipped-date")
    log.add_argument("--slug")
    log.add_argument("--batch")
    log.add_argument("--success-metric")
    log.add_argument("--notes")
    log.set_defaults(func=cmd_log_change)
    return p


def main(argv=None) -> int:
    args = parser().parse_args(argv)
    return args.func(args)


if __name__ == "__main__":
    sys.exit(main())
