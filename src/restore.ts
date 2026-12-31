import {
  type Action,
  type Recipe,
  frameOf,
  actions,
  type Tool,
} from "./catalog";
import { layer, disk, bubble, W, H } from "./layers";
type C = CanvasRenderingContext2D;
export type Spot = { x: number; y: number; r: number; lifted?: number };
export type Pass = {
  action: Action;
  targets: number[];
  spots: Spot[];
  coat: C;
};

// Work on the actual silhouette, with smaller areas for fittings and glass.
export function restore(
  recipe: Recipe,
  base: C,
  original: ImageData,
  seed: number,
) {
  const frame = frameOf(recipe);
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const points: Spot[] = [];
  for (let y = 5; y < H; y += 10)
    for (let x = 5; x < W; x += 10) {
      if (original.data[(y * W + x) * 4 + 3] > 150) points.push({ x, y, r: 0 });
    }
  const sample = layer();
  sample.canvas.width = 110;
  sample.canvas.height = 72;
  const passes: Pass[] = recipe.steps.map((action, stage) => {
    const c = layer(false),
      spots: Spot[] = [];
    let pool = points;
    const focus = recipe.detail;
    const local =
      focus &&
      (action === "lens" ||
        action === "crumbs" ||
        action === "pollen" ||
        action === "glass" ||
        action === "buff");
    if (local) {
      const [cx, cy, rx, ry] = focus;
      pool = points.filter(
        (p) =>
          (((p.x - frame.x) / frame.width - cx) / rx) ** 2 +
            (((p.y - frame.y) / frame.height - cy) / ry) ** 2 <=
          1,
      );
    } else if (action === "polish") {
      pool = points.filter(({ x, y }) =>
        [
          [-32, 0],
          [32, 0],
          [0, -32],
          [0, 32],
        ].some(([a, b]) => original.data[((y + b) * W + x + a) * 4 + 3] < 80),
      );
    } else if (action === "oil" && recipe.album === "finale") {
      pool = points.filter((p) => Math.abs(p.x - W / 2) > frame.width * 0.26);
    }
    if (!pool.length) pool = points;
    const pick = () => pool[Math.floor(rand() * pool.length)];
    function glaze(color: string) {
      c.fillStyle = color;
      c.fillRect(0, 0, W, H);
    }
    function haze(x: number, y: number, r: number, color: string) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, color.slice(0, 7) + "00");
      disk(c, x, y, r, g);
    }
    function dab(color: string, count: number, size: number) {
      for (let i = 0; i < count; i++) {
        const { x, y } = pick(),
          r = rand() * size + 18;
        haze(x, y, r, color + "dd");
        for (let k = 0; k < 15; k++) {
          const xx = x + (rand() - 0.5) * r * 1.6,
            yy = y + (rand() - 0.5) * r * 1.6,
            s = rand() ** 3 * r * 0.16 + 1;
          disk(c, xx, yy + s * 0.3, s, "#2b1a1040");
          disk(c, xx, yy, s, color + "b9");
          disk(c, xx - s * 0.32, yy - s * 0.34, s * 0.25, "#fff1cf80");
        }
      }
    }
    function tuft(
      x: number,
      y: number,
      len: number,
      color: string,
      angle: number,
    ) {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.lineWidth = 2 + rand() * 3;
      c.strokeStyle = color;
      c.beginPath();
      c.moveTo(-len, 0);
      c.quadraticCurveTo(0, -len * 0.6, len, 2);
      c.stroke();
      c.restore();
    }
    c.lineCap = "round";
    switch (action) {
      case "tea":
        dab("#a25922", 45, 78);
        for (let i = 0; i < 11; i++) {
          const { x, y } = pick();
          c.strokeStyle = "#97410f87";
          c.lineWidth = 6 + rand() * 13;
          c.beginPath();
          c.arc(x, y, 38 + rand() * 70, rand() * 3, 5.9);
          c.stroke();
        }
        break;
      case "mud":
      case "rust":
      case "jet": {
        const colors =
          action === "rust"
            ? ["#a3431d", "#744022", "#5c8a75"]
            : action === "jet"
              ? ["#63513a", "#998156"]
              : ["#78482e", "#a76233"];
        colors.forEach((v) => dab(v, 42, action === "jet" ? 58 : 94));
        break;
      }
      case "grit":
      case "pollen":
      case "breeze":
        dab(
          action === "pollen"
            ? "#e4a426"
            : action === "grit"
              ? "#887260"
              : "#b89870",
          62,
          53,
        );
        for (let i = 0; i < 430; i++) {
          const { x, y } = pick();
          disk(c, x, y, rand() * 4 + 1, "#fce5b497");
        }
        break;
      case "lint":
      case "hair":
      case "nap": {
        for (let i = 0; i < (action === "nap" ? 1500 : 240); i++) {
          const { x, y } = pick(),
            len = action === "nap" ? 9 : action === "hair" ? 29 : 14;
          const a =
            action === "nap" ? Math.sin(y / 57) * 0.4 : rand() * Math.PI;
          tuft(x + 1, y + 3, len, "#60363672", a);
          tuft(x, y, len, i % 3 ? "#fff4dbdc" : "#966382c9", a);
        }
        break;
      }
      case "crumbs":
      case "sand":
        for (let i = 0; i < (local ? 12 : 25); i++) {
          const { x, y } = pick();
          spots.push({ x, y, r: 58 });
          for (let j = 0; j < 24; j++) {
            const xx = x + rand() * 72 - 36,
              yy = y + rand() * 72 - 36,
              r = (action === "sand" ? 5 : 10) * rand() + 1;
            disk(c, xx, yy + 2, r, "#653711bb");
            disk(c, xx, yy, r, j % 3 ? "#d58c39" : "#f5ca71");
            disk(c, xx - r * 0.25, yy - r * 0.36, r * 0.38, "#fff4bd");
          }
        }
        break;
      case "scale":
      case "sticker":
      case "chip": {
        for (let i = 0; i < (action === "sticker" ? 8 : 16); i++) {
          const { x, y } = pick(),
            r = 37 + rand() * 35;
          spots.push({ x, y, r });
          c.save();
          c.translate(x, y);
          c.rotate(rand() * 2 - 1);
          c.shadowColor = "#4e180873";
          c.shadowBlur = 6;
          c.shadowOffsetY = 6;
          if (action === "sticker") {
            c.fillStyle = "#fff2d9";
            c.beginPath();
            c.roundRect(-r, -r * 0.65, r * 2, r * 1.3, 12);
            c.fill();
            c.shadowColor = "transparent";
            c.fillStyle = ["#e46f62", "#439998", "#e9ad2c", "#9271c2"][i % 4];
            c.beginPath();
            c.roundRect(-r + 6, -r * 0.65 + 6, r * 2 - 12, r * 1.3 - 12, 8);
            c.fill();
            c.fillStyle = "#fff2da";
            c.beginPath();
            for (let j = 0; j < 10; j++) {
              const a = (j * Math.PI) / 5,
                b = r * (j % 2 ? 0.21 : 0.41);
              c.lineTo(Math.sin(a) * b, -Math.cos(a) * b);
            }
            c.fill();
            c.fillStyle = "#f8e2bb";
            c.fill(
              new Path2D("M" + r + " 0V" + r * 0.65 + "H" + r * 0.36 + "Z"),
            );
          } else {
            const stone = action === "scale";
            const g = c.createLinearGradient(0, -r, 0, r);
            g.addColorStop(0, stone ? "#eee4c9" : "#edb875");
            g.addColorStop(0.38, stone ? "#998670" : "#9d5027");
            g.addColorStop(1, stone ? "#675953" : "#502b1d");
            c.fillStyle = g;
            c.beginPath();
            for (let j = 0; j < 14; j++) {
              const a = (j * Math.PI) / 7,
                k = r * (0.62 + 0.38 * rand());
              c.lineTo(k * Math.cos(a), k * Math.sin(a));
            }
            c.closePath();
            c.fill();
            c.shadowColor = "transparent";
            c.clip();
            c.strokeStyle = "#4629187a";
            c.lineWidth = 3;
            c.stroke(
              new Path2D("M-50 -35L-14 -9L14 -12L0 13L8 55 M0 13L58 32"),
            );
            for (let k = 0; k < 38; k++)
              disk(
                c,
                (rand() - 0.5) * r * 1.6,
                (rand() - 0.5) * r * 1.6,
                rand() * 4,
                "#fff2ca56",
              );
          }
          c.restore();
        }
        break;
      }
      case "soap":
        glaze("#d5f2f7a8");
        for (let i = 0; i < 2500; i++) {
          const { x, y } = pick();
          bubble(c, x, y, 4 + rand() ** 2 * 23, true);
        }
        break;
      case "dry":
      case "glass":
        if (action === "glass")
          for (let i = 0; i < 300; i++) {
            const { x, y } = pick();
            haze(x, y, 70, "#c6e5f996");
          }
        for (let i = 0; i < 180; i++) {
          const { x, y } = pick();
          bubble(c, x, y, 3 + rand() ** 2 * 19);
        }
        break;
      case "paint":
      case "oil": {
        if (action === "paint") {
          const pixels = new ImageData(
            new Uint8ClampedArray(original.data),
            W,
            H,
          );
          for (let i = 0; i < pixels.data.length; i += 4) {
            const d = pixels.data,
              l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) * 0.86;
            d[i] = l + 27;
            d[i + 1] = l + 19;
            d[i + 2] = l + 11;
          }
          c.putImageData(pixels, 0, 0);
        } else {
          for (let i = 0; i < 380; i++) {
            const { x, y } = pick();
            haze(x, y, 60, "#cba17d76");
            tuft(x, y, rand() * 49, "#faf0d19f", 0);
          }
        }
        break;
      }
      case "grain":
        for (let i = 0; i < 230; i++) {
          const { x, y } = pick();
          tuft(x, y, rand() * 74 + 12, i % 2 ? "#93412e82" : "#ffebc4a2", 0);
        }
        break;
      case "body":
      case "wipe":
        for (let i = 0; i < 19; i++) {
          const { x, y } = pick();
          haze(x, y, 72, "#75574dcc");
          c.save();
          c.translate(x, y);
          c.rotate(rand() * 5);
          c.scale(0.75, 1.15);
          for (let j = 0; j < 10; j++) {
            c.lineWidth = 3;
            c.strokeStyle = "#fff3d98f";
            c.beginPath();
            c.arc(0, j, 5 + j * 4, 0.1, 5.3);
            c.stroke();
          }
          c.restore();
        }
        break;
      case "buff":
      case "lens":
      case "polish":
        for (let i = 0; i < (local ? 180 : 435); i++) {
          const { x, y } = pick();
          haze(
            x,
            y,
            action === "polish" ? 40 : 66,
            action === "polish" ? "#82735497" : "#afc1d08a",
          );
          tuft(x, y, rand() * 25, "#ffffff57", -0.65);
        }
        break;
    }
    c.globalCompositeOperation = "destination-in";
    c.drawImage(base.canvas, 0, 0);
    c.globalCompositeOperation = "source-over";
    sample.clearRect(0, 0, 110, 72);
    sample.drawImage(c.canvas, 0, 0, 110, 72);
    const data = sample.getImageData(0, 0, 110, 72).data;
    const targets = points
      .map(({ x, y }) => Math.floor(y / 10) * 110 + Math.floor(x / 10))
      .filter((i) => data[i * 4 + 3] > 25);
    if (!targets.length)
      throw Error("Empty surface " + recipe.names[1] + " " + stage);
    return { action, targets, coat: c, spots };
  });
  // Keep the next material visible beneath sparse spots, including in the before view.
  for (let i = passes.length - 2; i >= 0; i--) {
    const c = passes[i].coat;
    c.save();
    c.globalCompositeOperation = "destination-over";
    c.globalAlpha = 0.57;
    c.drawImage(passes[i + 1].coat.canvas, 0, 0);
    c.restore();
  }
  return passes;
}

export function applyPass(
  mask: C,
  pass: Pass,
  x: number,
  y: number,
  dx: number,
  dy: number,
  dt: number,
  turn: number,
) {
  const { action, spots } = pass,
    tool = actions[action][0];
  const distance = Math.hypot(dx, dy);
  const powered = tool === "jet" || tool === "vac" || action === "dry";
  if (dt > 0 && !powered) return false;
  if (!distance && !powered && !spots.length) return false;
  mask.save();
  mask.globalCompositeOperation = "destination-out";
  mask.fillStyle = "white";
  mask.scale(0.1, 0.1);
  if (spots.length) {
    let hit = false;
    for (const p of spots)
      if (
        p.lifted === undefined &&
        (x - p.x) ** 2 + (y - p.y) ** 2 <
          (p.r + (tool === "vac" ? 72 : 45)) ** 2
      ) {
        p.lifted = 0;
        hit = true;
        disk(mask, p.x, p.y, p.r * 1.48, "white");
      }
    mask.restore();
    return hit;
  } else if (tool === "blade" || tool === "roller") {
    mask.translate(x, y);
    const along = action === "hair" ? Math.abs(dx) : Math.abs(dy);
    // Longer strokes across the roller lift lint in a single pass.
    if (along < distance * 0.45) mask.globalAlpha = 0.42;
    mask.fillRect(-93, -40, 186, 80);
  } else if (tool === "paint") {
    mask.translate(x, y);
    mask.rotate(0.5);
    mask.fillRect(-63, -50, 126, 100);
  } else {
    const radius = tool === "jet" ? 138 : action === "polish" ? 76 : 102;
    let speed = 1;
    if (["buff", "lens", "tea"].includes(action))
      speed += Math.min(2, turn * 6);
    if (action === "grain") speed += Math.abs(dx) / (distance || 1);
    if (action === "nap") speed += dy > 0 ? 1.7 : 0;
    if (action === "breeze" && (x - W / 2) * dx + (y - H / 2) * dy > 0)
      speed = 2;
    const g = mask.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, "white");
    g.addColorStop(0.67, "#ffffffdf");
    g.addColorStop(1, "#ffffff00");
    mask.globalAlpha =
      1 -
      Math.exp(-speed * (distance / (action === "rust" ? 91 : 59) + dt * 21));
    disk(mask, x, y, radius, g);
  }
  mask.restore();
  return true;
}

export function pose(tool: Tool) {
  switch (tool) {
    case "brush":
    case "cloth":
    case "towel":
      return [0.5, 0.51];
    case "jet":
      return [-0.265, -0.155];
    case "soft":
      return [0.27, 0.73];
    case "vac":
      return [0.1, 0.86];
    case "roller":
      return [0.5, 0.23];
    case "blade":
      return [0.48, 0.18];
    case "paint":
      return [0.25, 0.73];
    case "knife":
      return [0.31, 0.77];
    case "hammer":
      return [0.39, 0.79];
  }
}

// Animate only the deposits just removed. The mask remains the progress authority.
export function liftDebris(c: C, pass: Pass, x: number, y: number) {
  const vacuum = actions[pass.action][0] === "vac";
  for (const p of pass.spots) {
    if (p.lifted === undefined || p.lifted >= 1) continue;
    const t = p.lifted,
      remain = 1 - t;
    c.save();
    c.globalAlpha = remain;
    if (vacuum) {
      c.translate(
        p.x + (x - p.x) * t,
        p.y + (y - p.y) * t - 32 * Math.sin(t * Math.PI),
      );
      for (let i = 0; i < 9; i++) {
        disk(
          c,
          Math.cos(i * 7) * remain * 32,
          Math.sin(i * 5) * remain * 24,
          remain * 6 + 1,
          i % 2 ? "#a95e2a" : "#ffd279",
        );
      }
    } else if (pass.action === "sticker") {
      c.translate(p.x - 42 * t, p.y - 112 * t);
      c.rotate(-t * 0.65);
      c.scale(1 - t * 0.5, remain);
      c.shadowColor = "#542c2c66";
      c.shadowBlur = 15;
      c.shadowOffsetY = 12;
      c.drawImage(
        pass.coat.canvas,
        p.x - p.r,
        p.y - p.r,
        p.r * 2,
        p.r * 2,
        -p.r,
        -p.r,
        p.r * 2,
        p.r * 2,
      );
    } else {
      c.translate(p.x, p.y);
      for (let j = 0; j < 6; j++) {
        c.save();
        c.translate(
          Math.cos(j) * 90 * t,
          Math.sin(j) * 58 * t - 63 * Math.sin(t * Math.PI),
        );
        c.rotate(j + 5 * t);
        c.fillStyle = j % 2 ? "#9b6849" : "#c3a685";
        c.fill(new Path2D("M-12 -8L10 -6L3 14Z"));
        c.restore();
      }
    }
    c.restore();
  }
}
