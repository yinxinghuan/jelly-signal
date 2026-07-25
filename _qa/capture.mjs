import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
await mkdir("_qa/ui", { recursive: true });
const browser = await chromium.launch({ headless: true });
const report = [];

async function product(width, height) {
  const context = await browser.newContext({
    viewport: { width, height },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 1
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.stack || String(error)));
  page.on("console", message => {
    if (message.type() === "error" && !message.text().includes("Failed to load resource")) errors.push(message.text());
  });
  await page.goto("http://127.0.0.1:5208/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1750);
  const ghostCharge = await page.evaluate(() => window.__JELLY_QA__.getState());
  await page.screenshot({ path: `_qa/ui/ghost-${width}x${height}.png` });
  await page.waitForTimeout(650);
  const afterGhost = await page.evaluate(() => window.__JELLY_QA__.getState());
  await page.screenshot({ path: `_qa/ui/pulse-${width}x${height}.png` });

  for (let index = afterGhost.pulseCount; index < 3; index += 1) {
    await page.evaluate(() => window.__JELLY_QA__.begin());
    await page.waitForTimeout(440);
    const charging = await page.evaluate(() => window.__JELLY_QA__.getState());
    if (index === afterGhost.pulseCount) {
      await page.screenshot({ path: `_qa/ui/charge-${width}x${height}.png` });
      report.push({ viewport: `${width}x${height}-charge`, charging });
    }
    await page.evaluate(() => window.__JELLY_QA__.release());
    await page.waitForTimeout(980);
  }
  await page.waitForFunction(() => !document.querySelector("#result").hidden, null, { timeout: 5000 });
  await page.waitForTimeout(720);
  const complete = await page.evaluate(() => window.__JELLY_QA__.getState());
  await page.screenshot({ path: `_qa/ui/result-${width}x${height}.png` });
  report.push({ viewport: `${width}x${height}`, ghostCharge, afterGhost, complete, errors });
  await context.close();
}

await product(390, 844);
await product(320, 568);

const baseline = await browser.newPage({ viewport: { width: 390, height: 844 } });
const baselineErrors = [];
baseline.on("pageerror", error => baselineErrors.push(error.stack || String(error)));
await baseline.goto("http://127.0.0.1:5208/?baseline=1", { waitUntil: "domcontentloaded" });
await baseline.waitForTimeout(700);
const baselineState = await baseline.evaluate(() => ({
  ringCount: document.querySelectorAll(".ring").length,
  bodyClass: document.body.className,
  firstBorder: getComputedStyle(document.querySelector(".ring")).borderColor,
  state: window.__JELLY_QA__.getState()
}));
await baseline.screenshot({ path: "_qa/ui/baseline-390x844.png" });
report.push({ viewport: "baseline-390x844", baselineState, errors: baselineErrors });

await writeFile("_qa/ui/state.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
