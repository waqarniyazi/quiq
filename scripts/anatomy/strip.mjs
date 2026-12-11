// Anatomy figure: a real lateral flow test, a cassette with a 60 x 4 mm strip inside, built with the anatomy kit.
// Run: node scripts/anatomy/strip.mjs   -> writes components/home/strip-figure.ts
// The live part (drop, flow, explode, selection) is components/home/strip-anatomy.tsx.
//
// Layout follows a standard strip: everything on an adhesive backing card, the membrane laid first, the
// conjugate pad lapping 2 mm over the membrane, the sample pad lapping 2 mm over the conjugate pad, and the
// absorbent pad lapping 2 mm over the far end of the membrane. Test line upstream, control line 5 mm after it.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "../../components/home/strip-figure.ts");
const W = 640, H = 400;

// World: x along the strip (flow runs +x), y across it, z up. 1 unit = 0.25 mm.
const CASE = { x: -140, y: -40, w: 280, d: 80, r: 14 }; // 70 x 20 mm cassette
const BASE_H = 8;
const CARD = { x: -120, y: -8, w: 240, d: 16, r: 0.6 }, CARD_H = 1.2; // 60 x 4 mm backing card
const Z = BASE_H + CARD_H; // top of the card
const Y = CARD.y, D = CARD.d;
const COVER_Z = BASE_H, COVER_H = 8, PLATE = 3; // the cover's 0.75 mm top plate rests on the strip, its ribs pressing the pads, as in a real cassette (4 mm overall)
const COVER_TOP = COVER_Z + COVER_H;
const WELL = { x: -90, y: 0, r: 11 };
const WINDOW = { x: -30, y: -7, w: 56, d: 14, r: 4 };

// Each layer: pieces [x0, x1, z0] (a piece lifts where it laps over the layer below), thickness, explode lift.
export const LAYERS = [
  { id: "membrane", name: "Membrane", h: 1, lift: 30, pieces: [[-36, 64, Z]],
    job: "Nitrocellulose, about as thin as paper. Liquid creeps along it by capillary action, so the test needs no pump and no power." },
  { id: "conjugate", name: "Conjugate pad", h: 1.6, lift: 46, pieces: [[-60, -36, Z], [-36, -28, Z + 1]],
    job: "Glass fibre dried with gold nanoparticles that carry antibodies. The liquid wakes them up and they latch onto what the test looks for." },
  { id: "sample", name: "Sample pad", h: 3.2, lift: 62, pieces: [[-120, -60, Z], [-60, -52, Z + 1.6]],
    job: "Soaks up the drop and the buffer. In a blood test it holds back the red cells, so only clear plasma moves on." },
  { id: "wick", name: "Absorbent pad", h: 4, lift: 46, pieces: [[56, 64, Z + 1], [64, 120, Z]],
    job: "A thick cellulose wick at the far end. It soaks up the leftover liquid and keeps the flow moving one way." },
];
const MEMBRANE = { x0: -36, len: 100 };
const LINES = [
  { id: "test", x: -14, name: "Test line", job: "Antibodies printed in a 1 mm stripe. They catch gold particles carrying the target, so the line turns red. Its strength tracks how much of the target is there." },
  { id: "control", x: 6, name: "Control line", job: "A second stripe that catches gold particles on every run. If it stays blank, the test did not work and the result does not count." },
];
const CARD_PART = { id: "card", name: "Backing card", lift: 16, job: "Adhesive plastic that holds every layer in place, each one overlapping the next by about 2 mm so the liquid can cross." };
const COVER_PART = { id: "cover", name: "Cassette", lift: 120, job: "The plastic case. The round well takes the drop, the window frames the two lines, and ribs inside press the layers together." };
const DROP = { x: WELL.x, y: 0, from: COVER_TOP + 40, to: Z + 1.6 + 3.2 };

const P = k.fitProjection(
  [...k.boxCorners(CASE, 0, BASE_H), ...k.boxCorners(CASE, COVER_Z + COVER_PART.lift, COVER_H), [DROP.x, 0, DROP.from + 6]],
  W, H, { pad: 22, azimuth: 34 },
);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const Dots = (pts, style) => k.dotsSvg(pts, style);
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const r1 = (n) => Math.round(n * 10) / 10;
// A text transform that lays SVG text flat on a horizontal face at height z.
function onFace(x, y, z) {
  const o = at([x, y, z]), ex = at([x + 1, y, z]), ey = at([x, y + 1, z]);
  return `matrix(${r1(ex[0] - o[0])} ${r1(ex[1] - o[1])} ${r1(ey[0] - o[0])} ${r1(ey[1] - o[1])} ${r1(o[0])} ${r1(o[1])})`;
}
const ringPath = (pts, z) => k.onTop(pts, z, P, true);

function base() {
  const out = [`<path class="iso-halo" d="${k.haloOf(CASE, 0, BASE_H, P)}"/>`];
  out.push(S(k.slabOf(CASE, 0, BASE_H, P, 10, 1.2), { tone: "mid" }));
  // the rim the cover seats on, and the shallow channel the card sits in
  out.push(L(k.planOutline(k.insetPlan(CASE, 4), BASE_H, P), { tone: "lo" }));
  const channel = { x: -124, y: -11, w: 248, d: 22, r: 1.5 };
  out.push(L(k.planOutline(channel, BASE_H, P), { tone: "faint" }));
  // locating pins at each end; the cover's sockets drop over them
  for (const x of [-131, 131].sort((a, b) => depth(a, 0) - depth(b, 0))) {
    out.push(S(k.cylinder(x, 0, 3, BASE_H, 6, P, 24, 0.4), { tone: "mid" }));
  }
  // support ribs under the strip at the two overlaps the cover presses on
  for (const x of [-56, 60]) out.push(L(k.lineOnTop([x, -11], [x, 11], BASE_H, P), { tone: "lo" }));
  return `<g data-part="base">${out.join("")}</g>`;
}

function card() {
  const out = [S(k.slabOf(CARD, BASE_H, CARD_H, P, 3, 0.2), { tone: "mid", crease: "none" })];
  return `<g data-part="card" class="strip-layer" tabindex="0" role="button" aria-label="${CARD_PART.name}">${out.join("")}</g>`;
}

function layer(l) {
  const out = [];
  const pieces = [...l.pieces].sort((a, b) => depth((a[0] + a[1]) / 2, 0, a[2]) - depth((b[0] + b[1]) / 2, 0, b[2]));
  const all = { x: l.pieces[0][0], y: Y, w: l.pieces.at(-1)[1] - l.pieces[0][0], d: D, r: 0.5 };
  out.push(`<path class="iso-halo strip-halo" d="${k.haloOf(k.insetPlan(all, 1), Z, 0.1, P)}"/>`);
  for (const [x0, x1, z0] of pieces) {
    out.push(S(k.slabOf({ x: x0, y: Y, w: x1 - x0, d: D, r: 0.5 }, z0, l.h, P, 2, 0.15), { tone: "hi", crease: "lo", className: `strip-solid strip-${l.id}` }));
  }
  const [x0, x1, z0] = l.pieces[0];
  const top = z0 + l.h;
  if (l.id === "membrane") {
    out.push(`<path class="strip-wet" data-wet d=""/>`);
    for (const line of LINES) {
      const band = { x: line.x, y: Y + 0.6, w: 4, d: D - 1.2, r: 0 };
      out.push(`<g class="strip-band" data-band="${line.id}">${S(k.slabOf(band, top, 0.1, P, 1), { tone: "lo", crease: "none" })}</g>`);
    }
  }
  if (l.id === "conjugate") {
    out.push(`<g class="strip-gold">${Dots(k.dotGrid(x0 + 3, Y + 2.5, 6, 3, 4, top, P), { size: 0.5, tone: "hi" })}</g>`);
  }
  if (l.id === "sample" || l.id === "wick") {
    // pressed fibre texture, edge to edge on the main piece
    const [a, b, z] = l.id === "sample" ? l.pieces[0] : l.pieces[1];
    for (let i = 1; i < 4; i++) out.push(L(k.lineOnTop([a + 0.6, Y + i * (D / 4)], [b - 0.6, Y + i * (D / 4)], z + l.h, P), { tone: "faint" }));
  }
  return `<g data-part="${l.id}" class="strip-layer" tabindex="0" role="button" aria-label="${l.name}">${out.join("")}</g>`;
}

function cover() {
  const paths = k.slabOf(CASE, COVER_Z, COVER_H, P, 10, 1.4);
  const well = k.circleRing(WELL.x, WELL.y, WELL.r, 40);
  const win = k.ringOf(WINDOW, 4);
  const holes = ringPath(well, COVER_TOP) + ringPath(win, COVER_TOP);
  const shell = { ...paths, fill: paths.fill + holes, top: paths.top + holes };
  // no halo: closed, it would paint over the strip seen through the well and the window
  const out = [];
  out.push(S(shell, { tone: "mid", className: "cover-shell" }));
  // the inner wall of each opening, seen through it: top ring minus the ring one plate lower, clipped to the opening
  for (const [id, pts] of [["well", well], ["win", win]]) {
    const top = ringPath(pts, COVER_TOP), low = ringPath(pts, COVER_TOP - PLATE);
    out.push(`<clipPath id="clip-${id}"><path d="${top}"/></clipPath>`);
    out.push(`<path class="cover-wall" clip-path="url(#clip-${id})" d="${top}${low}"/>`);
    out.push(L(top, { tone: "mid" }));
  }
  // raised lip round the well, and the read marks moulded into the top
  out.push(L(ringPath(k.circleRing(WELL.x, WELL.y, WELL.r + 4, 40), COVER_TOP), { tone: "lo" }));
  const mark = (t, x, y) => k.faceTextSvg(onFace(x, y, COVER_TOP), t, { size: 7, tone: "mid", anchor: "middle" });
  out.push(mark("S", WELL.x, 26), mark("T", LINES[0].x + 2, 20), mark("C", LINES[1].x + 2, 20));
  out.push(k.faceTextSvg(onFace(56, -6, COVER_TOP), "QUIQ", { size: 9, tone: "lo", anchor: "start" }));
  // grip ribs at the far end
  for (let i = 0; i < 5; i++) {
    const x = 104 + i * 6;
    out.push(L(k.lineOnTop([x, -20], [x, 20], COVER_TOP, P), { tone: "faint" }));
  }
  return `<g data-part="cover" class="strip-layer cover" tabindex="0" role="button" aria-label="${COVER_PART.name}">${out.join("")}</g>`;
}

const dropAt = at([DROP.x, DROP.y, DROP.from]);
const svg = k.figureSvg({
  width: W,
  height: H,
  label: "A lateral flow test cassette. Inside, on a backing card, sit four overlapping layers: a sample pad under the round well, a conjugate pad holding gold particles, a nitrocellulose membrane printed with a test line and a control line under the window, and an absorbent pad at the far end.",
  body: [
    base(),
    card(),
    ...LAYERS.map(layer),
    cover(),
    `<circle data-drop class="strip-drop" r="3.4" cx="${r1(dropAt[0])}" cy="${r1(dropAt[1])}"/>`,
  ],
});

const o = at([0, 0, 0]);
const sub = (p) => [r1((p[0] - o[0]) * 1000) / 1000, r1((p[1] - o[1]) * 1000) / 1000];
const live = {
  layers: [CARD_PART, ...LAYERS.map(({ id, name, job, lift }) => ({ id, name, job, lift })), COVER_PART],
  lines: LINES,
  up: sub(at([0, 0, 1])), // screen offset of +1 z
  ux: sub(at([1, 0, 0])), // screen offset of +1 x
  wet: { a: at([MEMBRANE.x0, Y, Z + 1]), b: at([MEMBRANE.x0, Y + D, Z + 1]), x0: MEMBRANE.x0, len: MEMBRANE.len },
  drop: { from: DROP.from, to: DROP.to },
};

writeFileSync(
  OUT,
  `// Generated by scripts/anatomy/strip.mjs. Edit that script, not this file.\n` +
    `export const STRIP_SVG = ${JSON.stringify(svg)}\n` +
    `export const STRIP = ${JSON.stringify(live)} as const\n`,
);
console.log("wrote", OUT, Math.round(svg.length / 1024), "KB");
