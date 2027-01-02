import { type NewLevel, albums, catalog, drawNew, isNew } from "./catalog";
import { drawItem, materials, type Level } from "./workshop";
import { mint } from "./coin";
export const W = 1100,
  H = 720;
export function layer(read = true) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  return c.getContext("2d", { willReadFrequently: read })!;
}
type C = CanvasRenderingContext2D;
export function disk(
  c: C,
  x: number,
  y: number,
  r: number,
  color: string | CanvasGradient,
) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
export function bubble(c: C, x: number, y: number, r: number, soap = false) {
  const g = c.createRadialGradient(x - r * 0.2, y - r * 0.3, 0, x, y, r);
  g.addColorStop(0, soap ? "#ffffffef" : "#e0faff11");
  g.addColorStop(0.71, soap ? "#e3faffeb" : "#70cfe93b");
  g.addColorStop(0.88, soap ? "#bbe1ecea" : "#20869d77");
  g.addColorStop(1, "#ffffffee");
  disk(c, x, y, r, g);
  disk(c, x - r * 0.31, y - r * 0.4, r * 0.21, "#fff");
  disk(c, x + r * 0.28, y + r * 0.56, r * 0.1, "#fffc");
}
type Item = Exclude<Level, "keyboard">;
type Assets = (
  key: "shoe" | "otter" | "coast" | "treasures" | keyof typeof albums,
) => HTMLImageElement;
export function cleanItem(art: Assets, kind: Item) {
  const base = layer();
  if (isNew(kind)) drawNew(base, art(catalog[kind].album), catalog[kind]);
  else if (kind === "coin") mint(base);
  else if (kind === "otter") base.drawImage(art("otter"), 52, 28, 996, 664);
  else if (kind === "shoe") {
    base.translate(W / 2, H / 2);
    base.rotate(-0.245);
    base.drawImage(art("shoe"), -449, -230, 898, 460);
    base.resetTransform();
  } else
    drawItem(base, kind === "window" ? art("coast") : art("treasures"), kind);
  return base;
}
export function surfaces(art: Assets, kind: Exclude<Item, NewLevel>) {
  const base = cleanItem(art, kind),
    mud = layer(),
    foam = layer(),
    wet = layer();
  const original = base.getImageData(0, 0, W, H);
  // Same splatter field for every replay and comparison.
  let seed = 311;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const n = Float32Array.from({ length: 256 * 256 }, rand);
  function noise(x: number, y: number, s: number) {
    const i = Math.floor(x / s),
      j = Math.floor(y / s),
      u = x / s - i,
      v = y / s - j;
    const a = (i & 255) + 256 * (j & 255);
    return (
      (n[a] * (1 - u) + n[(a + 1) & 65535] * u) * (1 - v) +
      (n[(a + 256) & 65535] * (1 - u) + n[(a + 257) & 65535] * u) * v
    );
  }
  const paint = mud.createImageData(W, H),
    p = paint.data;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (!original.data[i + 3]) continue;
      const grit = rand(),
        fine = noise(x, y, 4),
        b = noise(x, y, 19);
      const a =
        noise(x, y, 82) * 0.46 +
        b * 0.28 +
        noise(x, y, 9) * 0.13 +
        fine * 0.09 +
        grit * 0.04;
      const height = (y - 360 + (x - 550) * 0.25) / 460;
      const cover = Math.min(1, Math.max(0, (a + height * 0.13 - 0.501) * 10));
      const shade =
        (b - 0.5) * 40 +
        (fine - 0.5) * 32 +
        (grit - 0.5) * 30 +
        (original.data[i] - 210) * 0.26;
      p[i] = 141 + shade;
      p[i + 1] = 91 + shade * 0.83;
      p[i + 2] = 52 + shade * 0.6;
      p[i + 3] = cover * 222 + 14;
      if (kind === "coin") {
        p[i] = 44 + shade;
        p[i + 1] = 94 + shade;
        p[i + 2] = 76 + shade;
        p[i + 3] = 95 + cover * 145;
      } else if (kind === "otter") p[i + 3] = cover * 170 + 13;
    }
  mud.putImageData(paint, 0, 0);
  for (let k = 0; k < 106; k++) {
    const x = rand() * W,
      y = rand() * H;
    for (let j = 0; j < 32; j++) {
      const r = rand() ** 4 * (j ? 8 : 20) + 1,
        xx = x + (rand() - 0.5) * 100,
        yy = y + (rand() - 0.5) * 80;
      disk(mud, xx, yy + r * 0.22, r, "#532e1f99");
      disk(
        mud,
        xx,
        yy,
        r,
        kind === "coin" ? "#427766" : rand() < 0.5 ? "#995f36" : "#ab7344",
      );
      disk(mud, xx - r * 0.3, yy - r * 0.48, r * 0.18, "#eabe8966");
    }
  }
  wet.fillStyle = "#2588a448";
  wet.fillRect(0, 0, W, H);
  foam.fillStyle = "#e9f9ffaa";
  foam.fillRect(0, 0, W, H);
  for (let i = 0; i < 5200; i++) {
    const x = rand() * W,
      y = rand() * H;
    if (!original.data[4 * (Math.floor(y) * W + Math.floor(x)) + 3]) continue;
    bubble(foam, x, y, 3 + rand() ** 2 * 19, true);
    if (i % 8 === 0) bubble(wet, x, y, 2 + rand() ** 3 * 13);
  }
  if (kind === "otter") {
    // Draw damp, matted locks over the clean pile.
    wet.fillStyle = "#72483355";
    wet.fillRect(0, 0, W, H);
    wet.lineCap = "round";
    for (let i = 0; i < 12500; i++) {
      const x = rand() * W,
        y = rand() * H,
        dx = 12 * Math.sin(y / 24 + x / 36);
      wet.strokeStyle = rand() < 0.5 ? "#48292242" : "#fff2d633";
      wet.lineWidth = rand() * 4 + 1;
      wet.beginPath();
      wet.moveTo(x, y);
      wet.quadraticCurveTo(x + dx, y + 11, x + dx + 5, y + 19);
      wet.stroke();
    }
  }
  if (kind === "coin") {
    wet.fillStyle = "#775e4f8a";
    wet.fillRect(0, 0, W, H);
  }
  const patches = materials(kind, base, mud, foam, wet, rand);
  for (const c of [foam, wet, mud]) {
    c.globalCompositeOperation = "destination-in";
    c.drawImage(base.canvas, 0, 0);
    c.globalCompositeOperation = "source-over";
  }
  return { base, mud, foam, wet, original, patches };
}
