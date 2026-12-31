import { type Mixer } from "mini-game-framework";
import { layer, disk } from "./layers";
type C = CanvasRenderingContext2D;
function box(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  ...colors: string[]
) {
  const grad = c.createLinearGradient(0, y, 0, y + h);
  colors.forEach((v, i) =>
    grad.addColorStop(i / Math.max(1, colors.length - 1), v),
  );
  c.fillStyle = grad;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
const palettes = [
  ["#fffefa", "#fff0d7", "#e5c7ae", "#bc9986", "#775852"],
  ["#d5fff4", "#99ecd9", "#57c5be", "#288a8f", "#216b74"],
  ["#ffded0", "#ffac86", "#f28060", "#c86049", "#893d30"],
  ["#f2eaff", "#d8c3ff", "#b7a0e2", "#836fae", "#67508b"],
];
const rows = [
  ["Esc", ..."1234567890", "⌫"],
  ["Tab", ..."QWERTYUIOP", "↵"],
  ["Caps", ..."ASDFGHJKL", "Enter"],
  ["Shift", ..."ZXCVBNM", ",", ".", "↑", "★"],
  ["Ctrl", "✿", "Alt", "fish", "Fn", "←", "↓", "→"],
];
const keys = rows.flatMap((row, r) => {
  let left = 94;
  return row.map((text, i) => {
    const width =
      text === "fish" ? 5 : r === 2 && (i === 0 || i === 10) ? 1.5 : 1;
    const w = width * 76 - 5,
      x = left + w / 2,
      y = 188 + 81 * r;
    left += width * 76;
    const color =
      text === "fish" || text === "Esc" || text === "Enter" || text === "★"
        ? 2
        : r === 4 || i === 0 || i === row.length - 1 || text === "↑"
          ? 1
          : r === 0
            ? 3
            : 0;
    return { text, x, y, w, color };
  });
});
function cap(c: C, k: (typeof keys)[number], depth = 0) {
  const [shine, top, side, base, ink] = palettes[k.color];
  const x = k.x - k.w / 2,
    y = k.y - 34 + depth,
    w = k.w;
  box(c, x, y, w, 76 - depth, 14, base, "#493953");
  box(c, x, y, w, 73 - depth, 13, shine, side, base);
  box(c, x + 1, y, w - 2, 62, 12, shine, top, side);
  box(c, x + 5, y + 4, w - 10, 54, 10, top, shine);
  box(c, x + 6, y + 5, w - 12, 51, 9, top, top, shine);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = ink;
  c.font = "bold " + (k.text.length >= 3 ? 19 : 29) + "px Arial, sans-serif";
  if (k.text === "fish") {
    c.save();
    c.translate(k.x, y + 30);
    c.fillStyle = "#fff8de";
    c.beginPath();
    c.ellipse(0, 0, 24, 14, 0, 0, Math.PI * 2);
    c.fill();
    c.fill(new Path2D("M17 0L37 -14Q31 0 37 14Z"));
    disk(c, -13, -2, 3, ink);
    for (let j = 0; j < 3; j++)
      disk(c, -37 - j * 13, -2 - (j % 2) * 8, 5 - j, "#fff9e9");
    c.restore();
  } else c.fillText(k.text, k.x, y + 32);
}
function board() {
  const c = layer(false);
  c.shadowColor = "#3b255766";
  c.shadowBlur = 32;
  c.shadowOffsetY = 20;
  box(c, 66, 124, 968, 484, 49, "#ad87c8", "#705f90");
  c.shadowColor = "transparent";
  box(c, 66, 117, 968, 476, 49, "#fff6ff", "#e6d4ff", "#b29bdb");
  box(c, 70, 121, 960, 464, 47, "#fffcff", "#eadfff");
  box(c, 83, 142, 934, 425, 21, "#4a3955", "#846887");
  for (const k of keys) cap(c, k);
  for (let i = 0; i < 3; i++)
    disk(c, 938 + i * 18, 130, 5, ["#29cdb4", "#ff9470", "#ffc340"][i]);
  return c.canvas;
}

function debris() {
  let seed = 112;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 530 }, (_, i) => {
    const k = keys[Math.floor(rand() * keys.length)];
    const x = i % 3 === 0 ? k.x + k.w / 2 : k.x + (rand() - 0.5) * k.w;
    const y = i % 3 === 0 ? k.y + rand() * 55 - 25 : k.y + 35;
    const ax = x + rand() * 16 - 8,
      ay = y + rand() * 15 - 7;
    return {
      ax,
      ay,
      x: ax,
      y: ay,
      r: 2 + rand() ** 2 * 8,
      loose: false,
      gone: false,
      capture: 0,
      vx: 0,
      vy: 0,
      color: ["#98634b", "#eda856", "#d0a37c", "#b08364", "#ffd391"][i % 5],
    };
  });
}
type Crumb = ReturnType<typeof debris>[number];
function crumb(c: C, p: Crumb, x: number, y: number) {
  const r = p.r;
  disk(c, x, y + 2, r + 1, "#49283870");
  disk(c, x, y, r, p.color);
  disk(c, x - r * 0.22, y - r * 0.37, r * 0.34, "#ffebbd99");
}
function grime() {
  const c = layer(false);
  for (const [i, k] of keys.entries()) {
    const x = k.x + 12 * Math.cos(i),
      y = k.y + 10 * Math.sin(i);
    const stain = c.createRadialGradient(x, y, 0, x, y, 36);
    stain.addColorStop(0, "#84503e93");
    stain.addColorStop(1, "#b47f5000");
    disk(c, x, y, 36, stain);
    for (let j = 0; j < 20; j++)
      disk(
        c,
        x + Math.cos(j * 19 + i) * j * 1.3,
        y + Math.sin(j * 3 + i) * j,
        1 + (j % 3),
        "#79452a66",
      );
  }
  return c.canvas;
}
export class Keyboard {
  private board = board();
  private grime = grime();
  private dust = debris();
  private pressed = keys.map(() => 0);
  private stains = keys.map(() => 1);
  private lastClick = 0;
  private clock = 0;
  private remaining = 1;
  private audio: Mixer;
  private reduced: boolean;
  constructor(audio: Mixer, reduced: boolean) {
    this.audio = audio;
    this.reduced = reduced;
  }
  reset() {
    this.dust = debris();
    this.stains.fill(1);
    this.pressed.fill(0);
    this.remaining = 1;
  }
  start(step: number) {
    this.remaining = 1;
    if (step === 1) for (const p of this.dust) p.loose = true;
    if (step === 2) for (const p of this.dust) p.gone = true;
  }
  // Each physical key has an independent spring and a removable stain.
  move(step: number, x: number, y: number, dx: number, dy: number) {
    if (step === 1) {
      for (const p of this.dust) {
        if (!p.gone && !p.capture && (p.x - x) ** 2 + (p.y - y) ** 2 < 108 ** 2)
          p.capture = 0.14;
      }
      return;
    }
    if (x < 35 || x > 1065 || y < 88 || y > 626) return;
    const d = Math.hypot(dx, dy);
    if (!d) return;
    this.audio.texture(step ? 620 : 1850, Math.min(0.24, d * 0.026), 1.2);
    if (step === 0)
      for (const p of this.dust) {
        const dist = (x - p.x) ** 2 + (y - p.y) ** 2;
        if (dist < 78 ** 2 && !p.loose) {
          p.loose = true;
          if (!this.reduced) {
            p.vx = (dx / d) * 210;
            p.vy = (dy / d) * 210;
          }
        }
      }
    for (const [i, k] of keys.entries()) {
      const dist = Math.hypot(
        Math.max(0, Math.abs(x - k.x) - k.w / 2 + 26),
        y - k.y,
      );
      if (step === 2 && dist < 96)
        this.stains[i] = Math.max(
          0,
          this.stains[i] - (d * (1 - dist / 96)) / 90,
        );
      if (dist < 32) {
        if (this.pressed[i] < 0.2 && this.clock - this.lastClick > 0.066) {
          this.audio.pop(173 + (i % 5) * 22, 0.055, 0.036);
          this.lastClick = this.clock;
        }
        this.pressed[i] = 1;
      }
    }
  }
  tick(dt: number, step: number, held: boolean, x: number, y: number) {
    this.clock += dt;
    this.pressed = this.pressed.map((v) => Math.max(0, v - dt * 6));
    if (step === 1 && held)
      this.audio.texture(335 + Math.sin(this.clock * 12) * 18, 0.32, 2);
    let left = 0;
    for (const p of this.dust) {
      if (p.gone) continue;
      if (step === 1 && p.capture > 0) {
        const amount = Math.min(1, dt / p.capture);
        if (!this.reduced) {
          p.x += (x - p.x) * amount;
          p.y += (y - p.y) * amount;
        }
        p.capture -= dt;
        if (p.capture <= 0) {
          p.gone = true;
          if (held && this.clock - this.lastClick > 0.05) {
            this.audio.pop(320 + Math.random() * 250, 0.038, 0.056);
            this.lastClick = this.clock;
          }
          continue;
        }
      }
      p.x = Math.max(86, Math.min(1016, p.x + p.vx * dt));
      p.y = Math.max(139, Math.min(567, p.y + p.vy * dt));
      p.vx *= Math.exp(-6 * dt);
      p.vy *= Math.exp(-6 * dt);
      if (step === 1 || !p.loose) left++;
    }
    this.remaining =
      step === 2
        ? this.stains.reduce((a, b) => a + b, 0) / keys.length
        : left / this.dust.length;
    return Math.min(1, (1 - this.remaining) / (step === 2 ? 0.98 : 0.975));
  }
  draw(c: C, step: number, compare: boolean, idle: number) {
    c.drawImage(this.board, 0, 0);
    for (const [i, k] of keys.entries()) {
      if (!this.reduced && this.pressed[i]) cap(c, k, this.pressed[i] * 7);
      const a = compare ? 1 : step === 3 ? 0 : this.stains[i];
      if (a > 0) {
        c.globalAlpha = a;
        const x = Math.floor(k.x - k.w / 2) - 2,
          y = k.y - 37,
          w = Math.ceil(k.w) + 5;
        c.drawImage(this.grime, x, y, w, 80, x, y, w, 80);
        c.globalAlpha = 1;
      }
    }
    for (const p of this.dust) {
      if (compare) {
        disk(c, p.ax, p.ay, p.r + 7, "#7e493743");
        crumb(c, p, p.ax, p.ay);
      } else if (!p.gone) {
        if (!p.loose) disk(c, p.x, p.y, p.r + 7, "#7e493743");
        c.globalAlpha = p.capture ? Math.min(1, p.capture * 13) : 1;
        crumb(c, p, p.x, p.y);
        c.globalAlpha = 1;
      }
    }
    if (step < 3 && idle > 2.5 && this.remaining < 0.3) {
      const target =
        step === 2
          ? keys[this.stains.indexOf(Math.max(...this.stains))]
          : this.dust.find((p) => (step === 1 ? !p.gone : !p.loose));
      if (target) {
        c.strokeStyle = "#ff8800";
        c.lineWidth = 6;
        c.beginPath();
        c.arc(target.x, target.y, 35, 0, Math.PI * 2);
        c.stroke();
      }
    }
  }
}
