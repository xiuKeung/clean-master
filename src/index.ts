import {
  albums,
  catalog,
  actions,
  isNew,
  translations,
  type Tool,
} from "./catalog";
import { liftDebris, restore, applyPass, pose, type Pass } from "./restore";
import treasures from "./assets/treasures.webp";
import coast from "./assets/coast.webp";
import workshop from "./assets/workshop.webp";
import {
  levels,
  type Level,
  extraTool,
  extraTools,
  setExtra,
} from "./workshop";
import { showCabinet, fishIcon, fishSpots } from "./cabinet";
import { gleam } from "./coin";
import otter from "./assets/otter.webp";
import "./style.css";
import { debug, images, runtime, stage, Scenes } from "mini-game-framework";
import { cleanItem, surfaces, layer, bubble, disk, W, H } from "./layers";
import { Keyboard } from "./keyboard";
import deskTools from "./assets/desk-tools.webp";
import shoe from "./assets/shoe.webp";
import tools from "./assets/tools.webp";
import { copy, switchLanguage } from "./locale";
import tiles from "./assets/tiles.webp";

const paths = [
  "M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14",
  "M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6",
  "M4 10a8 8 0 1 1 2 8 M4 4v6h6",
];
const icon = (n: number) =>
  '<svg viewBox="0 0 24 24"><path d="' + paths[n] + '"/></svg>';

export async function mount(root: HTMLElement) {
  const art = await images({
    ...albums,
    shoe,
    treasures,
    coast,
    workshop,
    otter,
    deskTools,
    tools,
    title: copy.logo,
    tiles,
  });
  const { audio, save, platform } = runtime("clean-master:v1", {
    muted: false,
    wins: 0,
    collected: [] as Level[],
    fish: [] as Level[],
  });

  const scene = new Scenes<(typeof levels)[number], "playing" | "done">(
    levels,
    "playing",
  );
  scene.load(Number(new URL(location.href).searchParams.get("level")) - 1);
  const levelNumber = () => levels.indexOf(scene.level) + 1;
  const controls = () =>
    isNew(scene.level)
      ? translations(scene.level, copy.change === "EN")
      : scene.level === "shoe"
        ? { ...copy, label: copy.shoe }
        : copy[scene.level];
  let passes: Pass[] = [],
    countSteps = 3;
  const toolAt = (n: number) => actions[passes[n].action][0];
  root.innerHTML = `
 <nav><button id="lang"></button><button id="sound"></button><button id="cabinet"><svg viewBox="0 0 24 24"><path d="M3 9h18v11H3zM3 9l3-5h12l3 5M3 13h7m4 0h7M10 12h4v4h-4z"/></svg></button><button id="reset" >${icon(2)}</button></nav>
 <header><img id="logo"><div class="meter"><span id="label"></span><div class="track"><div id="bar"></div></div><output>0%</output></div></header>
 <div class="tray"><button id="level"></button><canvas></canvas><div id="nozzle" aria-hidden="true" hidden></div><button id="fish" hidden>${fishIcon}</button></div>
 <footer><div id="tip" role="status"></div>
 <div id="tools"></div>
 <div id="results" hidden><button id="again" hidden></button><button id="next"></button></div></footer>
 <dialog><form method="dialog"><h2></h2><button></button><button value="restart"></button></form></dialog>
 <dialog id="picker"><form method="dialog"><h2></h2><div class="choices">${levels.map((_, i) => '<button value="' + (i + 1) + '"></button>').join("")}</div><button value="cancel"></button></form></dialog><dialog id="collection"></dialog>`;
  const el = (id: string) => root.querySelector<HTMLElement>(id)!;
  const fish = el("#fish");
  let reveal = 0,
    special = -1;
  el("#cabinet").onclick = () => {
    stop();
    showCabinet(
      root.querySelector<HTMLDialogElement>("#collection")!,
      art,
      save.data.collected,
      save.data.fish,
      scene.level,
    );
  };
  fish.onclick = () => {
    if (step !== countSteps || save.data.fish.includes(scene.level)) return;
    save.set({ fish: [...save.data.fish, scene.level] });
    fish.hidden = true;
    el("#tip").textContent = copy.found;
    idle = 0;
  };
  const toolOverlay = el("#nozzle");
  const canvas = root.querySelector("canvas")!,
    ctx = canvas.getContext("2d")!;
  const shadow = layer(),
    overlay = layer(false),
    mask = layer();
  mask.canvas.width = W / 10;
  mask.canvas.height = H / 10;
  let coats: CanvasRenderingContext2D[] = [],
    original: ImageData;
  let patches: ReturnType<typeof surfaces>["patches"] = [];
  const targets: number[] = [];
  function prepareSurface() {
    targets.length = 0;
    for (const c of coats) c.canvas.width = 0;
    coats = [];
    passes = [];
    patches = [];
    shadow.clearRect(0, 0, W, H);
    if (scene.level === "keyboard") return;
    let base: CanvasRenderingContext2D;
    if (isNew(scene.level)) {
      base = cleanItem(art, scene.level);
      original = base.getImageData(0, 0, W, H);
      passes = restore(
        catalog[scene.level],
        base,
        original,
        levelNumber() * 1237,
      );
      coats = passes.map((p) => p.coat);
    } else {
      const surface = surfaces(art, scene.level);
      base = surface.base;
      original = surface.original;
      patches = surface.patches;
      coats = [surface.mud, surface.foam, surface.wet];
    }
    shadow.save();
    shadow.shadowColor = "#12383499";
    shadow.shadowBlur = 32;
    shadow.shadowOffsetY = 30;
    shadow.drawImage(base.canvas, 0, 0);
    shadow.restore();
    base.canvas.width = 0;
    if (scene.level === "shoe")
      for (const [x, y, r] of [
        [100, 295, 34],
        [128, 258, 18],
        [180, 183, 9],
        [863, 549, 31],
        [898, 570, 13],
        [938, 513, 9],
        [242, 129, 17],
        [275, 117, 7],
        [766, 590, 7],
      ])
        bubble(shadow, x, y, r);
    if (passes.length) return;
    for (let i = 0; i < 110 * 72; i++) {
      if (
        original.data[
          ((Math.floor(i / 110) * 10 + 5) * W + (i % 110) * 10 + 5) * 4 + 3
        ] > 127
      )
        targets.push(i);
    }
  }
  // The towel begins at x=1433, before the nominal third at x=1448.
  // Share each source rectangle between toolbar, nozzle and dragged tools.
  const shoeFrames = [
    [0, 724],
    [694, 724],
    [1412, 760],
  ];
  const deskFrames = [
    [0, 400],
    [400, 400],
    [800, 400],
  ];
  function sprite(el: HTMLElement, image: HTMLImageElement, [x, w]: number[]) {
    el.style.backgroundImage = 'url("' + image.src + '")';
    el.style.backgroundSize = (image.width / w) * 100 + "% auto";
    el.style.backgroundPosition = (x / (image.width - w)) * 100 + "% center";
  }

  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let keyboard: Keyboard | undefined;
  function setSprite(el: HTMLElement, tool: Tool) {
    if (tool === "roller") {
      el.style.backgroundImage = 'url("' + art.finale.src + '")';
      el.style.backgroundSize = "300% 200%";
      el.style.backgroundPosition = "100% 100%";
      return;
    }
    const shoeIndex = ["brush", "jet", "towel"].indexOf(tool);
    if (shoeIndex >= 0) return sprite(el, art.tools, shoeFrames[shoeIndex]);
    const deskIndex = ["soft", "vac", "cloth"].indexOf(tool);
    if (deskIndex >= 0) return sprite(el, art.deskTools, deskFrames[deskIndex]);
    setExtra(
      el,
      art.workshop,
      ["hammer", "blade", "knife", "paint"].indexOf(tool),
    );
  }
  function setLevel() {
    prepareSurface();
    countSteps = passes.length || 3;
    root.dataset.steps = String(countSteps);
    root.dataset.album = isNew(scene.level) ? catalog[scene.level].album : "";
    el("#tools").innerHTML = controls()
      .tools.map(
        (_, i) =>
          '<div class="tool" data-step="' +
          i +
          '"><div class="icon"></div><span></span></div>',
      )
      .join("");
    const isKeyboard = scene.level === "keyboard";
    keyboard = isKeyboard ? new Keyboard(audio, reduce) : undefined;
    root.querySelectorAll<HTMLElement>(".icon").forEach((e, i) => {
      if (passes.length) return setSprite(e, toolAt(i));
      const index = extraTool(scene.level, i);
      if (index >= 0) return setExtra(e, art.workshop, index);
      sprite(
        e,
        isKeyboard || (scene.level === "otter" && i === 2)
          ? art.deskTools
          : art.tools,
        scene.level === "otter" && i === 2
          ? deskFrames[0]
          : (isKeyboard ? deskFrames : shoeFrames)[i],
      );
    });
    root.classList.toggle("keyboard", isKeyboard);
    root.dataset.level = String(levelNumber());
  }
  setLevel();
  let step = 0,
    held = false,
    compare = false,
    x = 0,
    y = 0,
    idle = 0,
    clock = 0,
    nextDustPulse = 0,
    progress = 0,
    dirty = true,
    scan = false;
  let hint = 0,
    lastScan = 0,
    lastDraw = 0,
    lastPop = 0;
  const particles: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    t: number;
    r: number;
  }[] = [];
  const dialog = root.querySelector("dialog")!;
  function sound() {
    audio.mute(save.data.muted);
    el("#sound").innerHTML = icon(+audio.muted);
    el("#sound").setAttribute(
      "aria-label",
      audio.muted ? copy.unmute : copy.mute,
    );
  }
  function translate() {
    el("#level").textContent =
      String(levelNumber()).padStart(2, "0") +
      " · " +
      copy.levelNames[levelNumber() - 1] +
      " ▾";
    el("#level").setAttribute("aria-label", copy.levelMenu);
    el("#next").textContent =
      levelNumber() === levels.length ? copy.back : copy.next + " ›";
    el("#picker h2").textContent = copy.levelMenu;
    root.querySelectorAll("#picker button").forEach((button, i) => {
      button.setAttribute("aria-current", String(i + 1 === levelNumber()));
      button.textContent =
        i < levels.length
          ? String(i + 1).padStart(2, "0") + " · " + copy.levelNames[i]
          : copy.cancel;
    });
    el("#lang").textContent = copy.change;
    el("#lang").setAttribute("aria-label", copy.changeLabel);
    el("#logo").setAttribute("src", copy.logo);
    el("#logo").setAttribute("alt", copy.name);
    el("#label").textContent = copy.meter;
    el("#cabinet").setAttribute("aria-label", copy.cabinet);
    fish.setAttribute("aria-label", copy.find);
    el("#reset").setAttribute("aria-label", copy.restart);
    canvas.setAttribute("aria-label", controls().label);
    root
      .querySelectorAll(".tool span")
      .forEach((e, i) => (e.textContent = controls().tools[i]));
    el("#again").textContent = controls().again;
    el("dialog h2").textContent = controls().confirm;
    el("dialog button").textContent = copy.resume;
    el("button[value=restart]").textContent = copy.restart;
    el("#tip").textContent = controls().steps[step];
    sound();
  }
  el("#lang").onclick = () => {
    switchLanguage();
    translate();
  };
  translate();
  el("#sound").onclick = () => {
    save.set({ muted: !audio.muted });
    sound();
    audio.unlock();
    audio.pop(610);
  };
  function stop() {
    held = compare = false;
    audio.stop();
    dirty = true;
  }
  function update() {
    const value = Math.min(
      100,
      Math.floor(((step + progress) * 100) / countSteps),
    );
    el("#bar").style.width = value + "%";
    el("output").textContent = value + "%";
  }
  function begin(s: number) {
    stop();
    step = s;
    special = extraTool(scene.level, s);
    reveal = s === countSteps && !reduce ? 1.55 : 0;
    fish.hidden = true;
    const [fx, fy] = fishSpots[levelNumber() - 1] ?? [
      levelNumber() % 2 ? 62 : 38,
      levelNumber() % 3 ? 37 : 65,
    ];
    fish.style.left = fx + "%";
    fish.style.top = fy + "%";
    keyboard?.start(s);
    nextDustPulse = 0;
    toolOverlay.hidden = true;
    if (passes[s]) {
      for (const spot of passes[s].spots) spot.lifted = undefined;
      targets.length = 0;
      targets.push(...passes[s].targets);
      setSprite(toolOverlay, toolAt(s));
      toolOverlay.style.width = 22600 / W + "%";
    } else if (special >= 0) {
      setExtra(toolOverlay, art.workshop, special);
      toolOverlay.style.width = 24000 / W + "%";
    } else if (scene.level === "otter" && s === 2) {
      sprite(toolOverlay, art.deskTools, deskFrames[0]);
      toolOverlay.style.width = 20500 / W + "%";
    } else if (keyboard && s < countSteps) {
      sprite(toolOverlay, art.deskTools, deskFrames[s]);
      toolOverlay.style.width = (100 * (s === 2 ? 194 : 205)) / W + "%";
    } else if (!keyboard && s === 1) {
      sprite(toolOverlay, art.tools, shoeFrames[1]);
      toolOverlay.style.width = (226 / W) * 100 + "%";
    }
    el("#results").hidden = s !== countSteps;
    idle = progress = 0;
    scan = false;
    particles.length = 0;
    scene.go(s === countSteps ? "done" : "playing");
    mask.fillStyle = "#fff";
    mask.fillRect(0, 0, 110, 72);
    overlay.clearRect(0, 0, W, H);
    if (!keyboard && s < countSteps) overlay.drawImage(coats[s].canvas, 0, 0);
    el("#tools").hidden = s === countSteps;
    el("#again").hidden = s !== countSteps;
    root
      .querySelectorAll(".tool")
      .forEach(
        (e, i) =>
          (e.className =
            "tool " + (i === s ? "active" : i < s ? "checked" : "")),
      );
    el("#tip").textContent = controls().steps[s];
    update();
  }
  function reset() {
    scene.load();
    keyboard?.reset();
    begin(0);
  }
  el("#reset").onclick = () => {
    stop();
    if (step === countSteps || (!progress && !step)) reset();
    else {
      dialog.returnValue = "";
      dialog.showModal();
    }
  };
  dialog.onclose = () => {
    if (dialog.returnValue === "restart") reset();
  };
  el("#again").onclick = reset;
  function jump(level: number) {
    if (!scene.load(level - 1)) return;
    setLevel();
    translate();
    begin(0);
    const url = new URL(location.href);
    url.searchParams.set("level", String(level));
    history.replaceState(history.state, "", url);
  }
  el("#next").onclick = () => jump((levelNumber() % levels.length) + 1);
  const picker = root.querySelector<HTMLDialogElement>("#picker")!;
  el("#level").onclick = () => {
    stop();
    picker.returnValue = "";
    picker.showModal();
    picker
      .querySelector<HTMLElement>('button[value="' + levelNumber() + '"]')
      ?.scrollIntoView({ block: "center" });
  };
  picker.onclose = () => {
    const selection = picker.returnValue;
    if (
      levels[Number(selection) - 1] !== undefined &&
      selection !== root.dataset.level
    )
      jump(Number(selection));
  };
  el("#tools").onclick = (event) => {
    const button = (event.target as HTMLElement).closest<HTMLElement>(".tool");
    if (!button) return;
    const i = Number(button.dataset.step);
    el("#tip").textContent =
      i === step ? controls().steps[step] : i > step ? copy.wait : copy.done;
    idle = 0;
  };
  begin(0);
  if (import.meta.env.DEV)
    debug({
      state: () => ({
        scene: scene.state,
        level: scene.level,
        step,
        progress,
        ...save.data,
      }),
      restart: reset,
    });
  // Use weighted coverage over opaque object pixels only.
  function inspect() {
    const data = mask.getImageData(0, 0, 110, 72).data;
    let left = 0,
      worst = -1;
    for (const i of targets) {
      const amount = data[i * 4 + 3];
      left += amount;
      if (amount > worst) {
        worst = amount;
        hint = i;
      }
    }
    progress = (1 - left / (255 * targets.length)) / 0.95;
    finishProgress();
  }
  function finishProgress() {
    lastScan = clock;
    scan = false;
    update();
    if (progress >= 1) {
      platform.vibrate(22);
      audio.pop(620 + step * 180, 0.12, 0.28);
      if (step === countSteps - 1) {
        save.set({
          wins: save.data.wins + 1,
          collected: [...new Set([...save.data.collected, scene.level])],
        });
        platform.track("complete", { wins: save.data.wins });
      }
      begin(step + 1);
    }
  }
  function stamp(px: number, py: number, strength: number) {
    const r =
      scene.level === "car" && step === 1 ? 14 : [83, 107, 127][step] / 10;
    const a = px / 10,
      b = py / 10;
    const g = mask.createRadialGradient(a, b, 0, a, b, r);
    g.addColorStop(0, "white");
    g.addColorStop(0.66, "#ffffffdd");
    g.addColorStop(1, "#ffffff00");
    mask.save();
    mask.globalCompositeOperation = "destination-out";
    mask.globalAlpha = strength;
    if (special === 1 || special === 3) {
      mask.fillStyle = "white";
      if (special === 1) mask.fillRect(a - 9.5, b - 3, 19, 6);
      else {
        mask.translate(a, b);
        mask.rotate(0.5);
        mask.fillRect(-6, -4, 12, 8);
      }
    } else if (special === 0 || special === 2) {
      // Break an entire facet or peel a paint patch when the tool reaches its centre.
      if (special === 2) disk(mask, a, b, r, g);
      mask.scale(0.1, 0.1);
      mask.lineWidth = 7;
      for (const patch of patches) {
        if (
          (patch.x - px) ** 2 + (patch.y - py) ** 2 <
          (special === 0 ? 112 : 74) ** 2
        ) {
          mask.fill(patch.path);
          mask.stroke(patch.path);
        }
      }
    } else disk(mask, a, b, r, g);
    mask.restore();
    scan = dirty = true;
  }
  function feedback(speed: number) {
    if (
      x < 0 ||
      y < 0 ||
      x >= W ||
      y >= H ||
      !original.data[(Math.floor(y) * W + Math.floor(x)) * 4 + 3]
    ) {
      audio.stop();
      return;
    }
    const k = Math.min(1, speed);
    audio.texture(
      [950 + 1250 * k, 3200, 510 + 300 * k][step],
      [0.29 * k, 0.16, 0.21 * k][step],
      step === 1 ? 0.55 : 1.1,
    );
    if (step < 2 && clock - lastPop > 0.08 + Math.random() * 0.2) {
      lastPop = clock;
      audio.pop(410 + Math.random() * 390, 0.028, 0.07);
    }
    if (!reduce && particles.length < 50)
      particles.push({
        x,
        y,
        vx: Math.random() * 320 - 160,
        vy: -Math.random() * 230,
        t: 0.52,
        r: 4 + Math.random() * 15,
      });
  }
  let lastAngle: number | undefined;
  function pointer(phase: string, px: number, py: number) {
    if (phase === "up") {
      stop();
      if (scan) inspect();
      return;
    }
    if (phase === "down") {
      el("#tip").textContent = controls().steps[step];
      if (scene.state === "done") {
        reveal = 0;
        compare = dirty = true;
        return;
      }
      audio.unlock();
      held = true;
      lastAngle = undefined;
      if (special === 0) stamp(px, py, 1);
      x = px;
      y = py;
    }
    if (!held) return;
    const dist = Math.hypot(px - x, py - y);
    const count = Math.max(1, Math.ceil(dist / 16));
    if (keyboard) {
      for (let j = 1; j <= count; j++)
        keyboard.move(
          step,
          x + ((px - x) * j) / count,
          y + ((py - y) * j) / count,
          (px - x) / count,
          (py - y) / count,
        );
    } else if (passes[step]) {
      const angle = Math.atan2(py - y, px - x),
        turn =
          lastAngle === undefined ? 0 : Math.abs(Math.sin(angle - lastAngle));
      if (dist) lastAngle = angle;
      for (let j = 1; j <= count; j++) {
        if (
          applyPass(
            mask,
            passes[step],
            x + ((px - x) * j) / count,
            y + ((py - y) * j) / count,
            (px - x) / count,
            (py - y) / count,
            0,
            turn,
          )
        )
          scan = true;
      }
      if (
        dist &&
        original.data[4 * (Math.floor(py) * W + Math.floor(px)) + 3]
      ) {
        const tool = toolAt(step);
        audio.texture(
          tool === "jet"
            ? 3200
            : tool === "vac"
              ? 330
              : tool === "soft"
                ? 1700
                : 790,
          Math.min(0.24, dist / 90),
          1.1,
        );
      }
    } else if ((step !== 1 || special >= 0) && dist > 0) {
      let friction = step ? 49 : 115;
      if (step === 2 && scene.level === "otter") friction = px > x ? 29 : 80;
      if (step === 2 && (scene.level === "coin" || scene.level === "gem")) {
        const angle = Math.atan2(py - y, px - x);
        const turn =
          lastAngle === undefined ? 0 : Math.abs(Math.sin(angle - lastAngle));
        friction = 62 / (1 + Math.min(2, turn * 6));
        lastAngle = angle;
      }

      for (let j = 1; j <= count; j++)
        stamp(
          x + ((px - x) * j) / count,
          y + ((py - y) * j) / count,
          special >= 0 ? 1 : 1 - Math.exp(-dist / count / friction),
        );
    }
    x = px;
    y = py;
    idle = 0;
    dirty = true;
    if (!passes.length && !keyboard && step !== 1 && dist && special < 0)
      feedback(dist / 24);
  }
  function spray() {
    for (let i = 0; i < 14; i++) {
      ctx.strokeStyle = "#f1fcff99";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(79 + i * 2, 102 - i * 3);
      ctx.lineTo(Math.random() * 120 - 60, Math.random() * 95 - 50);
      ctx.stroke();
    }
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    if (keyboard) keyboard.draw(ctx, step, compare, idle);
    else drawSurface();
    if (step === countSteps && reveal > 0 && !compare) {
      const t = Math.min(1, reveal / 1.3);
      const split = W * t * t * (3 - 2 * t);
      ctx.save();
      ctx.beginPath();
      ctx.rect(W - split, 0, split, H);
      ctx.clip();
      if (keyboard) keyboard.draw(ctx, step, true, idle);
      else ctx.drawImage(coats[0].canvas, 0, 0);
      ctx.restore();
      ctx.fillStyle = "#fffde3";
      ctx.fillRect(W - split - 3, 30, 6, H - 60);
    }
    fish.hidden =
      step !== countSteps ||
      compare ||
      reveal > 0 ||
      save.data.fish.includes(scene.level);
    function drawSurface() {
      ctx.drawImage(shadow.canvas, 0, 0);
      if (scene.level === "coin" && !compare && !reduce && step >= 2)
        gleam(ctx, step === 2 ? progress : (idle * 0.52) % 1);
      if (compare) ctx.drawImage(coats[0].canvas, 0, 0);
      else if (step < countSteps) {
        // Fade between adjacent material states using one shared low-resolution coverage map.
        if (step < countSteps - 1) {
          overlay.clearRect(0, 0, W, H);
          overlay.drawImage(coats[step + 1].canvas, 0, 0);
          overlay.globalCompositeOperation = "destination-out";
          overlay.drawImage(mask.canvas, 0, 0, W, H);
          overlay.globalCompositeOperation = "source-over";
          ctx.drawImage(overlay.canvas, 0, 0);
        }
        overlay.clearRect(0, 0, W, H);
        overlay.drawImage(coats[step].canvas, 0, 0);
        overlay.globalCompositeOperation = "destination-in";
        overlay.drawImage(mask.canvas, 0, 0, W, H);
        overlay.globalCompositeOperation = "source-over";
        ctx.drawImage(overlay.canvas, 0, 0);
      }
    }
    for (const p of particles) {
      ctx.globalAlpha = Math.min(1, p.t * 4);
      if (step === 2 && scene.level === "otter") {
        ctx.strokeStyle = "#fff1ce";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.quadraticCurveTo(p.x + 7, p.y - 9, p.x + 14, p.y - 5);
        ctx.stroke();
      } else if (step === 2) disk(ctx, p.x, p.y, 3, "white");
      else bubble(ctx, p.x, p.y, p.r, step === 0);
    }
    ctx.globalAlpha = 1;
    if (step === countSteps && !compare && reveal <= 0)
      for (const [a, b] of [
        [240, 340],
        [820, 170],
        [680, 515],
        [375, 530],
      ]) {
        ctx.save();
        ctx.translate(a, b);
        const r = 1 + (reduce ? 0 : 0.32 * Math.sin(clock * 4 + a));
        ctx.scale(r, r);
        ctx.fillStyle = "#fff";
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#f9a501";
        ctx.fill(new Path2D("M0 -32Q3 0 25 0Q3 3 0 32Q-3 3 -25 0Q-3 -3 0 -32"));
        ctx.restore();
      }
    if (!reduce && passes[step]) liftDebris(ctx, passes[step], x, y);
    // Overlay tools can extend past the tray without moving the contact point.
    const fluff = scene.level === "otter" && step === 2;
    toolOverlay.hidden =
      !held ||
      (!passes.length && !keyboard && step !== 1 && !fluff && special < 0);
    if (!toolOverlay.hidden) {
      toolOverlay.style.left = (100 * x) / W + "%";
      toolOverlay.style.top = (100 * y) / H + "%";
    }
    if (held && passes[step]) {
      const tool = toolAt(step),
        [a, b] = pose(tool);
      const lean = reduce
        ? 0
        : tool === "hammer"
          ? Math.sin(idle * 25) * 0.16 * Math.exp(-idle * 9)
          : tool === "brush"
            ? 0.045 * Math.sin(clock * 23)
            : 0;
      toolOverlay.style.transform =
        "rotate(" +
        lean +
        "rad) translate(" +
        -100 * a +
        "%," +
        -100 * b +
        "%)";
      if (tool === "jet") {
        ctx.save();
        ctx.translate(x, y);
        spray();
        ctx.restore();
      }
      return;
    }
    if (special >= 0 && held) {
      const { tx, ty } = extraTools[special];
      toolOverlay.style.transform =
        "translate(" + -100 * tx + "%," + -100 * ty + "%)";
      return;
    }
    if (fluff) {
      toolOverlay.style.transform = "translate(-27%,-73%)";
      return;
    }
    if (keyboard) {
      if (held) {
        const w = step === 2 ? 194 : 205;
        const offsetX = [-55, -20, -97][step];
        const offsetY = [-150, -177, -97][step];
        const angle = !reduce && step === 0 ? Math.sin(clock * 23) * 0.07 : 0;
        toolOverlay.style.transform = `rotate(${angle}rad) translate(${(100 * offsetX) / w}%, ${(100 * offsetY) / w}%)`;
      }
      return;
    }
    if (held) {
      ctx.save();
      const angle = reduce ? 0 : Math.sin(clock * 23) * 0.04;
      if (step === 1) {
        toolOverlay.style.transform = `rotate(${angle}rad) translate(${(60 / 226) * 100}%, ${(35 / 226) * 100}%)`;
        ctx.translate(x, y);
        ctx.rotate(angle);
        spray();
      } else {
        ctx.translate(
          Math.max(104, Math.min(W - 121, x)),
          Math.max(110, Math.min(H - 115, y)),
        );
        ctx.rotate(angle);
        const [sx, width] = shoeFrames[step];
        const height = (226 * art.tools.height) / width;
        ctx.drawImage(
          art.tools,
          sx,
          0,
          width,
          art.tools.height,
          -102,
          3 - height / 2,
          226,
          height,
        );
      }
      ctx.restore();
    } else if (step < countSteps && idle > 2.5 && progress > 0.7) {
      ctx.strokeStyle = "#ffad23";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(
        (hint % 110) * 10 + 5,
        Math.floor(hint / 110) * 10 + 5,
        34,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }
  }
  stage(canvas, W, H, pointer, (dt) => {
    clock += dt;
    if (reveal > 0) {
      reveal = Math.max(0, reveal - dt);
      dirty = true;
    }
    idle += dt;
    if (idle > 1.65 && idle <= 1.65 + dt)
      el("#tip").textContent = controls().steps[step];
    if (keyboard && step < countSteps) {
      if (held || idle < 0.65 || dirty) {
        const previous = progress;
        progress = keyboard.tick(dt, step, held, x, y);
        // Pulse only on newly displaced or collected dust. Completion has its own cue.
        if (
          held &&
          step < 2 &&
          progress > previous &&
          progress < 1 &&
          clock >= nextDustPulse
        ) {
          platform.vibrate(step === 0 ? 9 : 16);
          nextDustPulse = clock + (step === 0 ? 0.12 : 0.16);
        }
        dirty = true;
        finishProgress();
      }
      if (held && step !== 1 && idle > 0.085) audio.stop();
    } else if (held && passes[step]) {
      if (applyPass(mask, passes[step], x, y, 0, 0, dt, 0)) dirty = scan = true;
      if (idle > 0.085) audio.stop();
    } else if (held && step === 1 && special < 0) {
      stamp(x, y, 1 - Math.exp(-dt * (scene.level === "car" ? 28 : 13)));
      feedback(1);
    } else if (held && idle > 0.085) audio.stop();
    if (!reduce && passes[step]) {
      for (const p of passes[step].spots) {
        if (p.lifted !== undefined && p.lifted < 1) {
          p.lifted += dt * 4;
          dirty = true;
        }
      }
    }
    if (scan && clock - lastScan > 0.075) inspect();
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.t -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (step === 1 ? 940 : 95) * dt;
      if (p.t <= 0) particles.splice(i, 1);
      dirty = true;
    }
    if (
      dirty ||
      (step === countSteps && !reduce && clock - lastDraw > 0.033) ||
      (idle > 2.5 && progress > 0.7 && lastDraw <= clock - idle + 2.5)
    ) {
      draw();
      lastDraw = clock;
      dirty = false;
    }
  });
}
