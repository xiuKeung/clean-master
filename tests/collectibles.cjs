const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await browser.newPage({
      isMobile: true,
      hasTouch: true,
      locale: "en-US",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("requestfailed", (r) => errors.push(r.url()));
    p.setDefaultTimeout(5000);
    const url = process.env.URL || "http://127.0.0.1:5182/";
    const cdp = await p.context().newCDPSession(p);
    for (const level of [3, 4]) {
      await p.goto(url + "?level=" + level + "&lang=zh");
      await p.waitForSelector('main[data-level="' + level + '"] canvas');
      const shot = (n) =>
        p.screenshot({ path: "artifacts/level" + level + "-" + n + ".png" });
      for (const [width, height] of [
        [320, 568],
        [844, 390],
        [430, 772],
        [390, 844],
      ]) {
        await p.setViewportSize({ width, height });
        await p.waitForTimeout(130);
        await shot(width);
        if (width === 844) {
          await p.tap("#level");
          await shot("menu");
          await p.tap("#picker [value=cancel]");
        }
      }
      await p.tap("#lang");
      await shot("en");
      const b = await p.locator("canvas").boundingBox();
      const touch = (type, x, y) =>
        cdp.send("Input.dispatchTouchEvent", {
          type,
          touchPoints:
            type === "touchEnd"
              ? []
              : [{ x: b.x + b.width * x, y: b.y + b.height * y }],
        });
      const pct = async () => parseInt(await p.textContent("output"));
      for (let s = 0; s < 3; s++) {
        assert.equal(
          await p.locator(".tool.active span").textContent(),
          ["Scrub", "Rinse", level === 3 ? "Polish" : "Fluff"][s],
        );
        for (
          let j = 0;
          j < 8 &&
          (await p
            .locator(".tool")
            .nth(s)
            .evaluate((n) => n.classList.contains("active")));
          j++
        ) {
          await touch("touchStart", 0.1, 0.12);
          if (s === 1 && !j) {
            for (const x of [0.25, 0.5, 0.94]) {
              await touch("touchMove", x, 0.48);
              await p.waitForSelector("#nozzle:visible");
              assert.ok(
                await p.locator("#nozzle").evaluate((el) => {
                  const m = new DOMMatrix(getComputedStyle(el).transform);
                  return m.a > 0 && m.d > 0;
                }),
              );
            }
          }
          for (let i = 0; i < 8; i++) {
            for (let k = 0; k <= 10; k++)
              await touch(
                "touchMove",
                0.1 + (i % 2 ? 10 - k : k) * 0.08,
                0.12 + i * 0.11,
              );
            if (!j && i === 3) await shot("mid" + s);
          }
          await touch("touchEnd");
          await p.waitForTimeout(100);
          console.log(level, s, j, await pct());
        }
      }
      assert.equal(await pct(), 100);
      const done = await shot("done");
      await touch("touchStart", 0.5, 0.5);
      await p.waitForTimeout(120);
      assert.notDeepEqual(await shot("compare"), done);
      await touch("touchEnd");
      await p.tap("#next");
      await p.waitForSelector(
        'main[data-level="' + (level === 3 ? 4 : 1) + '"]',
      );
      assert.equal(await pct(), 0);
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
