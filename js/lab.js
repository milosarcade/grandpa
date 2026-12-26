'use strict';
// Grandpa's secret lab, behind the big garage door. The blue keycard opens it.
// Every game, one thing is waiting on the glowing stand. The bench drawer and the filing cabinet might hold a padlock key, and you can hide in a locker.
const PRIZE = ['snips', 'gkey', 'rkey', 'berry', 'carrot'], lab = { shut: [], gates: [], door: null, locker: null, bub: [], led: [], blink: [] };
const LX = [LAB.door - LAB.w / 2, LAB.door + LAB.w / 2], SPOTLIT = { x: 4.75, y: 1.0, z: 7.05 }, TANK = { x: 6.75, z: 8.28, r: .44, y0: .3, y1: 2.05 };
const cdoors = [{ cdoor: true, x: 3.18, y: 1.25, z: LAB.z0 - .12, R: 1.7 }, { cdoor: true, x: LAB.door, y: 1.1, z: LAB.z0 - .1, R: 1.7 }];      // the card reader, and the door itself
const LAB_JUNK = ['Plans for a turbo slipper', 'A jar of spare teeth', 'Pickled haggis', 'A note: \u201cMore fizz!\u201d', 'A very small moustache', 'One glowing sock', 'A rubber chicken, wired up', 'Bagpipe batteries'];

// ---------- the lock ----------
function shutLab(on) { for (const s of lab.shut) s.y1 = on ? LAB.h : -1; for (const p of lab.gates) p[3] = on ? LAB.h : -1; }
function setLab(on) { G.lablock = on; shutLab(on); setNav(); lab.door.want = on ? 0 : 1; }
function openLab() { me.card = false; setLab(false); snd.beep(true); snd.shutter(); me.noise = 9; hud(); note('It\u2019s open! Grandpa has a secret lab!', 3.5); setTimeout(() => { if (G.state === 'play' && !HELPLESS.includes(gp.state)) say('lab', true); }, 1000); }

// ---------- building it ----------
function paintLab() {
  paint('steel', 1.3, (x, s, r) => { const n = 2, h = s / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const X = j * h, Y = i * h, g = x.createLinearGradient(X, Y, X + h, Y + h), l = 66 + r() * 7; g.addColorStop(0, `hsl(200,9%,${l + 5}%)`); g.addColorStop(1, `hsl(200,9%,${l - 5}%)`); x.fillStyle = '#4c575d'; x.fillRect(X, Y, h, h); x.fillStyle = g; x.fillRect(X + 3, Y + 3, h - 6, h - 6); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(X + 3, Y + 3, h - 6, 3); for (const a of [18, h - 18]) for (const b of [18, h - 18]) { x.fillStyle = '#5d6a71'; x.beginPath(); x.arc(X + a, Y + b, 6, 0, TAU); x.fill(); x.fillStyle = '#c3ced3'; x.beginPath(); x.arc(X + a - 1.5, Y + b - 1.5, 3.5, 0, TAU); x.fill(); } } for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(${r() < .5 ? '20,30,36' : '255,255,255'},${r() * .06})`; x.fillRect(r() * s, r() * s, 20 + r() * 90, 1); } });
  paint('labfloor', 1.2, (x, s, r) => { const n = 4, h = s / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? `hsl(200,10%,${74 + r() * 4}%)` : `hsl(196,16%,${46 + r() * 4}%)`; x.fillRect(j * h, i * h, h, h); x.strokeStyle = 'rgba(20,30,36,.45)'; x.lineWidth = 2; x.strokeRect(j * h, i * h, h, h); } speckle(x, s, r, 5000, .1); });
}
const hazard = (x, w, h, k) => { x.fillStyle = '#f0b818'; x.fillRect(0, 0, w, h); x.fillStyle = '#17191b'; for (let i = -2; i < 40; i++) { x.beginPath(); x.moveTo(i * k * 2, h); x.lineTo(i * k * 2 + k, h); x.lineTo(i * k * 2 + k * 2, 0); x.lineTo(i * k * 2 + k, 0); x.fill(); } };
const ST = '#93a2a9', SD = '#46535a', SL = '#c4d0d5', SM = { m: { metal: .5, rough: .38 } };
function labDoor() {
  const [a, b] = LX, Z = LAB.z0, c = LAB.door;
  // an up-and-over door: it swings up and lies flat under the lab ceiling
  lab.door = mover('over', .36, [c, LAB.h, Z], () => {
    bx('plain', '#7a8a8c', LAB.w - .04, LAB.h - .04, .05, c, LAB.h / 2, Z, { m: { metal: .3, rough: .5 } }); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) bx('plain', '#94a4a6', LAB.w - .1, .19, .03, c, .15 + i * .225, Z + s * .035, { m: { metal: .3, rough: .5 } });
    for (let i = 0; i < 12; i++) for (const s of [-1, 1]) bx('plain', i % 2 ? '#17191b' : '#f0b818', (LAB.w - .1) / 12, .17, .012, a + .05 + (i + .5) * (LAB.w - .1) / 12, .15, Z + s * .055, { r: .002 }); for (const s of [-1, 1]) bx('plain', '#23282c', .34, .05, .05, c, .95, Z + s * .07, { m: { metal: .6, rough: .4 } });
  }); lab.door.rate = 3.2;
  solid(a, b, Z - .08, Z + .08, 0, LAB.h); lab.shut.push(Object.assign(solids[solids.length - 1], { wall: 'z', at: Z })); lab.gates.push([a, b, 0, LAB.h, Z - .03, Z + .03]); occ.push([a, b, 0, LAB.h, Z - .012, Z + .012]);
  // you cannot reach through its walls, or down from Grandpa's bedroom
  panes.push(...lab.gates, [LAB.x0, a, 0, UP, Z - .03, Z + .03], [b, LAB.x1, 0, UP, Z - .03, Z + .03], [-2, LAB.x1, UP, 6, Z - .03, Z + .03], [LAB.x0 - .03, LAB.x0 + .03, 0, UP, 3.52, LAB.z1]);
  bx('plain', '#4c575d', LAB.w, .02, .22, c, .008, Z, SM);
  // the card reader, and what the sign says
  bx('plain', '#23282c', .19, .3, .06, 3.18, 1.25, Z - .11, { r: .02, m: { rough: .4 } }); bx('plain', '#0c0f11', .13, .012, .012, 3.18, 1.17, Z - .143, { r: .002 }); bx('plain', '#3a8fd0', .15, .03, .012, 3.18, 1.13, Z - .141, { r: .004 });
  decals.push({ x: c, y: 2.4, z: Z - .095, w: 1.9, h: .3, ry: PI, px: 512, draw: (x, s) => { hazard(x, s, s, s * .035); x.fillStyle = '#f7f3e6'; x.fillRect(s * .1, s * .14, s * .8, s * .72); x.fillStyle = '#b3131a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(s / 2, s * .53); x.scale(.17, 1); x.font = `900 ${s * .56}px Georgia`; x.fillText('SECRET! KEEP OOT', 0, 0, s * 4.4); x.restore(); } },
    { x: 3.18, y: 1.5, z: Z - .095, w: .34, h: .11, ry: PI, draw: (x, s) => { x.fillStyle = '#1f5f9a'; x.fillRect(0, 0, s, s); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(s / 2, s * .54); x.scale(.34, 1); x.font = `700 ${s * .66}px Gabarito, sans-serif`; x.fillText('KEYCARD', 0, 0, s * 2.7); x.restore(); } });
}
function labRoom() {
  labDoor(); const { x: SX, z: SZ } = SPOTLIT, glass = { m: { rough: .1 } };
  // the stand, where something is always waiting
  shp('plain', SD, G_.cyl(.33, .38, .1, 30), SX, .05, SZ, SM); shp('plain', ST, G_.cyl(.17, .25, .76, 30), SX, .47, SZ, SM); shp('plain', SD, G_.cyl(.3, .2, .1, 30), SX, .89, SZ, SM); shp('plain', '#e8f1f4', G_.cyl(.26, .26, .02, 30), SX, .948, SZ, { m: { rough: .2 } }); block(SX - .29, SX + .29, SZ - .29, SZ + .29, .95);
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; bx('plain', i % 2 ? '#17191b' : '#f0b818', .2, .006, .07, SX + Math.cos(a) * .66, .005, SZ + Math.sin(a) * .66, { ry: PI / 2 - a, r: .001 }); }
  // three lockers. You can hide in the last one
  for (let i = 0; i < 3; i++) {
    const z = 5.62 + i * .56, front = (m) => { bx('plain', i === 1 ? '#4f86a8' : '#5b93b5', .03, 1.86, .52, 2.635, 1.03, z, { r: .008, m: { metal: .3, rough: .45 } }); for (let k = 0; k < 4; k++) for (const y of [1.36, .4]) bx('plain', '#1c2d38', .012, .018, .3, 2.65, y + k * .05, z, { r: .002 }); bx('plain', '#d8e2e6', .03, .14, .03, 2.665, 1.0, z - .19, { r: .008, m: { metal: .7, rough: .3 } }); bx('plain', '#efe6cc', .006, .09, .2, 2.652, 1.68, z, { r: .001 }); };
    bx('plain', '#48799a', .52, 2.0, .555, 2.345, 1.0, z, { r: .01, m: { metal: .3, rough: .5 } });
    if (i < 2) front(); else { bx('plain', '#0c1318', .01, 1.84, .5, 2.61, 1.03, z, { r: .001 }); lab.locker = mover('turn', -1.8, [2.625, 0, z + .26], front); lab.lz = z; }
  } block(2.08, 2.64, 5.34, 7.02, 2.0, true);
  for (const [z, c] of [[5.62, '#c79a5c'], [6.18, '#8a4a20']]) { bx('plain', c, .34, .2, .4, 2.34, 2.1, z, { r: .01, ry: .1 }); }
  // the bench. Its drawer might hold a key
  const bz = 8.62; bx('plain', SL, 2.06, .05, .6, 3.9, .9, bz, { r: .012, ...SM }); bx('plain', ST, .62, .84, .52, 4.52, .45, bz, { r: .01, ...SM }); bx('plain', ST, .62, .84, .52, 3.26, .45, bz, { r: .01, ...SM }); bx('plain', SD, .66, .03, .5, 3.89, .3, bz, SM); block(2.86, 4.94, 8.32, 8.92, .925); for (const y of [.2, .44]) for (const x of [3.26, 4.52]) { bx('plain', SL, .54, .2, .02, x, y + .06, 8.35, { r: .006, ...SM }); bx('plain', SD, .2, .025, .03, x, y + .08, 8.335, SM); } bx('plain', SL, .54, .16, .02, 3.26, .76, 8.35, { r: .006, ...SM }); bx('plain', SD, .2, .025, .03, 3.26, .77, 8.335, SM);
  spot('lab', 'bench drawer', 4.52, .78, 8.32, mover('slide', [0, 0, -.27], [4.52, .76, 8.4], () => { bx('plain', '#f0a030', .54, .17, .022, 4.52, .76, 8.345, { r: .006, m: { rough: .4 } }); bx('plain', SD, .2, .03, .03, 4.52, .77, 8.328, SM); bx('plain', '#2a3338', .5, .12, .42, 4.52, .755, 8.57, { r: .006 }); }));
  const flask = (x, z, c, k = 1) => { shp('plain', c, G_.lathe([[0, 0], [.07, 0], [.075, .01], [.034, .1], [0, .1]], 18), x, .926, z, { sx: k, sy: k, sz: k, ...glass }); shp('plain', '#d6e6ea', G_.lathe([[.034, .1], [.02, .14], [.02, .19], [.027, .195], [.018, .19], [0, .186]], 16), x, .926, z, { sx: k, sy: k, sz: k, ...glass }); };
  flask(3.84, 8.74, '#ef7418', 1.2); flask(4.06, 8.8, '#5fc04c'); flask(4.24, 8.7, '#c050c8', .85); shp('plain', '#d6e6ea', G_.tube([[3.84, 1.16, 8.74], [3.86, 1.3, 8.78], [3.97, 1.3, 8.8], [4.05, 1.14, 8.8]], .008, 12), 0, 0, 0, glass);
  // a microscope, and his spare teeth in a jar
  bx('plain', '#2a3338', .16, .025, .2, 4.72, .94, 8.68, { r: .01 }); shp('plain', '#2a3338', G_.tube([[4.72, .95, 8.75], [4.72, 1.08, 8.78], [4.72, 1.17, 8.72]], .016, 10), 0, 0, 0); shp('plain', '#e9eef0', G_.cyl(.024, .02, .17, 14), 4.72, 1.13, 8.66, { rx: .35 }); bx('plain', '#7f8c92', .1, .012, .1, 4.72, 1.02, 8.65, { r: .003 });
  shp('plain', '#bfe0d8', G_.cyl(.062, .062, .02, 18), 4.46, .94, 8.72, glass); for (const [y, k] of [[.975, 1], [1.0, -1]]) { shp('plain', '#e0687a', G_.torus(.032, .011, 16, PI), 4.46, y, 8.735, { rx: -PI / 2 }); for (let i = 0; i < 7; i++) { const a = PI * (i + .5) / 7; bx('plain', '#fbf7ea', .011, .016, .009, 4.46 + Math.cos(a) * .032, y + k * .01, 8.735 - Math.sin(a) * .032, { ry: -a + PI / 2, r: .002 }); } }
  // the joke he is proudest of: iridium, nitrogen, boron and ruthenium
  bx('wood', '#23282c', 1.6, .54, .03, 3.9, 1.7, 8.9, { r: .006 }); decals.push({ x: 3.9, y: 1.7, z: 8.88, w: 1.5, h: .45, ry: PI, px: 512, draw: (x, s) => { x.fillStyle = '#12284a'; x.fillRect(0, 0, s, s); [['Ir', 77, 'iridium'], ['N', 7, 'nitrogen'], ['B', 5, 'boron'], ['Ru', 44, 'ruthenium']].forEach(([e, n, w], i) => { const X = s * (.02 + i * .245), W = s * .225; x.fillStyle = '#f58a1f'; x.fillRect(X, s * .08, W, s * .84); x.fillStyle = '#fff7e2'; x.save(); x.translate(X + W / 2, 0); x.scale(.3, 1); x.textAlign = 'center'; x.font = `900 ${s * .5}px Georgia`; x.fillText(e, 0, s * .66); x.font = `700 ${s * .15}px Gabarito, sans-serif`; x.fillText(n, -W * 1.2, s * .24); x.fillText(w, 0, s * .85, W * 3); x.restore(); }); } });
  // the filing cabinet. The top drawer might hold a key
  const fz = 5.5; bx('plain', '#6d7a5c', .6, 1.1, .5, 7.12, .57, fz, { r: .012, m: { metal: .25, rough: .5 } }); for (const y of [.23, .58]) { bx('plain', '#7d8b6a', .02, .31, .45, 6.815, y, fz, { r: .006, m: { metal: .25, rough: .5 } }); bx('plain', '#d8e2e6', .03, .025, .14, 6.795, y + .05, fz, SM); } block(6.8, 7.42, 5.24, 5.76, 1.12);
  spot('lab', 'filing cabinet', 6.86, .98, fz, mover('slide', [-.33, 0, 0], [7.05, .93, fz], () => { bx('plain', '#8d9b78', .02, .31, .45, 6.815, .93, fz, { r: .006, m: { metal: .25, rough: .5 } }); bx('plain', '#d8e2e6', .03, .025, .14, 6.795, .98, fz, SM); bx('plain', '#3a4230', .5, .22, .4, 7.08, .92, fz, { r: .006 }); for (let i = 0; i < 6; i++) bx('plain', i % 2 ? '#e8dcb8' : '#d9b45a', .012, .2, .36, 6.9 + i * .06, .96, fz, { r: .001 }); bx('plain', '#b3131a', .006, .07, .26, 6.803, .85, fz, { r: .001 }); }));
  // the control desk
  bx('plain', SD, .42, .8, 1.4, 7.2, .4, 6.86, { r: .015, ...SM }); bx('plain', ST, .5, .05, 1.44, 7.14, .86, 6.86, { rz: .22, r: .012, ...SM }); bx('plain', '#23282c', .06, .62, 1.3, 7.38, 1.45, 6.86, { r: .015, m: { rough: .4 } }); block(6.9, 7.42, 6.14, 7.58, 1.0); shp('plain', '#c3262e', G_.ball(.035, 12), 7.02, .93, 6.36, { sy: .8 }); shp('plain', '#23282c', G_.cyl(.008, .008, .12, 8), 7.1, .93, 7.38, { rz: .3 }); shp('plain', '#e8b820', G_.ball(.022, 10), 7.08, 1.0, 7.38);
  // a huge tank of Irn-Bru, with pipes
  const { x: tx, z: tz, r: tr, y0, y1 } = TANK; shp('plain', SD, G_.cyl(tr + .06, tr + .1, y0, 32), tx, y0 / 2, tz, SM); shp('plain', SD, G_.cyl(tr + .08, tr + .05, .14, 32), tx, y1 + .07, tz, SM); shp('plain', ST, G_.cyl(.12, .16, .5, 18), tx, 2.44, tz, SM); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .4; shp('plain', ST, G_.cyl(.018, .018, y1 - y0, 10), tx + Math.cos(a) * (tr + .035), (y0 + y1) / 2, tz + Math.sin(a) * (tr + .035), SM); } block(tx - tr - .06, tx + tr + .06, tz - tr - .06, tz + tr + .06, 2.2, true);
  shp('plain', '#c98a3a', G_.tube([[tx + .3, .22, tz - .42], [7.28, .22, 7.7], [7.28, .5, 7.62], [7.28, .5, 7.5]], .032, 12), 0, 0, 0, SM); shp('plain', '#c98a3a', G_.tube([[tx, 2.6, tz], [tx - .7, 2.6, tz + .3], [5.0, 2.6, 8.8], [4.3, 2.6, 8.8], [4.3, 2.0, 8.8]], .03, 20), 0, 0, 0, SM);
  // gas bottles
  for (const [x, c] of [[5.42, '#3f8a4a'], [5.72, '#b3262e']]) { shp('plain', c, G_.lathe([[0, 0], [.12, 0], [.125, .03], [.125, .82], [.09, .93], [.035, .97], [.035, 1.0], [0, 1.0]], 20), x, 0, 8.74, { m: { rough: .4 } }); shp('plain', '#d9b45a', G_.cyl(.03, .03, .08, 10), x, 1.04, 8.74, { m: { metal: .7, rough: .3 } }); } block(5.29, 5.85, 8.6, 8.9, 1.05);
  bx('plain', '#dfe8ec', 1.9, .05, .26, 4.75, 2.665, 7.75, { r: .01 });
}
// your hiding place. Called after the garden, so the garden's own places come first in the list
function labHide() { hide('locker', 'locker', [2.73, 1.42, lab.lz], -PI / 2, [3.2, lab.lz], 1.15, lab.locker); }
// its outside, which only the bees and the unicorn show you: it looks like any other garage
function labOutside() {
  const { x0, x1, z0, z1 } = LAB, L = x0 - .08, R = x1 + .1, F = z1 + .09, c = '#d9ceb8', w = z1 - z0;
  upright('block', c, L, R, 0, 3.02, F, 1, .3); for (const s of [-1, 1]) B('block').quad([s < 0 ? L : R, 0, z0 + .08], [0, 0, F - z0 - .08], [0, 3.02, 0], [s, 0, 0], 13, 8, 0, TEX.block.m, c);
  bx('concrete', '#8d8b84', R - L + .3, .06, w + .3, (L + R) / 2, 3.13, z0 + w / 2 + .15, { r: .01 }); bx('wood', '#e9e2d2', R - L + .34, .18, .06, (L + R) / 2, 3.06, F + .14, { r: .01 }); for (const s of [-1, 1]) bx('wood', '#e9e2d2', .06, .18, w + .2, s < 0 ? L - .14 : R + .14, 3.06, z0 + w / 2 + .12, { r: .01 });
  bx('plain', '#7a8a8c', 3.0, 2.1, .06, 5.0, 1.06, F + .03); for (let i = 0; i < 9; i++) bx('plain', '#94a4a6', 2.94, .2, .03, 5.0, .13 + i * .233, F + .07); for (const s of [-1, 1]) bx('wood', '#e9e2d2', .12, 2.24, .12, 5 + s * 1.56, 1.12, F + .04); bx('wood', '#e9e2d2', 3.36, .13, .14, 5, 2.2, F + .05);
  gocc.push([x0, x1, 0, 3.12, z0, z1]);
}
// ---------- things that shine, bubble and blink ----------
function makeCard(own) {      // his pass: a wee photo, and a black stripe
  const g = new T.Group(), b = new Batch(); b.add(G_.box(.104, .0045, .068, .002), '#2f8fe0', 0, 0, 0); const M = new T.Mesh(b.geometry(), dynMat({ roughness: .35, emissive: col('#2f8fe0'), emissiveIntensity: .3 }, own));
  const c = document.createElement('canvas'); c.width = 416; c.height = 272; const x = c.getContext('2d'); x.fillStyle = '#2f8fe0'; x.fillRect(0, 0, 416, 272); x.fillStyle = '#0e1a26'; x.fillRect(0, 22, 416, 44); x.fillStyle = '#eaf6ff'; x.fillRect(24, 90, 120, 156); x.fillStyle = '#4d6f96'; x.beginPath(); x.ellipse(84, 246, 52, 34, 0, PI, TAU); x.fill(); x.fillStyle = '#e2ab8a'; x.beginPath(); x.ellipse(84, 178, 32, 38, 0, 0, TAU); x.fill(); x.fillStyle = '#7a4a22'; x.beginPath(); x.ellipse(84, 144, 56, 9, 0, 0, TAU); x.fill(); x.fillRect(56, 112, 56, 32); x.fillStyle = '#f4f1e8'; x.beginPath(); x.ellipse(84, 196, 20, 8, 0, 0, TAU); x.fill(); x.fillStyle = '#1a1208'; for (const s of [-1, 1]) { x.beginPath(); x.arc(84 + s * 12, 172, 4, 0, TAU); x.fill(); }
  x.fillStyle = '#fff'; x.font = '900 52px Gabarito, sans-serif'; x.fillText('GRANDPA', 164, 142, 236); x.font = '700 36px Gabarito, sans-serif'; x.fillText('Lab boss', 164, 188); x.fillStyle = '#ffd23c'; x.fillRect(164, 208, 64, 38);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; const f = new T.Mesh(new T.PlaneGeometry(.1, .064), dynMat({ map: t, vertexColors: false, roughness: .35, emissive: col('#ffffff'), emissiveMap: t, emissiveIntensity: .3 }, own)); f.rotation.x = -PI / 2; f.position.y = .0026; M.castShadow = f.castShadow = false; g.add(M, f); g.m = M; return g;
}
function labGlow() {
  const add = (g, c, x, y, z, o = {}) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: o.map ? 0xffffff : col(c), map: o.map || null, transparent: !!o.a, opacity: o.a || 1, side: o.side ?? T.FrontSide, depthWrite: !o.a, fog: false })); m.position.set(x, y, z); if (o.ry) m.rotation.y = o.ry; if (o.rx) m.rotation.x = o.rx; house.add(m); m.userData.c = m.material.color.clone(); if (!o.own) lit.shades.push(m); return m; }, tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
  add(G_.box(1.8, .03, .16, .01), '#eefaff', 4.75, 2.635, 7.75);
  // the tank: the far side of the glass, the bubbles, then the near side
  const { x, z, r, y0, y1 } = TANK, H = y1 - y0, brew = tex(4, 128, (q, w, h) => { const g = q.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffb04a'); g.addColorStop(.12, '#ff8420'); g.addColorStop(1, '#b8400a'); q.fillStyle = g; q.fillRect(0, 0, w, h); });
  add(new T.CylinderGeometry(r, r, H, 36, 1, true), '', x, y0 + H / 2, z, { map: brew, side: T.BackSide }); add(new T.CylinderGeometry(r, r, H, 36, 1, true), '#ff9a3a', x, y0 + H / 2, z, { a: .3 });
  lab.bubs = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), new T.MeshBasicMaterial({ color: col('#ffd9a0'), fog: false }), 26); lab.bubs.frustumCulled = false; house.add(lab.bubs); lab.bubs.userData.c = lab.bubs.material.color.clone(); lit.shades.push(lab.bubs); const q = seeded(3); lab.bub = [...Array(26)].map(() => { const a = q() * TAU, k = Math.sqrt(q()) * (r - .08); return [Math.cos(a) * k, Math.sin(a) * k, q(), .16 + q() * .22, .01 + q() * .022]; });
  // the stand
  lab.ring = add(new T.TorusGeometry(.275, .014, 10, 48), '#7fd4ff', SPOTLIT.x, .955, SPOTLIT.z, { rx: PI / 2 }); lab.beam = add(new T.CylinderGeometry(.3, .25, .62, 36, 1, true), '#7fd4ff', SPOTLIT.x, 1.27, SPOTLIT.z, { a: .1, side: T.DoubleSide, map: null });
  // two screens and a row of lights on the control desk
  add(new T.PlaneGeometry(.56, .42), '', 7.345, 1.47, 6.55, { ry: -PI / 2, map: tex(256, 192, (c, w, h) => { c.fillStyle = '#04180e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f7a48'; c.lineWidth = 2; for (const k of [24, 50, 76]) { c.beginPath(); c.arc(w / 2, h / 2, k, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(w / 2, 10); c.lineTo(w / 2, h - 10); c.moveTo(30, h / 2); c.lineTo(w - 30, h / 2); c.stroke(); c.fillStyle = 'rgba(80,255,150,.35)'; c.beginPath(); c.moveTo(w / 2, h / 2); c.arc(w / 2, h / 2, 76, -1.2, -.5); c.fill(); c.fillStyle = '#8dffb8'; c.beginPath(); c.arc(w / 2 + 34, h / 2 - 34, 6, 0, TAU); c.fill(); c.font = '700 20px Gabarito, sans-serif'; c.fillText('RASCAL', w / 2 + 44, h / 2 - 36); }) });
  add(new T.PlaneGeometry(.56, .42), '', 7.345, 1.47, 7.17, { ry: -PI / 2, map: tex(256, 192, (c, w, h) => { c.fillStyle = '#1c0d02'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffb04a'; c.font = '700 30px Gabarito, sans-serif'; c.fillText('FIZZ LEVEL', 22, 44); for (let i = 0; i < 9; i++) { c.fillStyle = i < 7 ? '#ff8420' : '#5a2c08'; c.fillRect(22 + i * 24, 160 - 14 - i * 9, 17, 14 + i * 9); } }) });
  ['#ff4a3a', '#ffd23c', '#6fff8a', '#5ac8ff', '#ff8a2a', '#6fff8a', '#ffd23c'].forEach((c, i) => { lab.blink.push(add(G_.ball(.018, 10), c, 7.03, .885, 6.5 + i * .12)); });
  lab.led = [add(new T.PlaneGeometry(.13, .075), '#ff3b2a', 3.18, 1.32, LAB.z0 - .1435, { ry: PI, own: 1 })];
}
const labM = new T.Matrix4();
function updateLab(dt, t) {
  const n = nite(), near_ = G.room === 'lab' || G.room === 'garage', shut = G.lablock !== false, c = lab.led[0].material.color, on = me.busy && G.act?.cdoor ? Math.sin(t * 24) > 0 ? 1 : .3 : .75 + .25 * Math.sin(t * 3); if (shut) c.setRGB(on, .06 * on, .03 * on); else c.setRGB(.05, .9, .2); if (n) c.multiplyScalar(.6);
  // whatever is on the stand floats and turns
  const it = G.prize === 'snips' ? snips : treats.find(q => q.id === G.prize); lab.beam.visible = lab.ring.visible = !shut || G.room === 'lab'; if (it && it.lie.visible) { it.lie.position.y = SPOTLIT.y + .05 + .02 * Math.sin(t * 2); it.lie.rotation.y = t * .9; } lab.beam.material.opacity = it && (it === snips ? !me.snips : !it.got) ? .1 + .03 * Math.sin(t * 2.6) : .025;
  if (!near_ || shut && G.state === 'play') return; const { x, z, y0, y1 } = TANK; lab.bub.forEach((b, i) => { const k = (b[2] + t * b[3]) % 1, s = b[4] * (.6 + k * .6); labM.makeScale(s, s, s); labM.setPosition(x + b[0] + Math.sin(t * 3 + i) * .012, lerp(y0, y1 - .03, k), z + b[1]); lab.bubs.setMatrixAt(i, labM); }); lab.bubs.instanceMatrix.needsUpdate = true;
  lab.blink.forEach((m, i) => { m.scale.setScalar(Math.sin(t * (1.7 + i * .6) + i * 2) > -.2 ? 1 : .45); });
}
