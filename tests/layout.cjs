const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs");
fs.mkdirSync("artifacts/layout", { recursive: true });
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({
      hasTouch: true,
      isMobile: true,
      locale: "zh-CN",
    });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(
      (process.env.URL || "http://127.0.0.1:5182/") + "?level=10&lang=zh",
    );
    for (const n of [10, 16, 50]) {
      if (n !== 10) {
        await p.tap("#level");
        await p.tap('#picker [value="' + n + '"]');
      }
      await p.waitForSelector('main[data-level="' + n + '"] canvas');
      for (const [width, height] of [
        [320, 568],
        [390, 844],
        [430, 772],
        [844, 390],
        [568, 320],
        [1024, 600],
        [933, 501],
        [810, 540],
        [740, 360],
        [600, 800],
        [930, 900],
        [1280, 800],
        [768, 1024],
        [820, 820],
      ]) {
        await p.setViewportSize({ width, height });
        for (const locale of ["zh", "en"]) {
          await p.locator("#logo").evaluate((e) => e.decode());
          await p.waitForTimeout(100);
          const hits = await p.evaluate(() => {
            const els = [
              ...document.querySelectorAll(
                "nav button,header,#level,#tip,.tool,canvas",
              ),
            ];
            const errors = [];
            const id = (e) => e.id || e.className || e.tagName;
            els.forEach((el, i) => {
              const r = el.getBoundingClientRect();
              if (
                r.left < -0.1 ||
                r.top < -0.1 ||
                r.bottom > innerHeight + 0.1 ||
                r.right > innerWidth + 0.1
              )
                errors.push("outside " + id(el));
              for (const other of els.slice(i + 1)) {
                if (el.id === "level" && other.tagName === "CANVAS") continue;
                const a = other.getBoundingClientRect();
                if (
                  Math.min(r.right, a.right) - Math.max(r.left, a.left) > 1 &&
                  Math.min(r.bottom, a.bottom) - Math.max(r.top, a.top) > 1
                )
                  errors.push(id(el) + " / " + id(other));
              }
            });
            return [...new Set(errors)];
          });
          const file = n + "-" + width + "-" + locale;
          if (hits.length) {
            errors.push([file, hits]);
            console.log(file, hits);
          }
          await p.screenshot({ path: "artifacts/layout/" + file + ".png" });
          await p.tap("#lang");
        }
      }
    }
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})();
