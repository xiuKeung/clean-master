import { disk, W, H } from "./layers";

// Minted goldfish, with paired highlights and shadows on each raised edge.
export function mint(c: CanvasRenderingContext2D) {
  c.save();
  c.translate(W / 2, H / 2 + 10);
  function gold(...colors: string[]) {
    const g = c.createLinearGradient(-170, -260, 180, 250);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  const rim = gold("#fff8b7", "#f2ac39", "#fff8b0", "#e79a29", "#ffd75d");
  const face = gold("#b86824", "#ffdd71", "#d99432", "#ffda73", "#b4621d");
  disk(c, 0, 14, 297, "#9c511d");
  for (let i = 0; i < 120; i++) {
    const a = (i * Math.PI) / 60;
    disk(c, 294 * Math.cos(a), 294 * Math.sin(a) + 11, 5, "#e89b37");
  }
  for (const [r, color] of [
    [299, rim],
    [287, "#ad541b"],
    [283, face],
    [250, rim],
    [244, "#b76621"],
    [240, face],
  ] as const)
    disk(c, 0, 0, r, color);
  for (let i = 0; i < 88; i++) {
    const a = (i * Math.PI) / 44,
      x = 266 * Math.cos(a),
      y = 266 * Math.sin(a);
    disk(c, x + 1, y + 3, 7, "#9f501b");
    disk(c, x, y, 7, rim);
    disk(c, x - 2, y - 2, 3, "#fff8bc");
  }
  c.lineJoin = "round";
  c.lineCap = "round";
  function emboss(d: string, width = 7, fill = false) {
    const p = new Path2D(d);
    for (const [offset, color] of [
      [5, "#a35517"],
      [-3, "#fffbbe"],
      [0, rim],
    ] as const) {
      c.save();
      c.translate(0, offset);
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke(p);
      if (fill) {
        c.fillStyle = color;
        c.fill(p);
      }
      c.restore();
    }
  }
  emboss(
    "M-68 -75 Q-70 -175 64 -146 Q36 -112 114 -66 M85 -30 Q184 -145 199 -97 Q181 -30 130 -13 Q210 1 191 75 Q140 72 81 14Z",
    8,
    true,
  );
  emboss(
    "M-164 -18 C-151 -108 -24 -149 101 -19 C60 92 -128 101 -164 -18Z",
    9,
    true,
  );
  emboss("M-73 -90 Q-20 -21 -69 51 M-15 19 Q20 112 90 96 Q71 26 23 7", 7);
  for (const x of [-18, 17, 52])
    emboss("M" + x + " -48 q30 14 0 30 q30 15 0 30", 5);
  disk(c, -105, -35, 20, "#ad5b19");
  disk(c, -106, -37, 15, rim);
  disk(c, -110, -41, 8, "#924810");
  emboss(
    "M-163 -8 q20 12 35 -2 M-170 87 q36 -28 72 0 t72 0 M-138 111 q32 -18 54 0",
    6,
  );
  for (const [x, y, r] of [
    [-172, -108, 14],
    [-125, -150, 9],
    [-93, -176, 6],
    [110, -137, 8],
  ]) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.strokeStyle = "#a55b20";
    c.stroke();
    disk(c, x, y - 3, r, rim);
  }
  c.font = "bold 65px Georgia, serif";
  c.textAlign = "center";
  for (const [y, color] of [
    [194, "#974f14"],
    [186, "#fff9bd"],
    [190, rim],
  ] as const) {
    c.fillStyle = color;
    c.fillText("1986", 0, y);
  }
  c.restore();
}
export function gleam(c: CanvasRenderingContext2D, phase: number) {
  c.save();
  c.beginPath();
  c.arc(W / 2, H / 2 + 10, 295, 0, Math.PI * 2);
  c.clip();
  const x = 40 + phase * 1050;
  const g = c.createLinearGradient(x - 90, 340, x + 90, 395);
  g.addColorStop(0, "#fff0");
  g.addColorStop(0.5, "#fffadcaa");
  g.addColorStop(1, "#fff0");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.restore();
}
