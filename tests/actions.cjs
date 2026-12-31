const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const base = process.env.URL || "http://127.0.0.1:5182/";
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({
      isMobile: true,
      hasTouch: true,
      viewport: { width: 390, height: 844 },
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(5000);
    const pct = async () => parseInt(await p.textContent("output"));
    let box;
    async function open(n) {
      await p.goto(base + "?level=" + n + "&lang=zh");
      await p.waitForSelector('main[data-level="' + n + '"] canvas');
      box = await p.locator("canvas").boundingBox();
      assert.equal(await pct(), 0);
    }
    const at = (x, y) => [box.x + box.width * x, box.y + box.height * y];
    const tap = (x, y) => p.touchscreen.tap(...at(x, y));
    async function hold(x, y) {
      await p.mouse.move(...at(x, y));
      await p.mouse.down();
      await p.waitForTimeout(450);
      await p.mouse.up();
    }
    await open(10);
    await hold(0.5, 0.5);
    assert.equal(await pct(), 0, "A stationary brush should not scrub");
    await p.mouse.move(...at(0.35, 0.5));
    await p.mouse.down();
    await p.mouse.move(...at(0.65, 0.5), { steps: 8 });
    await p.mouse.up();
    const partial = await pct();
    assert.ok(partial > 0 && partial < 33);
    await p.tap("#lang");
    assert.equal(await pct(), partial);
    await p.tap("#cabinet");
    await p.tap("#collection button");
    assert.equal(await pct(), partial);
    await p.tap("#reset");
    await p.tap("button[value=restart]");
    await p.waitForFunction(
      () => document.querySelector("output").textContent === "0%",
    );
    await open(25);
    for (const x of [0.35, 0.5, 0.65])
      for (const y of [0.4, 0.55, 0.7]) {
        if ((await pct()) === 0) await tap(x, y);
      }
    assert.ok((await pct()) > 0, "A hammer tap must remove a deposit");
    await open(20);
    await hold(0.32, 0.55);
    assert.ok((await pct()) > 0, "Stationary suction must collect sand");
    await open(50);
    await p.tap("#level");
    await p.tap('#picker [value="1"]');
    await p.waitForSelector('main[data-level="1"]');
    assert.equal(await p.locator(".tool").count(), 3);
    await p.tap("#level");
    await p.tap('#picker [value="50"]');
    await p.waitForSelector('main[data-level="50"]');
    assert.equal(await p.locator(".tool").count(), 5);
    await p.tap(".tool:last-child");
    assert.equal(await pct(), 0);
    assert.equal(await p.textContent(".active span"), "扫灰");
    assert.deepEqual(errors, []);
    console.log("Gesture, progress, reset and picker checks passed");
  } finally {
    await browser.close();
  }
})();
