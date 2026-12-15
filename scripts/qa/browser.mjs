import { chromium } from "playwright-core";

export async function withBrowser(check) {
  let browser;
  try {
    browser = await chromium.launch();
  } catch {
    try {
      browser = await chromium.launch({ channel: "chrome" });
    } catch (error) {
      throw new Error(
        "Install Chromium with npx playwright-core install chromium, or provide system Chrome.",
        { cause: error },
      );
    }
  }
  try {
    const page = await browser.newPage({ serviceWorkers: "block" });
    page.setDefaultTimeout(12000);
    await check(page);
  } finally {
    await browser.close();
  }
}
