'use strict';
// Maths, painted textures, materials, the geometry builder and all the sound.
const T = window.THREE;
if (!T) document.getElementById('load').textContent = 'The 3D library did not load. Check your connection and reload.';

const PI = Math.PI, TAU = PI * 2, hyp = Math.hypot;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
function seeded(s) {
  return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const colCache = {};
const col = h => colCache[h] || (colCache[h] = new T.Color(h).convertSRGBToLinear());

// ---------- painted textures. `m` is how many metres one tile covers ----------
const TEX = {};
function paint(name, m, draw, size = 512) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'); draw(x, size, seeded(name.length * 977 + name.charCodeAt(0) * 31));
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 8;
  TEX[name] = { t, m }; return t;
}
const speckle = (x, s, r, n, a, dark = '0,0,0', light = '255,255,255') => { for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${r() < .5 ? dark : light},${r() * a})`; const w = 1 + r() * 3; x.fillRect(r() * s, r() * s, w, w); } };
const grain = (x, X, Y, W, H, r, a = .16) => {
  x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip();
  for (let i = 0; i < H * .8; i++) { const y = Y + r() * H, k = r() * 6; x.strokeStyle = `rgba(${r() < .7 ? '30,12,0' : '255,225,170'},${r() * a})`; x.lineWidth = .6 + r() * 1.4; x.beginPath(); x.moveTo(X, y); x.bezierCurveTo(X + W * .3, y + k, X + W * .6, y - k, X + W, y + k * .4); x.stroke(); }
  x.restore();
};
const wrap = (s, X, Y, R, f) => { for (const a of [-s, 0, s]) for (const b of [-s, 0, s]) if (X + a > -R && X + a < s + R && Y + b > -R && Y + b < s + R) f(X + a, Y + b); };

function paintAll() {
  paint('plain', 1, (x, s, r) => { x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, s, s); speckle(x, s, r, 2600, .06); }, 256);
  paint('wood', 1.2, (x, s, r) => { x.fillStyle = '#e9d8c4'; x.fillRect(0, 0, s, s); grain(x, 0, 0, s, s, r, .3); for (let i = 0; i < 4; i++) { const X = r() * s, Y = r() * s; for (let k = 5; k--;) { x.strokeStyle = 'rgba(50,20,0,.2)'; x.lineWidth = 1.5; x.beginPath(); x.ellipse(X, Y, 8 + k * 7, 3 + k * 3, 0, 0, TAU); x.stroke(); } } });
  paint('boards', 1.6, (x, s, r) => {
    const n = 8, h = s / n; for (let i = 0; i < n; i++) { const cut = r() * s, L = 24 + r() * 9; for (const [a, b] of [[0, cut], [cut, s]]) { x.fillStyle = `hsl(${24 + r() * 6},${34 + r() * 10}%,${L + r() * 6}%)`; x.fillRect(a, i * h, b - a, h); grain(x, a, i * h, b - a, h, r, .3); } x.fillStyle = 'rgba(0,0,0,.65)'; x.fillRect(0, i * h, s, 2.5); x.fillRect(cut, i * h, 2.5, h); x.fillStyle = 'rgba(0,0,0,.5)'; for (const q of [cut - 9, cut + 9]) { x.beginPath(); x.arc(q, i * h + h * .25, 1.8, 0, TAU); x.arc(q, i * h + h * .75, 1.8, 0, TAU); x.fill(); } }
  });
  paint('ceil', 1.4, (x, s, r) => { x.fillStyle = '#c9bfae'; x.fillRect(0, 0, s, s); speckle(x, s, r, 9000, .13); });
  paint('damask', .7, (x, s) => {      // hall and landing: thistles on teal
    x.fillStyle = '#1d5557'; x.fillRect(0, 0, s, s); x.fillStyle = 'rgba(255,255,255,.035)'; for (let i = 0; i < 8; i += 2) x.fillRect(i * s / 8, 0, s / 8, s);
    const leaf = (k, a, L) => { x.save(); x.scale(k, 1); x.rotate(a); x.beginPath(); x.moveTo(0, 0); for (let i = 1; i <= 4; i++) { x.lineTo(i * L / 4 - L * .1, -L * .17 + i * 2); x.lineTo(i * L / 4 - L * .04, -L * .06); } x.lineTo(L, 0); for (let i = 4; i >= 1; i--) { x.lineTo(i * L / 4 - L * .1, L * .17 - i * 2); x.lineTo(i * L / 4 - L * .17, L * .06); } x.fill(); x.restore(); };
    const m = (X, Y) => { x.save(); x.translate(X, Y); const u = s / 512; x.scale(u, u); x.strokeStyle = '#3f8a72'; x.lineWidth = 7; x.beginPath(); x.moveTo(0, 20); x.quadraticCurveTo(9, 70, 0, 122); x.stroke(); x.fillStyle = '#3f8a72'; for (const k of [1, -1]) { x.save(); x.translate(0, 92); leaf(k, -.75, 92); x.restore(); x.save(); x.translate(0, 60); leaf(k, -1.0, 56); x.restore(); }
      x.fillStyle = '#b0679a'; for (let i = -5; i <= 5; i++) { x.save(); x.translate(0, -12); x.rotate(i * .135); x.beginPath(); x.moveTo(-7, 0); x.lineTo(0, -80 + Math.abs(i) * 3); x.lineTo(7, 0); x.fill(); x.restore(); } x.fillStyle = '#4d9a80'; x.beginPath(); x.ellipse(0, 8, 33, 30, 0, 0, TAU); x.fill(); x.strokeStyle = '#1d5557'; x.lineWidth = 3; for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(i * 13 - 22, -18); x.lineTo(i * 13 + 22, 34); x.moveTo(i * 13 + 22, -18); x.lineTo(i * 13 - 22, 34); x.stroke(); } x.restore(); };
    wrap(s, s * .27, s * .27, s * .28, m); wrap(s, s * .77, s * .77, s * .28, m);
  });
  paint('seventies', .8, (x, s) => {   // telly room: brown and orange rings
    x.fillStyle = '#6b3a1e'; x.fillRect(0, 0, s, s);
    const m = (X, Y) => { [[.235, '#d9701f'], [.18, '#f0b04a'], [.125, '#8c2f16'], [.07, '#f3d9a2']].forEach(([R, c]) => { x.fillStyle = c; x.beginPath(); if (x.roundRect) x.roundRect(X - R * s, Y - R * s, 2 * R * s, 2 * R * s, R * s * .78); else x.arc(X, Y, R * s, 0, TAU); x.fill(); }); };
    [[.25, .25], [.75, .25], [.25, .75], [.75, .75]].forEach(p => m(p[0] * s, p[1] * s));
  });
  paint('walltile', .6, (x, s, r) => { const n = 4, h = s / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i * 3 + j) % 7 === 0 ? '#d98a2b' : `hsl(44,${40 + r() * 8}%,${70 + r() * 7}%)`; x.fillRect(j * h, i * h, h, h); x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(j * h + 4, i * h + 4, h - 8, 6); } x.fillStyle = '#7d7059'; for (let i = 0; i < n; i++) { x.fillRect(0, i * h - 2, s, 4); x.fillRect(i * h - 2, 0, 4, s); } speckle(x, s, r, 1200, .09); });
  paint('block', 1.6, (x, s, r) => { const n = 8, h = s / n; x.fillStyle = '#5a5a55'; x.fillRect(0, 0, s, s); for (let i = 0; i < n; i++) for (let j = -1; j < 4; j++) { const w = s / 4; x.fillStyle = `hsl(48,${5 + r() * 5}%,${46 + r() * 10}%)`; x.fillRect(j * w + (i % 2) * w / 2 + 2, i * h + 2, w - 4, h - 4); } speckle(x, s, r, 9000, .16); });
  paint('stars', 1.1, (x, s, r) => {   // your room: blue with rockets and stars
    x.fillStyle = '#2b5c9e'; x.fillRect(0, 0, s, s);
    const star = (X, Y, R) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - PI / 2, q = i % 2 ? R * .45 : R; x.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.fill(); };
    x.fillStyle = '#f4d35e'; for (const [a, b, q] of [[.12, .2, 17], [.62, .08, 12], [.85, .52, 19], [.36, .7, 13], [.1, .85, 11], [.56, .45, 10]]) star(a * s, b * s, q);
    const rocket = (X, Y, a) => { x.save(); x.translate(X, Y); x.rotate(a); x.fillStyle = '#e4572e'; x.beginPath(); x.moveTo(-26, 26); x.lineTo(-14, -4); x.lineTo(14, -4); x.lineTo(26, 26); x.fill(); x.fillStyle = '#f7f3e8'; x.beginPath(); x.moveTo(0, -52); x.bezierCurveTo(24, -24, 19, 8, 13, 24); x.lineTo(-13, 24); x.bezierCurveTo(-19, 8, -24, -24, 0, -52); x.fill(); x.fillStyle = '#2b5c9e'; x.beginPath(); x.arc(0, -12, 8, 0, TAU); x.fill(); x.fillStyle = '#f4d35e'; x.beginPath(); x.moveTo(-8, 26); x.lineTo(0, 46); x.lineTo(8, 26); x.fill(); x.restore(); };
    rocket(s * .32, s * .32, .5); rocket(s * .74, s * .8, -.4);
  });
  paint('pinktile', .5, (x, s, r) => { const n = 4, h = s / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = `hsl(${352 + r() * 6},${38 + r() * 6}%,${68 + r() * 5}%)`; x.fillRect(j * h, i * h, h, h); x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(j * h + 5, i * h + 5, 7, h - 10); } x.fillStyle = '#8f6a6c'; for (let i = 0; i < n; i++) { x.fillRect(0, i * h - 2, s, 4); x.fillRect(i * h - 2, 0, 4, s); } });
  paint('stripes', .5, (x, s, r) => { // grandpa's room: burgundy stripes
    x.fillStyle = '#64202c'; x.fillRect(0, 0, s, s); x.fillStyle = '#7e2b36'; x.fillRect(0, 0, s * .5, s); x.fillStyle = '#c08a4e'; x.fillRect(s * .5 - 4, 0, 8, s); x.fillRect(0, 0, 4, s); x.fillRect(s - 4, 0, 4, s);
    x.fillStyle = '#c08a4e'; for (const [X, Y] of [[.25, .25], [.25, .75]]) for (let i = 0; i < 4; i++) { x.save(); x.translate(X * s, Y * s); x.rotate(i * PI / 2); x.beginPath(); x.ellipse(0, -20, 8, 20, 0, 0, TAU); x.fill(); x.restore(); } speckle(x, s, r, 1500, .08);
  });
  paint('willow', .8, (x, s, r) => {   // dining room: blue stags on cream
    x.fillStyle = '#e9e0c8'; x.fillRect(0, 0, s, s); x.strokeStyle = x.fillStyle = '#34568f'; x.lineCap = 'round';
    for (const [X, Y] of [[s * .25, s * .25], [s * .75, s * .75]]) wrap(s, X, Y, s * .25, (a, b) => {
      const k = s / 512; x.save(); x.translate(a, b); x.scale(k, k); x.lineWidth = 4; x.beginPath(); x.ellipse(0, 0, 92, 116, 0, 0, TAU); x.stroke(); x.lineWidth = 1.6; x.beginPath(); x.ellipse(0, 0, 80, 104, 0, 0, TAU); x.stroke();
      x.beginPath(); x.ellipse(0, 26, 17, 31, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-26, 92); x.quadraticCurveTo(-16, 40, 0, 40); x.quadraticCurveTo(16, 40, 26, 92); x.fill();
      for (const q of [-1, 1]) { x.beginPath(); x.ellipse(q * 24, 4, 14, 6, q * -.5, 0, TAU); x.fill(); x.lineWidth = 6; x.beginPath(); x.moveTo(q * 7, 0); x.bezierCurveTo(q * 16, -26, q * 58, -22, q * 46, -74); x.stroke(); x.lineWidth = 4.5; for (const [i, j, c, d] of [[24, -22, 18, -50], [44, -32, 62, -46], [49, -52, 34, -70]]) { x.beginPath(); x.moveTo(q * i, j); x.lineTo(q * c, d); x.stroke(); } } x.restore();
    });
    for (const [X, Y] of [[s * .75, s * .25], [s * .25, s * .75]]) for (let i = 0; i < 8; i++) { const a = i * PI / 4; wrap(s, X, Y, s * .16, (p, q) => { x.save(); x.translate(p, q); x.rotate(a); x.beginPath(); x.ellipse(0, -s * .062, s * .013, s * .04, 0, 0, TAU); x.fill(); x.restore(); }); } speckle(x, s, r, 3000, .05); });
  paint('planks', 1.5, (x, s, r) => { const n = 9, w = s / n; for (let i = 0; i < n; i++) { x.fillStyle = `hsl(${72 + r() * 10},${17 + r() * 6}%,${27 + r() * 6}%)`; x.fillRect(i * w, 0, w, s); for (let k = 0; k < 26; k++) { x.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '230,230,180'},${r() * .1})`; x.fillRect(i * w + r() * w, 0, 1 + r() * 2, s); } x.fillStyle = 'rgba(8,10,4,.85)'; x.fillRect(i * w, 0, 3, s); x.fillStyle = 'rgba(255,255,220,.1)'; x.fillRect(i * w + 3, 0, 2, s); for (const y of [.08, .55]) { x.fillStyle = 'rgba(10,10,6,.7)'; x.beginPath(); x.arc(i * w + w / 2, s * y, 3, 0, TAU); x.fill(); } } speckle(x, s, r, 5000, .1); });
  paint('parquet', 1.3, (x, s, r) => { const n = 4, h = s / n, k = 4; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let q = 0; q < k; q++) { x.fillStyle = `hsl(${24 + r() * 7},${40 + r() * 10}%,${30 + r() * 12}%)`; const a = h / k; (i + j) % 2 ? x.fillRect(i * h + 1, j * h + q * a + 1, h - 2, a - 2) : x.fillRect(i * h + q * a + 1, j * h + 1, a - 2, h - 2); } speckle(x, s, r, 9000, .1); });
  paint('swirl', 1.5, (x, s, r) => {   // the carpet every grandpa owns
    x.fillStyle = '#7a2417'; x.fillRect(0, 0, s, s);
    const m = (X, Y, a, q) => { x.save(); x.translate(X, Y); x.rotate(a); x.scale(q, q); for (const [c, w] of [['#2a0f12', 34], ['#d9791f', 24], ['#f0b84e', 9]]) { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i < 40; i++) { const t = i / 39 * 4.4, R = 12 + t * 21; x.lineTo(Math.cos(t * 1.6) * R, Math.sin(t * 1.6) * R); } x.stroke(); } x.restore(); };
    [[.22, .24, 0, 1], [.72, .2, 2, .9], [.48, .55, 4, 1.05], [.08, .72, 1, .85], [.84, .78, 5.4, 1]].forEach(p => wrap(s, p[0] * s, p[1] * s, 130, (X, Y) => m(X, Y, p[2], p[3])));
    speckle(x, s, r, 16000, .2);
  });
  paint('tartan', .9, (x, s, r) => {
    x.fillStyle = '#8d1b22'; x.fillRect(0, 0, s, s); const bar = (p, w, c) => { x.fillStyle = c; x.fillRect(p * s, 0, w * s, s); x.fillRect(0, p * s, s, w * s); };
    bar(.1, .24, 'rgba(18,52,58,.72)'); bar(.6, .24, 'rgba(18,52,58,.72)'); bar(.2, .035, 'rgba(10,20,24,.8)'); bar(.7, .035, 'rgba(10,20,24,.8)'); bar(.465, .018, '#e8bd52'); bar(.965, .018, '#e8dfc8');
    x.globalAlpha = .13; x.strokeStyle = '#000'; for (let i = -s; i < s; i += 5) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + s, s); x.stroke(); } x.globalAlpha = 1; speckle(x, s, r, 5000, .1);
  });
  paint('lino', 1, (x, s, r) => { const h = s / 2; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#d6c9a4' : '#53603f'; x.fillRect(i * h, j * h, h, h); } speckle(x, s, r, 12000, .14); x.fillStyle = 'rgba(0,0,0,.4)'; for (let i = 0; i < 2; i++) { x.fillRect(i * h, 0, 2, s); x.fillRect(0, i * h, s, 2); } });
  paint('bathfloor', .5, (x, s, r) => { const n = 8, h = s / n; x.fillStyle = '#cfd6cf'; x.fillRect(0, 0, s, s); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i % 4 === 0 && j % 4 === 0) ? '#a14a52' : `hsl(110,8%,${74 + r() * 8}%)`; x.fillRect(i * h + 2, j * h + 2, h - 4, h - 4); } });
  paint('concrete', 2.4, (x, s, r) => { x.fillStyle = '#77756e'; x.fillRect(0, 0, s, s); for (let i = 0; i < 40; i++) { const X = r() * s, Y = r() * s, R = 30 + r() * 80; wrap(s, X, Y, R, (a, b) => { const g = x.createRadialGradient(a, b, 0, a, b, R); g.addColorStop(0, `rgba(${r() < .5 ? '40,38,34' : '150,148,140'},.12)`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(a - R, b - R, 2 * R, 2 * R); }); } speckle(x, s, r, 14000, .16); x.strokeStyle = 'rgba(20,18,16,.6)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(40, 0); x.lineTo(90, 120); x.lineTo(70, 210); x.lineTo(150, 330); x.stroke(); });
  paint('bluecarpet', 1, (x, s, r) => { x.fillStyle = '#3d4a6b'; x.fillRect(0, 0, s, s); speckle(x, s, r, 26000, .22); });
  paint('knit', .22, (x, s, r) => { x.fillStyle = '#d8d8d8'; x.fillRect(0, 0, s, s); const n = 8, h = s / n; x.lineWidth = h * .3; x.lineCap = 'round'; for (let i = 0; i < n; i++) for (let j = -1; j <= n; j++) { x.strokeStyle = `rgba(255,255,255,${.65 + r() * .3})`; x.beginPath(); x.moveTo(i * h + h * .1, j * h); x.lineTo(i * h + h * .5, j * h + h * .75); x.lineTo(i * h + h * .9, j * h); x.stroke(); x.strokeStyle = 'rgba(0,0,0,.3)'; x.lineWidth = 3; x.beginPath(); x.moveTo(i * h, 0); x.lineTo(i * h, s); x.stroke(); x.lineWidth = h * .3; } }, 256);
  paint('pyjama', .16, (x, s) => { x.fillStyle = '#d6dfe6'; x.fillRect(0, 0, s, s); x.fillStyle = '#4d6f96'; x.fillRect(s * .1, 0, s * .22, s); x.fillStyle = '#9c3b3b'; x.fillRect(s * .62, 0, s * .06, s); }, 128);
}
function canTexture() {   // orange and blue, like the real thing
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#ff8a1c'); g.addColorStop(1, '#f2590c'); x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  for (const o of [0, 512]) {
    x.save(); x.translate(o + 256, 256); x.rotate(-.16); x.fillStyle = '#12337f'; x.beginPath(); x.moveTo(-236, -78); x.lineTo(236, -104); x.lineTo(222, 104); x.lineTo(-222, 84); x.fill();
    x.font = 'italic 900 108px "Arial Black", Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 16; x.strokeStyle = '#ff7a12'; x.strokeText('IRN-BRU', 0, 0, 300); x.fillStyle = '#fff'; x.fillText('IRN-BRU', 0, 0, 300); x.restore();
    x.fillStyle = '#12337f'; x.fillRect(o, 470, 512, 14);
  }
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
}

// ---------- materials ----------
// Still things carry their lamp light in the mesh (`bake`), so the house can have dozens of lamps.
// Moving things get the same light through uniforms, sampled where they stand.
const U = { uFlash: { value: 0 }, uTv: { value: 1 }, uBuzz: { value: 1 }, uGain: { value: 1 }, uNight: { value: 0 } };
// nightmare: every wall and floor goes grey, mouldy, cracked and streaked
const GRIME = `
float h3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
vec3 rot(vec3 c, vec3 w) {
  vec3 p = w + 40.; float g = dot(c, vec3(.3, .5, .2)); c = mix(vec3(g), c, .34) * vec3(.92, .9, .78);
  float a = n3(p * 1.1) * .6 + n3(p * 3.7) * .28 + n3(p * 13.) * .12, mould = smoothstep(.46, .66, a); c *= 1. - .7 * mould;
  float d = n3(vec3(p.x * 9., p.y * .55, p.z * 9.)), hi = fract(w.y / 3.) ; c = mix(c, vec3(.05, .006, .004), .85 * smoothstep(.66, .78, d) * smoothstep(.12, .75, hi));
  float k = abs(n3(p * 1.9 + n3(p * 5.) * .8) - .5); c *= smoothstep(.0, .016, k) * .85 + .15; return c;
}
`;
const MATS = {};
function houseMat(tex, o = {}) {
  const key = tex + JSON.stringify(o); if (MATS[key]) return MATS[key];
  const m = new T.MeshStandardMaterial({ map: TEX[tex].t, vertexColors: true, roughness: o.rough ?? .85, metalness: o.metal ?? 0, side: o.two ? T.DoubleSide : T.FrontSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = 'attribute vec3 bake; attribute vec3 bake2; varying vec3 vB; varying vec3 vB2; varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = bake; vB2 = bake2; vW = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = GRIME + 'uniform float uFlash, uTv, uBuzz, uGain, uNight; varying vec3 vB; varying vec3 vB2; varying vec3 vW;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>',
      `if (uNight > .5) { diffuseColor.rgb = rot(diffuseColor.rgb, vW);
        totalEmissiveRadiance += diffuseColor.rgb * (dot(vB, vec3(.4,.4,.2)) * uGain * vec3(.36,.125,.062) + vB2.x * vec3(.36,.034,.02) * (1. + uFlash * 7.) + vB2.y * vec3(.1,.16,.2) * uTv + vB2.z * vec3(.42,.16,.07) * uBuzz + vec3(.008,.0062,.0075)); }
      else totalEmissiveRadiance += diffuseColor.rgb * (vB * uGain + vB2.x * vec3(.34,.5,.92) * (1. + uFlash * 7.) + vB2.y * vec3(.45,.68,1.) * uTv + vB2.z * vec3(1.,.72,.4) * uBuzz + vec3(.016,.020,.032));`);
  };
  m.userData.tile = TEX[tex].m; return MATS[key] = m;
}
const DYN = { uAmb: { value: new T.Color(.1, .1, .12) }, uKey: { value: new T.Color(0, 0, 0) }, uKeyDir: { value: new T.Vector3(0, 1, 0) } };
function dynMat(o = {}, own) {
  const u = own || DYN, m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, ...o });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.uniforms.uNight = U.uNight; s.fragmentShader = 'uniform vec3 uAmb, uKey, uKeyDir; uniform float uNight;\n' + s.fragmentShader.replace('#include <lights_fragment_begin>',
      `#include <lights_fragment_begin>
      { vec3 L = normalize((viewMatrix * vec4(uKeyDir, 0.)).xyz); float up = dot(normal, normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz));
      totalEmissiveRadiance += diffuseColor.rgb * (uAmb * (.75 + .25 * up) + uKey * max(0., dot(normal, L) * .8 + .2)) * mix(vec3(1.), vec3(.16,.09,.07), uNight); }`);
  };
  return m;
}
const ownLight = () => ({ uAmb: { value: new T.Color(.1, .1, .12) }, uKey: { value: new T.Color(0, 0, 0) }, uKeyDir: { value: new T.Vector3(0, 1, 0) } });

// ---------- shapes ----------
function rboxGeo(w, h, d, r = .02) {     // a box with soft edges
  r = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
  const g = new T.BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, S = [w, h, d], v = [0, 0, 0], q = [0, 0, 0];
  for (let i = 0; i < p.count; i++) {
    let l = 0; for (let a = 0; a < 3; a++) { const c = p.array[i * 3 + a], H = S[a] / 2; v[a] = Math.abs(c) > .4 ? Math.sign(c) * H : Math.sign(c) * (H - r); q[a] = clamp(v[a], -(H - r), H - r); l += (v[a] - q[a]) ** 2; }
    l = Math.sqrt(l) || 1; for (let a = 0; a < 3; a++) { const k = (v[a] - q[a]) / l; n.array[i * 3 + a] = k; p.array[i * 3 + a] = q[a] + k * r; }
  }
  return g;
}
const G_ = {
  box: (w, h, d, r) => rboxGeo(w, h, d, r), cyl: (a, b, h, n = 18, open = false) => new T.CylinderGeometry(a, b, h, n, 1, open),
  ball: (r, n = 18) => new T.SphereGeometry(r, n, Math.ceil(n * .7)), cone: (r, h, n = 16) => new T.ConeGeometry(r, h, n), torus: (R, r, n = 20, a = TAU) => new T.TorusGeometry(R, r, 8, n, a),
  lathe: (pts, n = 22) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n),
  tube: (pts, r, n = 16) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), n, r, 7),
};
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3();
// One batch of triangles that share a material
class Batch {
  constructor() { this.P = []; this.N = []; this.C = []; this.UV = []; }
  add(g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, tile = 1, turn = false) {
    if (g.index) g = g.toNonIndexed();
    const p = g.attributes.position.array, n0 = g.attributes.normal.array, c = col(color), n = p.length / 3, uv = [];
    for (let i = 0; i < n; i += 3) {      // texture by the face's main direction, grain along the long side
      const ax = Math.abs(n0[i * 3] + n0[i * 3 + 3] + n0[i * 3 + 6]), ay = Math.abs(n0[i * 3 + 1] + n0[i * 3 + 4] + n0[i * 3 + 7]), az = Math.abs(n0[i * 3 + 2] + n0[i * 3 + 5] + n0[i * 3 + 8]);
      let a = 0, b = 1; if (ax >= ay && ax >= az) { a = 2; b = 1; } else if (ay >= az) { a = 0; b = 2; }
      if (turn) [a, b] = [b, a]; const S = [sx, sy, sz];
      for (let k = 0; k < 3; k++) uv.push(p[(i + k) * 3 + a] * S[a] / tile, p[(i + k) * 3 + b] * S[b] / tile);
    }
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)); g.applyMatrix4(_m);
    const a = g.attributes.position.array, b = g.attributes.normal.array;
    for (let i = 0; i < a.length; i++) { this.P.push(a[i]); this.N.push(b[i]); }
    for (let i = 0; i < n; i++) this.C.push(c.r, c.g, c.b);
    for (const k of uv) this.UV.push(k); return this;
  }
  quad(o, u, v, n, nu, nv, uvo, tile, color) {   // a wall, floor or ceiling cut into small squares
    const c = col(color); const V = (i, j) => { for (let k = 0; k < 3; k++) this.P.push(o[k] + u[k] * i / nu + v[k] * j / nv); this.N.push(...n); this.C.push(c.r, c.g, c.b); const p = this.P, q = p.length - 3; const X = n[0] ? p[q + 2] : p[q], Y = n[1] ? (n[0] ? p[q] * 1.12 : p[q + 2]) : p[q + 1]; this.UV.push(X / tile, Y / tile); };
    const cx = u[1] * v[2] - u[2] * v[1], cy = u[2] * v[0] - u[0] * v[2], cz = u[0] * v[1] - u[1] * v[0], f = cx * n[0] + cy * n[1] + cz * n[2] > 0;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = f ? [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] : [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]]; for (const [a, b] of q) V(i + a, j + b); }
  }
  geometry(bake) {
    const g = new T.BufferGeometry(), F = (a, n) => new T.BufferAttribute(new Float32Array(a), n);
    g.setAttribute('position', F(this.P, 3)); g.setAttribute('normal', F(this.N, 3)); g.setAttribute('color', F(this.C, 3)); g.setAttribute('uv', F(this.UV, 2));
    if (bake) { const [a, b] = bake(this.P, this.N); g.setAttribute('bake', new T.BufferAttribute(a, 3)); g.setAttribute('bake2', new T.BufferAttribute(b, 3)); }
    return g;
  }
}

// ---------- sound ----------
const snd = {
  ac: null, on: true, vol: .8, voice: {},
  start() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume().catch(() => {}); return; }
    try {
      const ac = this.ac = new (window.AudioContext || window.webkitAudioContext)();
      this.master = ac.createGain(); this.master.gain.value = this.on ? this.vol : 0; const comp = ac.createDynamicsCompressor(); this.master.connect(comp); comp.connect(ac.destination);
      this.out = ac.createGain(); this.out.connect(this.master);
      const b = this.noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const ir = ac.createBuffer(2, ac.sampleRate * 1.3, ac.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 3.4; }
      this.rev = ac.createConvolver(); this.rev.buffer = ir; const rg = ac.createGain(); rg.gain.value = .5; this.rev.connect(rg); rg.connect(this.master);
      const s = ac.createGain(); s.gain.value = .25; this.out.connect(s); s.connect(this.rev);
      this.gp = this.place(); this.telly = this.place(); this.clock = this.place(); this.hive = this.place();
      this.beds();
      for (const n in VOICES) { const s = atob(VOICES[n]), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); ac.decodeAudioData(u.buffer, r => this.voice[n] = r, () => {}); }
    } catch (e) { console.warn('sound is off:', e.message); this.ac = null; }
  },
  place() {                      // a spot in the house that sound comes from
    const ac = this.ac, i = ac.createGain(), f = ac.createBiquadFilter(), g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : null, r = ac.createGain();
    f.type = 'lowpass'; g.gain.value = 0; r.gain.value = .3; i.connect(f); f.connect(g); if (p) { g.connect(p); p.connect(this.master); } else g.connect(this.master); g.connect(r); r.connect(this.rev);
    return { i, set: (vol, pan, cut) => { const t = ac.currentTime; g.gain.setTargetAtTime(vol, t, .08); f.frequency.setTargetAtTime(cut, t, .1); if (p) p.pan.setTargetAtTime(pan, t, .08); } };
  },
  loop(f0, type, q, vol, bus) { const ac = this.ac, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = this.noiseBuf; s.loop = true; f.type = type; f.frequency.value = f0; f.Q.value = q; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(bus || this.master); s.start(); return { f, g }; },
  beds() {
    const ac = this.ac; this.rain = this.loop(900, 'lowpass', .3, .05); this.loop(3800, 'bandpass', .5, .012);
    this.mus = ac.createGain(); this.mus.gain.value = 0; const f = this.musF = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260; f.Q.value = 3; f.connect(this.mus); this.mus.connect(this.master); this.mus.connect(this.rev);
    for (const [hz, v] of [[55, .3], [55.4, .3], [82.6, .13], [110.7, .08]]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = hz; g.gain.value = v; o.connect(g); g.connect(f); o.start(); }
    this.chase = ac.createGain(); this.chase.gain.value = 0; this.chase.connect(this.master); this.chase.connect(this.rev); const cf = ac.createBiquadFilter(); cf.type = 'bandpass'; cf.frequency.value = 1400; cf.Q.value = .8; cf.connect(this.chase);
    for (const hz of [466, 493.9, 523.3, 699]) { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = hz; g.gain.value = .1; l.frequency.value = 6 + hz / 300; lg.gain.value = .07; l.connect(lg); lg.connect(g.gain); l.start(); o.connect(g); g.connect(cf); o.start(); }
    this.loop(700, 'bandpass', 2, .5, this.telly.i);
    for (const [hz, v] of [[196, .3], [207, .3], [223, .24], [392, .1]]) { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = hz; g.gain.value = v; l.frequency.value = .7 + hz / 160; lg.gain.value = hz * .045; l.connect(lg); lg.connect(o.frequency); l.start(); o.connect(g); g.connect(this.hive.i); o.start(); }
  },
  mood(calm, chase) { if (!this.ac) return; const t = this.ac.currentTime; this.mus.gain.setTargetAtTime(calm, t, .8); this.chase.gain.setTargetAtTime(chase, t, .5); this.musF.frequency.setTargetAtTime(220 + chase * 2600, t, .6); },
  toggle() { this.on = !this.on; if (this.ac) this.master.gain.setTargetAtTime(this.on ? this.vol : 0, this.ac.currentTime, .03); return this.on; },
  tone(type, f0, f1, dur, vol = .3, delay = 0, o = {}) {
    const ac = this.ac; if (!ac) return; const t = ac.currentTime + delay, s = ac.createOscillator(), g = ac.createGain();
    s.type = type; s.frequency.setValueAtTime(Math.max(20, f0), t); s.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.vib; lg.gain.value = o.dep || f0 * .05; l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + dur); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (o.att || .008)); if (o.hold) g.gain.setValueAtTime(vol, t + dur - .06); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    let n = s; if (o.bp) { const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = o.q || 3; f.frequency.setValueAtTime(o.bp, t); f.frequency.linearRampToValueAtTime(o.bp2 || o.bp, t + dur); s.connect(f); n = f; }
    n.connect(g); g.connect(o.bus || this.out); s.start(t); s.stop(t + dur + .02);
  },
  noise(f0, f1, dur, vol = .4, delay = 0, type = 'lowpass', bus, q = 1, att = .003) {
    const ac = this.ac; if (!ac) return; const t = ac.currentTime + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = this.noiseBuf; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f); f.connect(g); g.connect(bus || this.out); s.start(t, rand(1.5)); s.stop(t + dur + .02);
  },
  say(n, vol = 1) { const ac = this.ac, b = this.voice[n]; if (!ac || !b) return; try { this.talk?.stop(); } catch (e) {} const s = this.talk = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = this.deep ? .8 : 1; g.gain.value = 1.5 * vol; s.connect(g); g.connect(this.gp.i); s.start(); if (vol) { this.until = ac.currentTime + b.duration / s.playbackRate.value; this.wee?.gain.setTargetAtTime(.3, ac.currentTime, .05); this.wee?.gain.setTargetAtTime(.75, this.until, .1); } },
  point(m) { this.tone('triangle', 520 * 1.14 ** m, 700 * 1.14 ** m, .09, .11); this.tone('triangle', 780 * 1.14 ** m, 1040 * 1.14 ** m, .16, .1, .07); },
  step(v, soft) { this.noise(soft ? 260 : 420, 80, .11, v); this.tone('sine', 78, 48, .1, v * .8); if (Math.random() < .12 && !soft) this.creak(v * .5); },
  creak(v = .1, bus) { const f = rand(280, 520); this.tone('sawtooth', f, f * rand(1.2, 1.5), rand(.18, .4), v, 0, { bp: f * 3, q: 5, vib: 31, dep: f * .12, att: .05, bus }); },
  shuffle() { const b = this.gp.i; this.noise(1500, 500, .26, .5, 0, 'bandpass', b, 1.2, .06); this.tone('sine', 72, 44, .14, .5, .2, { bus: b }); },
  stick() { const b = this.gp.i; this.tone('triangle', 330, 150, .07, .8, 0, { bus: b }); this.noise(2200, 600, .05, .5, 0, 'lowpass', b); },
  heart(v) { this.tone('sine', 62, 40, .16, v); this.tone('sine', 56, 36, .2, v * .75, .2); },
  jingle(v = .14) { for (let i = 0; i < 7; i++) this.tone('sine', rand(2700, 4800), rand(2600, 4600), .28, v * rand(.4, 1), i * .055 + rand(.02)); },
  rummage() { this.noise(rand(500, 1300), 300, .16, .2, 0, 'bandpass'); this.tone('triangle', rand(150, 260), 110, .06, .12, .05); },
  drawer() { this.noise(480, 260, .28, .3, 0, 'bandpass', null, 2, .08); this.tone('triangle', 140, 80, .09, .35, .26); },
  snip() { this.noise(5200, 2600, .05, .3, 0, 'bandpass', null, 1.2); this.tone('triangle', 2700, 3300, .05, .1); this.noise(6400, 3200, .06, .42, .09, 'bandpass', null, 1.2); this.tone('triangle', 3500, 2300, .07, .16, .09); },
  clink() { this.tone('sine', 1850, 1800, .22, .2); this.tone('triangle', 620, 420, .08, .3); },
  slurp() { const b = this.gp.i; this.noise(5200, 2400, .3, .8, 0, 'highpass', b); this.tone('square', 2100, 900, .04, .5, 0, { bus: b }); },
  gulp() { const b = this.gp.i; this.tone('sine', 190, 420, .09, .9, 0, { bus: b }); this.tone('sine', 150, 90, .1, .7, .1, { bus: b }); },
  burp() { const b = this.gp.i; this.tone('sawtooth', 98, 58, .75, 1.6, 0, { bp: 420, bp2: 240, q: 1.6, vib: 23, dep: 22, att: .05, bus: b }); },
  // nightmare and Olympic sounds
  spot(pan, vol) { const ac = this.ac, g = ac.createGain(); g.gain.value = vol; if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(this.out); p.connect(this.rev); } else g.connect(this.out); return g; },
  whisper(pan) { if (!this.ac) return; const b = this.spot(pan, .9); for (let i = 0, t = 0, n = 5 + Math.random() * 6; i < n; i++) { const l = .07 + Math.random() * .16; this.noise(1500 + Math.random() * 3200, 1200 + Math.random() * 2200, l, .16 + Math.random() * .16, t, 'bandpass', b, 4, .03); t += l + Math.random() * .07; } },
  creak(pan) { if (!this.ac) return; const b = this.spot(pan, .8); this.tone('sawtooth', 130, 210 + Math.random() * 90, .8, .34, 0, { bp: 700, bp2: 1200, q: 9, vib: 31, dep: 40, att: .2, bus: b }); },
  breath() { if (!this.ac) return; this.noise(300, 1100, 1.1, .3, 0, 'bandpass', null, 1.3, .5); this.noise(1000, 260, 1.2, .24, 1, 'bandpass', null, 1.3, .3); },
  powerDown() { if (!this.ac) return; this.tone('sawtooth', 110, 26, 1.1, .4, 0, { bp: 420, bp2: 90, q: 1.5 }); this.noise(4000, 300, .08, .5); },
  scream() { if (!this.ac) return; for (const [f, d] of [[880, 0], [1180, 9], [1570, 14]]) this.tone('sawtooth', f, f * .42, 1.3, .2, 0, { bp: 2300, bp2: 900, q: .9, vib: 24 + d, dep: 90, att: .01 }); this.noise(3600, 500, 1.2, .7, 0, 'bandpass', null, .7, .01); this.tone('sine', 70, 28, 1.4, 1); },
  pistol() { if (!this.ac) return; const b = this.gp.i; this.noise(5200, 180, .22, 2, 0, 'lowpass', b, 1, .001); this.tone('square', 260, 50, .09, 1, 0, { bus: b }); },
  scribble() { if (!this.ac) return; for (let i = 0; i < 2; i++) this.noise(rand(2200, 3400), rand(1500, 2200), .1, .16, i * .09, 'bandpass', null, 1.6, .025); },
  hmm() { if (!this.ac) return; const b = this.gp.i; this.tone('sawtooth', 124, 98, .6, 1, 0, { bp: 330, bp2: 250, q: 1.6, vib: 5, dep: 3, att: .09, bus: b }); this.tone('sine', 124, 98, .6, .5, 0, { att: .09, bus: b }); },
  rustle() { if (!this.ac) return; for (let i = 0; i < 4; i++) this.noise(rand(1800, 3800), 700, .13, .22, i * .07 + rand(.03), 'bandpass', null, .8, .02); },
  pour() { if (!this.ac) return; this.tone('sine', rand(240, 300), rand(380, 460), .16, .2, 0, { att: .03 }); this.noise(500, 260, .2, .12, .02, 'bandpass', null, 2, .05); },
  swarm() { if (!this.ac) return; for (const f of [180, 214, 251]) this.tone('sawtooth', f, f * 1.7, 3.4, .1, 0, { bp: 900, bp2: 1900, q: .8, vib: 11 + f / 40, dep: 26, att: .9 }); [0, 4, 7, 12, 16, 19].forEach((n, i) => this.tone('triangle', 392 * 2 ** (n / 12), 392 * 2 ** (n / 12), 1.4, .12, .5 + i * .17)); },
  cricket(pan) { if (!this.ac) return; const b = this.spot(pan, .5), f = rand(3900, 4700); for (let i = 0; i < 3 + Math.random() * 4; i++) this.tone('sine', f, f * .985, .045, .05, i * .07, { bus: b }); },
  rumble() { const b = this.gp.i; this.noise(160, 420, .6, 2.2, 0, 'lowpass', b, 1.5, .08); this.tone('sawtooth', 48, 74, .6, 1.1, 0, { bp: 160, bp2: 320, q: .8, vib: 19, dep: 9, att: .06, bus: b }); for (let i = 0; i < 5; i++) this.noise(rand(1200, 2600), 500, .06, .5, .08 + i * .1, 'bandpass', b, 2); },
  smash() { const b = this.gp.i; this.thud(); this.noise(2600, 90, .55, 2.4, 0, 'lowpass', b, 1, .002); this.tone('square', 120, 34, .26, 1, 0, { bus: b }); for (let i = 0; i < 9; i++) { const d = .1 + i * .07 + rand(.05); this.noise(rand(700, 2400), 260, .07, rand(.3, .8), d, 'bandpass', b, 2.2); this.tone('triangle', rand(140, 330), 90, .06, rand(.15, .4), d, { bus: b }); } },
  knock() { const b = this.gp.i; this.tone('triangle', rand(150, 210), 80, .1, .9, 0, { bus: b }); this.noise(1500, 300, .1, .7, .01, 'lowpass', b); },
  chug(v = 1) { const b = this.gp.i; this.tone('sawtooth', rand(56, 64), 40, .11, .75 * v, 0, { bp: 170, bp2: 90, q: .9, bus: b }); this.noise(420, 130, .07, .4 * v, 0, 'lowpass', b, 1, .01); },
  beep(ok) { if (!this.ac) return; if (ok) { this.tone('square', 990, 990, .09, .12); this.tone('square', 1480, 1480, .2, .12, .11); } else this.tone('square', 740, 740, .06, .09); },
  shutter() { if (!this.ac) return; this.tone('sawtooth', 58, 82, 1.1, .34, .1, { bp: 240, bp2: 420, q: .9, vib: 23, dep: 12, att: .08 }); for (let i = 0; i < 8; i++) this.noise(rand(1400, 2600), 400, .05, .22, .12 + i * .12, 'bandpass', null, 1.5); this.noise(500, 80, .25, .6, 1.15); this.tone('sine', 90, 40, .25, .5, 1.15); },
  jets() { const b = this.gp.i; this.noise(500, 900, .5, .55, 0, 'bandpass', b, .7, .16); this.tone('sine', 170, 196, .46, .3, 0, { vib: 8, dep: 7, att: .12, bus: b }); },
  backing() { const b = this.gp.i; this.tone('square', 1180, 1180, .24, .32, 0, { bp: 1200, q: 2, att: .01, hold: 1, bus: b }); },
  neigh() { if (!this.ac) return; const b = this.spot(0, .8); this.tone('sawtooth', 620, 1250, .28, .5, 0, { bp: 1500, bp2: 2600, q: 1.1, vib: 13, dep: 60, att: .05, bus: b }); this.tone('sawtooth', 1250, 420, 1.05, .55, .26, { bp: 2500, bp2: 900, q: 1.1, vib: 14, dep: 130, att: .02, bus: b }); this.noise(2600, 900, .9, .12, .3, 'bandpass', b, 1.5, .1); this.noise(700, 260, .3, .3, 1.3, 'bandpass', b, 1.2, .04); },
  snort() { if (!this.ac) return; this.noise(900, 300, .3, .32, 0, 'bandpass', null, 1.1, .03); this.noise(1500, 500, .22, .18, .26, 'bandpass', null, 1.1, .03); },
  munch() { if (!this.ac) return; this.noise(rand(1700, 2600), 700, .08, .34, 0, 'bandpass', null, 1.2); this.noise(rand(800, 1200), 400, .07, .24, .11, 'bandpass', null, 1.4); },
  magic(big) { if (!this.ac) return; (big ? [0, 4, 7, 12, 16, 19, 24, 28] : [0, 4, 7, 12]).forEach((n, i) => { const f = 784 * 2 ** (n / 12); this.tone('sine', f, f, .7, .11, i * .07); this.tone('triangle', f * 2, f * 2, .35, .035, i * .07 + .02); }); },
  hoof(v = .3, d = 0) { if (!this.ac) return; this.tone('triangle', rand(210, 260), 80, .07, v, d); this.noise(700, 160, .08, v * .8, d); },
  leap() { if (!this.ac) return; this.magic(1); this.noise(400, 2600, 1.7, .3, 0, 'bandpass', null, .8, .5); this.noise(2400, 400, 1.6, .22, 1.7, 'bandpass', null, .8, .3); [0, 5, 9, 12, 17].forEach((n, i) => this.tone('sine', 523 * 2 ** (n / 12), 523 * 2 ** (n / 12), 2.4, .07, .3 + i * .16, { att: .1 })); },
  owl() { if (!this.ac) return; const b = this.spot(rand(-.9, .9), .5); for (const [t, d] of [[0, .3], [.55, .18], [.8, .7]]) this.tone('sine', 370, 335, d, .16, t, { att: .06, vib: 9, dep: 6, bus: b }); },
  tumble() { const b = this.gp.i; this.tone('sine', 120 + Math.random() * 40, 45, .22, 1.1, 0, { bus: b }); this.noise(900, 120, .14, 1, 0, 'lowpass', b); this.tone('triangle', 240 + Math.random() * 120, 130, .07, .5, .02, { bus: b }); },
  growl() { const b = this.gp.i; this.tone('sawtooth', 95, 150, 1, 1.5, 0, { bp: 500, bp2: 1100, q: 2, vib: 29, dep: 30, att: .08, bus: b }); this.noise(700, 2400, .9, .7, .05, 'bandpass', b, 1.2, .2); },
  whizz() { const b = this.gp.i; this.tone('sine', 2600, 900, 1.1, .5, 0, { att: .1, bus: b }); this.noise(3200, 1200, 1, .35, 0, 'bandpass', b, 3, .15); },
  crash() { const b = this.gp.i; this.thud(); this.noise(3000, 120, .3, 1.8, 0, 'lowpass', b); this.tone('square', 190, 60, .12, .8, 0, { bus: b }); [0, .16, .32, .48, .64, .8].forEach((d, i) => this.tone('sine', i % 2 ? 2300 : 1900, i % 2 ? 2600 : 2200, .11, .22, .75 + d, { bus: b })); },
  hic() { const b = this.gp.i; this.tone('sawtooth', 240, 520, .09, 1.1, 0, { bp: 900, bp2: 1500, q: 1.5, bus: b }); this.noise(1800, 900, .05, .5, .07, 'bandpass', b); },
  thud() { const b = this.gp.i; this.tone('sine', 95, 30, .5, 1.6, 0, { bus: b }); this.noise(500, 60, .35, 1.4, 0, 'lowpass', b); this.noise(2200, 300, .1, .5, .02, 'lowpass', b); this.tone('triangle', 300, 170, .06, .6, .16, { bus: b }); this.tone('triangle', 340, 190, .05, .4, .27, { bus: b }); },
  snore() { const b = this.gp.i; this.tone('sawtooth', 62, 78, .75, 1.3, 0, { bp: 260, bp2: 520, q: 1.4, vib: 27, dep: 24, att: .25, bus: b }); this.noise(900, 2300, .5, .3, .85, 'bandpass', b, 2, .15); },
  swish() { const b = this.gp.i; this.noise(700, 2600, .2, .9, 0, 'bandpass', b, 1.4, .05); },
  lock() { this.tone('square', 900, 420, .05, .16); this.tone('triangle', 210, 90, .16, .5, .06); this.noise(2600, 500, .09, .3, .06); },
  thunder(v = .6) { this.noise(260, 40, 3.6, v, .5, 'lowpass', null, .4, .25); this.noise(700, 70, 1.4, v * .5, .4); },
  chute() { this.noise(500, 1600, .8, .5, 0, 'bandpass', null, 1.4, .1); for (let i = 0; i < 5; i++) this.tone('triangle', 190 - i * 14, 90, .1, .4, .12 + i * .13); this.noise(700, 120, .3, .6, .85); },
  sting() { for (const f of [233, 247, 349, 370, 494]) this.tone('sawtooth', f, f * .94, 1.5, .16, 0, { bp: 1300, bp2: 500, q: .8, vib: 7, dep: 9 }); this.tone('sine', 90, 30, 1.1, 1); this.noise(2400, 90, .8, .6); },
  bonk() { this.tone('triangle', 520, 170, .16, .7); this.noise(1400, 200, .12, .6); this.tone('sine', 110, 34, .6, .9); },
  pipes() {                      // Scotland the Brave, very old and nobody's
    const hz = n => 440 * 2 ** ((n - 69) / 12) * 1.02, e = .2, tune = [[69, 3], [69, .9], [71, .45], [73, 1.5], [69, 1.5], [73, .45], [76, 1.2], [81, 3], [81, 1.2], [80, .5], [81, 1.2], [76, 1.2], [73, 1.2], [69, 1.2], [76, 3.4]];
    const L = tune.reduce((s, n) => s + n[1], 0) * e; this.tone('sawtooth', hz(45), hz(45), L, .16, 0, { bp: 500, q: .6, att: .25, hold: 1 }); this.tone('sawtooth', hz(57), hz(57) * 1.002, L, .1, 0, { bp: 700, q: .6, att: .25, hold: 1 });
    let t = .15; for (const [n, d] of tune) { this.tone('sawtooth', hz(n), hz(n), d * e, .22, t, { bp: 1700, q: .7, att: .012, hold: 1 }); this.tone('square', hz(n), hz(n), d * e, .05, t, { bp: 2600, q: .7, att: .012, hold: 1 }); t += d * e; }
  },
};
