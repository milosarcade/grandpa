'use strict';
// The house: 2 floors, 10 rooms, one staircase, and everything you can bump into or search.
// Ground floor feet are at y 0, upstairs at y 3. North is -z. The front door is at the south end of the hall.
const UP = 3, CEIL = 2.7, STAIR = { x0: .85, x1: 2, z0: -3.5, z1: 1 };
const WING = { x0: -2, x1: 2, z0: -10, z1: -5 };      // two rooms built out over the old lawn, one above the other
const DEN = { x0: 2, x1: 7.5, z0: -10, z1: -5, west: -8.48, south: 6.72 };      // the locked saloon behind the garage, and where its two doors are
const LAB = { x0: 2, x1: 7.5, z0: 5, z1: 9, door: 5, w: 3, h: 2.1 };      // the secret lab, built out over the front drive, behind the big garage door
const ROOMS = {
  hall:    { n: 'Hall',             f: 0, x0: -2, x1: 2, z0: -5, z1: 5, wall: 'damask', floor: 'boards', dado: '#e8dcc0' },
  telly:   { n: 'Telly room',       f: 0, x0: -7.5, x1: -2, z0: 0, z1: 5, wall: 'seventies', floor: 'swirl', dado: '#5a3018' },
  kitchen: { n: 'Kitchen',          f: 0, x0: -7.5, x1: -2, z0: -5, z1: 0, wall: 'walltile', floor: 'lino', dado: null },
  garage:  { n: 'Garage',           f: 0, x0: 2, x1: 7.5, z0: -5, z1: 5, wall: 'block', floor: 'concrete', dado: null },
  dining:  { n: 'Dining room',      f: 0, x0: -2, x1: 2, z0: -10, z1: -5, wall: 'willow', floor: 'parquet', dado: '#33496e' },
  landing: { n: 'Landing',          f: 1, x0: -2, x1: 2, z0: -5, z1: 5, wall: 'damask', floor: 'boards', dado: '#e8dcc0' },
  yours:   { n: 'Your bedroom',     f: 1, x0: -7.5, x1: -2, z0: 0, z1: 5, wall: 'stars', floor: 'bluecarpet', dado: '#e8e4d8' },
  bath:    { n: 'Bathroom',         f: 1, x0: -7.5, x1: -2, z0: -5, z1: 0, wall: 'pinktile', floor: 'bathfloor', dado: null },
  grandpa: { n: 'Grandpa\u2019s bedroom', f: 1, x0: 2, x1: 7.5, z0: -5, z1: 5, wall: 'stripes', floor: 'tartan', dado: '#3a1a12' },
  war:     { n: 'Grandpa\u2019s war room', f: 1, x0: -2, x1: 2, z0: -10, z1: -5, wall: 'planks', floor: 'boards', dado: null },
  saloon:  { n: 'Grandpa\u2019s saloon', f: 0, x0: 2, x1: 7.5, z0: -10, z1: -5, wall: 'saloon', floor: 'boards', dado: '#4a2412' },
  lab:     { n: 'Grandpa\u2019s secret lab', f: 0, x0: 2, x1: 7.5, z0: 5, z1: 9, wall: 'steel', floor: 'labfloor', dado: null, trim: '#46535a' },
  greenhouse: { n: 'Greenhouse',    f: 0, x0: -5.6, x1: -2.2, z0: -11.7, z1: -6.3, out: 1 },
  garden:  { n: 'Back garden',      f: 0, x0: -7.5, x1: 7.5, z0: -20, z1: -5, out: 1 },      // after the dining room and the greenhouse, which it goes round
};
// Rooms with one way in, where he can corner you. `at` is the doorway.
const outdoors = room => room === 'garden' || room === 'greenhouse';
const DEADEND = { garage: [2, 3], yours: [-2, 2.6], bath: [-2, -2.8], war: [-.2, -5], lab: [LAB.door, LAB.z0] };
// Openings in walls: f floor, ax the axis the wall crosses (x: wall is a plane at x=at)
const HOLES = [
  { f: 0, ax: 'z', at: LAB.z0, c: LAB.door, w: LAB.w, y0: 0, y1: LAB.h, trim: '#5d6a71' },
  { f: 0, ax: 'x', at: 2, c: DEN.west, w: 1.04, y0: 0, y1: 2.08 }, { f: 0, ax: 'z', at: -5, c: DEN.south, w: 1.04, y0: 0, y1: 2.08, in: [2, 7.5] },
  { f: 0, ax: 'x', at: -2, c: 2.6, w: 1.04, y0: 0, y1: 2.08 }, { f: 0, ax: 'x', at: -2, c: -2.8, w: 1.04, y0: 0, y1: 2.08 },
  { f: 0, ax: 'z', at: 0, c: -5.6, w: 1.04, y0: 0, y1: 2.08, in: [-7.5, -2] }, { f: 0, ax: 'x', at: 2, c: 3, w: 1.04, y0: 0, y1: 2.08 }, { f: 0, ax: 'z', at: -5, c: .1, w: 1.04, y0: 0, y1: 2.08, in: [-2, 2] }, { f: 0, ax: 'z', at: -10, c: .1, w: 1.04, y0: 0, y1: 2.08, in: [-2, 2] },
  { f: 1, ax: 'x', at: -2, c: 2.6, w: 1.04, y0: 0, y1: 2.08 }, { f: 1, ax: 'x', at: -2, c: -2.8, w: 1.04, y0: 0, y1: 2.08 },
  { f: 1, ax: 'x', at: 2, c: 3.2, w: 1.04, y0: 0, y1: 2.08 }, { f: 1, ax: 'x', at: 2, c: -4.25, w: 1.04, y0: 0, y1: 2.08 }, { f: 1, ax: 'z', at: -5, c: -.2, w: 1.04, y0: 0, y1: 2.08, in: [-2, 2] },
  // windows
  { f: 0, ax: 'z', at: 5, c: -4.8, w: 1.9, y0: .9, y1: 2.1, win: 1, in: [-7.5, -2] }, { f: 0, ax: 'z', at: -5, c: -5.3, w: 1.5, y0: 1.15, y1: 2.1, win: 1, out: 1, in: [-7.5, -2] },
  { f: 1, ax: 'z', at: 5, c: -.4, w: 1.3, y0: .9, y1: 2.15, win: 1, in: [-2, 2] }, { f: 1, ax: 'x', at: -7.5, c: 3, w: 1.6, y0: .9, y1: 2.1, win: 1 },
  { f: 1, ax: 'x', at: -7.5, c: -3.4, w: .8, y0: 1.3, y1: 2.05, win: 1 }, { f: 1, ax: 'z', at: 5, c: 5, w: 1.8, y0: .9, y1: 2.15, win: 1, in: [2, 7.5] },
  { f: 1, ax: 'z', at: -10, c: 0, w: 1.6, y0: .9, y1: 2.1, win: 1, out: 1, cloth: '#5a5f38', in: [-2, 2] },
  { f: 0, ax: 'x', at: -7.5, c: -2.4, w: 0, y0: 0, y1: 0 },
].filter(h => h.w);

const solids = [];                       // {x0,x1,y0,y1,z0,z1,see}: see = blocks sight
const solid = (x0, x1, z0, z1, y0, y1, see = false) => { solids.push({ x0, x1, y0, y1, z0, z1, see }); };
const occ = [];                          // boxes that throw soft shadows in the baked light
const batches = {}, movers = [], spots = [];
let house;                               // the group everything still goes in

const LAMPS = [   // x, y, z, colour, strength, reach
  { p: [-.6, 2.25, 2.6], c: '#ffb765', i: 1.5 }, { p: [-1.2, 1.7, -4.5], c: '#ff9a4a', i: .55 }, { p: [.1, 1.7, -9.75], c: '#7fa4f0', i: .32 }, { p: [.15, 1.92, -7.5], c: '#ffc274', i: 1.45 }, { p: [4.75, 2.2, -6.65], c: '#ffb45e', i: 2.2 }, { p: [4.9, 1.95, -9.3], c: '#ff8a45', i: 1.0 },
  { p: [.42, UP + 1.08, -9.5], c: '#ffe2a0', i: .9 }, { p: [-1.6, UP + .6, -8.35], c: '#ff9a4a', i: .95 },
  { p: [-6.95, 1.55, 4.45], c: '#ff9236', i: 1.5 }, { p: [-7.0, 1.0, 2.5], c: '#ffffff', i: 1.4, tv: 1, dir: [1, 0, 0] },
  { p: [-4.7, 2.2, -2.3], c: '#ffe2a0', i: 1.5 }, { p: [-2.8, 1.5, -4.0], c: '#8fd0ff', i: .12 },
  { p: [4.95, 2.35, -2.6], c: '#ffffff', i: 1.35, buzz: 1 }, { p: [4.2, 2.3, 3.9], c: '#ffa060', i: .5 },
  { p: [4.75, 2.35, 7.6], c: '#d6eeff', i: 2.1 }, { p: [4.75, 1.5, 7.05], c: '#7fd4ff', i: .45 }, { p: [6.08, 1.25, 7.65], c: '#ff8a2a', i: .95 },
  { p: [-1.75, UP + 1.75, .9], c: '#ffae5c', i: .85 }, { p: [.9, UP + 2.2, -4.6], c: '#ff9a4a', i: .5 },
  { p: [-7.1, UP + 1.0, 1.55], c: '#ffb35e', i: .95 }, { p: [-4.4, UP + 1.25, 4.6], c: '#ffd9a0', i: .45 },
  { p: [-3.5, UP + 2.0, -4.6], c: '#f3ffe6', i: 1.15 },
  { p: [7.05, UP + 1.15, -1.5], c: '#ff6a38', i: 1.2 }, { p: [7.05, UP + 1.15, 1.5], c: '#ff6a38', i: .55 }, { p: [5.4, UP + 1.5, 4.5], c: '#ffae6a', i: .6 },
  { p: [3.6, UP + 2.45, -1.2], c: '#ff9a5a', i: .55 }, { p: [3.6, UP + 2.45, 2.2], c: '#ff9a5a', i: .4 },
];

const B = (tex, o) => { const k = tex + JSON.stringify(o || {}); return (batches[k] || (batches[k] = { tex, o, b: new Batch() })).b; };
// Furniture helpers. Everything takes the floor height y as its base.
let baseY = 0;
const bx = (tex, c, w, h, d, x, y, z, o = {}) => B(tex, o.m).add(G_.box(w, h, d, o.r ?? .018), c, x, baseY + y, z, o.rx || 0, o.ry || 0, o.rz || 0, 1, 1, 1, TEX[tex].m * (o.t || 1), o.turn);
const shp = (tex, c, g, x, y, z, o = {}) => B(tex, o.m).add(g, c, x, baseY + y, z, o.rx || 0, o.ry || 0, o.rz || 0, o.sx || 1, o.sy || 1, o.sz || 1, TEX[tex].m * (o.t || 1));
const block = (x0, x1, z0, z1, h, see = false, y0 = 0, shade = true) => { solid(x0, x1, z0, z1, baseY + y0, baseY + h, see); if (shade) occ.push([x0 + .05, x1 - .05, baseY + y0 + .02, baseY + h - .06, z0 + .05, z1 - .05]); };

// A part that opens when you search it: a door, drawer or lid
function mover(kind, amount, pivot, build) {
  const keep = {}; for (const k in batches) { keep[k] = batches[k]; delete batches[k]; }
  build(); const mine = Object.values(batches); for (const k in batches) delete batches[k]; Object.assign(batches, keep);
  const m = { kind, amount, pivot: [pivot[0], baseY + pivot[1], pivot[2]], mine, open: 0, want: 0, g: new T.Group() }; movers.push(m); return m;
}
const spot = (room, name, x, y, z, m, o = {}) => spots.push({ room, name, x, y: baseY + y, z, m, ...o });

// ---------- walls, floors and ceilings ----------
const FLOORS = [[-7.5, STAIR.x0, -5, 5], [2, 7.5, -5, 5], [STAIR.x0, 2, -5, STAIR.z0], [STAIR.x0, 2, STAIR.z1, 5], [WING.x0, WING.x1, WING.z0, WING.z1]];      // what lies between downstairs and upstairs
function shell() {
  const cut = .24;
  for (const id in ROOMS) {
    if (ROOMS[id].out) continue; const r = ROOMS[id], y = r.f * UP, t = .08, X0 = r.x0 + t, X1 = r.x1 - t, Z0 = r.z0 + t, Z1 = r.z1 - t;
    // floor and ceiling, with the stairwell left out
    const stair = r.f === 1 && id === 'landing', stairC = id === 'hall';
    const slab = (yy, n, tex, color, skip) => {
      const bits = skip ? [[X0, STAIR.x0, Z0, Z1], [STAIR.x0, X1, Z0, STAIR.z0], [STAIR.x0, X1, STAIR.z1, Z1]] : [[X0, X1, Z0, Z1]];
      for (const [a, b, c, d] of bits) B(tex, tex === 'boards' || tex === 'parquet' || tex === 'lino' || tex === 'bathfloor' ? { rough: .45 } : undefined).quad([a, yy, c], [b - a, 0, 0], [0, 0, d - c], [0, n, 0], Math.ceil((b - a) / cut), Math.ceil((d - c) / cut), 0, TEX[tex].m, color);
    };
    slab(y, 1, r.floor, '#ffffff', stair); slab(y + CEIL, -1, 'ceil', '#ffffff', stairC);
    // four walls
    for (const [ax, at, n, a, b, into] of [['x', r.x0, 1, Z0, Z1, X0], ['x', r.x1, -1, Z0, Z1, X1], ['z', r.z0, 1, X0, X1, Z0], ['z', r.z1, -1, X0, X1, Z1]]) {
      const holes = HOLES.filter(h => h.f === r.f && h.ax === ax && h.at === at && h.c > a && h.c < b).sort((p, q) => p.c - q.c), panes = []; let s = a;
      for (const h of holes) { panes.push([s, h.c - h.w / 2, 0, CEIL]); if (h.y0 > 0) panes.push([h.c - h.w / 2, h.c + h.w / 2, 0, h.y0]); panes.push([h.c - h.w / 2, h.c + h.w / 2, h.y1, CEIL]); s = h.c + h.w / 2; }
      panes.push([s, b, 0, CEIL]); const N = ax === 'x' ? [n, 0, 0] : [0, 0, n];
      for (const [p, q, lo, hi] of panes) {
        const bit = (l, h, tex, c, o) => { if (h - l < .01) return; const O = ax === 'x' ? [into, y + l, p] : [p, y + l, into], W = ax === 'x' ? [0, 0, q - p] : [q - p, 0, 0]; B(tex, o).quad(O, W, [0, h - l, 0], N, Math.max(1, Math.ceil((q - p) / cut)), Math.max(1, Math.ceil((h - l) / cut)), 0, TEX[tex].m, c); };
        const D = .92; if (r.dado && lo < D) { bit(lo, Math.min(hi, D), 'plain', r.dado); bit(Math.max(lo, D), hi, r.wall, '#ffffff'); } else bit(lo, hi, r.wall, '#ffffff', id === 'kitchen' || id === 'bath' ? { rough: .35 } : undefined);
        const strip = (yy, h, d, c) => { const L = q - p, m = (p + q) / 2, k = into + n * d / 2; ax === 'x' ? B('wood').add(G_.box(d, h, L, .008), c, k, y + yy, m, 0, 0, 0, 1, 1, 1, 1.2) : B('wood').add(G_.box(L, h, d, .008), c, m, y + yy, k, 0, 0, 0, 1, 1, 1, 1.2); };
        const trim = r.trim || r.dado || '#6d5a44'; if (lo === 0) strip(.07, .14, .03, trim); if (r.dado && lo < D && hi > D) strip(D, .05, .035, trim); if (hi === CEIL) strip(CEIL - .035, .07, .05, '#cbbd9f');
      }
    }
  }
  // wall colliders and shadow boxes, on both floors
  const walls = [['x', -7.5, -5, 5], ['x', 7.5, -5, 5], ['z', -5, -7.5, 7.5], ['z', 5, -7.5, 7.5], ['x', -2, -10, 5], ['x', 2, -10, 5], ['z', 0, -7.5, -2], ['z', -10, -2, 2], ['x', 7.5, -10, -5, 0], ['z', -10, 2, 7.5, 0], ['x', LAB.x0, 5, LAB.z1, 0], ['x', LAB.x1, 5, LAB.z1, 0], ['z', LAB.z1, LAB.x0, LAB.x1, 0]];      // the last number: only on that floor
  for (const f of [0, 1]) for (const [ax, at, a, b, only] of walls) {
    if (only !== undefined && only !== f) continue;
    const y = f * UP, hs = HOLES.filter(h => h.f === f && h.ax === ax && h.at === at && h.c > a && h.c < b).sort((p, q) => p.c - q.c); let s = a - .08;
    const put = (p, q, lo, hi, glass) => { const w = ax === 'x' ? [at - .08, at + .08, p, q] : [p, q, at - .08, at + .08]; solid(w[0], w[1], w[2], w[3], y + lo, y + hi, !glass); Object.assign(solids[solids.length - 1], { wall: ax, at }); if (!glass) occ.push([w[0] + .03, w[1] - .03, y + lo, y + hi, w[2], w[3]]); };
    for (const h of hs) { put(s, h.c - h.w / 2, -.3, 3); if (h.y0 > 0) put(h.c - h.w / 2, h.c + h.w / 2, -.3, h.y0); put(h.c - h.w / 2, h.c + h.w / 2, h.y1, 3); if (h.win) put(h.c - h.w / 2, h.c + h.w / 2, h.y0, h.y1, true); s = h.c + h.w / 2; }
    put(s, b + .08, -.3, 3);
  }
  // slabs between the floors
  for (const [a, b, c, d] of FLOORS) occ.push([a, b, CEIL + .03, UP - .03, c, d]);
  // door frames, doors standing open, window frames, curtains
  for (const h of HOLES) {
    const y = h.f * UP, X = (o, along) => h.ax === 'x' ? [h.at + o, h.c + along] : [h.c + along, h.at + o];
    const post = (tex, c, w, hh, d, along, yy, o = 0, opt) => { const [x, z] = X(o, along); h.ax === 'x' ? B(tex, opt).add(G_.box(d, hh, w, .01), c, x, y + yy, z, 0, 0, 0, 1, 1, 1, 1.2) : B(tex, opt).add(G_.box(w, hh, d, .01), c, x, y + yy, z, 0, 0, 0, 1, 1, 1, 1.2); };
    if (!h.win) { for (const s of [-1, 1]) post('wood', h.trim || '#c9a878', .1, h.y1 + .05, .24, s * (h.w / 2 + .02), h.y1 / 2 + .02); post('wood', h.trim || '#c9a878', h.w + .16, .1, .24, 0, h.y1 + .04); continue; }
    const H = h.y1 - h.y0, m = (h.y0 + h.y1) / 2, wc = '#e9e2d2';
    for (const s of [-1, 1]) post('wood', wc, .08, H + .14, .2, s * (h.w / 2 + .01), m); for (const yy of [h.y0 - .01, h.y1 + .01]) post('wood', wc, h.w + .14, .08, yy < 1.4 ? .28 : .2, 0, yy);
    post('wood', wc, .045, H, .05, 0, m); post('wood', wc, h.w, .045, .05, 0, m + .08);
    if (h.w > 1) { const inw = h.at > 0 || h.c === -4.8 ? -1 : 1, cc = h.cloth || (h.f ? (h.at === -7.5 ? '#e4572e' : '#7e2b36') : h.at === 5 ? '#d9701f' : '#d98a2b'); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const [x, z] = X(inw * (.15 + (i % 2) * .035), s * (h.w / 2 + .17 - i * .085)); B('plain').add(G_.cyl(.05, .062, H + .5, 8), cc, x, y + m - .06, z); } const [x, z] = X(inw * .17, 0); B('wood').add(G_.cyl(.02, .02, h.w + .8, 8), '#8a5a2a', x, y + h.y1 + .2, z, h.ax === 'x' ? PI / 2 : 0, 0, h.ax === 'x' ? 0 : PI / 2); }
  }
}

// ---------- stairs ----------
function stairs() {
  const { x0, x1, z0, z1 } = STAIR, n = 15, run = (z1 - z0) / n, rise = UP / n, w = x1 - x0;
  for (let i = 0; i < n; i++) {
    const y = (i + 1) * rise, z = z1 - (i + .5) * run;
    bx('wood', '#8a5230', w, .05, run + .04, (x0 + x1) / 2, y - .025, z, { r: .012 }); bx('plain', '#cfc2a4', w, rise, .03, (x0 + x1) / 2, y - rise / 2, z1 - i * run, { r: .004 });
    B('swirl').add(G_.box(.68, .02, run + .06, .008), '#ffffff', (x0 + x1) / 2, y + .008, z, 0, 0, 0, 1, 1, 1, 1.5); B('swirl').add(G_.box(.68, rise, .02, .004), '#ffffff', (x0 + x1) / 2, y - rise / 2 + .01, z1 - i * run + .02, 0, 0, 0, 1, 1, 1, 1.5);
    bx('plain', '#e8dcc0', .05, y, run + .002, x0 + .025, y / 2, z, { r: .002 });       // panelled side
    bx('wood', '#d8c39a', .035, .82, .035, x0 + .03, y + .41, z, { r: .006 });
  }
  const L = hyp(UP, z1 - z0), a = Math.atan2(UP, z1 - z0); bx('wood', '#6b3a1c', .07, .06, L, x0 + .03, UP / 2 + .93, (z0 + z1) / 2, { rx: a, r: .02 });
  bx('wood', '#6b3a1c', .11, 1.2, .11, x0 + .03, .6, z1 + .06); shp('wood', '#8a4e26', G_.ball(.085), x0 + .03, 1.26, z1 + .06);
  // railing round the hole upstairs
  const rail = (ax, at, p, q) => { const k = Math.round((q - p) / .16); for (let i = 0; i <= k; i++) { const s = lerp(p, q, i / k); ax === 'x' ? bx('wood', '#d8c39a', .035, .9, .035, at, UP + .45, s, { r: .006 }) : bx('wood', '#d8c39a', .035, .9, .035, s, UP + .45, at, { r: .006 }); } ax === 'x' ? bx('wood', '#6b3a1c', .07, .06, q - p + .1, at, UP + .93, (p + q) / 2, { r: .02 }) : bx('wood', '#6b3a1c', q - p + .1, .06, .07, (p + q) / 2, UP + .93, at, { r: .02 }); };
  rail('x', x0 - .02, z0, z1 + .04); rail('z', z1 + .04, x0, x1 - .1);
  for (const [x, z] of [[x0 - .02, z1 + .04], [x0 - .02, z0]]) { bx('wood', '#6b3a1c', .11, 1.15, .11, x, UP + .57, z); shp('wood', '#8a4e26', G_.ball(.085), x, UP + 1.2, z); }
  solid(x0 - .06, x0 + .06, z0, z1, 0, UP + 1); solid(x0, x1, z0 - .05, z0 + .03, 0, 2.5, false); solid(x0, x1, z1, z1 + .08, UP - .1, UP + 1);
  bx('plain', '#e8dcc0', w, UP - .04, .05, (x0 + x1) / 2, (UP - .04) / 2, z0 + .02, { r: .004 });
  bx('wood', '#cbbd9f', .06, .34, z1 - z0, x0 - .02, UP - .17, (z0 + z1) / 2, { r: .006 }); bx('wood', '#cbbd9f', w, .34, .06, (x0 + x1) / 2, UP - .17, z1 + .02, { r: .006 });
  // light passes the stairs but the risers shade what is under them
  for (let i = 0; i < 5; i++) { const a = i / 5, b = (i + 1) / 5; occ.push([x0 + .1, x1, 0, a * UP + .05, lerp(z1, z0, b), lerp(z1, z0, a) - .1]); }
}
const inStair = (x, z) => x > STAIR.x0 && x < STAIR.x1 && z > STAIR.z0 && z < STAIR.z1;
const floorAt = (x, z, y) => inStair(x, z) ? clamp((STAIR.z1 - z) / (STAIR.z1 - STAIR.z0), 0, 1) * UP : y > 1.5 ? UP : 0;
const floorOf = (x, z, y) => inStair(x, z) ? 0 : y > 1.5 ? 1 : 0;
const roomAt = (x, z, y) => { const f = y > 1.5 ? 1 : 0; for (const id in ROOMS) { const r = ROOMS[id]; if (r.f === f && x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) return id; } return f ? 'landing' : 'hall'; };

// ---------- furniture ----------
const WOODD = '#7a4322', WOODM = '#a9683a', WOODL = '#d2a066';
const knob = (x, y, z, c = '#d9b45a') => shp('plain', c, G_.ball(.022, 8), x, y, z, { m: { metal: .7, rough: .35 } });
const legs4 = (c, x, z, w, d, h, r = .03) => { for (const a of [-1, 1]) for (const b of [-1, 1]) shp('wood', c, G_.cyl(r, r * .7, h, 8), x + a * w / 2, h / 2, z + b * d / 2); };
// A chest of drawers. face: direction the drawers point. Returns the drawer that opens.
function drawers(x, z, w, d, h, rows, face, c = WOODM, legs = .1, top = WOODD) {
  const s = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[face], side = s[0] !== 0, W = side ? d : w, D = side ? w : d;
  bx('wood', c, side ? D : W, h - legs, side ? W : D, x, legs + (h - legs) / 2, z); bx('wood', top, (side ? D : W) + .05, .04, (side ? W : D) + .05, x, h + .01, z);
  for (const a of [-1, 1]) for (const b of [-1, 1]) bx('wood', top, .06, legs + .02, .06, x + a * ((side ? D : W) / 2 - .05), legs / 2, z + b * ((side ? W : D) / 2 - .05));
  const rh = (h - legs - .06) / rows; let m;
  for (let i = 0; i < rows; i++) {
    const yy = legs + .03 + rh * (i + .5), fx = x + s[0] * (D / 2 + .008), fz = z + s[1] * (D / 2 + .008), draw = () => { bx('wood', '#c98a50', side ? .03 : W - .08, rh - .03, side ? W - .08 : .03, fx, yy, fz); for (const k of [-.25, .25]) knob(fx + s[0] * .03 + (side ? 0 : k * W), yy, fz + s[1] * .03 + (side ? k * W : 0)); };
    if (i === rows - 1) m = mover('slide', [s[0] * .26, 0, s[1] * .26], [x, yy, z], () => { draw(); bx('wood', '#5a3018', side ? D - .1 : W - .14, rh - .07, side ? W - .14 : D - .1, x, yy, z); }); else draw();
  }
  block(x - (side ? D : W) / 2, x + (side ? D : W) / 2, z - (side ? W : D) / 2, z + (side ? W : D) / 2, h); return m;
}
function wardrobe(x, z, w, d, h, face, c) {
  const s = face === 's' ? 1 : -1; bx('wood', c, w, h - .1, d, x, .1 + (h - .1) / 2, z); bx('wood', c, w + .1, .09, d + .08, x, h + .02, z); bx('wood', c, w + .06, .12, d + .04, x, .06, z); block(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h, true);
  const door = k => { const X = x + k * w / 4, Z = z + s * (d / 2 + .012); bx('wood', c, w / 2 - .03, h - .24, .035, X, h / 2 + .04, Z); bx('wood', '#c98a50', w / 2 - .17, h * .32, .02, X, h * .72, Z + s * .018); bx('wood', '#c98a50', w / 2 - .17, h * .32, .02, X, h * .32, Z + s * .018); knob(x + k * .06, h * .5, Z + s * .04); };
  door(-1); return mover('turn', s * 1.5, [x + w / 2, h / 2, z + s * d / 2], () => door(1));
}
const lampShade = (x, y, z, c, r = .17) => shp('plain', c, G_.cyl(r * .62, r, r * 1.3, 18, true), x, y, z, { m: { two: 1 } });
const picture = (x, y, z, w, h, face, draw) => { const s = { n: [0, -1, PI], s: [0, 1, 0], e: [1, 0, PI / 2], w: [-1, 0, -PI / 2] }[face]; bx('wood', '#8a5a2a', w + .1, h + .1, .04, x + s[0] * .02, y, z + s[1] * .02, { ry: s[2], r: .012 }); decals.push({ x: x + s[0] * .046, y: baseY + y, z: z + s[1] * .046, w, h, ry: s[2], draw }); };
const decals = [];

function furnish() {
  baseY = 0;
  // ---- hall ----
  bx('wood', '#2f5f3a', 1.0, 2.05, .06, -.4, 1.03, 4.9); for (const [a, b, w, h] of [[-.23, .55, .34, .7], [.23, .55, .34, .7]]) bx('wood', '#3f7a4c', w, h, .03, -.4 + a, b, 4.865); bx('wood', '#c9a878', .1, 2.15, .12, -.96, 1.07, 4.88); bx('wood', '#c9a878', .1, 2.15, .12, .16, 1.07, 4.88); bx('wood', '#c9a878', 1.24, .1, .12, -.4, 2.14, 4.88);
  decals.push({ x: -.4, y: 1.55, z: 4.862, w: .62, h: .62, ry: PI, glow: 1, draw: (x, s) => { x.fillStyle = '#5d86c9'; x.fillRect(0, 0, s, s); const c = ['#e4572e', '#f4b942', '#2f7a74', '#dfe8f5']; for (let i = 0; i < 12; i++) { x.fillStyle = c[i % 4]; x.beginPath(); x.moveTo(s / 2, s); x.arc(s / 2, s, s * .95, PI + i * PI / 12, PI + (i + .92) * PI / 12); x.fill(); } x.fillStyle = '#f7d774'; x.beginPath(); x.arc(s / 2, s, s * .3, 0, TAU); x.fill(); x.strokeStyle = '#1a1a1a'; x.lineWidth = s * .02; x.strokeRect(0, 0, s, s); } });
  bx('tartan', '#ffffff', 1.0, .02, .6, -.4, .012, 4.45, { t: .7 });
  bx('swirl', '#ffffff', 1.15, .014, 6.6, -.55, .008, .3);
  const shoe = drawers(-1.77, .1, .3, 1.1, .82, 2, 'e'); spot('hall', 'shoe cupboard', -1.65, .6, .1, shoe);
  shp('plain', '#e8dcc0', G_.lathe([[0, 0], [.07, 0], [.09, .06], [.05, .14], [.07, .2], [.06, .21]]), -1.78, .83, -.2); for (let i = 0; i < 5; i++) shp('plain', '#7a9a4a', G_.tube([[0, 0, 0], [Math.cos(i * 1.3) * .05, .16, Math.sin(i * 1.3) * .05], [Math.cos(i * 1.3) * .16, .26, Math.sin(i * 1.3) * .16]], .008, 6), -1.78, 1.02, -.2); bx('plain', '#b3202a', .16, .07, .2, -1.76, .88, .35); shp('plain', '#b3202a', G_.cyl(.022, .022, .26, 8), -1.76, .94, .35, { rx: PI / 2 });
  // the grandfather clock, of course
  bx('wood', '#6b3517', .46, .42, .3, -1.2, .21, -4.72); bx('wood', '#6b3517', .34, 1.05, .24, -1.2, .92, -4.74); bx('wood', '#6b3517', .46, .5, .3, -1.2, 1.68, -4.72); shp('wood', '#8a4a20', G_.cyl(.23, .23, .3, 20), -1.2, 1.93, -4.72, { rx: PI / 2 }); bx('plain', '#1a0f08', .2, .8, .01, -1.2, .92, -4.615); shp('plain', '#d9b45a', G_.cyl(.07, .07, .012, 18), -1.17, .72, -4.605, { rx: PI / 2, m: { metal: .7, rough: .3 } }); bx('plain', '#d9b45a', .012, .5, .01, -1.185, .98, -4.605); block(-1.45, -.95, -4.92, -4.55, 2.1, true);
  decals.push({ x: -1.2, y: 1.74, z: -4.565, w: .34, h: .34, ry: 0, draw: (x, s) => { x.clearRect(0, 0, s, s); x.fillStyle = '#f2e6c6'; x.beginPath(); x.arc(s / 2, s / 2, s / 2, 0, TAU); x.fill(); x.fillStyle = '#2a160a'; x.font = `700 ${s * .13}px Georgia`; x.textAlign = 'center'; x.textBaseline = 'middle'; 'XII I II III IIII V VI VII VIII IX X XI'.split(' ').forEach((n, i) => { const a = i * PI / 6 - PI / 2; x.fillText(n, s / 2 + Math.cos(a) * s * .39, s / 2 + Math.sin(a) * s * .39); }); x.lineWidth = s * .035; x.lineCap = 'round'; for (const [a, l] of [[-PI / 2, .3], [-PI / 2 - .06, .2]]) { x.beginPath(); x.moveTo(s / 2, s / 2); x.lineTo(s / 2 + Math.cos(a) * s * l, s / 2 + Math.sin(a) * s * l); x.stroke(); } } });
  shp('wood', WOODD, G_.cyl(.025, .03, 1.7, 8), -1.72, .85, 4.5); for (let i = 0; i < 3; i++) shp('wood', WOODD, G_.cyl(.02, .02, .34, 6), -1.72, .07, 4.5, { rz: PI / 2, ry: i * PI / 3 }); shp('tartan', '#ffffff', G_.lathe([[.02, .5], [.13, .42], [.17, .05], [.2, -.4], [.16, -.42]], 12), -1.68, 1.1, 4.5, { sz: .7 }); shp('knit', '#6d7f52', G_.lathe([[0, .1], [.13, .08], [.16, 0], [.1, -.02]], 16), -1.72, 1.7, 4.5); block(-1.92, -1.52, 4.3, 4.7, 1.7);
  shp('wood', '#3a2010', G_.cyl(.006, .006, .35, 6), -.6, 2.53, 2.6); lampShade(-.6, 2.28, 2.6, '#f0b04a', .22);
  picture(-1.92, 1.6, 1.15, .5, .62, 'e', portrait(1)); picture(-1.92, 1.62, -1.2, .4, .5, 'e', portrait(2));
  lampShade(-1.3, 1.95, -4.6, '#d9701f', .001);

  // ---- telly room ----
  bx('wood', WOODD, .5, .42, 1.3, -7.1, .29, 2.5); legs4(WOODD, -7.1, 2.5, .36, 1.1, .1); const tvd = mover('drop', 1.4, [-6.85, .1, 2.18], () => { bx('wood', '#c98a50', .03, .34, .56, -6.84, .29, 2.18); knob(-6.81, .42, 2.18); }); bx('wood', '#c98a50', .03, .34, .56, -6.84, .29, 2.82); block(-7.4, -6.84, 1.85, 3.15, .52); spot('telly', 'telly stand', -6.9, .3, 2.5, tvd);
  bx('wood', '#5a3018', .46, .62, .82, -7.12, .83, 2.5, { r: .04 }); shp('plain', '#141414', G_.ball(.5, 20), -6.98, .86, 2.4, { sx: .16, sy: .48, sz: .56 }); for (const k of [0, 1, 2]) shp('plain', '#d9b45a', G_.cyl(.028, .028, .03, 10), -6.88, 1.0 - k * .1, 2.82, { rz: PI / 2 }); for (const s of [-1, 1]) shp('plain', '#c8c8c8', G_.cyl(.006, .006, .5, 5), -7.12, 1.36, 2.5 + s * .13, { rx: s * .55, m: { metal: .7, rough: .3 } });
  block(-7.4, -6.9, 2.05, 2.95, 1.15);
  const chair = (x, z, ry, c, tex) => { const g = (w, h, d, a, y, b, r, tx = tex, cc = c) => { const X = x + a * Math.cos(ry) + b * Math.sin(ry), Z = z - a * Math.sin(ry) + b * Math.cos(ry); bx(tx, cc, w, h, d, X, y, Z, { ry, r }); }; g(.86, .3, .8, 0, .24, 0, .08); g(.56, .16, .66, 0, .46, .06, .07, tex, '#ffffff'); g(.8, .78, .22, 0, .78, -.34, .1); g(.17, .36, .78, -.38, .5, 0, .08); g(.17, .36, .78, .38, .5, 0, .08); };
  chair(-4.75, 2.45, -PI / 2, '#ffffff', 'tartan'); block(-5.2, -4.3, 2.0, 2.9, 1.1);
  shp('wood', WOODM, G_.cyl(.24, .24, .03, 20), -4.7, .5, 1.62); shp('wood', WOODM, G_.cyl(.03, .05, .5, 8), -4.7, .25, 1.62); shp('plain', '#e8dcc0', G_.cyl(.05, .04, .1, 14), -4.62, .57, 1.65); bx('plain', '#222', .05, .02, .16, -4.8, .53, 1.6, { ry: .5 }); block(-4.92, -4.48, 1.4, 1.84, .55);
  // sofa under the window
  bx('knit', '#b5622a', 2.1, .3, .84, -4.7, .26, 4.42, { r: .08 }); for (const a of [-.48, .48]) bx('knit', '#d07a34', .9, .17, .68, -4.7 + a, .49, 4.34, { r: .07 }); bx('knit', '#b5622a', 2.1, .55, .24, -4.7, .68, 4.76, { r: .1 }); for (const a of [-1, 1]) bx('knit', '#b5622a', .22, .44, .84, -4.7 + a * 1.0, .46, 4.42, { r: .09 }); bx('tartan', '#ffffff', .4, .38, .13, -5.35, .74, 4.5, { rx: -.3, rz: .2, r: .06 });
  const cush = mover('drop', -.9, [-4.22, .5, 4.6], () => bx('knit', '#f0b04a', .42, .38, .13, -4.05, .74, 4.5, { rx: -.3, rz: -.2, r: .06 })); block(-5.8, -3.6, 4.02, 4.92, .95); spot('telly', 'sofa', -4.7, .55, 4.3, cush);
  const side = drawers(-3.3, .36, 1.5, .42, .86, 3, 's'); spot('telly', 'sideboard', -3.3, .6, .4, side); for (const [a, h, c] of [[-.5, .2, '#2f7a74'], [-.3, .13, '#d9a441'], [.45, .24, '#8c2f16']]) shp('plain', c, G_.lathe([[0, 0], [.05, 0], [.07, h * .4], [.03, h * .8], [.045, h]]), -3.3 + a, .88, .36, { m: { rough: .3 } });
  shp('wood', WOODD, G_.cyl(.02, .02, 1.5, 8), -6.95, .75, 4.45); shp('wood', WOODD, G_.cyl(.16, .19, .04, 18), -6.95, .02, 4.45); lampShade(-6.95, 1.56, 4.45, '#f28c2a', .26); block(-7.15, -6.75, 4.25, 4.65, 1.6);
  picture(-3.3, 1.75, .08, .74, .56, 's', highlandCow); picture(-2.08, 1.65, 4.1, .44, .56, 'w', portrait(3));

  // ---- kitchen ----
  const run = (x0, x1) => { const w = x1 - x0, x = (x0 + x1) / 2; bx('plain', '#5f7a52', w, .78, .56, x, .5, -4.62, { r: .01 }); bx('wood', '#cf9f66', w + .02, .05, .64, x, .915, -4.59); bx('plain', '#33402c', w, .11, .5, x, .055, -4.62, { r: .004 }); };
  run(-7.4, -4.55); run(-3.92, -3.5);
  for (const [i, x] of [-7.05, -6.45, -5.0].entries()) { const door = () => { bx('plain', '#7d9a6c', .54, .7, .03, x, .5, -4.33); knob(x + .2, .72, -4.3); }; if (i === 1) { const m = mover('turn', -1.5, [x - .27, .5, -4.33], door); spot('kitchen', 'kitchen cupboard', x, .55, -4.4, m); } else door(); }
  const kd = mover('slide', [0, 0, .25], [-5.7, .78, -4.6], () => { bx('plain', '#7d9a6c', .54, .2, .03, -5.72, .76, -4.33); knob(-5.72, .76, -4.3); bx('wood', WOODL, .46, .12, .44, -5.72, .76, -4.58); }); bx('plain', '#7d9a6c', .54, .46, .03, -5.72, .38, -4.33); spot('kitchen', 'cutlery drawer', -5.72, .78, -4.4, kd);
  bx('plain', '#b9c0c2', .62, .02, .42, -5.3, .945, -4.6, { m: { metal: .7, rough: .3 } }); bx('plain', '#5a6062', .5, .03, .32, -5.3, .942, -4.6); shp('plain', '#c8c8c8', G_.tube([[0, 0, 0], [0, .25, 0], [0, .3, .1], [0, .22, .16]], .014), -5.3, .94, -4.82, { m: { metal: .8, rough: .25 } });
  bx('plain', '#efe9da', .6, .88, .58, -4.235, .45, -4.6, { r: .02, m: { rough: .35 } }); bx('plain', '#222', .56, .015, .5, -4.235, .9, -4.6); for (const [a, b] of [[-.14, -.12], [.14, -.12], [-.14, .12], [.14, .12]]) shp('plain', '#5a2010', G_.torus(.07, .012), -4.235 + a, .915, -4.6 + b, { rx: PI / 2 }); for (let i = 0; i < 4; i++) shp('plain', '#333', G_.cyl(.022, .022, .03, 10), -4.42 + i * .12, .8, -4.3, { rx: PI / 2 });
  const oven = mover('drop', 1.4, [-4.235, .16, -4.3], () => { bx('plain', '#dcd4c0', .54, .52, .035, -4.235, .42, -4.295); bx('plain', '#1a1410', .38, .28, .02, -4.235, .42, -4.275); shp('plain', '#888', G_.cyl(.012, .012, .42, 8), -4.235, .64, -4.25, { rz: PI / 2 }); }); oven.axis = 'x'; spot('kitchen', 'oven', -4.235, .5, -4.4, oven);
  shp('plain', '#b3202a', G_.lathe([[0, 0], [.1, 0], [.12, .05], [.07, .14], [.02, .17]]), -4.1, .92, -4.7, { m: { rough: .3 } }); shp('plain', '#e8dcc0', G_.cyl(.06, .05, .14, 14), -6.7, 1.01, -4.65); bx('wood', WOODL, .42, .24, .28, -7.1, 1.06, -4.66, { r: .06 });
  block(-7.42, -3.5, -4.92, -4.3, .95);
  bx('plain', '#8fc4c0', .68, .52, .62, -2.68, 1.48, -4.58, { r: .05, m: { rough: .35 } }); for (const s of [-1, 1]) bx('plain', '#8fc4c0', .05, 1.2, .62, -2.68 + s * .315, .64, -4.58, { r: .015, m: { rough: .35 } }); bx('plain', '#8fc4c0', .68, .11, .62, -2.68, .075, -4.58, { r: .02, m: { rough: .35 } }); bx('plain', '#8fc4c0', .66, 1.2, .04, -2.68, .64, -4.87); const fr = mover('turn', -1.6, [-3.01, 1, -4.27], () => { bx('plain', '#8fc4c0', .66, 1.1, .07, -2.68, .66, -4.24, { r: .03, m: { rough: .35 } }); bx('plain', '#dfe5e5', .03, .4, .04, -2.42, 1.0, -4.18, { m: { metal: .7, rough: .3 } }); }); bx('plain', '#8fc4c0', .66, .46, .07, -2.68, 1.47, -4.24, { r: .03, m: { rough: .35 } }); bx('plain', '#dfe5e5', .03, .2, .04, -2.42, 1.4, -4.18, { m: { metal: .7, rough: .3 } }); block(-3.03, -2.33, -4.92, -4.24, 1.75, true);
  spot('kitchen', 'fridge', -2.68, 1.1, -4.3, fr, { fridge: true });
  shp('wood', WOODL, G_.cyl(.62, .62, .045, 30), -4.7, .76, -2.2); shp('wood', WOODL, G_.cyl(.05, .07, .74, 10), -4.7, .38, -2.2); shp('wood', WOODL, G_.cyl(.3, .34, .05, 18), -4.7, .03, -2.2); block(-5.2, -4.2, -2.7, -1.7, .78); shp('tartan', '#ffffff', G_.cyl(.2, .2, .012, 22), -4.7, .79, -2.2); shp('plain', '#7a3a1c', G_.lathe([[0, 0], [.07, 0], [.1, .06], [.08, .13], [.05, .15]]), -4.7, .8, -2.2, { m: { rough: .3 } }); shp('plain', '#e8dcc0', G_.cyl(.045, .035, .08, 14), -4.42, .82, -2.05);
  const stool = (x, z, r) => { shp('wood', WOODD, G_.cyl(.18, .18, .04, 18), x, .45, z); for (let i = 0; i < 4; i++) shp('wood', WOODD, G_.cyl(.016, .02, .45, 6), x + Math.cos(i * PI / 2 + r) * .13, .22, z + Math.sin(i * PI / 2 + r) * .13); block(x - .16, x + .16, z - .16, z + .16, .47); }; stool(-5.45, -1.95, .3); stool(-3.95, -2.5, .8);
  shp('wood', '#3a2010', G_.cyl(.006, .006, .3, 6), -4.7, 2.55, -2.2); lampShade(-4.7, 2.3, -2.2, '#5f7a52', .26);
  // laundry chute and basket
  bx('plain', '#b9b29e', .56, 1.0, .6, -7.14, 2.2, -1.15, { r: .02, m: { metal: .3, rough: .5 } }); bx('plain', '#26221c', .44, .02, .48, -7.14, 1.7, -1.15); shp('knit', '#c79a5c', G_.lathe([[.0, 0], [.27, 0], [.34, .5], [.37, .52], [.35, .55], [.3, .5], [.25, .1], [0, .08]], 18), -7.05, 0, -1.15); shp('tartan', '#fff', G_.ball(.26), -7.05, .38, -1.15, { sy: .5 }); shp('pyjama', '#fff', G_.ball(.17), -6.95, .46, -1.02, { sy: .6 }); block(-7.42, -6.72, -1.5, -.8, .5);
  picture(-3.2, 1.6, -.08, .5, .5, 'n', (x, s) => { x.fillStyle = '#f2e6c6'; x.fillRect(0, 0, s, s); x.fillStyle = '#8c2f16'; x.font = `700 ${s * .15}px Georgia`; x.textAlign = 'center'; ['NAE', 'RUNNIN', 'IN MA', 'HOOSE'].forEach((t, i) => x.fillText(t, s / 2, s * (.27 + i * .19))); });

  // ---- dining room, with the back door at the far end ----
  for (const z of [-5, -10]) bx('wood', '#8a5a2a', 1.06, .03, .24, .1, .012, z); bx('plain', '#e6dcc2', 2.5, .012, 3.0, .15, .007, -7.5); bx('plain', '#33496e', 2.3, .014, 2.8, .15, .009, -7.5); bx('plain', '#b3202a', 2.06, .016, 2.56, .15, .01, -7.5); bx('plain', '#33496e', 2.0, .018, 2.5, .15, .011, -7.5);
  bx('wood', '#7a3d1c', .95, .05, 1.9, .15, .75, -7.5, { r: .022 }); bx('wood', '#5a2a14', .8, .1, 1.74, .15, .68, -7.5); legs4('#5a2a14', .15, -7.5, .76, 1.7, .68, .045); bx('tartan', '#ffffff', .34, .008, 1.94, .15, .779, -7.5, { r: .003, t: .8 }); block(-.52, .82, -8.45, -6.55, .78);
  for (const s of [-1, 1]) for (const z of [-7.98, -7.02]) { const X = .15 + s * .47; bx('wood', '#6b3517', .4, .04, .42, X, .46, z, { r: .015 }); bx('knit', '#b3202a', .34, .03, .36, X, .492, z, { r: .014 }); legs4('#5a2a14', X, z, .34, .36, .45, .02); for (const a of [-1, 1]) bx('wood', '#5a2a14', .035, .56, .035, X + s * .18, .73, z + a * .18, { r: .01 }); for (const y of [.68, .82, .97]) bx('wood', '#6b3517', .022, .07, .36, X + s * .18, y, z, { r: .01 });
    const px = .15 + s * .33; shp('plain', '#f6f1e4', G_.cyl(.115, .085, .014, 24), px, .784, z, { m: { rough: .25 } }); shp('plain', '#34568f', G_.torus(.1, .005, 24), px, .792, z, { rx: PI / 2 }); for (const a of [-1, 1]) bx('plain', '#c4ccd0', .15, .004, .014, px, .779, z + a * .15, { r: .001, m: { metal: .7, rough: .3 } }); shp('plain', '#cfe0e4', G_.lathe([[0, 0], [.03, 0], [.006, .01], [.006, .06], [.03, .085], [.034, .14]], 14), px - s * .12, .779, z - .19, { m: { rough: .1 } }); }
  shp('plain', '#dfe5e5', G_.lathe([[0, 0], [.16, 0], [.21, .022], [.2, .026], [0, .012]], 26), .15, .784, -7.5, { sz: 1.35, m: { metal: .6, rough: .25 } }); shp('plain', '#7a4a2a', G_.ball(.1, 18), .15, .86, -7.5, { sz: 1.5, sy: .82 }); for (const s of [-1, 1]) shp('plain', '#6a3d20', G_.ball(.022, 9), .15, .865, -7.5 + s * .155); bx('plain', '#dfe5e5', .006, .15, .03, .15, .98, -7.46, { r: .002, m: { metal: .8, rough: .2 } }); bx('plain', '#1c1512', .024, .1, .036, .15, 1.09, -7.46, { r: .008 });      // the haggis, with a knife in it
  for (const z of [-8.16, -6.84]) { shp('plain', '#d9b45a', G_.lathe([[0, 0], [.055, 0], [.05, .014], [.012, .03], [.012, .13], [.026, .14], [.022, .16]], 18), .15, .784, z, { m: { metal: .7, rough: .3 } }); shp('plain', '#f4efdf', G_.cyl(.012, .013, .13, 10), .15, 1.0, z); }
  const dres = drawers(-1.71, -7.5, .4, 1.3, .88, 2, 'e', '#6b3517', .1, '#5a2a14'); spot('dining', 'dresser', -1.6, .62, -7.5, dres); bx('wood', '#5a2a14', .015, 1.02, 1.28, -1.905, 1.4, -7.5); for (const s of [-1, 1]) bx('wood', '#6b3517', .2, 1.02, .035, -1.81, 1.4, -7.5 + s * .63); for (const y of [1.2, 1.55, 1.9]) bx('wood', '#6b3517', .22, .03, 1.3, -1.8, y, -7.5); block(-1.92, -1.7, -8.15, -6.85, 1.92, false, .9);
  for (const [y, n, R] of [[1.215, 4, .125], [1.565, 5, .1]]) for (let i = 0; i < n; i++) { const z = -7.5 + (i - (n - 1) / 2) * (1.16 / n); shp('plain', i % 2 ? '#34568f' : '#f6f1e4', G_.cyl(R, R * .8, .016, 22), -1.85, y + R, z, { rz: PI / 2 - .16, m: { rough: .25 } }); shp('plain', i % 2 ? '#f6f1e4' : '#34568f', G_.torus(R * .72, .005, 22), -1.835, y + R, z, { ry: PI / 2, rx: 0, rz: 0 }); } for (const [z, c] of [[-7.95, '#b3202a'], [-7.62, '#e9e0c8'], [-7.1, '#2f7a74']]) shp('plain', c, G_.lathe([[0, 0], [.05, 0], [.065, .06], [.04, .12], [.045, .15]], 16), -1.7, .91, z, { m: { rough: .3 } });
  const gram = drawers(1.66, -9.38, .44, .52, .78, 2, 'w', '#5a2a14', .1, '#3a1a0c'); spot('dining', 'gramophone cabinet', 1.52, .55, -9.38, gram); bx('wood', '#8a4a20', .36, .13, .4, 1.67, .865, -9.38); shp('plain', '#141414', G_.cyl(.15, .15, .008, 28), 1.66, .936, -9.38, { m: { rough: .25 } }); shp('plain', '#b3202a', G_.cyl(.045, .045, .01, 18), 1.66, .938, -9.38); shp('plain', '#d9b45a', G_.tube([[1.76, .93, -9.52], [1.78, 1.12, -9.54], [1.72, 1.2, -9.48]], .014, 10), 0, 0, 0, { m: { metal: .7, rough: .3 } }); shp('plain', '#d9b45a', G_.lathe([[.014, 0], [.022, .1], [.05, .2], [.11, .28], [.19, .32]], 22), 1.72, 1.19, -9.48, { rx: .55, rz: .75, m: { metal: .6, rough: .3, two: 1 } });
  bx('wood', '#5a2a14', .03, .46, .34, 1.9, 1.66, -7.5, { r: .012 }); shp('knit', '#8a5a34', G_.cyl(.085, .13, .3, 14), 1.78, 1.68, -7.5, { rz: 1.05 }); shp('knit', '#9a683c', G_.ball(.1, 14), 1.62, 1.8, -7.5, { sx: 1.25, sy: .9, sz: .85 }); shp('knit', '#7a4e2c', G_.cone(.062, .2, 12), 1.5, 1.755, -7.5, { rz: 1.85 }); shp('plain', '#120c08', G_.ball(.026, 9), 1.41, 1.73, -7.5); for (const s of [-1, 1]) { shp('plain', '#0c0805', G_.ball(.014, 8), 1.55, 1.835, -7.5 + s * .072); shp('knit', '#9a683c', G_.ball(.045, 8), 1.7, 1.86, -7.5 + s * .13, { sy: .5, sx: .6, sz: 1.5 }); const at = (x, y, z) => [1.66 + x, 1.88 + y, -7.5 + s * z]; shp('plain', '#d8c8a4', G_.tube([at(0, 0, .04), at(.02, .14, .12), at(0, .26, .24), at(-.06, .42, .27)], .013, 12), 0, 0, 0); shp('plain', '#d8c8a4', G_.tube([at(.02, .13, .115), at(-.06, .2, .1), at(-.1, .28, .1)], .009, 8), 0, 0, 0); shp('plain', '#d8c8a4', G_.tube([at(0, .25, .23), at(.0, .3, .34), at(-.03, .38, .38)], .009, 8), 0, 0, 0); }      // a stag, not pleased
  shp('wood', '#3a2010', G_.cyl(.006, .006, .62, 6), .15, 2.4, -7.5); lampShade(.15, 1.95, -7.5, '#e8a94a', .25); picture(-1.92, 1.62, -5.85, .5, .6, 'e', portrait(2)); picture(1.92, 1.62, -5.95, .7, .52, 'w', highlandCow); picture(-1.92, 1.6, -9.2, .46, .58, 'e', portrait(5));

  // ---- garage ----
  car(5.0, .7);
  const wb = drawers(4.9, -4.55, 2.5, .62, .9, 2, 's', '#8a6a48', .3, '#6d5236'); spot('garage', 'workbench drawer', 4.9, .7, -4.5, wb); bx('plain', '#8d3a2a', .22, .16, .16, 5.7, .99, -4.55, { m: { metal: .4, rough: .5 } }); bx('wood', '#cfa875', 2.4, .9, .03, 4.9, 1.6, -4.89); for (const [a, l] of [[-.9, .3], [-.6, .42], [-.25, .26], [.1, .36], [.5, .3], [.85, .4]]) { bx('plain', '#c0392b', .05, .14, .03, 4.9 + a, 1.85, -4.85); bx('plain', '#aab0b2', .035, l, .02, 4.9 + a, 1.78 - l / 2, -4.85, { m: { metal: .8, rough: .35 } }); }
  bx('plain', '#e9ecea', .66, .8, 1.3, 7.06, .42, -2.7, { r: .04, m: { rough: .35 } }); const fz = mover('drop', 1.0, [7.38, .84, -2.7], () => { bx('plain', '#f4f6f4', .7, .09, 1.34, 7.05, .87, -2.7, { r: .03, m: { rough: .35 } }); }); block(6.72, 7.42, -3.36, -2.04, .92); spot('garage', 'chest freezer', 6.95, .85, -2.7, fz);
  for (let i = 0; i < 3; i++) shp('plain', '#24221f', G_.torus(.24, .11, 22), 2.62, .12 + i * .2, -4.4, { rx: PI / 2 }); block(2.3, 2.95, -4.75, -4.05, .72);
  bx('wood', '#8a6a48', .36, 1.9, .05, 2.3, .95, -2.7); bx('wood', '#8a6a48', .36, 1.9, .05, 2.3, .95, -.9); for (let i = 0; i < 4; i++) bx('wood', '#a58058', .38, .035, 1.85, 2.3, .15 + i * .55, -1.8); const rr = seeded(8); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const h = .12 + rr() * .24, c = ['#8c2f16', '#2f5f7a', '#d9a441', '#6d7f52', '#b9b29e'][rr() * 5 | 0], z = -2.45 + j * .42; rr() < .5 ? bx('plain', c, .24, h, .24 + rr() * .1, 2.3, .17 + i * .55 + h / 2, z) : shp('plain', c, G_.cyl(.1, .1, h, 14), 2.3, .17 + i * .55 + h / 2, z, { m: { metal: .4, rough: .5 } }); }
  const pb = mover('lift', .22, [2.32, 1.9, -1.4], () => { bx('plain', '#c79a5c', .34, .26, .44, 2.32, 1.95, -1.4, { r: .008 }); }); block(2.08, 2.5, -2.74, -.86, 1.9); spot('garage', 'cardboard box', 2.35, 1.6, -1.6, pb);
  shp('plain', '#222', G_.cyl(.005, .005, .3, 5), 4.95, 2.55, -2.6); for (const [x, z, s] of [[7.05, 4.4, .5], [6.75, 3.75, .36]]) { bx('plain', '#c79a5c', s, s * .8, s, x, s * .4, z, { ry: .2, r: .008 }); block(x - s / 2, x + s / 2, z - s / 2, z + s / 2, s * .8); }

  labRoom();
  baseY = UP;
  // ---- landing ----
  const lin = drawers(-1.72, .55, .4, 1.1, .78, 3, 'e', '#b98550'); spot('landing', 'linen chest', -1.6, .55, .55, lin); shp('plain', '#c79a5c', G_.lathe([[0, 0], [.07, 0], [.03, .05], [.05, .18], [.02, .26]]), -1.75, .8, .9); lampShade(-1.75, 1.2, .9, '#e8bd52', .17);
  bx('swirl', '#ffffff', 1.1, .014, 7.2, -.65, .008, .2); bx('tartan', '#ffffff', 1.4, .02, .7, .4, .012, -4.35, { t: .7 }); picture(.95, 1.6, -4.92, .7, .5, 's', highlandCow); picture(-1.92, 1.65, -1.2, .46, .6, 'e', portrait(4)); picture(-1.92, 1.62, 4.1, .4, .5, 'e', portrait(1));
  shp('plain', '#8c4a2a', G_.lathe([[0, 0], [.12, 0], [.17, .26], [.15, .27], [0, .24]]), 1.55, 0, 4.5); for (let i = 0; i < 9; i++) { const a = i * 2.4, R = .2 + (i % 3) * .1; shp('plain', i % 2 ? '#3f6a34' : '#588a44', G_.ball(.09, 8), 1.55 + Math.cos(a) * R * .8, .5 + (i % 4) * .15, 4.5 + Math.sin(a) * R * .8, { sy: 1.5, rz: Math.cos(a) * -.7, rx: Math.sin(a) * .7 }); shp('plain', '#3f6a34', G_.tube([[0, .2, 0], [Math.cos(a) * R * .4, .4, Math.sin(a) * R * .4], [Math.cos(a) * R * .8, .5 + (i % 4) * .15, Math.sin(a) * R * .8]], .008, 6), 1.55, 0, 4.5); } block(1.32, 1.8, 4.26, 4.74, .9);

  // ---- grandpa's war room, looking out over the garden ----
  bx('wood', '#8a5a2a', 1.06, .03, .24, -.2, .012, -5); bx('plain', '#c9b98a', 1.7, .012, 2.1, -.1, .007, -7.3); bx('plain', '#4d5a36', 1.56, .014, 1.96, -.1, .009, -7.3); bx('plain', '#b3202a', .1, .016, 1.96, -.1, .01, -7.3); bx('plain', '#c9b98a', .22, .015, 1.96, -.1, .0095, -7.3);
  bx('wood', '#7a5530', 1.32, .05, .58, 0, .76, -9.6); for (const s of [-1, 1]) bx('wood', '#6b4a2a', .28, .72, .52, s * .48, .37, -9.6); const maps = mover('slide', [0, 0, .24], [0, .65, -9.55], () => { bx('wood', '#c98a50', .64, .13, .03, 0, .655, -9.32); for (const s of [-1, 1]) knob(s * .18, .655, -9.29); bx('wood', '#5a3018', .58, .09, .42, 0, .655, -9.55); }); block(-.66, .66, -9.92, -9.3, .79); spot('war', 'map drawer', 0, .66, -9.35, maps);
  bx('plain', '#e6d8b0', .5, .004, .34, .02, .788, -9.52, { ry: .12, r: .001 }); bx('plain', '#7f9a6a', .2, .005, .16, -.04, .789, -9.54, { ry: .5, r: .001 }); for (const [x, z, c] of [[-.08, -9.5, '#c3131a'], [.06, -9.58, '#c3131a'], [.13, -9.46, '#2b5c9e']]) { shp('plain', c, G_.ball(.011, 8), x, .82, z); shp('plain', '#888', G_.cyl(.002, .002, .03, 5), x, .802, z); }
  bx('plain', '#4b5a36', .34, .24, .2, -.44, .905, -9.72, { r: .02, m: { rough: .5 } }); bx('plain', '#1c2014', .14, .15, .01, -.52, .91, -9.615); bx('plain', '#f0dca0', .13, .05, .01, -.36, .96, -9.615); for (const k of [-.04, .04]) shp('plain', '#141414', G_.cyl(.018, .018, .03, 12), -.36 + k, .87, -9.61, { rx: PI / 2 }); shp('plain', '#aaa', G_.cyl(.003, .003, .5, 5), -.58, 1.25, -9.78, { m: { metal: .7, rough: .3 } });
  shp('plain', '#d9b45a', G_.cyl(.07, .08, .02, 18), .42, .795, -9.62, { m: { metal: .7, rough: .3 } }); shp('plain', '#d9b45a', G_.cyl(.008, .008, .22, 8), .42, .9, -9.62, { m: { metal: .7, rough: .3 } }); lampShade(.42, 1.06, -9.62, '#2f7a4a', .13); shp('plain', '#c4ccc4', G_.cyl(.04, .035, .09, 14), .2, .83, -9.72, { m: { metal: .5, rough: .4 } });
  bx('wood', '#5f6a3c', .56, .38, 1.0, -1.61, .2, -7.2, { r: .012 }); for (const z of [-7.55, -6.85]) bx('wood', '#3a2a18', .575, .385, .06, -1.61, .2, z, { r: .006 }); const tk = mover('drop', -1.0, [-1.89, .4, -7.2], () => { bx('wood', '#6b7644', .58, .07, 1.03, -1.61, .425, -7.2, { r: .02 }); for (const z of [-7.55, -6.85]) bx('wood', '#3a2a18', .59, .075, .06, -1.61, .426, z, { r: .006 }); bx('plain', '#d9b45a', .02, .08, .1, -1.315, .4, -7.2, { m: { metal: .7, rough: .3 } }); }); block(-1.91, -1.32, -7.72, -6.68, .47); spot('war', 'army trunk', -1.5, .42, -7.2, tk);
  const stencil = (t, sx) => (x, s) => { x.clearRect(0, 0, s, s); x.fillStyle = '#efe6c8'; x.font = `700 ${s * .6}px Georgia`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(s / 2, s / 2); x.scale(sx, 1.2); x.fillText(t, 0, 0); x.restore(); }; decals.push({ x: -1.322, y: UP + .2, z: -7.2, w: .6, h: .13, ry: PI / 2, draw: stencil('GRANDPA 78', .2) });
  bx('wood', '#6b5a34', .5, .34, .46, -1.64, .18, -8.35, { r: .01 }); for (const y of [.1, .27]) bx('wood', '#54462a', .51, .03, .47, -1.64, y, -8.35, { r: .004 }); decals.push({ x: -1.378, y: UP + .185, z: -8.35, w: .34, h: .11, ry: PI / 2, draw: stencil('TEA BAGS', .27) }); block(-1.91, -1.38, -8.59, -8.11, .36);
  shp('plain', '#2b2f33', G_.cyl(.06, .07, .05, 16), -1.6, .38, -8.35, { m: { metal: .5, rough: .4 } }); shp('plain', '#2b2f33', G_.cyl(.025, .06, .05, 14), -1.6, .6, -8.35, { m: { metal: .5, rough: .4 } }); for (let i = 0; i < 4; i++) shp('plain', '#2b2f33', G_.cyl(.004, .004, .2, 5), -1.6 + Math.cos(i * PI / 2 + .8) * .055, .49, -8.35 + Math.sin(i * PI / 2 + .8) * .055); shp('plain', '#2b2f33', G_.torus(.06, .004, 16, PI), -1.6, .62, -8.35);
  for (const z of [-8.7, -7.1]) for (const s of [-1, 1]) bx('wood', '#8a6a48', .04, .5, .04, 1.52 + s * .1, .22, z, { rz: s * .75, r: .008 }); bx('plain', '#6f7a4a', .72, .05, 1.88, 1.52, .4, -7.9, { r: .02 }); bx('knit', '#8a7a4c', .75, .06, 1.3, 1.52, .435, -7.62, { r: .025 }); bx('plain', '#c3131a', .755, .062, .08, 1.52, .436, -8.16, { r: .02 }); bx('plain', '#efe9da', .5, .1, .3, 1.52, .47, -8.64, { r: .045 }); block(1.14, 1.91, -8.87, -6.93, .5);
  for (const [y, z, a] of [[.13, -9.5, 0], [.39, -9.52, .06]]) { bx('wood', '#56633a', .62, .25, .42, 1.3, y, z, { ry: a, r: .012 }); bx('plain', '#d9b45a', .07, .05, .012, 1.3, y + .04, z + .216, { ry: a }); } shp('knit', '#7d7a4c', G_.lathe([[0, 0], [.17, .01], [.19, .1], [.185, .6], [.13, .72], [.05, .76], [.07, .82], [0, .83]], 18), 1.72, 0, -9.24); shp('plain', '#d8c8a4', G_.torus(.066, .012, 14), 1.72, .755, -9.24, { rx: PI / 2 }); block(.98, 1.91, -9.92, -9.06, .56);      // ammo boxes and a kit bag, so there is no gap by the bed that only you fit in
  shp('wood', WOODD, G_.cyl(.022, .022, 1.5, 8), 1.5, .75, -5.6); shp('wood', WOODD, G_.cyl(.17, .2, .04, 18), 1.5, .02, -5.6); shp('knit', '#6f6d3e', G_.lathe([[.185, -.2], [.19, -.18], [.17, .1], [.19, .36], [.15, .45], [.05, .5]], 18), 1.5, 1.05, -5.6, { sz: .72 }); for (const s of [-1, 1]) { shp('knit', '#6f6d3e', G_.tube([[1.5 + s * .16, 1.44, -5.6], [1.5 + s * .24, 1.2, -5.62], [1.5 + s * .23, .92, -5.66]], .052, 10), 0, 0, 0); bx('plain', '#5c5a32', .09, .07, .02, 1.5 + s * .08, 1.32, -5.735, { r: .006 }); } shp('wood', '#4a2a14', G_.cyl(.182, .182, .045, 20), 1.5, 1.12, -5.6, { sz: .74 }); bx('plain', '#d9b45a', .05, .05, .015, 1.5, 1.12, -5.74, { m: { metal: .8, rough: .3 } }); for (let i = 0; i < 4; i++) shp('plain', '#d9b45a', G_.ball(.01, 6), 1.5, 1.18 + i * .07, -5.735 + (i > 2 ? .012 : 0)); shp('plain', '#4a5232', G_.lathe([[.2, 0], [.165, .012], [.15, .06], [.1, .11], [0, .13]], 22), 1.5, 1.6, -5.6, { m: { rough: .4 } }); block(1.26, 1.74, -5.8, -5.4, 1.75);      // his old uniform. It only looks like somebody
  { const X = .05, Y = 2.16, Z = -7.3, g = '#5f6b45', b = '#4a4a30'; shp('plain', g, G_.lathe([[0, -.34], [.018, -.33], [.045, -.1], [.055, .1], [.045, .24], [.02, .29], [0, .3]], 14), X, Y, Z, { rx: PI / 2 }); bx('plain', b, .92, .014, .15, X, Y - .015, Z + .06, { r: .006 }); for (const s of [-1, 1]) { shp('plain', b, G_.cyl(.075, .075, .014, 16), X + s * .46, Y - .015, Z + .06); for (const [r, c, e] of [[.05, '#2b4d8c', .001], [.032, '#f2ede0', .002], [.016, '#c3131a', .003]]) shp('plain', c, G_.cyl(r, r, .016, 16), X + s * .34, Y - .015 - e, Z + .06); } bx('plain', b, .3, .01, .08, X, Y + .01, Z - .29, { r: .004 }); bx('plain', b, .01, .13, .08, X, Y + .06, Z - .3, { r: .004 }); shp('plain', '#a9c4cc', G_.ball(.032, 12), X, Y + .05, Z + .04, { sz: 1.8, m: { rough: .1 } }); bx('plain', '#1c1c1c', .3, .02, .008, X, Y, Z + .31, { rz: .5, r: .003 }); shp('plain', '#c3131a', G_.cone(.02, .05, 10), X, Y, Z + .32, { rx: PI / 2 }); for (const s of [-1, 1]) shp('plain', '#c8c8c8', G_.cyl(.002, .002, .56, 4), X + s * .16, Y + .27, Z + .05, { rz: s * .35 }); }
  decals.push({ x: 1.912, y: UP + 1.66, z: -7.9, w: 1.25, h: .78, ry: -PI / 2, draw: (x, s) => { x.fillStyle = '#1f5fb0'; x.fillRect(0, 0, s, s); x.strokeStyle = '#f2f0e8'; x.lineWidth = s * .17; x.beginPath(); x.moveTo(-9, -9); x.lineTo(s + 9, s + 9); x.moveTo(s + 9, -9); x.lineTo(-9, s + 9); x.stroke(); x.fillStyle = 'rgba(0,0,0,.09)'; for (let i = 0; i < 5; i++) x.fillRect(s * (.08 + i * .2), 0, s * .05, s); } });
  picture(-1.92, 1.58, -7.2, .95, .86, 'e', (x, s) => { x.fillStyle = '#a9c0c4'; x.fillRect(0, 0, s, s); const land = (c, pts) => { x.fillStyle = c; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a * s, b * s) : x.moveTo(a * s, b * s)); x.closePath(); x.fill(); x.strokeStyle = '#5a4a2a'; x.lineWidth = s * .006; x.stroke(); }; land('#d9c98a', [[.24, .06], [.36, .05], [.34, .14], [.42, .17], [.36, .29], [.41, .4], [.47, .52], [.5, .62], [.45, .7], [.28, .73], [.2, .76], [.29, .66], [.24, .58], [.31, .5], [.27, .4], [.2, .34], [.24, .24], [.17, .18]]); land('#c2b27a', [[.03, .42], [.13, .38], [.16, .5], [.1, .62], [.02, .6]]); land('#b9a56a', [[.36, .84], [.5, .8], [.58, .72], [.7, .7], [.78, .56], [1, .5], [1, 1], [.3, 1]]); x.strokeStyle = '#c3131a'; x.lineWidth = s * .016; for (const [a, b, c, d, e, f] of [[.44, .6, .56, .56, .66, .74], [.4, .3, .6, .24, .8, .54]]) { x.beginPath(); x.moveTo(a * s, b * s); x.quadraticCurveTo(c * s, d * s, e * s, f * s); x.stroke(); x.fillStyle = '#c3131a'; x.beginPath(); x.arc(e * s, f * s, s * .02, 0, TAU); x.fill(); } x.fillStyle = '#5a2a14'; x.font = `700 ${s * .07}px Georgia`; x.fillText('MA HOOSE', s * .44, s * .15); });
  picture(-1.92, 1.56, -5.8, .46, .64, 'e', (x, s) => { x.fillStyle = '#b3202a'; x.fillRect(0, 0, s, s); x.fillStyle = '#f6eed8'; x.textAlign = 'center'; ['KEEP CALM', 'AND', 'DRINK', 'IRN-BRU'].forEach((t, i) => { x.font = `700 ${s * [.15, .09, .19, .19][i]}px Georgia`; x.fillText(t, s / 2, s * [.3, .43, .64, .85][i]); }); });
  picture(1.92, 1.5, -6.42, .5, .36, 'w', (x, s) => { x.fillStyle = '#3a1a1c'; x.fillRect(0, 0, s, s); [['#b3202a', '#e8b83a'], ['#1f4b8f', '#d8dce2'], ['#2f7a3f', '#e8b83a'], ['#6a3a8a', '#c98a50']].forEach(([a, b], i) => { const X = s * (.16 + i * .226); x.fillStyle = a; x.fillRect(X - s * .06, s * .18, s * .12, s * .36); x.fillStyle = '#f2ecd8'; x.fillRect(X - s * .015, s * .18, s * .03, s * .36); x.fillStyle = b; x.beginPath(); x.ellipse(X, s * .68, s * .075, s * .12, 0, 0, TAU); x.fill(); }); });

  // ---- your bedroom ----
  bx('wood', WOODL, 2.0, .26, .95, -6.4, .28, .6); bx('plain', '#f0ead8', 1.92, .2, .88, -6.4, .5, .6, { r: .08 }); bx('stars', '#ffffff', 1.4, .13, .98, -6.08, .57, .6, { r: .06, t: .8 }); bx('plain', '#f7f3e8', .42, .14, .66, -7.08, .66, .6, { r: .06 }); bx('wood', WOODL, .07, .95, 1.0, -7.38, .5, .6); bx('wood', WOODL, .07, .6, 1.0, -5.38, .32, .6); block(-7.42, -5.34, .08, 1.1, .62);
  const bdr = drawers(-7.12, 1.55, .46, .5, .55, 2, 'e', WOODL); shp('plain', '#e4572e', G_.ball(.08), -7.12, .65, 1.55); lampShade(-7.12, .86, 1.55, '#f4d35e', .15);
  const wr = wardrobe(-3.5, .37, 1.3, .56, 1.95, 's', '#b98550'); spot('yours', 'wardrobe', -3.4, 1, .5, wr);
  bx('wood', WOODL, 1.3, .05, .6, -4.4, .74, 4.58); for (const a of [-.6, .6]) bx('wood', WOODL, .05, .72, .56, -4.4 + a, .36, 4.58); const dk = mover('slide', [0, 0, -.24], [-4.1, .62, 4.5], () => { bx('wood', '#c98a50', .5, .16, .03, -4.1, .63, 4.28); knob(-4.1, .63, 4.25); bx('wood', '#5a3018', .44, .1, .4, -4.1, .63, 4.5); }); block(-5.05, -3.75, 4.28, 4.92, .78); spot('yours', 'desk drawer', -4.3, .65, 4.4, dk); bx('plain', '#e4572e', .2, .03, .28, -4.7, .78, 4.55, { ry: .3 }); bx('plain', '#2f7a74', .2, .03, .28, -4.69, .81, 4.55, { ry: -.1 }); shp('plain', '#e4572e', G_.cyl(.02, .06, .3, 8), -4.4, .9, 4.72); shp('plain', '#e4572e', G_.cone(.09, .13), -4.4, 1.1, 4.66, { rx: .5 });
  bx('plain', '#e4572e', .95, .42, .5, -6.75, .23, 4.55, { r: .03 }); for (const [a, c] of [[-.3, '#f4d35e'], [0, '#2b5c9e'], [.3, '#6fb069']]) shp('plain', c, G_.ball(.09), -6.75 + a, .26, 4.29, { sz: .25 }); const tb = mover('drop', 1.0, [-6.75, .45, 4.8], () => bx('plain', '#f4d35e', 1.0, .06, .54, -6.75, .47, 4.55)); tb.axis = 'x'; tb.amount = -1.0; block(-7.25, -6.25, 4.28, 4.82, .5); spot('yours', 'toy box', -6.75, .45, 4.4, tb);
  shp('tartan', '#ffffff', G_.cyl(.95, .95, .014, 36), -4.9, .009, 2.6); shp('plain', '#e4572e', G_.ball(.13), -5.6, .13, 3.3); teddy(-6.0, .63, .85); picture(-7.42, 1.6, 1.4, .5, .5, 'e', (x, s) => { x.fillStyle = '#141b36'; x.fillRect(0, 0, s, s); x.fillStyle = '#f4d35e'; x.beginPath(); x.arc(s * .7, s * .3, s * .16, 0, TAU); x.fill(); x.fillStyle = '#e4572e'; x.beginPath(); x.arc(s * .32, s * .62, s * .2, 0, TAU); x.fill(); x.strokeStyle = '#f7f3e8'; x.lineWidth = s * .025; x.beginPath(); x.ellipse(s * .32, s * .62, s * .32, s * .08, -.3, 0, TAU); x.stroke(); });

  // ---- bathroom ----
  bx('plain', '#7fae94', .82, .56, 1.75, -7.0, .3, -3.5, { r: .14, m: { rough: .25 } }); bx('plain', '#dff0e6', .6, .04, 1.5, -7.0, .575, -3.5, { r: .1, m: { rough: .2 } }); shp('plain', '#f4d35e', G_.ball(.07), -6.95, .64, -3.2); shp('plain', '#f4d35e', G_.ball(.045), -6.95, .73, -3.17); shp('plain', '#e4572e', G_.cone(.018, .04, 8), -6.95, .73, -3.115, { rx: PI / 2 }); block(-7.42, -6.58, -4.4, -2.62, .6); for (const s of [-1, 1]) shp('plain', '#d9b45a', G_.cyl(.025, .025, .1, 8), -7.0 + s * .1, .64, -4.25, { m: { metal: .8, rough: .3 } });
  shp('plain', '#7fae94', G_.lathe([[0, 0], [.14, 0], [.12, .15], [.2, .36], [.21, .4], [0, .4]]), -5.2, 0, -4.5, { sz: 1.2, m: { rough: .25 } }); shp('wood', WOODM, G_.cyl(.21, .21, .03, 24), -5.2, .42, -4.5, { sz: 1.2 }); bx('plain', '#7fae94', .46, .36, .18, -5.2, .66, -4.8, { r: .03, m: { rough: .25 } }); const cis = mover('lift', .16, [-5.2, .86, -4.8], () => bx('plain', '#8fbea4', .5, .05, .22, -5.2, .865, -4.8, { m: { rough: .25 } })); block(-5.45, -4.95, -4.92, -4.22, .85); spot('bath', 'toilet cistern', -5.2, .8, -4.6, cis);
  shp('plain', '#7fae94', G_.cyl(.07, .1, .74, 14), -3.5, .37, -4.7); bx('plain', '#7fae94', .6, .16, .42, -3.5, .8, -4.7, { r: .06, m: { rough: .25 } }); bx('plain', '#dff0e6', .44, .02, .28, -3.5, .885, -4.68, { r: .008 }); block(-3.8, -3.2, -4.92, -4.46, .88); bx('plain', '#e9e2d2', .62, .7, .14, -3.5, 1.62, -4.84); const mir = mover('turn', 1.4, [-3.2, 1.62, -4.76], () => { bx('plain', '#e9e2d2', .62, .7, .02, -3.5, 1.62, -4.755); bx('plain', '#9fb8bd', .54, .62, .01, -3.5, 1.62, -4.742, { m: { metal: .9, rough: .12 } }); }); spot('bath', 'bathroom cabinet', -3.5, 1.4, -4.7, mir); bx('plain', '#fff8e0', .5, .06, .06, -3.5, 2.06, -4.86);
  shp('knit', '#d2a066', G_.cyl(.24, .2, .62, 18), -2.6, .31, -.5); const ham = mover('drop', 1.1, [-2.6, .63, -.28], () => shp('knit', '#a9683a', G_.cyl(.26, .26, .05, 18), -2.6, .65, -.5)); ham.axis = 'x'; ham.amount = -1.1; block(-2.84, -2.36, -.74, -.26, .65); spot('bath', 'laundry hamper', -2.6, .6, -.5, ham); shp('tartan', '#ffffff', G_.cyl(.6, .6, .014, 30), -4.9, .009, -2.6, { sx: 1.2 });
  bx('plain', '#b9b29e', .06, .95, .8, -7.39, .75, -1.15, { m: { metal: .3, rough: .5 } }); const cf = mover('drop', -.9, [-7.36, 1.12, -1.15], () => { bx('plain', '#d9701f', .04, .72, .6, -7.34, .76, -1.15, { m: { rough: .5 } }); shp('plain', '#e8e4d8', G_.cyl(.015, .015, .3, 8), -7.29, .52, -1.15, { rx: PI / 2 }); }); bx('plain', '#14110d', .02, .7, .58, -7.355, .76, -1.15); spot('bath', 'laundry chute', -7.3, .8, -1.15, cf, { chute: true }); decals.push({ x: -7.41, y: UP + 1.42, z: -1.15, w: .7, h: .3, ry: PI / 2, draw: sign('LAUNDRY') });

  // ---- grandpa's bedroom ----
  bx('wood', '#5a2a14', 2.05, .3, 1.8, 6.35, .3, 0); bx('plain', '#efe6d2', 1.95, .22, 1.7, 6.35, .55, 0, { r: .09 }); bx('tartan', '#ffffff', 1.4, .16, 1.86, 6.03, .62, 0, { r: .07 }); for (const s of [-1, 1]) bx('plain', '#f7f0dc', .42, .16, .7, 7.08, .74, s * .42, { r: .07 }); bx('wood', '#5a2a14', .08, 1.35, 1.9, 7.38, .7, 0); for (const [x, z] of [[7.34, .95], [7.34, -.95], [5.36, .95], [5.36, -.95]]) { shp('wood', '#5a2a14', G_.cyl(.04, .05, 2.2, 10), x, 1.1, z); shp('wood', '#8a4a20', G_.ball(.07), x, 2.22, z); } for (const s of [-1, 1]) bx('stripes', '#ffffff', 2.05, .24, .05, 6.35, 2.12, s * .95); bx('stripes', '#ffffff', .05, .24, 1.9, 5.36, 2.12, 0); block(5.3, 7.42, -1.0, 1.0, .75);
  const nd = drawers(7.12, -1.5, .5, .5, .58, 2, 'w', '#5a2a14', .1, '#3a1a0c'); drawers(7.12, 1.5, .5, .5, .58, 2, 'w', '#5a2a14', .1, '#3a1a0c'); for (const s of [-1.5, 1.5]) { shp('plain', '#d9b45a', G_.lathe([[0, 0], [.07, 0], [.03, .06], [.05, .16], [.015, .26]]), 7.12, .6, s, { m: { metal: .6, rough: .35 } }); lampShade(7.12, 1.0, s, '#b3202a', .19); } shp('plain', '#cfe8f0', G_.cyl(.045, .04, .11, 14), 6.98, .66, -1.35, { m: { rough: .1 } }); for (let i = 0; i < 7; i++) bx('plain', '#fffdf0', .012, .016, .012, 6.96 + Math.cos(i * .5) * .025, .665, -1.35 + Math.sin(i * .5) * .025, { r: .003 }); spot('grandpa', 'bedside drawer', 7.0, .5, -1.5, nd);
  const gw = wardrobe(5.0, -4.6, 1.7, .6, 2.2, 's', '#5a2a14'); spot('grandpa', 'grandpa\u2019s wardrobe', 5.2, 1.1, -4.5, gw);
  const gd = drawers(2.35, 1.3, .46, 1.3, .98, 4, 'e', '#5a2a14', .1, '#3a1a0c'); spot('grandpa', 'sock drawer', 2.5, .8, 1.3, gd); for (const [a, h] of [[-.4, .3], [-.1, .4], [.25, .26]]) { shp('plain', '#d9b45a', G_.lathe([[0, 0], [.06, 0], [.02, .05], [.02, h * .5], [.08, h * .75], [.07, h]]), 2.33, 1.0, 1.3 + a, { m: { metal: .8, rough: .3 } }); }
  bx('wood', '#5a2a14', 1.2, .05, .5, 5.0, .74, 4.6); for (const a of [-.5, .5]) bx('wood', '#5a2a14', .3, .7, .46, 5.0 + a * .9, .36, 4.6); block(4.4, 5.6, 4.34, 4.92, .78); shp('plain', '#d9b45a', G_.cyl(.05, .07, .1, 12), 5.4, .82, 4.6); lampShade(5.4, 1.02, 4.6, '#e8bd52', .14); shp('knit', '#c79a5c', G_.ball(.1), 4.75, .86, 4.6); shp('tartan', '#ffffff', G_.lathe([[0, .09], [.1, .06], [.13, 0], [.07, -.01]]), 4.75, .94, 4.6);
  chair(3.0, -2.6, .9, '#6d7f52', 'knit'); block(2.6, 3.4, -3.0, -2.2, 1.1);
  picture(7.42, 1.85, 0, .86, .7, 'w', portrait(5)); picture(2.08, 1.75, -1.0, .5, .62, 'e', portrait(3)); picture(3.0, 1.6, 4.92, .6, .44, 'n', highlandCow);
  roomDoors(); baseY = 0; saloon();
}
function teddy(x, y, z) { const c = '#b57a3e'; shp('knit', c, G_.ball(.12), x, y + .1, z); shp('knit', c, G_.ball(.09), x, y + .27, z); for (const s of [-1, 1]) { shp('knit', c, G_.ball(.035), x + .01, y + .35, z + s * .07); shp('knit', c, G_.ball(.05), x + .11, y + .04, z + s * .07, { sx: 1.4 }); shp('knit', c, G_.ball(.04), x + .06, y + .14, z + s * .12, { sx: 1.3 }); shp('plain', '#111', G_.ball(.012, 8), x + .085, y + .29, z + s * .03); } shp('plain', '#e8c99a', G_.ball(.035), x + .08, y + .25, z); }
function car(x, z) {   // a rusty wee motor under one buzzing bulb
  const c = '#c4a13a', M = { rough: .35, metal: .25 }; bx('plain', c, 1.62, .42, 3.7, x, .5, z, { r: .14, m: M }); bx('plain', c, 1.42, .5, 1.9, x, .93, z + .2, { r: .2, m: M }); bx('plain', '#1b2730', 1.3, .32, 1.94, x, .97, z + .2, { r: .1, m: { rough: .1, metal: .4 } }); bx('plain', '#1b2730', 1.46, .3, 1.5, x, .97, z + .2, { r: .08, m: { rough: .1, metal: .4 } }); bx('plain', c, .1, .36, .08, x - .7, .98, z + .2, { m: M }); bx('plain', c, .1, .36, .08, x + .7, .98, z + .2, { m: M });
  for (const a of [-1, 1]) for (const b of [-1.15, 1.2]) { shp('plain', '#1c1a18', G_.cyl(.3, .3, .2, 22), x + a * .74, .3, z + b, { rz: PI / 2 }); shp('plain', '#b9c0c2', G_.cyl(.17, .17, .21, 16), x + a * .745, .3, z + b, { rz: PI / 2, m: { metal: .8, rough: .3 } }); }
  for (const s of [-1, 1]) for (const a of [-.55, .55]) shp('plain', s > 0 ? '#fff4d0' : '#b3202a', G_.cyl(.11, .11, .05, 18), x + a, .56, z + s * 1.85, { rx: PI / 2, m: { rough: .15 } });
  for (const s of [-1, 1]) bx('plain', '#b9c0c2', 1.6, .1, .1, x, .34, z + s * 1.86, { m: { metal: .8, rough: .3 } }); bx('plain', '#e8e4d8', .5, .12, .02, x, .48, z - 1.86); bx('plain', '#333', .7, .14, .03, x, .54, z + 1.85);
  const m = mover('drop', -.8, [x, .72, z - .9], () => bx('plain', '#b28f2e', 1.3, .05, .9, x, .73, z - 1.35, { r: .02, m: M })); m.axis = 'x'; m.amount = .9; block(x - .84, x + .84, z - 1.9, z + 1.9, .74); block(x - .7, x + .7, z - .75, z + 1.15, 1.2, false, .7); spot('garage', 'car boot', x, .75, z - 1.6, m);
}
const sign = t => (x, s) => { x.fillStyle = '#e8e4d8'; x.fillRect(0, 0, s, s); x.fillStyle = '#5a2a14'; x.font = `700 ${s * .34}px Georgia`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(s / 2, s / 2); x.scale(.5, 1.15); x.fillText(t, 0, 0); x.restore(); };
const portrait = k => Object.assign(painted(k), { him: true }), painted = k => (x, s) => {   // it is always him
  const bg = ['#3b4a3a', '#5a2f28', '#2c4650', '#6a5528', '#402030'][k - 1]; x.fillStyle = bg; x.fillRect(0, 0, s, s); x.save(); x.translate(s / 2, s * .54); const q = s / 100; x.scale(q, q * (k === 5 ? 1.15 : .85));
  x.fillStyle = ['#7a2e2a', '#33506b', '#5e6b3b', '#8d1b22', '#6b2230'][k - 1]; x.beginPath(); x.ellipse(0, 52, 42, 30, 0, 0, TAU); x.fill(); x.fillStyle = '#f0e8d4'; x.beginPath(); x.moveTo(-9, 24); x.lineTo(9, 24); x.lineTo(0, 44); x.fill();
  x.fillStyle = '#d9a184'; x.beginPath(); x.ellipse(0, -2, 21, 27, 0, 0, TAU); x.fill(); for (const a of [-1, 1]) { x.beginPath(); x.ellipse(a * 21, 0, 5, 9, 0, 0, TAU); x.fill(); }
  x.fillStyle = '#ece9e2'; for (const a of [-1, 1]) { x.beginPath(); x.ellipse(a * 20, -13, 7, 10, a * .4, 0, TAU); x.fill(); x.beginPath(); x.ellipse(a * 9, -12, 8, 3.4, a * -.25, 0, TAU); x.fill(); x.beginPath(); x.ellipse(a * 6, 11, 8, 4, a * .3, 0, TAU); x.fill(); }
  x.fillStyle = '#c88467'; x.beginPath(); x.ellipse(0, 4, 5, 8, 0, 0, TAU); x.fill(); x.strokeStyle = '#1c120c'; x.lineWidth = 1.8; for (const a of [-1, 1]) { x.fillStyle = '#e6f0ea'; x.beginPath(); x.arc(a * 9, -4, 6.5, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#111'; x.beginPath(); x.arc(a * 9 + (k - 3) * .9, -4, 2, 0, TAU); x.fill(); } x.beginPath(); x.moveTo(-3, -4); x.lineTo(3, -4); x.stroke(); x.beginPath(); x.arc(0, k === 2 ? 14 : 23, 7, k === 2 ? .3 : PI + .4, k === 2 ? PI - .3 : TAU - .4); x.stroke();
  x.restore(); const g = x.createRadialGradient(s / 2, s / 2, s * .3, s / 2, s / 2, s * .75); g.addColorStop(0, 'rgba(20,10,0,0)'); g.addColorStop(1, 'rgba(20,10,0,.65)'); x.fillStyle = g; x.fillRect(0, 0, s, s);
};
const highlandCow = (x, s) => { const g = x.createLinearGradient(0, 0, 0, s); g.addColorStop(0, '#9fb7bd'); g.addColorStop(.55, '#d9c9a0'); g.addColorStop(.56, '#6d7f42'); g.addColorStop(1, '#4b5a2c'); x.fillStyle = g; x.fillRect(0, 0, s, s); x.fillStyle = '#7a6a8a'; x.beginPath(); x.moveTo(0, s * .56); x.lineTo(s * .3, s * .28); x.lineTo(s * .6, s * .56); x.fill(); x.fillStyle = '#b0642a'; x.beginPath(); x.ellipse(s * .55, s * .62, s * .24, s * .16, 0, 0, TAU); x.fill(); for (const a of [.4, .5, .62, .72]) x.fillRect(s * a, s * .7, s * .05, s * .18); x.beginPath(); x.ellipse(s * .33, s * .52, s * .11, s * .13, 0, 0, TAU); x.fill(); x.strokeStyle = '#efe3c2'; x.lineWidth = s * .03; x.lineCap = 'round'; x.beginPath(); x.moveTo(s * .25, s * .43); x.quadraticCurveTo(s * .12, s * .42, s * .1, s * .3); x.moveTo(s * .41, s * .43); x.quadraticCurveTo(s * .54, s * .42, s * .56, s * .3); x.stroke(); x.fillStyle = '#d08a42'; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(s * (.27 + i * .03), s * .47, s * .015, s * .06, 0, 0, TAU); x.fill(); } };

// ---------- light ----------
// A straight line from a to b: does any box stop it?
function blocked(list, ax, ay, az, bx_, by, bz) {
  const dx = bx_ - ax, dy = by - ay, dz = bz - az;
  for (let i = 0; i < list.length; i++) {
    const o = list[i]; let t0 = 0, t1 = 1, a, b, q;
    if (Math.abs(dx) < 1e-9) { if (ax < o[0] || ax > o[1]) continue; } else { a = (o[0] - ax) / dx; b = (o[1] - ax) / dx; if (a > b) { q = a; a = b; b = q; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 > t1) continue; }
    if (Math.abs(dy) < 1e-9) { if (ay < o[2] || ay > o[3]) continue; } else { a = (o[2] - ay) / dy; b = (o[3] - ay) / dy; if (a > b) { q = a; a = b; b = q; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 > t1) continue; }
    if (Math.abs(dz) < 1e-9) { if (az < o[4] || az > o[5]) continue; } else { a = (o[4] - az) / dz; b = (o[5] - az) / dz; if (a > b) { q = a; a = b; b = q; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 > t1) continue; }
    if (t0 < t1) return true;
  }
  return false;
}
const MOON = (() => { const l = hyp(-.55, .62, .56); return [-.55 / l, .62 / l, .56 / l]; })(), REACH = 7.5;
const jit = [[0, 0, 0], [.11, .05, -.08], [-.09, -.06, .1]];
// Lamp light arriving at a point: r,g,b, moon, telly, buzzing bulb
function lightAt(x, y, z, nx, ny, nz, out, samples = 3, key) {
  if (nx === undefined && isOut(x, y, z)) return skyLight(x, y, z, nx, ny, nz, out, samples, key);
  out[0] = out[1] = out[2] = out[3] = out[4] = out[5] = 0; const any = nx === undefined; let best = 0;
  const sx = any ? x : x + nx * .03, sy = any ? y : y + ny * .03, sz = any ? z : z + nz * .03;
  for (const L of LAMPS) {
    const dx = L.p[0] - x, dy = L.p[1] - y, dz = L.p[2] - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > REACH * REACH) continue; const d = Math.sqrt(d2) + 1e-4;
    let k = any ? .55 : Math.max(0, (dx * nx + dy * ny + dz * nz) / d * .8 + .2); if (L.dir) k *= Math.max(0, -(dx * L.dir[0] + dy * L.dir[1] + dz * L.dir[2]) / d) + .08; if (k <= 0) continue;
    let v = 0; for (let s = 0; s < samples; s++) { const j = jit[s]; if (!blocked(occ, sx, sy, sz, L.p[0] + j[0], L.p[1] + j[1], L.p[2] + j[2])) v++; }
    const fall = (1 - d / REACH) ** 2 * L.i * 1.5 / (.35 + d2 * .55), e = k * fall * (v / samples + .05 * (v ? 1 : 0)); if (e <= 0) continue;
    if (L.tv) out[4] += e; else if (L.buzz) out[5] += e; else { const c = col(L.c); out[0] += c.r * e; out[1] += c.g * e; out[2] += c.b * e; }
    if (key && e > best) { best = e; key.set(dx / d, dy / d, dz / d); }
  }
  // moonlight through the windows: patches on the floor, plus a blue glow
  for (const w of HOLES) {
    if (!w.win) continue; const small = w.w < 1, yy = w.f * UP, a = w.ax === 'x' ? x : z, m = w.ax === 'x' ? MOON[0] : MOON[2], mo = w.ax === 'x' ? MOON[2] : MOON[0], o = w.ax === 'x' ? z : x;
    const t = (w.at - a) / m; if (!small && t > .1 && t < 9) { const h = y + MOON[1] * t - yy, s = o + mo * t; if (h > w.y0 && h < w.y1 && Math.abs(s - w.c) < w.w / 2 && !blocked(occ, sx, sy, sz, x + MOON[0] * (t - .06), y + MOON[1] * (t - .06), z + MOON[2] * (t - .06))) out[3] += .75 * (any ? .5 : Math.max(0, nx * MOON[0] + ny * MOON[1] + nz * MOON[2])); }
    const inn = w.at > 0 ? -.25 : .25, cx = w.ax === 'x' ? w.at + inn : w.c, cz = w.ax === 'x' ? w.c : w.at + inn, cy = yy + (w.y0 + w.y1) / 2, dx = cx - x, dy = cy - y, dz = cz - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > 30) continue; const d = Math.sqrt(d2) + 1e-4;
    const k = any ? .5 : Math.max(0, (dx * nx + dy * ny + dz * nz) / d * .8 + .2); if (k > 0 && !blocked(occ, sx, sy, sz, cx, cy, cz)) out[3] += k * w.w * .2 / (.6 + d2 * .5);
  }
  return out;
}
const furn = [];      // boxes near the floor, for the dark smudge under furniture
function shade(x, y, z, nx, ny, nz) {   // corners and undersides are darker
  const f = y > UP - .15 ? UP : 0, h = y - f; let ao = 1; const dim = (d, k = .42, w = .22) => { if (d >= 0) ao *= 1 - k * Math.exp(-d / w); };
  if (Math.abs(ny) < .5) { dim(h, .45, .16); dim(CEIL - h, .4, .3); }
  const r = ROOMS[roomAt(x, z, y + .02)]; if (Math.abs(nx) < .5) { dim(x - r.x0 - .08); dim(r.x1 - .08 - x); } if (Math.abs(nz) < .5) { dim(z - r.z0 - .08); dim(r.z1 - .08 - z); }
  if (ny > .5 && h < .1) for (const b of furn) if (b[2] < f + .5 && b[2] > f - .1) { const dx = Math.max(b[0] - x, 0, x - b[1]), dz = Math.max(b[4] - z, 0, z - b[5]); if (dx < .5 && dz < .5) dim(hyp(dx, dz), .62, .14); }
  return ao;
}
const bakeOut = (P, N) => bake(P, N, (x, y, z, nx, ny, nz, o) => skyLight(x, y, z, nx, ny, nz, o, z < 5 && y < .1 ? 3 : 1), skyShade);
function bake(P, N, light = lightAt, dark = shade) {
  const n = P.length / 3, a = new Float32Array(n * 3), b = new Float32Array(n * 3), o = [0, 0, 0, 0, 0, 0], memo = new Map();
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
    const key = Math.round(x * 40) + ',' + Math.round(y * 40) + ',' + Math.round(z * 40) + ',' + Math.round(nx * 3) + Math.round(ny * 3) + Math.round(nz * 3); let v = memo.get(key);
    if (!v) { light(x, y, z, nx, ny, nz, o); const s = dark(x, y, z, nx, ny, nz); v = [o[0] * s, o[1] * s, o[2] * s, o[3] * s, o[4] * s, o[5] * s]; memo.set(key, v); }
    a[i * 3] = v[0]; a[i * 3 + 1] = v[1]; a[i * 3 + 2] = v[2]; b[i * 3] = v[3]; b[i * 3 + 1] = v[4]; b[i * 3 + 2] = v[5];
  }
  return [a, b];
}

function* buildHouse(scene) {       // a generator, so the page can show progress
  house = new T.Group(); scene.add(house); shell(); stairs(); furnish(); yard.back = new T.Group(); yard.front = new T.Group(); house.add(yard.back, yard.front); const outside = [...garden().map(b => ({ ...b, to: yard.back })), ...frontYard().map(b => ({ ...b, to: yard.front }))]; labHide();
  for (const o of occ) if (o[3] - o[2] < 2.4) furn.push(o); yield .15;
  const jobs = [...Object.values(batches).map(b => ({ ...b, to: house })), ...outside, ...movers.flatMap(m => m.mine.map(b => ({ ...b, m, out: m.out })))]; let done = 0;
  for (const m of movers) { m.g.position.set(...m.pivot); (m.out ? yard.back : house).add(m.g); }
  for (const j of jobs) {
    const g = j.b.geometry(j.out ? bakeOut : bake); if (j.m) g.translate(-j.m.pivot[0], -j.m.pivot[1], -j.m.pivot[2]);
    const mesh = new T.Mesh(g, houseMat(j.tex, j.o)); mesh.castShadow = mesh.receiveShadow = true; (j.m ? j.m.g : j.to).add(mesh); done++; yield .15 + .8 * done / jobs.length;
  }
  for (const d of decals) {
    const c = document.createElement('canvas'), px = d.px || 256; c.width = c.height = px; d.draw(c.getContext('2d'), px); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    const g = new T.PlaneGeometry(d.w, d.h), l = (isOut(d.x, d.y, d.z) ? skyLight : lightAt)(d.x, d.y, d.z, Math.sin(d.ry), 0, Math.cos(d.ry), [0, 0, 0, 0, 0, 0]), own = ownLight(); own.uAmb.value.setRGB(l[0] + l[3] * .34 + l[5] * .8 + .012, l[1] + l[3] * .5 + l[5] * .6 + .014, l[2] + l[3] * .9 + l[5] * .4 + .022); if (d.glow) own.uAmb.value.setRGB(.35, .42, .6);
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(12).fill(1), 3)); const m = new T.Mesh(g, dynMat({ map: t, transparent: true, roughness: .5 }, own)); m.position.set(d.x, d.y, d.z); m.rotation.y = d.ry; (d.front ? yard.front : isOut(d.x, d.y, d.z) ? yard.back : house).add(m);
  }
  glow(); gardenGlow(scene); saloonGlow(); roomLocks(); labGlow(); buildScissors(scene); yield 1;
}
// Lit lampshades, the telly screen, bulbs and window glass
const lit = { shades: [] };
function glow() {
  const add = (g, c, x, y, z, o = {}) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: col(c), transparent: !!o.a, opacity: o.a || 1, side: o.two ? T.DoubleSide : T.FrontSide, blending: o.add ? T.AdditiveBlending : T.NormalBlending, depthWrite: !o.a, fog: false })); m.position.set(x, y, z); if (o.ry) m.rotation.y = o.ry; if (o.rx) m.rotation.x = o.rx; house.add(m); m.userData.c = m.material.color.clone(); lit.shades.push(m); return m; };
  const shade_ = (x, y, z, r, c) => add(G_.cyl(r * .63, r * 1.01, r * 1.28, 18, true), c, x, y, z, { a: .55, two: 1 });
  shade_(-.6, 2.28, 2.6, .22, '#ffb040'); shade_(-6.95, 1.56, 4.45, .26, '#ff8a2a'); shade_(-4.7, 2.3, -2.2, .26, '#d8e08a'); shade_(-1.75, UP + 1.2, .9, .17, '#ffb850'); shade_(-7.12, UP + .86, 1.55, .15, '#ffd060'); shade_(7.12, UP + 1.0, -1.5, .19, '#ff4a2a'); shade_(7.12, UP + 1.0, 1.5, .19, '#c83018'); shade_(5.4, UP + 1.02, 4.6, .14, '#ffb850'); shade_(.15, 1.95, -7.5, .25, '#ffc060'); shade_(.42, UP + 1.06, -9.62, .13, '#8fe0a0');
  add(G_.ball(.045, 12), '#ffd08a', .15, 1.9, -7.5); add(G_.cyl(.036, .036, .13, 12), '#ffb860', -1.6, UP + .49, -8.35); for (const z of [-8.16, -6.84]) add(G_.lathe([[0, 0], [.009, .012], [0, .045]], 8), '#ffd890', .15, 1.07, z);
  add(G_.box(.5, .055, .055, .02), '#fffbe8', -3.5, UP + 2.06, -4.835); lit.bulb = add(G_.ball(.055, 12), '#ffd9a0', 4.95, 2.36, -2.6); add(G_.ball(.04, 10), '#ffe0a8', -.6, 2.24, 2.6);
  const c = document.createElement('canvas'); c.width = 128; c.height = 96; lit.tvc = c.getContext('2d'); lit.tvt = new T.CanvasTexture(c); lit.tv = new T.Mesh(new T.PlaneGeometry(.56, .42), new T.MeshBasicMaterial({ map: lit.tvt, fog: false })); lit.tv.position.set(-6.885, .87, 2.4); lit.tv.rotation.y = PI / 2; house.add(lit.tv);
  // night outside
  const sc = document.createElement('canvas'); sc.width = sc.height = 256; const x = sc.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256), q = seeded(5); gr.addColorStop(0, '#5b7cc0'); gr.addColorStop(1, '#a9bfe6'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(182, 74, 40, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(182, 74, 27, 0, TAU); x.fill();
  x.strokeStyle = '#0a1020'; x.lineCap = 'round'; const twig = (X, Y, a, L, w) => { if (w < .8) return; const E = X + Math.cos(a) * L, F = Y + Math.sin(a) * L; x.lineWidth = w; x.beginPath(); x.moveTo(X, Y); x.lineTo(E, F); x.stroke(); twig(E, F, a - .2 - q() * .5, L * .78, w * .68); twig(E, F, a + .2 + q() * .5, L * .74, w * .64); }; twig(50, 262, -1.35, 66, 15); x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 1; for (let i = 0; i < 70; i++) { const X = q() * 256, Y = q() * 256; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - 5, Y + 16); x.stroke(); }
  const st = new T.CanvasTexture(sc); st.encoding = T.sRGBEncoding; lit.sky = new T.MeshBasicMaterial({ map: st, fog: false });
  for (const w of HOLES) if (w.win && !w.out) { const y = w.f * UP + (w.y0 + w.y1) / 2, s = Math.sign(w.at), m = new T.Mesh(new T.PlaneGeometry(w.w, w.y1 - w.y0), lit.sky); m.position.set(w.ax === 'x' ? w.at + s * .03 : w.c, y, w.ax === 'x' ? w.c : w.at + s * .03); m.rotation.y = w.ax === 'x' ? -s * PI / 2 : s > 0 ? PI : 0; house.add(m); }
}
let tvT = 0;
function updateHouse(dt, t, flash) {
  const n = U.uNight.value; U.uFlash.value = flash; if (n) lit.sky.color.setRGB(.62 + flash * 2, .045 + flash * .5, .03 + flash * .4); else lit.sky.color.setRGB(.3 + flash * 2, .38 + flash * 2, .6 + flash * 2);
  U.uTv.value = damp(U.uTv.value, .75 + .5 * Math.sin(t * 3.1) * Math.sin(t * 7.7) + .2 * Math.sin(t * 19), 14, dt);
  const b = (Math.sin(t * 1.3) + Math.sin(t * 2.9 + 1) > 1.5 && Math.sin(t * 47) > 0) ? .15 : 1; U.uBuzz.value = b; lit.bulb.material.color.setRGB(b * (n ? .35 : 1), b * (n ? .09 : .75), b * (n ? .05 : .42));
  if ((tvT -= dt) < 0) { tvT = .12; const x = lit.tvc; x.fillStyle = '#0c1a2c'; x.fillRect(0, 0, 128, 96); for (let i = 0; i < 420; i++) { const v = 60 + Math.random() * 195 | 0; x.fillStyle = `rgb(${v * .75 | 0},${v * .9 | 0},${v})`; x.fillRect(Math.random() * 128, Math.random() * 96, 3, 2); } x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(0, (t * 40) % 96, 128, 9); if (n && Math.sin(t * .9) > -.2) { x.fillStyle = 'rgba(0,0,0,.92)'; x.beginPath(); x.ellipse(64, 52, 27, 36, 0, 0, TAU); x.fill(); x.fillRect(22, 18, 84, 7); x.fillRect(42, 4, 44, 16); x.fillStyle = '#ff2412'; for (const s of [-1, 1]) { x.beginPath(); x.arc(64 + s * 11 + Math.random() * 2, 46, 4, 0, TAU); x.fill(); } } lit.tvt.needsUpdate = true; }
  for (const m of movers) {
    if (m.open === m.want && m.set) continue; m.set = true; m.open = Math.abs(m.want - m.open) < .004 ? m.want : damp(m.open, m.want, m.rate || 9, dt); const k = m.open, g = m.g;
    if (m.kind === 'slide') g.position.set(m.pivot[0] + m.amount[0] * k, m.pivot[1], m.pivot[2] + m.amount[2] * k); else if (m.kind === 'lift') { g.position.y = m.pivot[1] + m.amount * k; g.rotation.z = k * .25; } else if (m.kind === 'over') { g.position.y = m.pivot[1] + m.amount * k; g.rotation.x = -PI / 2 * k; } else if (m.kind === 'turn') g.rotation.y = m.amount * k; else if (m.axis === 'x') g.rotation.x = m.amount * k; else g.rotation.z = -m.amount * k;
  }
}

// ---------- moving about: bumping into things, sight, and finding a path ----------
function collide(e, r) {     // push a circle out of every box it touches
  for (let pass = 0; pass < 2; pass++) for (const b of solids) {
    if (b.y1 < e.y + .28 || b.y0 > e.y + 1.6) continue; const cx = clamp(e.x, b.x0, b.x1), cz = clamp(e.z, b.z0, b.z1), dx = e.x - cx, dz = e.z - cz, d2 = dx * dx + dz * dz; if (d2 >= r * r) continue;
    if (d2 > 1e-8) { const d = Math.sqrt(d2), k = (r - d) / d; e.x += dx * k; e.z += dz * k; } else { const l = e.x - b.x0, q = b.x1 - e.x, n = e.z - b.z0, s = b.z1 - e.z, m = Math.min(l, q, n, s); if (m === l) e.x = b.x0 - r; else if (m === q) e.x = b.x1 + r; else if (m === n) e.z = b.z0 - r; else e.z = b.z1 + r; }
  }
}
let sightBoxes, wallBoxes;
// touching: close enough that a sheet on the washing line does not count
function canSee(ax, ay, az, bx_, by, bz, touching) { if (!sightBoxes) { sightBoxes = solids.filter(s => s.see).map(s => [s.x0, s.x1, s.y0, s.y1, s.z0, s.z1]); for (const [a, b, c, d] of FLOORS) sightBoxes.push([a, b, CEIL, UP, c, d]); sightBoxes.push(...den.gates, ...hisRoom.gates, ...lab.gates); wallBoxes = [...sightBoxes]; sightBoxes.push(...veils); } return !blocked(touching ? wallBoxes : sightBoxes, ax, ay, az, bx_, by, bz); }

const NAV = { s: .2, nx: 75, nz: 145, z0: -20, ok: null };       // the garden is at the north end and the lab at the south, downstairs only
function buildNav(r = .33) {
  const { s, nx, nz } = NAV, ok = NAV.ok = new Uint8Array(nx * nz * 2), cost = NAV.cost = new Uint8Array(nx * nz * 2);
  for (let f = 0; f < 2; f++) for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = -7.5 + (i + .5) * s, z = NAV.z0 + (j + .5) * s, y = f * UP; let v = 1;
    if (f && z < -5 && (z < WING.z0 || x < WING.x0 || x > WING.x1) || z > LAB.z0 && (f || x < LAB.x0)) v = 0; else if (inStair(x, z)) v = f === 0 && x > STAIR.x0 + .35 && x < STAIR.x1 - .35 ? 2 : 0;
    else for (const b of solids) { if (b.y1 < y + .28 || b.y0 > y + 1.6) continue; const dx = Math.max(b.x0 - x, 0, x - b.x1), dz = Math.max(b.z0 - z, 0, z - b.z1); if (dx * dx + dz * dz < r * r) { v = 0; break; } }
    ok[f * nx * nz + j * nx + i] = v;
  }
  navCost(ok, cost);
}
function navCost(ok, cost) { const nx = NAV.nx, D = [-1, 1, -nx, nx, -nx - 1, nx + 1, nx - 1, 1 - nx]; for (let k = 0; k < ok.length; k++) if (ok[k] === 1) { let c = 0; for (const d of D) if (!ok[k + d]) c = 1; cost[k] = c; } }      // beside a wall is a little worse
const cellOf = (x, z, f) => f * NAV.nx * NAV.nz + clamp((z - NAV.z0) / NAV.s | 0, 0, NAV.nz - 1) * NAV.nx + clamp((x + 7.5) / NAV.s | 0, 0, NAV.nx - 1);
const cellPos = k => { const n = NAV.nx * NAV.nz, f = k >= n ? 1 : 0, q = k - f * n; return [-7.5 + (q % NAV.nx + .5) * NAV.s, NAV.z0 + ((q / NAV.nx | 0) + .5) * NAV.s, f]; };
function nearCell(x, z, f) {
  let k = cellOf(x, z, f); if (NAV.ok[k]) return k; const [i0, j0] = [(x + 7.5) / NAV.s | 0, (z - NAV.z0) / NAV.s | 0]; let best = -1, bd = 1e9;
  for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const a = i0 + i, b = j0 + j; if (a < 0 || b < 0 || a >= NAV.nx || b >= NAV.nz) continue; const q = f * NAV.nx * NAV.nz + b * NAV.nx + a; if (!NAV.ok[q]) continue; const [X, Z] = cellPos(q), d = (X - x) ** 2 + (Z - z) ** 2 + (canSee(x, f * UP + .5, z, X, f * UP + .5, Z) ? 0 : 50); if (d < bd) { bd = d; best = q; } }
  return best;
}
const gS = new Float32Array(NAV.nx * NAV.nz * 2), fr_ = new Int32Array(NAV.nx * NAV.nz * 2), mark = new Int32Array(NAV.nx * NAV.nz * 2); let stamp = 0;
function findPath(ax, az, af, bx_, bz, bf) {      // A*, on both floors at once
  const { nx, nz, ok, cost } = NAV, n = nx * nz, a = nearCell(ax, az, af), b = nearCell(bx_, bz, bf); if (a < 0 || b < 0) return null; if (a === b) return { pts: [[bx_, bz, bf]], len: hyp(ax - bx_, az - bz) };
  const [tx, tz, tf] = cellPos(b), H = k => { const p = cellPos(k), i = p[2] === 1; return i === (tf === 1) ? hyp(p[0] - tx, p[1] - tz) : 3; }, heap = [], push = (k, f) => { let i = heap.push([f, k]) - 1; while (i) { const p = i - 1 >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return t; };
  stamp++; const shut = new Uint8Array(n * 2); gS[a] = 0; mark[a] = stamp; fr_[a] = -1; push(a, H(a));
  while (heap.length) {
    const k = pop()[1]; if (shut[k]) continue; shut[k] = 1; if (k === b) break; const f = k >= n ? 1 : 0, q = k - f * n, i = q % nx, j = q / nx | 0;
    const go = (m, c) => { if (shut[m] || !ok[m]) return; const g = gS[k] + c * NAV.s + cost[m] * .12; if (mark[m] !== stamp || g < gS[m]) { gS[m] = g; mark[m] = stamp; fr_[m] = k; push(m, g + H(m)); } };
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue; const I = i + di, J = j + dj; if (I < 0 || J < 0 || I >= nx || J >= nz) continue; const m = f * n + J * nx + I; if (!ok[m]) continue; if (di && dj && (!ok[f * n + j * nx + I] || !ok[f * n + J * nx + i])) continue;
      if ((ok[k] === 2) !== (ok[m] === 2) && !(f === 0 && dj && !di && Math.max(j, J) * NAV.s + NAV.z0 > .9)) continue;   // the stairs are entered from the bottom
      go(m, di && dj ? 1.414 : 1);
    }
    const J = Math.round((STAIR.z0 + 5) / NAV.s) + Math.round((-5 - NAV.z0) / NAV.s);   // the top step meets the landing
    if (ok[k] === 2 && (j === J || j === J - 0)) { for (let d = 1; d <= 3; d++) if (ok[n + (J - d) * nx + i]) { go(n + (J - d) * nx + i, d); break; } }
    if (f === 1 && j < J && j >= J - 3 && ok[J * nx + i] === 2) go(J * nx + i, J - j);
  }
  if (mark[b] !== stamp) return null; const c = []; for (let k = b; k !== -1; k = fr_[k]) c.push(k); c.reverse(); const pts = c.map(cellPos); pts.push([bx_, bz, bf]); return { pts, len: gS[b] };
}
function straight(ax, az, bx_, bz, f) {   // can he walk a straight line on this floor?
  const d = hyp(bx_ - ax, bz - az), n = Math.ceil(d / .1); for (let i = 1; i <= n; i++) { const k = NAV.ok[cellOf(lerp(ax, bx_, i / n), lerp(az, bz, i / n), f)]; if (k !== 1) return false; } return true;
}
