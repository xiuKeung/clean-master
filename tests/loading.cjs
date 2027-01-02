const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const base = process.env.URL || "http://127.0.0.1:5182/";
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      locale: "zh-CN",
    });
    p.setDefaultTimeout(7000);
    const errors = [],
      files = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.addInitScript(() =>
      localStorage.setItem(
        "mini:clean-master:v1",
        JSON.stringify({ collected: ["shoe", "kettle", "watch"] }),
      ),
    );
    let resume, started;
    const gate = new Promise((resolve) => (resume = resolve));
    const desk = new Promise((resolve) => (started = resolve));
    let fail = true;
    await p.route("**/*.webp", async (route) => {
      const name = route.request().url().split("/").pop();
      files.push(name);
      if (name === "desk-tools.webp") {
        started();
        await gate;
      }
      if (name === "kitchen.webp" && fail) return route.abort();
      return route.continue();
    });
    const level = (n) =>
      p.waitForSelector('main[data-level="' + n + '"] canvas');
    async function select(n) {
      await p.tap("#level");
      await p.tap('#picker [value="' + n + '"]');
    }
    await p.goto(base + "?lang=zh");
    await level(1);
    await Promise.race([desk, p.waitForTimeout(4000)]);
    assert.deepEqual(files.slice().sort(), [
      "desk-tools.webp",
      "shoe.webp",
      "tiles.webp",
      "title.webp",
      "tools.webp",
    ]);
    const { x, y, width, height } = await p.locator("canvas").boundingBox();
    await p.mouse.move(x + width * 0.25, y + height * 0.6);
    await p.mouse.down();
    await p.mouse.move(x + width * 0.75, y + height * 0.5, { steps: 14 });
    await p.mouse.up();
    await p.waitForFunction(
      () => parseInt(document.querySelector("output").textContent) > 0,
    );
    const progress = await p.textContent("output");
    await select(10);
    await p.waitForSelector(".loading .retry");
    await p.tap(".loading .cancel");
    await level(1);
    assert.equal(await p.textContent("output"), progress);
    assert.equal(new URL(p.url()).searchParams.get("level"), null);
    await select(2);
    await p.waitForSelector(".loading");
    resume();
    await level(2);
    assert.equal(files.filter((f) => f === "desk-tools.webp").length, 1);
    await select(10);
    await p.waitForSelector(".loading .retry");
    fail = false;
    await p.tap(".loading .retry");
    await level(10);
    await p.tap("#cabinet");
    assert(!files.includes("finale.webp"));
    await p.locator('.shelves img[data-index="49"]').scrollIntoViewIfNeeded();
    await p.waitForFunction(
      () =>
        document.querySelector('.shelves img[data-index="49"]').naturalWidth >
        0,
    );
    console.log(
      "First level playable during prefetch, shared request, failed jump, cancel, retry and cabinet OK",
    );
    files.length = 0;
    await p.goto(base + "?level=50&lang=en");
    await level(50);
    assert.deepEqual(
      files.filter((f) => !["tiles.webp", "title.webp"].includes(f)).sort(),
      ["desk-tools.webp", "finale.webp", "tools.webp", "workshop.webp"],
    );
    let release;
    const slow = new Promise((resolve) => (release = resolve));
    await p.route(
      "**/shoe.webp",
      async (route) => {
        await slow;
        await route.abort().catch(() => {});
      },
      { times: 1 },
    );
    await p.goto(base + "?level=1&lang=en");
    await p.waitForSelector(".loading .retry", { timeout: 20000 });
    release();
    await p.tap(".loading .retry");
    await level(1);
    console.log("Direct level 50 and first-load timeout recovery OK");
    files.length = 0;
    await p.addInitScript(() =>
      Object.defineProperty(navigator, "connection", {
        value: { saveData: true },
      }),
    );
    await p.goto(base + "?level=1&lang=en");
    await level(1);
    await p.waitForTimeout(1800);
    assert(!files.includes("desk-tools.webp"));
    await select(2);
    await level(2);
    assert(files.includes("desk-tools.webp"));
    assert.deepEqual(errors, []);
    console.log("Data saver skips prefetch and still allows navigation");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
