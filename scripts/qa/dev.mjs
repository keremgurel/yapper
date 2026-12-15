import assert from "node:assert/strict";
import { withBrowser } from "./browser.mjs";

// No arbitrary target URL, saved cookies, inbox or server secret.
const port = Number(process.env.QA_PORT ?? 3000);
assert(Number.isInteger(port) && port > 0 && port <= 65535, "Invalid QA_PORT");
const origin = "http://localhost:" + port;
const email = "the.ypr.app+clerk_test@gmail.com";
const home = "/studio/home";

await withBrowser(async (page) => {
  page.setDefaultTimeout(60000);

  await page.route("**/*", (route) => {
    const request = route.request();
    if (
      request.isNavigationRequest() &&
      request.frame() === page.mainFrame() &&
      new URL(request.url()).origin !== origin
    )
      return route.abort();
    return route.fallback();
  });
  await page.goto(origin + "/sign-in", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.Clerk?.loaded);
  if (
    !(await page.evaluate(() =>
      window.Clerk.publishableKey?.startsWith("pk_test_"),
    ))
  ) {
    throw new Error(
      "Expected a development Clerk instance. No credentials submitted.",
    );
  }

  await page.getByLabel("Email address", { exact: true }).fill(email);
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("textbox", { name: "Enter verification code" }).click();
  // Let the segmented input advance focus between digits.
  await page.keyboard.type("424242", { delay: 60 });
  const verify = async () => {
    await page.waitForURL(
      (url) => url.origin === origin && url.pathname === home,
      { waitUntil: "domcontentloaded" },
    );
    await page.waitForFunction(
      (expected) =>
        window.Clerk?.user?.primaryEmailAddress?.emailAddress === expected,
      email,
    );
    await page.getByRole("textbox", { name: "Capture an idea" }).waitFor();
  };
  await verify();
  await page.reload({ waitUntil: "domcontentloaded" });
  await verify();
  console.log("PASS development Clerk QA account and dashboard after reload.");
});
