const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 800 },
      hasTouch: true,
      locale: "en-US",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("requestfailed", (r) => errors.push(r.url()));
    await page.goto(process.env.URL || "http://127.0.0.1:5182");
    await page.waitForSelector("canvas");
    assert.equal(await page.title(), "Clean Master");
    await page.tap("#lang");
    await page.locator("#logo").evaluate((img) => img.decode());
    assert.equal(await page.title(), "万物清洁大师");
    await page.reload();
    await page.waitForSelector("canvas");
    assert.equal(await page.title(), "万物清洁大师");
    await page.tap("#lang");
    await page.locator("#logo").evaluate((img) => img.decode());
    const shot = (n) => page.screenshot({ path: "artifacts/en" + n + ".png" });
    for (const [width, height] of [
      [1280, 800],
      [844, 390],
      [1024, 600],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(130);
      await shot(width);
    }
    const canvas = page.locator("canvas"),
      b = await canvas.boundingBox();
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, x, y) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints:
          type === "touchEnd"
            ? []
            : [{ x: b.x + x * b.width, y: b.y + y * b.height }],
      });
    const pct = async () => parseInt(await page.textContent("output"));
    assert.equal(await pct(), 0);
    await touch("touchStart", 0.2, 0.6);
    await touch("touchMove", 0.77, 0.4);
    await touch("touchEnd");
    assert.ok((await pct()) > 0);
    const savedProgress = await pct();
    await page.tap("#lang");
    await page.locator("#logo").evaluate((img) => img.decode());
    assert.equal(await pct(), savedProgress);
    await page.tap("#lang");
    await page.locator("#logo").evaluate((img) => img.decode());
    await page.tap("#reset");
    assert.equal(await page.textContent("dialog h2"), "Start over?");
    await page.tap("button[value=restart]");
    await page.waitForFunction(
      () => document.querySelector("output").textContent === "0%",
      null,
      { timeout: 2000 },
    );
    assert.equal(await pct(), 0);
    await page.tap("#sound");
    await page.reload();
    await page.waitForSelector("canvas");
    assert.equal(await page.getAttribute("#sound", "aria-label"), "Unmute");
    await page.tap("#sound");
    for (let s = 0; s < 3; s++) {
      for (
        let j = 0;
        j < 9 &&
        (await page
          .locator(".tool")
          .nth(s)
          .evaluate((e) => e.classList.contains("active")));
        j++
      ) {
        if (s === 1 && j === 0) {
          for (const [x, facing] of [
            [0.3, 1],
            [0.8, -1],
          ]) {
            await touch("touchStart", x, 0.68);
            await page.waitForSelector("#nozzle:visible");
            const [sx, sy] = await page.locator("#nozzle").evaluate((node) => {
              const m = new DOMMatrix(getComputedStyle(node).transform);
              return [Math.sign(m.a), Math.sign(m.d)];
            });
            assert.deepEqual([sx, sy], [facing, 1]);
            await shot("bottom" + facing);
            await touch("touchEnd");
          }
        }
        await touch("touchStart", 0.1, 0.65);
        for (let i = 0; i <= 5; i++) {
          for (let p = 0; p <= 12; p++) {
            const x = 0.1 + (i % 2 ? 12 - p : p) * 0.067;
            await touch(
              "touchMove",
              x,
              0.48 - (x - 0.5) * 0.38 + (i - 2) * 0.105,
            );
          }
          if (j === 0 && i === 2) await shot("mid" + s);
        }
        await touch("touchEnd");
        console.log(s, j, await pct());
      }
    }
    assert.equal(await pct(), 100);
    assert.equal(await page.textContent("#again"), "Wash again");
    const after = await shot("done");
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(120);
    assert.notDeepEqual(await shot("compare"), after);
    await page.mouse.up();
    await page.click("#next");
    await page.waitForSelector('main[data-level="2"]');
    assert.equal(await page.textContent(".active span"), "Brush");
    assert.equal(await pct(), 0);
    await page.tap("#level");
    await page.tap('#picker button[value="1"]');
    await page.waitForSelector('main[data-level="1"]');
    assert.equal(await pct(), 0);
    console.log("replay ok", errors);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
