import { added } from "./catalog";
export const levels = [
  "shoe",
  "keyboard",
  "coin",
  "otter",
  "car",
  "gem",
  "window",
  "palette",
  "robot",
  ...added,
] as const;
export type Level = (typeof levels)[number];
type C = CanvasRenderingContext2D;
export const extraTools = [
  { level: "gem", step: 0, tx: 0.39, ty: 0.79 },
  { level: "window", step: 1, tx: 0.48, ty: 0.18 },
  { level: "palette", step: 0, tx: 0.31, ty: 0.77 },
  { level: "robot", step: 1, tx: 0.25, ty: 0.73 },
];
export function extraTool(level: Level, step: number) {
  return extraTools.findIndex((t) => t.level === level && t.step === step);
}
export function setExtra(
  el: HTMLElement,
  img: HTMLImageElement,
  index: number,
) {
  el.style.backgroundImage = 'url("' + img.src + '")';
  el.style.backgroundSize = "200% 200%";
  el.style.backgroundPosition =
    (index % 2) * 100 + "% " + Math.floor(index / 2) * 100 + "%";
}
// Source rectangles exclude adjacent items in the transparent atlas.
const frames = {
  car: [67, 54, 674, 437],
  gem: [870, 53, 568, 406],
  palette: [88, 536, 613, 455],
  robot: [905, 519, 490, 504],
  window: [13, 60, 1510, 918],
};
export function drawItem(
  c: C,
  image: HTMLImageElement,
  kind: keyof typeof frames,
) {
  const [x, y, w, h] = frames[kind],
    scale = Math.min(980 / w, 590 / h);
  c.drawImage(
    image,
    x,
    y,
    w,
    h,
    (1100 - w * scale) / 2,
    (720 - h * scale) / 2,
    w * scale,
    h * scale,
  );
}
const colors = [
  "#f45158",
  "#148bc1",
  "#7a56c6",
  "#f9ad1c",
  "#1cb192",
  "#ed6b30",
];
export type Patch = { x: number; y: number; path: Path2D };
export function materials(
  kind: Level,
  base: C,
  dirt: C,
  middle: C,
  last: C,
  rand: () => number,
) {
  const patches: Patch[] = [];
  function tint(c: C, color: string) {
    c.fillStyle = color;
    c.fillRect(0, 0, 1100, 720);
  }
  if (kind === "window") {
    dirt.clearRect(0, 0, 1100, 720);
    tint(dirt, "#c4d5cebe");
    for (let i = 0; i < 340; i++) {
      const x = rand() * 1100,
        y = rand() * 720,
        r = 10 + rand() * 90;
      const g = dirt.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, i % 4 ? "#fcffff74" : "#9884716b");
      g.addColorStop(1, "#ffffff00");
      dirt.fillStyle = g;
      dirt.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    for (let i = 0; i < 110; i++) {
      dirt.fillStyle = "#a88e703d";
      dirt.fillRect(rand() * 1100, rand() * 720, 1 + rand() * 5, rand() * 150);
    }
  } else if (kind === "robot") {
    middle.clearRect(0, 0, 1100, 720);
    const pixels = base.getImageData(0, 0, 1100, 720),
      p = pixels.data;
    for (let i = 0; i < p.length; i += 4) {
      const l = p[i] * 0.3 + p[i + 1] * 0.6 + p[i + 2] * 0.1;
      p[i] = l * 0.81 + 34;
      p[i + 1] = l * 0.82 + 33;
      p[i + 2] = l * 0.8 + 31;
    }
    middle.putImageData(pixels, 0, 0);
    dirt.globalCompositeOperation = "destination-over";
    dirt.drawImage(middle.canvas, 0, 0);
    dirt.globalCompositeOperation = "source-over";
    last.clearRect(0, 0, 1100, 720);
    tint(last, "#eadac96e");
  } else if (kind === "gem") {
    // Staggered stone facets cover the crystal until tapped.
    dirt.clearRect(0, 0, 1100, 720);
    const nodes = Array.from({ length: 10 }, (_, j) =>
      Array.from(
        { length: 14 },
        (_, i) =>
          [i * 100 - 100 + rand() * 69, j * 100 - 100 + rand() * 64] as const,
      ),
    );
    for (let j = 1; j < nodes.length; j++)
      for (let i = 1; i < nodes[j].length; i++) {
        const a = nodes[j - 1][i - 1],
          b = nodes[j - 1][i],
          d = nodes[j][i - 1],
          e = nodes[j][i];
        const triangles =
          rand() < 0.5
            ? [
                [a, b, d],
                [b, e, d],
              ]
            : [
                [a, b, e],
                [a, e, d],
              ];
        for (const tri of triangles) {
          const path = new Path2D();
          for (const v of tri) path.lineTo(...v);
          path.closePath();
          patches.push({
            x: (tri[0][0] + tri[1][0] + tri[2][0]) / 3,
            y: (tri[0][1] + tri[1][1] + tri[2][1]) / 3,
            path,
          });
          dirt.fillStyle =
            "hsl(" + (190 + rand() * 26) + " 17% " + (34 + rand() * 25) + "%)";
          dirt.fill(path);
          dirt.strokeStyle = "#364f5d";
          dirt.lineWidth = 3;
          dirt.stroke(path);
          dirt.beginPath();
          dirt.moveTo(...tri[0]);
          dirt.lineTo(...tri[1]);
          dirt.strokeStyle = "#b9e4e699";
          dirt.lineWidth = 2;
          dirt.stroke();
        }
      }
    for (let i = 0; i < 11000; i++) {
      dirt.fillStyle = i % 2 ? "#fff3" : "#18304033";
      dirt.fillRect(rand() * 1100, rand() * 720, rand() * 4, 2);
    }
    middle.clearRect(0, 0, 1100, 720);
    tint(middle, "#a7ced19a");
    for (let i = 0; i < 1500; i++) {
      middle.fillStyle = "#e7e6cf55";
      middle.fillRect(rand() * 1100, rand() * 720, rand() * 9, 4);
    }
    tint(last, "#afc9d585");
  } else if (kind === "palette") {
    dirt.clearRect(0, 0, 1100, 720);
    tint(dirt, "#a13d492c");
    for (let i = 0; i < 67; i++) {
      const x = rand() * 980 + 60,
        y = rand() * 540 + 90,
        r = 28 + rand() * 84;
      dirt.save();
      dirt.translate(x, y);
      dirt.rotate(rand() * 5);
      dirt.scale(1, 0.42 + rand() * 0.38);
      const g = dirt.createLinearGradient(0, -r, 0, r);
      g.addColorStop(0, "#fff2c7");
      g.addColorStop(0.09, colors[i % 6]);
      g.addColorStop(0.87, colors[i % 6]);
      g.addColorStop(1, "#693b48");
      dirt.fillStyle = g;
      dirt.shadowColor = "#54231877";
      dirt.shadowOffsetY = 6;
      dirt.shadowBlur = 7;
      const blob = new Path2D();
      for (let k = 0; k < 64; k++) {
        const a = (k * Math.PI) / 32;
        const radius =
          r * (1 + 0.13 * Math.sin(a * 3 + i) + 0.08 * Math.cos(5 * a));
        blob.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
      }
      blob.closePath();
      dirt.fill(blob);
      const path = new Path2D();
      path.addPath(blob, dirt.getTransform());
      patches.push({ x, y, path });
      dirt.clip(blob);
      dirt.shadowColor = "transparent";
      dirt.lineWidth = 3;
      dirt.strokeStyle = "#ffffff27";
      for (let k = 0; k < 8; k++) {
        dirt.beginPath();
        dirt.arc(-r * 0.3, -r * 0.2, r * (0.45 + k * 0.08), 0.1, 2.2);
        dirt.stroke();
      }
      dirt.lineWidth = 4;
      dirt.strokeStyle = "#ffffff70";
      dirt.beginPath();
      dirt.arc(0, 0, r * 0.8, 3.5, 4.8);
      dirt.stroke();
      dirt.restore();
    }
    middle.clearRect(0, 0, 1100, 720);
    middle.globalAlpha = 0.38;
    middle.drawImage(dirt.canvas, 0, 0);
    middle.globalAlpha = 1;
  } else if (kind === "car") {
    // Lifted mud stays on the suds until removed by the pressure jet.
    middle.globalAlpha = 0.38;
    middle.drawImage(dirt.canvas, 0, 0);
    middle.globalAlpha = 1;
  }
  return patches;
}
