// vidrec record-console-public.mjs — re-shoot the console segment (seg1) of
// the demo video against the PUBLIC console page (docs/console/), with the
// 1 Dec polish: badges row, spend bar, daily-runs section, QoreX section.
// Same capture method as record.mjs (100 ms screenshot loop, 30 fps encode).
// Run with the console proxy up: node video/tools/proxy-console.mjs (port 8938).
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";

const CHROME = "/home/hatch/workspace/shot-chrome/chrome-linux64/chrome";
const OUT = "/tmp/vidrec/frames/console";
const URL = "http://localhost:8938/";
const SECONDS = 14;
const FPS = 30;
const SHOT_MS = 100;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--hide-scrollbars", "--force-device-scale-factor=1"],
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  mkdirSync(OUT, { recursive: true });
  execSync(`rm -f ${OUT}/*.jpg`);
  await page.goto(URL, { waitUntil: "networkidle2", timeout: 60000 });

  // Wait for the live vault cards to render (data loaded from the chain).
  await page.waitForFunction(() => document.querySelector(".cards"), { timeout: 30000 }).catch(() => {});
  await sleep(500);

  const frames = [];
  let shooting = true;
  const shooter = (async () => {
    while (shooting) {
      try {
        frames.push(await page.screenshot({ type: "jpeg", quality: 72 }));
      } catch {}
      await sleep(SHOT_MS);
    }
  })();

  const t0 = Date.now();
  const remaining = () => SECONDS * 1000 - (Date.now() - t0);
  const scrollTo = (fn) => page.evaluate(fn);

  await sleep(4000); // top: badges + vault cards + spend bar
  await scrollTo(() => {
    const secs = [...document.querySelectorAll("section h2")];
    secs.find((h) => h.textContent.includes("Daily live runs"))?.scrollIntoView({ block: "start" });
  });
  await sleep(3000); // daily live runs section
  await scrollTo(() => document.getElementById("qorex")?.scrollIntoView({ block: "start" }));
  await sleep(3000); // Connect QoreX section
  await scrollTo(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  if (remaining() > 0) await sleep(remaining());
  shooting = false;
  await shooter;
  await page.close();

  const target = SECONDS * FPS;
  const per = FPS / (1000 / SHOT_MS);
  let out = [];
  for (const f of frames) for (let k = 0; k < per; k++) out.push(f);
  if (out.length === 0) out = [await page.screenshot({ type: "jpeg", quality: 72 }).catch(() => null)].filter(Boolean);
  while (out.length < target) out.push(out[out.length - 1]);
  out = out.slice(0, target);
  out.forEach((buf, i) => writeFileSync(`${OUT}/${String(i + 1).padStart(4, "0")}.jpg`, buf));
  console.log(`console: ${frames.length} shots -> ${out.length} frames (${SECONDS}s @ ${FPS}fps)`);
} finally {
  await browser.close();
}
console.log("done console");
