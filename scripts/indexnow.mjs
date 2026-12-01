#!/usr/bin/env node
// Minimal IndexNow submitter. The key is public ownership proof, served as /<key>.txt
// at the site root (see public/). Usage:
//   node scripts/indexnow.mjs verify
//   node scripts/indexnow.mjs submit [--dry-run] <url> [<url> ...]
//   node scripts/indexnow.mjs submit [--dry-run] --sitemap     (every URL in the live sitemap)
// 200 = received, 202 = received with key validation pending. Neither proves indexing.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const { origin, key, endpoint } = JSON.parse(
  readFileSync(resolve(here, "indexnow-config.json"), "utf8"),
);
const host = new URL(origin).host;
const keyLocation = `${origin}/${key}.txt`;

async function verifyKey() {
  const res = await fetch(keyLocation, { cache: "no-store" });
  const body = (await res.text()).trim();
  if (res.status !== 200 || body !== key) {
    throw new Error(`Key file ${keyLocation} not live (HTTP ${res.status})`);
  }
}

async function sitemapUrls() {
  const res = await fetch(`${origin}/sitemap.xml`);
  if (!res.ok) throw new Error(`sitemap.xml HTTP ${res.status}`);
  const xml = await res.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
    m[1].trim().replaceAll("&amp;", "&"),
  );
}

function checkUrl(value) {
  const url = new URL(value);
  if (url.host !== host || url.search || url.hash) {
    throw new Error(`Not a public URL on ${host}: ${value}`);
  }
  return url.href;
}

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  if (cmd === "verify") {
    await verifyKey();
    console.log(`OK ${keyLocation}`);
    return;
  }
  if (cmd !== "submit") {
    console.error(
      "usage: indexnow.mjs verify | submit [--dry-run] [--sitemap | urls...]",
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
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key, keyLocation, urlList }),
  });
  console.log(`IndexNow HTTP ${res.status} for ${urlList.length} URLs`);
  if (res.status !== 200 && res.status !== 202) process.exit(1);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
