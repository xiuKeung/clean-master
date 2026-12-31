// Exercise the shipped controls, with no game-state shortcuts.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const dir = "artifacts/campaign";
fs.mkdirSync(dir, { recursive: true });
const base = process.env.URL || "http://127.0.0.1:5182/";
const from = Number(process.env.FROM || 10),
  to = Number(process.env.TO || 50);
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await browser.newPage({
      locale: "en-US",
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: process.env.REDUCE ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(5500);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("requestfailed", (r) => errors.push(r.url()));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const shot = (n) => p.screenshot({ path: dir + "/" + n + ".png" });
    await p.goto(base + "?level=" + from + "&lang=en");
    const pct = async () => parseInt(await p.textContent("output"));
    const cdp = await p.context().newCDPSession(p);
    const move = (type, x, y) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y }],
      });
    const states = [];
    for (let n = from; n <= to; n++) {
      await p.waitForSelector('main[data-level="' + n + '"] canvas');
      const count = await p.locator(".tool").count();
      assert.ok(count >= 3 && count <= 5);
      assert.equal(await pct(), 0);
      assert.equal(await p.locator("#picker button").count(), 51);
      const title = await p.textContent("#level");
      assert.ok(
        title.startsWith(n + " · ") && !title.includes("undefined"),
        title,
      );
      const canvas = p.locator("canvas"),
        box = await canvas.boundingBox();
      const point = (a, b) => [box.x + box.width * a, box.y + box.height * b];
      const tools = await p.locator(".tool span").allTextContents();
      assert.ok(
        tools.every((t) => /^[a-z]+$/i.test(t)),
        tools.join(),
      );
      await shot(n + "-start");
      await p.tap("#lang");
      assert.match(await p.textContent("#level"), /[\u3400-\u9fff]/);
      assert.ok(
        (await p.locator(".tool span").allTextContents()).every((t) =>
          /[\u3400-\u9fff]/.test(t),
        ),
      );
      await p.tap("#lang");
      const attempts = [];
      if (n === 10 || n === 50) {
        await move("touchStart", ...point(0.01, 0.01));
        await move("touchMove", ...point(0.02, 0.02));
        await move("touchEnd");
        assert.equal(await pct(), 0);
        await p.tap("#level");
        await shot(n + "-menu");
        await p.tap("#picker [value=cancel]");
      }
      for (let s = 0; s < count; s++) {
        assert.equal(await p.textContent(".active span"), tools[s]);
        assert.ok((await p.textContent("#tip")).length > 3);
        await p.tap("#lang");
        assert.match(await p.textContent("#tip"), /[\u3400-\u9fff]/);
        await p.tap("#lang");
        assert.match(await p.textContent("#tip"), /^[a-z]/i);
        let j = 0;
        while (
          await p
            .locator(".tool")
            .nth(s)
            .evaluate((el) => el.classList.contains("active"))
        ) {
          if (++j > 6) {
            await shot(n + "-stalled-" + s);
            throw Error(
              title + " step " + s + " " + tools[s] + " " + (await pct()) + "%",
            );
          }
          // Sweep in alternating directions, using a real touch for every pass.
          const vertical =
            tools[s] === "Swipe" || tools[s] === "Fluff" || j % 2 === 0;
          const path = (i, k) =>
            vertical ? point(0.08 + i * 0.084, k) : point(k, 0.1 + i * 0.08);
          await move("touchStart", ...path(0, 0.08));
          for (let i = 0; i < 11; i++) {
            for (const k of [0, 1, 2, 3])
              await move(
                "touchMove",
                ...path(i, 0.08 + 0.28 * (i % 2 ? 3 - k : k)),
              );
            if (i === 4 && j === 1) {
              if (!s || [10, 16, 21, 28, 31, 38, 46, 50].includes(n))
                await shot(n + "-pass" + s);
              const upright = await p.locator("#nozzle").evaluate((el) => {
                if (el.hidden) return true;
                const m = new DOMMatrix(getComputedStyle(el).transform);
                return m.a > 0 && m.d > 0;
              });
              assert.ok(upright);
            }
          }
          await move("touchEnd");
          attempts.push(await pct());
        }
      }
      assert.equal(await pct(), 100);
      await p.waitForSelector("#fish:visible");
      await shot(n + "-done");
      await move("touchStart", ...point(0.5, 0.5));
      await p.waitForSelector("#fish", { state: "hidden" });
      await move("touchEnd");
      await p.tap("#fish");
      await p.waitForSelector("#fish", { state: "hidden" });
      if (n % 10 === 0 || n === to) {
        await p.tap("#cabinet");
        assert.equal(await p.locator(".shelves img").count(), n - from + 1);
        assert.equal(await p.locator(".shelves svg").count(), n - from + 1);
        await p
          .locator(".shelves div")
          .nth(n - 1)
          .scrollIntoViewIfNeeded();
        await shot(n + "-cabinet");
        await p.tap("#collection button");
      }
      assert.deepEqual(errors, []);
      console.log(title, tools.join("/"), attempts.join(","));
      states.push({ title, tools, attempts });
      await p.tap("#next");
      await p.waitForSelector('main[data-level="' + ((n % 50) + 1) + '"]');
    }
    await p.reload();
    await p.tap("#cabinet");
    assert.equal(await p.locator(".shelves img").count(), to - from + 1);
    assert.equal(await p.locator(".shelves svg").count(), to - from + 1);
    assert.deepEqual(errors, []);
    fs.writeFileSync(
      dir + "/results-" + from + "-" + to + ".json",
      JSON.stringify(states, null, 2),
    );
  } finally {
    await browser.close();
  }
})();
