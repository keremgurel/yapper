import type { NextConfig } from "next";
import {
  studioHost,
  studioHostHeaders,
  studioHostRedirects,
} from "./src/lib/routing/studio-host";

// Local-only: swap Clerk for a stub that is always signed in as one test
// user, so signed-in screens can be driven on localhost without an account.
// Never on a production build; scripts/validate-deploy-env.mjs refuses it too.
const fakeAuth =
  process.env.YAPPER_FAKE_AUTH === "1" && process.env.NODE_ENV !== "production";

const nextConfig: NextConfig = {
  // The Studio hostname is public. Inlining it lets marketing CTAs (client
  // components) link to it directly instead of prefetching /studio/* on
  // ypr.app, which redirects cross-origin and logs a CORS error.
  env: {
    STUDIO_HOST: process.env.STUDIO_HOST ?? "",
  },
  // Chirpy's compose route checks the block it wrote with esbuild, which
  // loads a native binary, and reads the recipe it started from off disk.
  serverExternalPackages: ["esbuild"],
  outputFileTracingIncludes: {
    "/api/chirpy/compose": [
      "src/lib/style-library/entries/**/*",
      "node_modules/@esbuild/**/*",
    ],
  },
  ...(fakeAuth
    ? {
        turbopack: {
          resolveAlias: {
            "@clerk/nextjs": "@/dev/fake-clerk/client",
            "@clerk/nextjs/server": "@/dev/fake-clerk/server",
          },
        },
      }
    : {}),
  async headers() {
    return studioHostHeaders(studioHost(process.env));
  },
  async redirects() {
    return [
      // Studio on its own host. Empty until STUDIO_HOST is set, and listed
      // first so its front door wins over the /studio landing redirect.
      ...studioHostRedirects(studioHost(process.env)),
      // Legacy editor deep links (/studio?tab=feedback etc.) still resolve to
      // the editor. Listed before the plain /studio rule below, because
      // redirects match in order and that rule would otherwise take them.
      {
        source: "/studio",
        has: [{ type: "query", key: "tab" }],
        destination: "/studio/editor",
        permanent: false,
      },
      // Product overviews. /studio was the first Studio landing page;
      // /studio/* is the signed-in workspace and is not touched by this rule.
      { source: "/studio", destination: "/", permanent: true },
      // Studio is the public site's only product. Preserve old links and queries.
      { source: "/products/studio", destination: "/", permanent: true },
      {
        source: "/products/studio/pricing",
        destination: "/pricing",
        permanent: true,
      },
      { source: "/products", destination: "/", permanent: true },
      {
        source: "/products/yapper",
        destination: "/products/train",
        permanent: true,
      },
      // AI feedback is a Train feature and moved out of the Studio features
      // folder to sit with the product that owns it.
      {
        source: "/features/creator-feedback",
        destination: "/products/train/ai-feedback",
        permanent: true,
      },
      // Keep canonical slash handling in the static routing table rather than
      // running Clerk/Proxy for every crawler request to public content.
      {
        source: "/blog/",
        destination: "/blog",
        statusCode: 301,
      },
      {
        source: "/blog/:path+/",
        destination: "/blog/:path+",
        statusCode: 301,
      },
      // Speaking practice moved to its own site on October 9, 2026. Every
      // old practice URL goes there in one hop; the words per minute tool
      // keeps its own page. Old pages that have a real match on
      // speakingpractice.ai go to that page (Dec 1, 2026) instead of its
      // homepage. These specific rules sit before the catch-all rules below.
      ...Object.entries({
        "/random-topic-generator": "/random-topic-generator",
        "/training/random-topic-generator": "/random-topic-generator",
        "/freestyle": "/random-topic-generator",
        "/freestyle-speech": "/random-topic-generator",
        "/training/freestyle-speech": "/random-topic-generator",
        "/training/read-aloud": "/read-aloud-practice",
        "/training/interview-prep": "/mock-interview",
        "/training/explain-after-reading": "/practice/retell",
        "/training/conflict": "/practice/conversation",
        "/training/dating": "/practice/conversation",
        "/training/fluency-on-steroids": "/guides/how-to-be-more-articulate",
      }).map(([source, path]) => ({
        source,
        destination: `https://speakingpractice.ai${path}`,
        statusCode: 301 as const,
      })),
      // Everything else under the old practice paths has no matching page on
      // the new site, so it goes to the homepage.
      ...[
        "/training",
        "/training/:path*",
        "/products/train",
        "/products/train/:path*",
        "/progress",
        "/progress/:path*",
      ].map((source) => ({
        source,
        destination: "https://speakingpractice.ai/",
        statusCode: 301 as const,
      })),
      // The impromptu speaking posts moved to the speakingpractice.ai guide
      // (Nov 22, 2026) so the two sites stop competing for the same queries.
      ...[
        "/blog/impromptu-speaking-practice",
        "/blog/impromptu-speaking-frameworks",
      ].map((source) => ({
        source,
        destination: "https://speakingpractice.ai/guides/impromptu-speaking",
        statusCode: 301 as const,
      })),
      ...["/tools", "/tools/words-per-minute"].map((source) => ({
        source,
        destination: "https://speakingpractice.ai/words-per-minute",
        statusCode: 301 as const,
      })),
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.ypr.app" }],
        destination: "https://ypr.app/:path*",
        statusCode: 301,
      },
      // The Create hub became the Studio; ideation folded into the Content
      // Library (ideas now live there, imported from localStorage on first
      // visit).
      {
        source: "/create",
        destination: "/studio/library",
        permanent: false,
      },
      {
        source: "/ideation",
        destination: "/studio/library",
        permanent: true,
      },
      // Inspiration + Recorder moved into the Studio shell. Query strings
      // (e.g. the recorder's legacy ?idea=) are forwarded automatically.
      {
        source: "/inspiration",
        destination: "/studio/inspiration",
        permanent: true,
      },
      {
        source: "/record",
        destination: "/studio/recorder",
        permanent: true,
      },
    ];
  },
  experimental: {
    // Video uploads go directly to presigned R2 URLs, and editor transcription
    // is chunked below the hosting limit. Audio/full coaching still posts a
    // native WAV through /api/feedback, which can exceed Next's proxy default
    // for a long recording, so retain the larger self-host/local proxy ceiling.
    proxyClientMaxBodySize: "64mb",
    // Keep a visited page in the client router cache for five minutes.
    // Studio pages are dynamic, and Next's default of 0s made every return
    // to a tab wait on a fresh server render even though its data is held
    // client-side. Data freshness is handled by the client resource cache.
    staleTimes: { dynamic: 300, static: 300 },
  },
};

export default nextConfig;
