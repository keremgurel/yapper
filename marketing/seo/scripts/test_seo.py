"""Offline tests for seo.py. Run: python3 -m unittest discover -s marketing/seo/scripts -p 'test_seo.py'"""

import io
import json
import os
import sys
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))
import seo  # noqa: E402


class FakeResponse:
    def __init__(self, payload, ok=True):
        self.payload, self.ok, self.status_code = payload, ok, 200 if ok else 500

    def json(self):
        return json.loads(json.dumps(self.payload))


class FakeSession:
    """Answers Search Console queries from a table keyed by dimensions."""

    def __init__(self, pages, queries, total):
        self.pages, self.queries, self.total = pages, queries, total
        self.calls = []

    def post(self, endpoint, json=None, timeout=None):
        self.calls.append(json)
        dims = json["dimensions"]
        if dims == ["page"]:
            rows = [{"keys": [p], **m} for p, m in self.pages.items()]
        elif dims == ["query"]:
            rows = [{"keys": [q], **m} for q, m in self.queries.items()]
        else:
            rows = [dict(self.total)]
        return FakeResponse({"rows": rows[json["startRow"]:json["startRow"] + json["rowLimit"]]})


class FakeHTTP:
    def __init__(self, payload):
        self.payload = payload
        self.requests = []

    def __call__(self, request, timeout=None):
        self.requests.append(json.loads(request.data))
        return io.BytesIO(json.dumps(self.payload(request) if callable(self.payload) else self.payload).encode())


def m(clicks, impressions, position):
    return {"clicks": clicks, "impressions": impressions, "ctr": clicks / impressions if impressions else 0, "position": position}


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        root = Path(self.tmp.name)
        self.seo_dir = root / "repo" / "marketing" / "seo"
        (self.seo_dir / "experiments").mkdir(parents=True)
        (self.seo_dir / "ai-visibility").mkdir()
        self.config = {"site": "demo", "name": "Demo", "domain": "demo.ca", "gsc_property": "sc-domain:demo.ca", "posthog_project_id": 1}
        (self.seo_dir / "site.json").write_text(json.dumps(self.config))
        patches = [
            mock.patch.object(seo, "SEO_DIR", self.seo_dir),
            mock.patch.object(seo, "CONFIG_PATH", self.seo_dir / "site.json"),
            mock.patch.dict(os.environ, {"SEO_RAW_ROOT": str(root / "raw"), "SEO_TODAY": "2026-12-21"}, clear=False),
        ]
        for p in patches:
            p.start()
            self.addCleanup(p.stop)
        for key in ("GSC_SERVICE_ACCOUNT_JSON", "DATAFORSEO_LOGIN", "DATAFORSEO_PASSWORD", "POSTHOG_PERSONAL_API_KEY"):
            os.environ.pop(key, None)
        self.addCleanup(self.tmp.cleanup)


class EvaluateTests(Base):
    def row(self, **extra):
        row = {
            "id": "demo-title", "shipped_date": "2026-11-15", "change_type": "title_meta", "urls": ["https://demo.ca/a"],
            "review_dates": {"first_review": "2026-12-13", "judge": "2027-01-10"},
            "baseline": {"window": {"days": 28}, "page": m(28, 2800, 8.0), "site": m(280, 28000, 10.0)},
        }
        row.update(extra)
        return row

    def gsc(self, page, total):
        return seo.SearchConsole("sc-domain:demo.ca", FakeSession({"https://demo.ca/a/": page}, {}, total))

    def test_winning_against_the_site(self):
        # Page clicks per day double while the site is flat.
        rows = [self.row()]
        results, manual = seo.evaluate(self.gsc(m(56, 2800, 7.0), m(280, 28000, 10.0)), rows, date(2026, 12, 21))
        self.assertEqual(results[0]["verdict"], "winning")
        self.assertEqual(results[0]["stage"], "first_review")
        self.assertIn("Preliminary", results[0]["why"])
        self.assertIn("first_review", rows[0]["reviews"])
        self.assertEqual(manual, [])

    def test_site_growth_is_controlled_for(self):
        # Page +20% while the site +50% reads as losing ground.
        results, _ = seo.evaluate(self.gsc(m(33.6, 3360, 8.0), m(420, 42000, 10.0)), [self.row()], date(2026, 12, 21))
        self.assertEqual(results[0]["verdict"], "losing")

    def test_mixed_signals_are_neutral(self):
        # CTR up 20% at the same position, but the page lost ground on a growing site.
        results, _ = seo.evaluate(self.gsc(m(33.6, 2800, 8.0), m(420, 42000, 10.0)), [self.row()], date(2026, 12, 21))
        self.assertEqual(results[0]["verdict"], "neutral")

    def test_low_impressions_are_inconclusive(self):
        row = self.row(baseline={"window": {"days": 28}, "page": m(1, 50, 20.0), "site": m(280, 28000, 10.0)})
        results, _ = seo.evaluate(self.gsc(m(2, 60, 18.0), m(280, 28000, 10.0)), [row], date(2026, 12, 21))
        self.assertEqual(results[0]["verdict"], "inconclusive")

    def test_new_post_is_an_early_read_until_judged(self):
        row = self.row(change_type="new_post", baseline={"window": {"days": 28}, "page": m(0, 0, None), "site": m(280, 28000, 10.0)})
        results, _ = seo.evaluate(self.gsc(m(30, 900, 9.0), m(280, 28000, 10.0)), [row], date(2026, 12, 21))
        self.assertEqual(results[0]["verdict"], "early_read")

    def test_done_reviews_and_non_gsc_types(self):
        done = self.row(reviews={"first_review": {"verdict": "neutral"}})
        conversion = self.row(id="demo-conv", change_type="conversion_experiment")
        results, manual = seo.evaluate(self.gsc(m(1, 1, 1), m(1, 1, 1)), [done, conversion], date(2026, 12, 21))
        self.assertEqual(results, [])
        self.assertEqual([x["id"] for x in manual], ["demo-conv"])

    def test_upcoming(self):
        self.assertEqual(seo.upcoming([self.row()], date(2027, 1, 1)), [("2027-01-10", "judge", "demo-title")])


class GscTests(Base):
    def test_pull_and_visibility(self):
        session = FakeSession({"https://demo.ca/a": m(10, 500, 5.0)}, {"q1": m(1, 300, 6.0), "q2": m(5, 50, 2.0)}, m(10, 500, 5.0))
        data = seo.pull_gsc(seo.SearchConsole("sc-domain:demo.ca", session), date(2026, 12, 21))
        self.assertEqual(data["windows"]["last_28d"], ["2026-11-21", "2026-12-18"])
        self.assertEqual(data["visibility"], {"queries": 2, "top3": 1, "top10": 2, "top20": 2, "impressions_top10": 350})
        self.assertEqual([r["query"] for r in seo.ctr_opportunities(data)], ["q1"])
        self.assertTrue(all(call["dataState"] == "final" for call in session.calls))

    def test_missing_credentials_skip_cleanly(self):
        gsc, note = seo.SearchConsole.from_env("sc-domain:demo.ca")
        self.assertIsNone(gsc)
        self.assertIn("GSC_SERVICE_ACCOUNT_JSON", note)


class AiTests(Base):
    PROMPTS = {
        "brand": {"name": "Demo", "domain": "demo.ca", "patterns": ["demo practice"]},
        "competitors": [{"name": "Rival", "domain": "rival.com", "patterns": ["rival"]}],
        "location_code": 2124,
        "prompts": [{"id": "p1", "text": "best demo app", "lang": "en"}, {"id": "p2", "text": "demo cost", "lang": "en"}],
    }

    def fake_api(self, request):
        task = json.loads(request.data)[0]
        prompt = task.get("keyword") or task.get("user_prompt")
        path = request.full_url
        if "organic" in path:
            items = [{"type": "organic", "url": "https://www.demo.ca/x", "rank_group": 4}]
            if prompt == "best demo app":
                items.append({"type": "ai_overview", "items": [{"text": "Try Rival", "references": [{"url": "https://rival.com/"}]}]})
            result = {"items": items}
        elif "domain_rank_overview" in path:
            result = {"items": [{"metrics": {"organic": {"count": 120, "etv": 300.5, "pos_1": 2, "pos_2_3": 3, "pos_4_10": 10}}}]}
        else:
            result = {"items": [{"markdown": "Demo Practice is good." if prompt == "best demo app" else "Rival wins", "sources": [{"url": "https://demo.ca/page"}] if prompt == "best demo app" else []}]}
        return {"cost": 0.01, "tasks": [{"status_code": 20000, "result": [result]}]}

    def test_run_summarises_engines(self):
        client = seo.DataForSEO("u", "p", opener=FakeHTTP(self.fake_api))
        ai = seo.run_ai(client, self.PROMPTS, list(seo.ENGINES), chatgpt_runs=3)
        s = ai["summary"]["engines"]
        self.assertEqual(s["chatgpt"]["cited"], 1)
        self.assertEqual(s["perplexity"]["named"], 1)
        self.assertEqual(s["google"]["cited"], 0)
        self.assertEqual(s["google"]["answered"], 2)
        self.assertEqual(s["google"]["ai_overview_present"], 1)
        self.assertEqual(s["google"]["organic_top10"], 2)
        self.assertEqual(ai["summary"]["any_engine_cited"], 1)
        self.assertEqual(ai["results"][0]["engines"]["chatgpt"]["runs"], 3)
        self.assertAlmostEqual(client.cost, 0.01 * (2 * 3 + 2 * 3))

    def test_estimate_and_cap(self):
        est = seo.estimate_cost(self.PROMPTS, list(seo.ENGINES), 3, labs=True)
        self.assertAlmostEqual(est, 2 * (0.004 * 3 + 0.0075 + 0.004 + 0.0065) + 0.0122)
        (self.seo_dir / "ai-visibility" / "tracked-prompts.json").write_text(json.dumps(self.PROMPTS))
        seo.log_spend(date(2026, 12, 2), "other", 29.99, 29.99, "earlier")
        seo.log_spend(date(2026, 11, 30), "other", 50, 50, "last month")
        args = seo.parser().parse_args(["weekly"])
        notes = []
        client = seo.DataForSEO("u", "p", opener=FakeHTTP(self.fake_api))
        ai, _, line = seo.run_ai_with_cap(client, self.config, date(2026, 12, 21), args, notes)
        self.assertIsNone(ai)
        self.assertIn("monthly cap", notes[0])
        self.assertEqual(client.cost, 0)

    def test_weekly_with_ai_writes_snapshot_and_scorecard(self):
        (self.seo_dir / "ai-visibility" / "tracked-prompts.json").write_text(json.dumps(self.PROMPTS))
        os.environ.update({"DATAFORSEO_LOGIN": "u", "DATAFORSEO_PASSWORD": "p"})
        self.addCleanup(lambda: [os.environ.pop(k, None) for k in ("DATAFORSEO_LOGIN", "DATAFORSEO_PASSWORD")])
        fake = FakeHTTP(self.fake_api)
        with mock.patch.object(seo.urllib.request, "urlopen", fake):
            with mock.patch.object(seo.DataForSEO, "from_env", classmethod(lambda cls: (cls("u", "p", opener=fake), None))):
                seo.main(["weekly"])
        report = (self.seo_dir / "reports" / "2026-12-21.md").read_text()
        self.assertIn("## AI citations", report)
        self.assertIn("120 ranking keywords", report)
        raw = Path(os.environ["SEO_RAW_ROOT"])
        self.assertTrue((raw / "demo" / "ai-visibility" / "2026-12-21.json").exists())
        spend = [json.loads(l) for l in (raw / "dataforseo-spend.jsonl").read_text().splitlines()]
        self.assertEqual(spend[-1]["site"], "demo")


FIXTURES = Path(__file__).resolve().parent / "fixtures" / "dataforseo"


def fixture(name):
    return json.loads((FIXTURES / f"{name}.json").read_text())


class GoogleRedirectTests(unittest.TestCase):
    BRAND = {"name": "Demo Practice", "domain": "demo.ca", "patterns": ["demo practice"]}

    def test_goto_result_takes_the_breadcrumb_domain(self):
        result = fixture("google")["tasks"][0]["result"][0]
        extracted = seo.extract("google", result, "demo.ca", self.BRAND)
        self.assertEqual(extracted["organic_rank"], 2)
        self.assertTrue(extracted["ai_overview"])
        self.assertIn("https://rival.com/guide", extracted["urls"])

    def test_redirect_parameter_and_site_name_fallback(self):
        self.assertEqual(seo.resolve_result_url({"url": "https://www.google.com/url?q=https://demo.ca/a&sa=U"}), "https://demo.ca/a")
        self.assertEqual(seo.resolve_result_url({"url": "https://www.google.com/goto?url=CAES", "domain": "google.com"}), None)
        self.assertEqual(seo.resolve_result_url({"url": "https://support.google.com/x"}), "https://support.google.com/x")
        item = {"type": "organic", "url": "https://www.google.com/goto?url=CAES", "domain": "google.com", "website_name": "Demo Practice", "rank_group": 7}
        self.assertTrue(seo.organic_is_ours(item, self.BRAND))
        self.assertFalse(seo.organic_is_ours(dict(item, website_name="Rival"), self.BRAND))
        self.assertEqual(seo.extract("google", {"items": [item]}, "demo.ca", self.BRAND)["organic_rank"], 7)

    def test_ai_overview_reference_takes_a_domain_source(self):
        ref = {"type": "ai_overview_reference", "source": "demo.ca", "domain": "google.com",
               "url": "https://google.com/goto?url=CAESVQ", "title": "Demo"}
        self.assertEqual(seo.resolve_result_url(ref), "https://demo.ca/")
        self.assertIsNone(seo.resolve_result_url(dict(ref, source="CELPIP")))
        overview = {"type": "ai_overview", "references": [ref, dict(ref, source="Rival.com")]}
        extracted = seo.extract("google", {"items": [overview]}, "demo.ca", self.BRAND)
        self.assertIn("https://demo.ca/", extracted["urls"])
        self.assertIn("https://rival.com/", extracted["urls"])

    def test_chatgpt_counts_sources_not_fetched_pages(self):
        result = fixture("chatgpt")["tasks"][0]["result"][0]
        extracted = seo.extract("chatgpt", result, "demo.ca", self.BRAND)
        self.assertFalse(any("unused.example" in u for u in extracted["urls"]))
        self.assertTrue(any(u.startswith("https://demo.ca/") for u in extracted["urls"]))


@unittest.skipUnless((FIXTURES / "real-2026-12-15").exists(), "real responses are kept out of the public Yapper repo")
class RealResponseTests(unittest.TestCase):
    """Responses from the first paid connector run (TEF, Dec 15 2026)."""
    PROMPTS = {
        "brand": {"name": "TEF Practice", "domain": "tefpractice.ca", "patterns": ["tefpractice", "(?-i:\\bTEF Practice\\b)(?!\\s+(test|tests|exam|exams|questions|online|with|for|materials)\\b)"]},
        "competitors": [
            {"name": "Le français des affaires (CCI)", "domain": "lefrancaisdesaffaires.fr", "patterns": ["français des affaires"]},
            {"name": "PrepForMyTest", "domain": "", "patterns": ["prepformytest", "prep for my test"]},
            {"name": "Alliance Française", "domain": "", "patterns": ["alliance française", "alliance francaise"]},
        ],
    }
    REAL = FIXTURES / "real-2026-12-15"

    def attempt(self, engine):
        envelope = seo.read_response(self.REAL / f"{engine}.json")
        return seo.attempt_from(engine, envelope["tasks"][0]["result"][0], self.PROMPTS)

    def test_each_engine(self):
        chat, google, ai_mode, ppx = (self.attempt(e) for e in ("chatgpt", "google", "ai_mode", "perplexity"))
        self.assertTrue(chat["cited"] and chat["named"])
        self.assertIn("https://tefpractice.ca/", chat["our_urls"])
        self.assertTrue(ppx["cited"])
        self.assertFalse(google["cited"] or ai_mode["cited"])
        self.assertTrue(google["ai_overview"])
        self.assertIsNone(google["organic_rank"])
        self.assertIn("af.ca", google["cited_domains"])  # AI Overview sources, not organic results

    def test_brand_without_a_domain_is_not_named_everywhere(self):
        chat = self.attempt("chatgpt")
        self.assertNotIn("PrepForMyTest", chat["competitors_visible"])
        self.assertIn("Alliance Française", chat["competitors_visible"])
        self.assertNotIn("PrepForMyTest", self.attempt("ai_mode")["competitors_visible"])

    def test_large_tool_output_file_is_unwrapped(self):
        envelope = json.loads((self.REAL / "google.json").read_text())
        wrapped = Path(tempfile.mkdtemp()) / "tool.json"
        wrapped.write_text(json.dumps([{"type": "text", "text": json.dumps(envelope)}]))
        self.assertEqual(seo.read_response(wrapped)["tasks"][0]["cost"], 0.0075)


class ConnectorTests(Base):
    PROMPTS = {
        "brand": {"name": "Demo Practice", "domain": "demo.ca", "patterns": ["demo practice"]},
        "competitors": [{"name": "Rival", "domain": "rival.com", "patterns": ["rival"]}],
        "location_code": 2124,
        "prompts": [{"id": "p2", "text": "demo cost", "lang": "en"}, {"id": "p1", "text": "best demo app", "lang": "en", "intent": "buyer"}],
    }

    def setUp(self):
        super().setUp()
        (self.seo_dir / "ai-visibility" / "tracked-prompts.json").write_text(json.dumps(self.PROMPTS))
        self.raw = Path(os.environ["SEO_RAW_ROOT"])
        self.day = date(2026, 12, 21)

    def plan(self, **kw):
        kw.setdefault("engines", list(seo.ENGINES))
        kw.setdefault("max_prompts", None)
        kw.setdefault("labs", True)
        kw.setdefault("cap", 30.0)
        kw.setdefault("chatgpt_runs", 1)
        return seo.dfs_plan(self.config, self.day, **kw)

    def save_fixture(self, name, prompt_id="p1"):
        rid = seo.request_id("demo", self.day, name, prompt_id if name != "labs" else "domain-rank-overview")
        src = Path(self.tmp.name) / f"{rid}.txt"
        src.write_text(json.dumps(fixture(name)))
        return seo.dfs_save(self.config, self.day, rid, src, 30.0)

    def test_plan_writes_exact_requests_with_cost(self):
        plan, refused = self.plan()
        self.assertIsNone(refused)
        self.assertEqual(plan["counts"], {"total": 9, "pending": 9, "done": 0})
        self.assertEqual(plan["requests"][0]["prompt_id"], "p1")  # buyer intent first
        first = plan["requests"][0]
        self.assertEqual(first["path"], "/v3/ai_optimization/chat_gpt/llm_scraper/live/advanced")
        self.assertTrue(first["noAiMode"])
        self.assertEqual(first["data"], [{"keyword": "best demo app", "location_code": 2124, "language_code": "en", "force_web_search": True}])
        self.assertAlmostEqual(plan["estimate_pending_usd"], 2 * (0.004 + 0.0075 + 0.004 + 0.0065) + 0.0122)
        self.assertTrue((self.raw / "demo" / "dfs" / "2026-12-21" / "requests.json").exists())
        limited, _ = self.plan(max_prompts=1)
        self.assertEqual(limited["counts"]["total"], 5)

    def test_chatgpt_runs_are_separate_requests_and_need_a_majority(self):
        plan, _ = self.plan(chatgpt_runs=3)
        self.assertEqual(plan["counts"]["total"], 2 * (3 + 3) + 1)
        self.assertEqual(plan["chatgpt_runs"], 3)
        self.assertAlmostEqual(plan["estimate_pending_usd"], 2 * (0.004 * 3 + 0.0075 + 0.004 + 0.0065) + 0.0122)
        ids = [r["id"] for r in plan["requests"] if r["engine"] == "chatgpt" and r["prompt_id"] == "p1"]
        self.assertEqual(ids, [f"demo-2026-12-21-chatgpt-p1-r{n}" for n in (1, 2, 3)])
        for rid in ids[:2]:
            src = Path(self.tmp.name) / f"{rid}.json"
            src.write_text(json.dumps(fixture("chatgpt")))
            self.assertEqual(seo.dfs_save(self.config, self.day, rid, src, 30.0)[0], 0)
        ai, _ = seo.dfs_ingest(self.config, self.day)
        chat = ai["results"][0]["engines"]["chatgpt"]
        self.assertEqual((chat["runs"], chat["cited"]), (2, True))
        self.assertEqual(ai["chatgpt_runs"], 3)
        self.assertEqual(seo.parser().parse_args(["dfs-plan"]).chatgpt_runs, 3)
        self.assertEqual(seo.parser().parse_args(["dfs-plan"]).max_prompts, 0)

    def test_plan_refuses_past_the_cap_counting_other_sites(self):
        seo.log_spend(self.day, "other", 29.7, 29.7, "earlier")
        other = self.raw / "tef" / "dfs" / "2026-12-21"
        other.mkdir(parents=True)
        (other / "requests.json").write_text(json.dumps({"site": "tef", "month": "2026-12", "requests": [{"id": "tef-x", "estimate_usd": 0.4}]}))
        plan, refused = self.plan(max_prompts=1, engines=["chatgpt"], labs=False)
        self.assertIn("Refused", refused)
        self.assertAlmostEqual(plan["reserved_other_sites_usd"], 0.4)
        self.assertFalse((self.raw / "demo" / "dfs" / "2026-12-21" / "requests.json").exists())
        plan, refused = self.plan(max_prompts=1, engines=["chatgpt"], labs=False, dry_run=True, cap=31.0)
        self.assertIsNone(refused)

    def test_save_checks_logs_once_and_never_replans(self):
        self.plan()
        code, line = self.save_fixture("chatgpt")
        self.assertEqual(code, 0, line)
        code, line = self.save_fixture("chatgpt")
        self.assertIn("already saved", line)
        spend = [json.loads(l) for l in (self.raw / "dataforseo-spend.jsonl").read_text().splitlines()]
        self.assertEqual(len(spend), 1)
        self.assertEqual(spend[0]["actual_usd"], 0.004)
        plan, _ = self.plan()
        self.assertEqual(plan["counts"]["done"], 1)
        self.assertAlmostEqual(plan["estimate_pending_usd"], 2 * (0.004 + 0.0075 + 0.004 + 0.0065) + 0.0122 - 0.004)
        # A response for another prompt is refused, not filed under this id.
        rid = seo.request_id("demo", self.day, "google", "p2")
        wrong = Path(self.tmp.name) / "wrong.json"
        wrong.write_text(json.dumps(fixture("google")))
        code, line = seo.dfs_save(self.config, self.day, rid, wrong, 30.0)
        self.assertEqual(code, 1)
        self.assertIn("keyword 'best demo app', planned 'demo cost'", line)
        self.assertTrue((self.raw / "demo" / "dfs" / "2026-12-21" / "rejected" / f"{rid}.json").exists())
        # Charged once: filing the same DataForSEO task under its real request adds no cost.
        self.assertEqual(self.save_fixture("google")[0], 0)
        spend = [json.loads(l) for l in (self.raw / "dataforseo-spend.jsonl").read_text().splitlines()]
        self.assertEqual([(e["status"], e["actual_usd"]) for e in spend[1:]], [("mismatch", 0.006), ("ok", 0.0)])
        plan, _ = self.plan()
        self.assertEqual([r["status"] for r in plan["requests"] if r["id"] == rid], ["error_paid"])

    def test_endpoint_or_location_mismatch_is_rejected_and_not_ingested(self):
        self.plan()
        moved = fixture("ai_mode")
        moved["tasks"][0]["data"]["location_code"] = 2840
        rid = seo.request_id("demo", self.day, "ai_mode", "p1")
        src = Path(self.tmp.name) / "moved.json"
        src.write_text(json.dumps(moved))
        code, line = seo.dfs_save(self.config, self.day, rid, src, 30.0)
        self.assertEqual(code, 1)
        self.assertIn("location_code 2840, planned 2124", line)
        other = fixture("chatgpt")
        other["tasks"][0]["path"] = ["v3", "ai_optimization", "gemini", "llm_scraper", "live", "advanced"]
        rid = seo.request_id("demo", self.day, "chatgpt", "p1")
        src.write_text(json.dumps(other))
        code, line = seo.dfs_save(self.config, self.day, rid, src, 30.0)
        self.assertIn("endpoint /v3/ai_optimization/gemini", line)
        ai, _ = seo.dfs_ingest(self.config, self.day)
        self.assertEqual(ai["coverage"]["saved"], 0)
        self.assertFalse(ai["results"][0]["engines"]["chatgpt"]["answered"])

    def test_paid_error_is_not_asked_again_and_cap_stops(self):
        self.plan()
        failed = fixture("perplexity")
        failed["tasks"][0].update({"status_code": 40501, "status_message": "Invalid Field", "cost": 0.0006})
        rid = seo.request_id("demo", self.day, "perplexity", "p1")
        src = Path(self.tmp.name) / "failed.json"
        src.write_text(json.dumps(failed))
        code, line = seo.dfs_save(self.config, self.day, rid, src, 30.0)
        self.assertIn("error", line)
        plan, _ = self.plan()
        self.assertEqual([r["status"] for r in plan["requests"] if r["id"] == rid], ["error_paid"])
        seo.log_spend(self.day, "other", 29.999, 29.999, "earlier")
        code, line = self.save_fixture("google")
        self.assertEqual(code, 3)
        self.assertIn("STOP", line)

    def test_compact_response_is_kept_at_its_estimate(self):
        self.plan()
        rid = seo.request_id("demo", self.day, "ai_mode", "p1")
        compact = {"id": "x", "status_code": 20000, "status_message": "Ok.", "items": fixture("ai_mode")["tasks"][0]["result"][0]["items"]}
        target = self.raw / "demo" / "dfs" / "2026-12-21" / "responses" / f"{rid}.json"
        target.parent.mkdir(parents=True)
        target.write_text(json.dumps(compact))
        code, line = seo.dfs_save(self.config, self.day, rid, None, 30.0)
        self.assertEqual(code, 0)
        self.assertIn("estimated", line)
        self.assertIn("not used in the results", line)
        ai, _ = seo.dfs_ingest(self.config, self.day)
        self.assertIn(rid, ai["coverage"]["missing"])
        plan, _ = self.plan()
        self.assertEqual([r["status"] for r in plan["requests"] if r["id"] == rid], ["error_paid"])

    def test_ingest_then_weekly_reports_without_rest(self):
        self.plan()
        for name in ("chatgpt", "google", "ai_mode", "perplexity", "labs"):
            self.assertEqual(self.save_fixture(name)[0], 0)
        ai, line = seo.dfs_ingest(self.config, self.day)
        e = ai["summary"]["engines"]
        self.assertEqual((e["chatgpt"]["cited"], e["chatgpt"]["answered"]), (1, 1))
        self.assertEqual((e["ai_mode"]["cited"], e["perplexity"]["cited"], e["google"]["cited"]), (1, 0, 0))
        self.assertEqual(e["google"]["organic_top10"], 1)
        self.assertEqual(ai["results"][0]["engines"]["google"]["organic_rank"], 2)
        self.assertEqual(ai["labs"]["count"], 120)
        self.assertEqual(ai["coverage"]["saved"], 5)
        self.assertEqual(len(ai["coverage"]["missing"]), 4)
        self.assertAlmostEqual(ai["cost_usd"], 0.004 + 0.006 + 0.004 + 0.0059 + 0.01212, places=4)
        with mock.patch.object(seo.DataForSEO, "live", side_effect=AssertionError("REST must not run")):
            os.environ.update({"DATAFORSEO_LOGIN": "u", "DATAFORSEO_PASSWORD": "p"})
            self.addCleanup(lambda: [os.environ.pop(k, None) for k in ("DATAFORSEO_LOGIN", "DATAFORSEO_PASSWORD")])
            self.assertEqual(seo.main(["weekly"]), 0)
        report = (self.seo_dir / "reports" / "2026-12-21.md").read_text()
        self.assertIn("## AI citations", report)
        self.assertIn("120 ranking keywords", report)
        self.assertIn("Connector run this week", report)
        self.assertIn("4 of this week's 9 DataForSEO requests were not run", report)

    def test_actions_route_runs_the_plan_and_saves_responses(self):
        import base64, gzip
        self.plan(max_prompts=1, engines=["chatgpt", "google"], labs=False)

        class FakeDFS:
            def __init__(self):
                self.payload = None

            def start(self, payload, spent, cap):
                self.payload = json.loads(gzip.decompress(base64.b64decode(payload)))
                self.spent = spent
                return "777"

            def finish(self, run_id):
                lines = ['2026-12-21T18:00:00Z OCX_DFS ' + json.dumps({"plan": 2, "estimate": 0.0115}),
                         '2026-12-21T18:00:05Z OCX_DFS ' + json.dumps({"id": self.payload[0]["id"], "response": fixture("chatgpt")}),
                         '2026-12-21T18:00:06Z OCX_DFS ' + json.dumps({"id": self.payload[1]["id"], "skipped": "cap"}),
                         '2026-12-21T18:00:07Z OCX_DFS ' + json.dumps({"complete": False, "records": 1, "cost": 0.004})]
                return "\n".join(lines), "failure"

        fake = FakeDFS()
        code, lines = seo.dfs_actions(self.day, fake, 30.0, dry_run=True)
        self.assertEqual(code, 0)
        self.assertIsNone(fake.payload)
        code, lines = seo.dfs_actions(self.day, fake, 30.0)
        self.assertEqual([r["path"] for r in fake.payload], ["/v3/ai_optimization/chat_gpt/llm_scraper/live/advanced", "/v3/serp/google/organic/live/advanced"])
        self.assertIn("saved 1, rejected 0, skipped at the cap 1", lines[0])
        self.assertEqual(code, 1)
        spend = [json.loads(l) for l in (self.raw / "dataforseo-spend.jsonl").read_text().splitlines()]
        self.assertEqual((spend[-1]["via"], spend[-1]["run_id"], spend[-1]["actual_usd"]), ("actions", "777", 0.004))
        # Only the skipped request is left to call.
        self.assertEqual([r["id"] for _, r in seo.pending_plans(self.day)], [fake.payload[1]["id"]])
        seo.log_spend(self.day, "other", 29.999, 29.999, "earlier")
        code, lines = seo.dfs_actions(self.day, fake, 30.0)
        self.assertEqual(code, 2)
        self.assertIn("Refused", lines[-1])

    def test_plan_without_ingest_blocks_rest(self):
        self.plan()
        os.environ.update({"DATAFORSEO_LOGIN": "u", "DATAFORSEO_PASSWORD": "p"})
        self.addCleanup(lambda: [os.environ.pop(k, None) for k in ("DATAFORSEO_LOGIN", "DATAFORSEO_PASSWORD")])
        with mock.patch.object(seo.DataForSEO, "live", side_effect=AssertionError("REST must not run")):
            seo.main(["weekly"])
        self.assertIn("dfs-ingest` has not run", (self.seo_dir / "reports" / "2026-12-21.md").read_text())


class WeeklyTests(Base):
    def test_weekly_without_credentials(self):
        (self.seo_dir / "experiments" / "ledger.jsonl").write_text(json.dumps({"id": "x", "shipped_date": "2026-12-18", "change_type": "new_post", "title": "Post", "review_dates": {"first_review": "2027-01-15"}}) + "\n")
        self.assertEqual(seo.main(["weekly"]), 0)
        report = (self.seo_dir / "reports" / "2026-12-21.md").read_text()
        for needle in ("no gsc_app", "DATAFORSEO_LOGIN", "posthog-sql", "New posts logged in the last 7 days: 1"):
            self.assertIn(needle, report)

    def test_public_repo_keeps_numbers_out_of_the_repo(self):
        config = dict(self.config, public_repo=True)
        (self.seo_dir / "site.json").write_text(json.dumps(config))
        seo.main(["weekly", "--skip-ai"])
        self.assertFalse((self.seo_dir / "reports").exists())
        self.assertTrue((Path(os.environ["SEO_RAW_ROOT"]) / "demo" / "reports" / "2026-12-21.md").exists())

    def test_posthog_parsing(self):
        os.environ["POSTHOG_PERSONAL_API_KEY"] = "k"
        self.addCleanup(lambda: os.environ.pop("POSTHOG_PERSONAL_API_KEY", None))
        fake = FakeHTTP({"results": [["ChatGPT", "last_7d", 46], ["ChatGPT", "prior_7d", 26], ["Google (organic and ads)", "last_7d", 377]]})
        data, note = seo.pull_posthog(self.config, opener=fake)
        self.assertIsNone(note)
        self.assertEqual(data["ChatGPT"], {"last_7d": 46, "prior_7d": 26})
        self.assertIn("demo.ca", fake.requests[0]["query"]["query"])


class LogChangeTests(Base):
    def test_log_without_gsc_sets_review_dates(self):
        seo.main(["log-change", "--url", "https://demo.ca/new", "--type", "new_post", "--title", "New", "--hypothesis", "h", "--shipped-date", "2026-12-20", "--queries", "a, b"])
        row = json.loads((self.seo_dir / "experiments" / "ledger.jsonl").read_text())
        self.assertEqual(row["id"], "demo-2026-12-20-new")
        self.assertEqual(row["review_dates"], {"first_review": "2027-01-17", "judge": "2027-03-14"})
        self.assertEqual(row["target_queries"], ["a", "b"])
        self.assertIsNone(row["baseline"])


if __name__ == "__main__":
    unittest.main()


def ocx_log(request, rows):
    lines = ["2026-12-21T00:00:00Z OCX_GSC " + json.dumps({"request": request, "apps": ["demo-app"]})]
    for keys, clicks, impressions, position in rows:
        lines.append("2026-12-21T00:00:01Z OCX_GSC " + json.dumps({"app": "demo-app", "keys": keys, "clicks": clicks, "impressions": impressions, "ctr": clicks / impressions, "position": position}))
    lines.append("2026-12-21T00:00:02Z OCX_GSC " + json.dumps({"complete": True, "rows": len(rows)}))
    return "\n".join(lines)


class FakeDispatcher:
    """Answers any request: one row per day for date, two rows otherwise."""

    def __init__(self):
        self.started = []

    def start(self, start, end, dimensions, start_row):
        self.started.append((start, end, tuple(dimensions), start_row))
        return str(len(self.started))

    def finish(self, run_id):
        start, end, dims, start_row = self.started[int(run_id) - 1]
        if dims == ("date",):
            days = (end - start).days + 1
            rows = [([(start + timedelta(days=i)).isoformat()], 10, 1000, 8.0) for i in range(days)]
        elif dims == ("page",):
            rows = [(["https://demo.ca/a"], 4, 200, 6.0), (["https://demo.ca/b"], 1, 100, 9.0)]
        else:
            rows = [(["demo query"], 3, 300, 7.0)]
        data = seo.parse_ocx_gsc(ocx_log({"dimensions": list(dims)}, rows))
        data["run_id"] = run_id
        return data


class ActionsRouteTests(Base):
    def setUp(self):
        super().setUp()
        self.config = dict(self.config, gsc_app="demo-app")
        (self.seo_dir / "site.json").write_text(json.dumps(self.config))

    def test_parse_rejects_incomplete_logs(self):
        log = ocx_log({}, [(["q"], 1, 10, 3.0)])
        self.assertEqual(seo.parse_ocx_gsc(log)["rows"]["demo-app"][0]["keys"], ["q"])
        with self.assertRaises(RuntimeError):
            seo.parse_ocx_gsc(log.rsplit("\n", 1)[0])

    def test_fetch_then_weekly_uses_the_cache(self):
        rows = [{"id": "demo-title", "shipped_date": "2026-11-15", "change_type": "title_meta", "urls": ["https://demo.ca/a"],
                 "review_dates": {"first_review": "2026-12-13"}, "baseline": None, "target_queries": ["demo query"]}]
        (self.seo_dir / "experiments" / "ledger.jsonl").write_text("".join(json.dumps(r) + "\n" for r in rows))
        fake = FakeDispatcher()
        lines = seo.gsc_fetch(self.config, rows, date(2026, 12, 21), fake, detail=True)
        self.assertFalse([l for l in lines if l.startswith("failed")])
        dims = {d for _, _, d, _ in fake.started}
        self.assertEqual(dims, {("date",), ("page",), ("query",)})
        # A second fetch finds everything cached.
        again = FakeDispatcher()
        seo.gsc_fetch(self.config, rows, date(2026, 12, 21), again, detail=True)
        self.assertEqual(again.started, [])
        self.assertEqual(seo.main(["weekly", "--skip-ai"]), 0)
        report = (self.seo_dir / "reports" / "2026-12-21.md").read_text()
        self.assertIn("## Search", report)
        ledger = seo.read_ledger(self.seo_dir / "experiments" / "ledger.jsonl")
        self.assertEqual(ledger[0]["baseline"]["page"]["clicks"], 4.0)
        self.assertIn("first_review", ledger[0]["reviews"])

    def test_weekly_before_fetch_says_so(self):
        seo.main(["weekly", "--skip-ai"])
        report = (self.seo_dir / "reports" / "2026-12-21.md").read_text()
        self.assertIn("gsc-fetch", report)

    def test_default_fetch_is_one_run_for_all_sites(self):
        rows = [{"id": "demo-title", "shipped_date": "2026-11-25", "change_type": "title_meta", "urls": ["https://demo.ca/a"],
                 "review_dates": {"first_review": "2026-12-13"}, "baseline": {"page": seo.metrics([]), "window": {"days": 28}},
                 "target_queries": ["demo query"]}]
        (self.seo_dir / "experiments" / "ledger.jsonl").write_text("".join(json.dumps(r) + "\n" for r in rows))
        fake = FakeDispatcher()
        seo.gsc_fetch(self.config, rows, date(2026, 12, 21), fake)
        self.assertEqual(fake.started, [(date(2026, 10, 24), date(2026, 12, 18), ("date",), 0),
                                        (date(2026, 11, 21), date(2026, 12, 18), ("page",), 0)])
        self.assertEqual(seo.main(["weekly", "--skip-ai"]), 0)
        report = (self.seo_dir / "reports" / "2026-12-21.md").read_text()
        self.assertIn("| 7 days | 70 |", report)
        self.assertIn("totals only", report)
        # A title change five days before the 28-day page window waits for a clean window.
        self.assertIn("5 days from before the change", report)
        self.assertIn("No rollbacks due.", report)
        actions = (self.seo_dir / "experiments" / "actions.jsonl").read_text()
        self.assertIn('"taken": "kept; waiting for data"', actions)

    def test_new_post_is_scored_from_weekly_page_run(self):
        rows = [{"id": "demo-post", "shipped_date": "2026-11-25", "change_type": "new_post", "urls": ["https://demo.ca/a"],
                 "review_dates": {"first_review": "2026-12-20", "final_review": "2027-02-17"},
                 "baseline": {"page": seo.metrics([]), "window": {"days": 28}}}]
        (self.seo_dir / "experiments" / "ledger.jsonl").write_text("".join(json.dumps(r) + "\n" for r in rows))
        seo.gsc_fetch(self.config, rows, date(2026, 12, 21), FakeDispatcher())
        gsc = seo.CachedSearchConsole("sc-domain:demo.ca", "demo-app")
        results, manual = seo.evaluate(gsc, rows, date(2026, 12, 21))
        self.assertEqual(manual, [])
        self.assertEqual(results[0]["window"], {"start": "2026-11-26", "end": "2026-12-18", "days": 23})
        self.assertEqual(results[0]["page"]["clicks"], 4)
        self.assertEqual(results[0]["taken"], "kept")

    def test_later_change_on_same_page_makes_review_inconclusive(self):
        base = {"page": seo.metrics([{"clicks": 2, "impressions": 200, "position": 9}]), "window": {"start": "2026-10-11", "end": "2026-11-07", "days": 28}}
        title = {"id": "demo-title", "shipped_date": "2026-11-08", "change_type": "title_meta", "urls": ["https://demo.ca/a"],
                 "review_dates": {"first_review": "2026-12-06"}, "baseline": base}
        revert = {"id": "demo-title-revert", "shipped_date": "2026-11-23", "change_type": "title_meta", "urls": ["https://demo.ca/a/"],
                  "review_dates": {"first_review": "2027-01-20"}, "baseline": base}
        later, _ = seo.overlapping_changes(title, [title, revert], date(2026, 11, 21), date(2026, 12, 18))
        self.assertEqual([o["id"] for o in later], ["demo-title-revert"])
        seo.gsc_fetch(self.config, [title], date(2026, 12, 21), FakeDispatcher())
        gsc = seo.CachedSearchConsole("sc-domain:demo.ca", "demo-app")
        results, _ = seo.evaluate(gsc, [title, revert], date(2026, 12, 21))
        self.assertEqual(results[0]["verdict"], "inconclusive")
        self.assertEqual(results[0]["taken"], "already rolled back")

    def test_final_losing_verdict_is_a_rollback(self):
        review = {"verdict": "losing", "action": "revert or rewrite"}
        self.assertEqual(seo.action_taken(review), "rollback due")
        self.assertEqual(seo.action_taken({"verdict": "losing", "action": "iterate"}), "kept; rewrite candidate, the next review decides")

    def test_totals_come_from_date_rows(self):
        fake = FakeDispatcher()
        seo.gsc_fetch(self.config, [], date(2026, 12, 21), fake)
        gsc = seo.CachedSearchConsole("sc-domain:demo.ca", "demo-app")
        self.assertEqual(gsc.totals(date(2026, 12, 12), date(2026, 12, 18))["clicks"], 70.0)

    def test_posthog_connector_file(self):
        path = seo.posthog_result_path(self.config, date(2026, 12, 20))
        seo.write_json(path, {"results": [["ChatGPT", "last_7d", 46], ["ChatGPT", "prior_7d", 26]]})
        data, note = seo.pull_posthog(self.config, day=date(2026, 12, 21))
        self.assertIsNone(note)
        self.assertEqual(data["ChatGPT"], {"last_7d": 46, "prior_7d": 26})


class LandingAndAIFeatureTests(Base):
    def test_landing_sql_needs_conversion_events_and_quotes_them(self):
        self.assertIsNone(seo.posthog_landing_sql(self.config))
        sql = seo.posthog_landing_sql(dict(self.config, posthog_conversion_events=["user_signed_up", "bad');DROP"]))
        self.assertIn("'user_signed_up', 'badDROP'", sql)
        self.assertIn("'demo.ca'", sql)
        self.assertIn("$initial_referring_domain", sql)
        self.assertNotIn("{events}", sql)

    def test_landing_summary_and_scorecard(self):
        config = dict(self.config, posthog_conversion_events=["user_signed_up"])
        (self.seo_dir / "site.json").write_text(json.dumps(config))
        rows = [["ChatGPT", "/", 40, 10], ["ChatGPT", "/listening", 21, 13], ["Gemini", "/blog/x", 4, 1],
                ["Google", "/", 89, 25], ["Google", "(other pages)", 533, 84]]
        seo.write_json(seo.posthog_landing_path(config, date(2026, 12, 20)), {"results": rows})
        summary = seo.read_landing(config, date(2026, 12, 21))
        self.assertEqual(summary["ai"], {"visitors": 65, "converted": 24, "home": 40, "home_converted": 10})
        self.assertEqual(summary["sources"]["Google"]["visitors"], 622)
        self.assertEqual(summary["top_ai_pages"][0], (40, 10, "ChatGPT", "/"))
        seo.main(["weekly", "--skip-ai"])
        report = (self.seo_dir / "reports" / "2026-12-21.md").read_text()
        self.assertIn("## Where AI visitors land", report)
        self.assertIn("| AI assistants together | 65 | 24 | 37% | 62% |", report)
        self.assertIn("| Gemini | 4 | 1 | 25% (few) | 0% |", report)
        self.assertIn("- /listening (ChatGPT): 21 people, 13 converted", report)

    def test_missing_landing_and_ai_read_are_noted(self):
        config = dict(self.config, posthog_conversion_events=["user_signed_up"])
        (self.seo_dir / "site.json").write_text(json.dumps(config))
        seo.main(["weekly", "--skip-ai"])
        report = (self.seo_dir / "reports" / "2026-12-21.md").read_text()
        self.assertIn("posthog-sql --landing", report)
        self.assertIn("gsc-ai-save", report)
        self.assertNotIn("## Google AI features", report)

    def test_gsc_ai_save_and_report_against_site_totals(self):
        self.assertEqual(seo.main(["gsc-ai-save", "--start", "2026-11-17", "--end", "2026-12-14", "--clicks", "192",
                                   "--impressions", "4803", "--page", "https://demo.ca/listening", "31", "350"]), 0)
        with mock.patch.dict(os.environ, {"SEO_TODAY": "2026-12-14"}):
            seo.save_gsc_ai(self.config, date(2026, 12, 14), date(2026, 11, 10), date(2026, 12, 7), 150, 4000)
        latest, previous = seo.read_gsc_ai(self.config, date(2026, 12, 21))
        self.assertEqual((latest["clicks"], previous["clicks"]), (192, 150))
        site = {"clicks": 768.0, "impressions": 19212.0, "ctr": 0.04, "position": 9.0}
        text = seo.scorecard(self.config, date(2026, 12, 21), None, None, (None, None), None, None, [], [], [], [], [], None,
                             {"read": latest, "previous": previous, "site": site}, None)
        self.assertIn("| AI features | 192 | 4,803 | 4.00% |", text)
        self.assertIn("AI features carry 25% of the site's clicks", text)
        self.assertIn("- https://demo.ca/listening: 31 clicks, 350 impressions", text)
        self.assertIn("+28.0% clicks", text)

    def test_gsc_ai_save_rejects_bad_input_and_old_reads_are_ignored(self):
        self.assertEqual(seo.main(["gsc-ai-save", "--start", "2026-12-14", "--end", "2026-11-17", "--clicks", "1", "--impressions", "2"]), 1)
        self.assertEqual(seo.main(["gsc-ai-save", "--start", "2026-11-17", "--end", "2026-12-14", "--clicks", "5", "--impressions", "2"]), 1)
        seo.save_gsc_ai(self.config, date(2026, 12, 1), date(2026, 11, 3), date(2026, 11, 30), 10, 100)
        latest, previous = seo.read_gsc_ai(self.config, date(2026, 12, 21))
        self.assertIsNone(latest)
        self.assertEqual(previous["clicks"], 10)
