const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({
      locale: "en-US",
      hasTouch: true,
      isMobile: true,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("requestfailed", (r) => errors.push(r.url()));
    await page.goto((process.env.URL || "http://127.0.0.1:5182/") + "?level=2");
    await page.waitForSelector('main[data-level="2"] canvas');
    const shot = (name) =>
      page.screenshot({ path: "artifacts/kb-" + name + ".png" });
    for (const [w, h] of [
      [1024, 600],
      [844, 390],
      [320, 568],
      [390, 844],
      [430, 772],
    ]) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(180);
      await shot(w);
      if (w < h) {
        const boxes = await Promise.all(
          ["nav", "header", "#level", "canvas", "#tip"].map((s) =>
            page.locator(s).boundingBox(),
          ),
        );
        for (const [i, j] of [
          [0, 1],
          [1, 2],
          [3, 4],
        ])
          assert.ok(
            boxes[i].y + boxes[i].height <= boxes[j].y,
            JSON.stringify(boxes),
          );
      }
    }
    await page.tap("#lang");
    await page.locator("#logo").evaluate((i) => i.decode());
    await shot("zh");
    await page.tap("#level");
    await page.tap('#picker button[value="1"]');
    await page.waitForSelector('main[data-level="1"]');
    await shot("shoe");
    await page.tap("#level");
    await page.tap('#picker button[value="2"]');
    await page.waitForSelector('main[data-level="2"]');
    const b = await page.locator("canvas").boundingBox();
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
    for (let s = 0; s < 3; s++) {
      for (
        let j = 0;
        j < 5 &&
        (await page
          .locator(".tool")
          .nth(s)
          .evaluate((e) => e.classList.contains("active")));
        j++
      ) {
        await touch("touchStart", 0.1, 0.25);
        for (let i = 0; i < 5; i++) {
          for (let n = 0; n <= 18; n++) {
            await touch(
              "touchMove",
              0.1 + (0.8 * (i % 2 ? 18 - n : n)) / 18,
              0.27 + i * 0.112,
            );
          }
          if (i === 1 && j === 0) await shot("step" + s);
        }
        await touch("touchEnd");
        await page.waitForTimeout(120);
        console.log(s, await pct());
      }
    }
    assert.equal(await pct(), 100);
    await shot("done");
    await page.tap("#again");
    assert.equal(await pct(), 0);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
