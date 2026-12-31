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
    const levels = (process.env.LEVELS || "3,4,5,6,7,8,9")
      .split(",")
      .map(Number);
    for (const [index, level] of levels.entries()) {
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
          [
            "Scrub Rinse Polish",
            "Scrub Rinse Fluff",
            "Scrub Jet Buff",
            "Crack Rinse Polish",
            "Soap Swipe Dry",
            "Peel Rinse Dry",
            "Scrub Paint Buff",
          ][level - 3].split(" ")[s],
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
          if (level === 6 && s === 0 && !j) {
            await p.tap("canvas");
            await p.waitForTimeout(100);
            assert.ok((await pct()) > 0);
          }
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
          if (s === 1 && (level === 7 || level === 9)) {
            for (let i = 0; i < 12; i++) {
              for (let k = 0; k <= 8; k++)
                await touch(
                  "touchMove",
                  0.06 + i * 0.08,
                  0.08 + (i % 2 ? 8 - k : k) * 0.105,
                );
              if (!j && i === 5) await shot("mid1");
            }
          } else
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
      if (level === 6) {
        assert.equal(await p.locator("#fish").isVisible(), false);
        await p.waitForTimeout(550);
        await shot("reveal");
      }
      await p.waitForSelector("#fish:visible");
      const done = await shot("done");
      await touch("touchStart", 0.5, 0.5);
      await p.waitForTimeout(120);
      assert.notDeepEqual(await shot("compare"), done);
      await touch("touchEnd");
      await p.tap("#fish");
      await p.tap("#cabinet");
      assert.equal(await p.locator(".shelves img").count(), index + 1);
      assert.equal(await p.locator(".shelves svg").count(), index + 1);
      await shot("collection");
      await p.tap("#collection button");
      await p.tap("#next");
      await p.waitForSelector('main[data-level="' + ((level % 50) + 1) + '"]');
      assert.equal(await pct(), 0);
    }
    await p.reload();
    await p.tap("#cabinet");
    assert.equal(await p.locator(".shelves img").count(), levels.length);
    assert.equal(await p.locator(".shelves svg").count(), levels.length);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
