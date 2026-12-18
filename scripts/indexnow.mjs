#!/usr/bin/env node
// IndexNow submitter. The key is public ownership proof, served as /<key>.txt
// at the site root (see public/). Usage:
//   node scripts/indexnow.mjs verify
//   node scripts/indexnow.mjs submit [--dry-run] <url> [<url> ...]
//   node scripts/indexnow.mjs submit [--dry-run] --sitemap     (every URL in the live sitemap)
//   node scripts/indexnow.mjs release --out <state.json> [--prev <state.json>]
//                                     [--receipt <file>] [--url <url>]... [--dry-run]
//
// `release` runs after a production deploy (.github/workflows/indexnow.yml).
// It reads the live sitemap, fetches every page and fingerprints what a search
// engine reads (title, description, canonical, robots and the text of <main>).
// Against the previous release's state it submits only URLs that were added,
// removed, or whose fingerprint changed. With no previous state it records a
// baseline and submits nothing. A release that changes most pages at once
// (shared layout text, a fetch glitch) only submits added and removed URLs,
// so a sitewide edit never resubmits the whole site.
//
// 200 = received, 202 = received with key validation pending. Neither proves indexing.
// All IndexNow engines (Bing, Yandex, Seznam, Naver...) share submissions.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const {
  origin,
  key,
  endpoint,
  // Pages whose body is different on every load (e.g. a random topic): only
  // their title, description, canonical and robots count as a change.
  headOnlyPaths = [],
} = JSON.parse(readFileSync(resolve(here, "indexnow-config.json"), "utf8"));
const host = new URL(origin).host;
const keyLocation = `${origin}/${key}.txt`;
const UA = "ocx-indexnow-release/1.0 (+https://www.indexnow.org)";
const SITEWIDE_SHARE = 0.5; // more than half the pages changed at once
const SITEWIDE_MIN = 20; // ...and more than this many

async function get(url, attempts = 3) {
  let last;
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, {
        cache: "no-store",
        redirect: "manual",
        headers: { "User-Agent": UA, "Cache-Control": "no-cache" },
        signal: AbortSignal.timeout(20_000),
      });
      const body = await res.text();
      if (res.status < 500) return { status: res.status, body };
      last = new Error(`HTTP ${res.status}`);
    } catch (err) {
      last = err;
    }
    await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
  }
  throw new Error(`${url}: ${last?.message ?? "failed"}`);
}

async function verifyKey() {
  const { status, body } = await get(keyLocation);
  if (status !== 200 || body.trim() !== key) {
    throw new Error(`Key file ${keyLocation} not live (HTTP ${status})`);
  }
}

async function sitemapUrls() {
  const { status, body } = await get(`${origin}/sitemap.xml`);
  if (status !== 200) throw new Error(`sitemap.xml HTTP ${status}`);
  if (!/<urlset\b/.test(body) || !/<\/urlset>/.test(body)) {
    throw new Error("Expected a complete <urlset> sitemap");
  }
  const urls = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
    checkUrl(m[1].trim().replaceAll("&amp;", "&")),
  );
  if (!urls.length) throw new Error("Sitemap has no URLs");
  return [...new Set(urls)];
}

function checkUrl(value) {
  const url = new URL(value);
  if (url.host !== host || url.search || url.hash || url.username) {
    throw new Error(`Not a public URL on ${host}: ${value}`);
  }
  return url.href;
}

const ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};
function decode(text) {
  return text
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) =>
      String.fromCodePoint(parseInt(n, 16)),
    )
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
}

function attr(html, pattern) {
  const tag = html.match(pattern)?.[0] ?? "";
  return decode(
    tag
      .match(/content="([^"]*)"|href="([^"]*)"/)
      ?.slice(1)
      .find(Boolean) ?? "",
  );
}

// What a search engine indexes, minus scripts, styles and build noise.
export function fingerprint(html, { headOnly = false } = {}) {
  const head = html.split(/<body\b/i)[0];
  const title = decode(
    head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "",
  ).trim();
  const description = attr(head, /<meta[^>]+name="description"[^>]*>/i);
  const robots = attr(head, /<meta[^>]+name="robots"[^>]*>/i);
  const canonical = attr(head, /<link[^>]+rel="canonical"[^>]*>/i);
  const main = headOnly
    ? ""
    : (html.match(/<main\b[\s\S]*<\/main>/i)?.[0] ??
      html.match(/<body\b[\s\S]*<\/body>/i)?.[0] ??
      "");
  const text = decode(
    main
      .replace(/<(script|style|noscript|template|svg)\b[\s\S]*?<\/\1>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
  return createHash("sha256")
    .update(JSON.stringify([title, description, robots, canonical, text]))
    .digest("hex")
    .slice(0, 32);
}

async function snapshot(urls) {
  const pages = {};
  let next = 0;
  async function worker() {
    while (next < urls.length) {
      const url = urls[next++];
      try {
        const { status, body } = await get(url);
        pages[url] =
          status === 200
            ? {
                status,
                hash: fingerprint(body, {
                  headOnly: headOnlyPaths.includes(new URL(url).pathname),
                }),
              }
            : { status };
      } catch (err) {
        pages[url] = { status: 0, error: err.message };
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  return pages;
}

export function diff(prevPages, pages) {
  const added = [];
  const changed = [];
  const removed = Object.keys(prevPages).filter((url) => !(url in pages));
  for (const [url, page] of Object.entries(pages)) {
    const before = prevPages[url];
    if (!before) added.push(url);
    else if (page.hash && before.hash && page.hash !== before.hash)
      changed.push(url);
  }
  return { added, changed, removed };
}

async function post(urlList) {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "User-Agent": UA,
    },
    body: JSON.stringify({ host, key, keyLocation, urlList }),
    signal: AbortSignal.timeout(30_000),
  });
  return { status: res.status, body: (await res.text()).slice(0, 500) };
}

function option(args, name) {
  const values = [];
  args.forEach((arg, i) => {
    if (arg === name && args[i + 1]) values.push(args[i + 1]);
  });
  return values;
}

function write(file, data) {
  mkdirSync(dirname(resolve(file)), { recursive: true });
  writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
}

async function release(args) {
  const [out] = option(args, "--out");
  if (!out) throw new Error("release needs --out <state.json>");
  const [prevFile] = option(args, "--prev");
  const [receiptFile] = option(args, "--receipt");
  const extra = option(args, "--url").filter(Boolean).map(checkUrl);
  const dryRun = args.includes("--dry-run");

  const prev =
    prevFile && existsSync(prevFile)
      ? JSON.parse(readFileSync(prevFile, "utf8"))
      : null;
  if (prev && prev.origin !== origin)
    throw new Error(`State is for ${prev.origin}`);

  const urls = await sitemapUrls();
  const pages = await snapshot(urls);
  const failed = Object.entries(pages).filter(([, p]) => p.status !== 200);
  // A page that failed to load keeps its previous fingerprint, so its change
  // (if any) is still caught on the next release instead of being lost.
  for (const [url] of failed) {
    if (prev?.pages?.[url]?.hash)
      pages[url] = { ...pages[url], hash: prev.pages[url].hash };
  }

  let { added, changed, removed } = prev
    ? diff(prev.pages, pages)
    : { added: [], changed: [], removed: [] };
  let note = prev
    ? "compared with previous release"
    : "baseline: no previous state, nothing compared";
  if (
    changed.length > SITEWIDE_MIN &&
    changed.length > urls.length * SITEWIDE_SHARE
  ) {
    note = `sitewide change (${changed.length}/${urls.length} pages): only added/removed URLs submitted`;
    changed = [];
  }
  const urlList = [...new Set([...added, ...changed, ...removed, ...extra])];
  if (urlList.length > 10000)
    throw new Error("IndexNow allows 10000 URLs per request");

  const receipt = {
    origin,
    revision: process.env.INDEXNOW_REVISION || null,
    previousRevision: prev?.revision ?? null,
    createdAt: new Date().toISOString(),
    pages: urls.length,
    unreachable: failed.map(([url, p]) => `${url} (${p.status || p.error})`),
    note,
    added,
    changed,
    removed,
    extra,
    count: urlList.length,
    status: "no-changes",
  };

  if (urlList.length) {
    await verifyKey();
    if (dryRun) {
      receipt.status = "dry-run";
    } else {
      const res = await post(urlList);
      receipt.httpStatus = res.status;
      receipt.response = res.body;
      receipt.status =
        res.status === 200 || res.status === 202 ? "received" : "failed";
    }
  }

  if (receiptFile) write(receiptFile, receipt);
  console.log(JSON.stringify(receipt, null, 2));
  if (receipt.status === "failed") {
    throw new Error(
      `IndexNow HTTP ${receipt.httpStatus}; state not advanced, next release retries`,
    );
  }
  if (!dryRun) {
    write(out, {
      origin,
      revision: receipt.revision,
      createdAt: receipt.createdAt,
      pages,
    });
  }
}

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  if (cmd === "verify") {
    await verifyKey();
    console.log(`OK ${keyLocation}`);
    return;
  }
  if (cmd === "release") return release(rest);
  if (cmd !== "submit") {
    console.error(
      "usage: indexnow.mjs verify | submit [--dry-run] [--sitemap | urls...] | release --out <state> [--prev <state>] [--receipt <file>] [--url <url>]... [--dry-run]",
    );
    process.exit(2);
  }
  const dryRun = rest.includes("--dry-run");
  const urls = rest.filter((a) => !a.startsWith("--"));
  if (rest.includes("--sitemap")) urls.push(...(await sitemapUrls()));
  const urlList = [...new Set(urls.map(checkUrl))];
  if (!urlList.length) throw new Error("No URLs to submit");
  if (urlList.length > 10000)
    throw new Error("IndexNow allows 10000 URLs per request");
  await verifyKey();
  if (dryRun) {
    console.log(`dry run: would submit ${urlList.length} URLs to ${endpoint}`);
    return;
  }
  const res = await post(urlList);
  console.log(`IndexNow HTTP ${res.status} for ${urlList.length} URLs`);
  if (res.status !== 200 && res.status !== 202) process.exit(1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
