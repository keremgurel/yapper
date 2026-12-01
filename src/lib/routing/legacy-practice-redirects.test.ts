import { describe, expect, it } from "vitest";
// Next matches redirect sources with its bundled path-to-regexp, which ships
// without types.
// @ts-expect-error untyped module
import { pathToRegexp } from "next/dist/compiled/path-to-regexp";
import nextConfig from "../../../next.config";

type Rule = { source: string; destination: string; statusCode?: number };

async function firstMatch(path: string) {
  const rules = (await nextConfig.redirects!()) as Rule[];
  return rules.find((r) =>
    (pathToRegexp(r.source, [], { strict: true }) as RegExp).test(path),
  );
}

describe("old Yapper practice URLs", () => {
  const sp = "https://speakingpractice.ai";
  const cases: Record<string, string> = {
    "/random-topic-generator": `${sp}/random-topic-generator`,
    "/training/random-topic-generator": `${sp}/random-topic-generator`,
    "/freestyle": `${sp}/random-topic-generator`,
    "/freestyle-speech": `${sp}/random-topic-generator`,
    "/training/freestyle-speech": `${sp}/random-topic-generator`,
    "/training/read-aloud": `${sp}/read-aloud-practice`,
    "/training/interview-prep": `${sp}/mock-interview`,
    "/training/explain-after-reading": `${sp}/practice/retell`,
    "/training/conflict": `${sp}/practice/conversation`,
    "/training/dating": `${sp}/practice/conversation`,
    "/training/fluency-on-steroids": `${sp}/guides/how-to-be-more-articulate`,
    "/training": `${sp}/`,
    "/training/creator-camera-drills": `${sp}/`,
    "/training/something-else": `${sp}/`,
    "/products/train": `${sp}/`,
    "/products/train/pricing": `${sp}/`,
    "/progress": `${sp}/`,
    "/progress/sample": `${sp}/`,
  };

  for (const [path, destination] of Object.entries(cases)) {
    it(`${path} -> ${destination}`, async () => {
      const rule = await firstMatch(path);
      expect(rule?.statusCode).toBe(301);
      expect(rule?.destination).toBe(destination);
    });
  }
});
