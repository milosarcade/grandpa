'use strict';
// A piece of paper on the dining table. Hold Use for 1 second and you can draw a picture. Grandpa comes to look at it for 7 seconds, and he is never impressed.
const paper = { paper: true, x: .43, y: .786, z: -6.71, view: [.43, -6.17], strokes: [], light: ownLight() };      // view: where he stands to look at it
const LOOKS = 7, SCOFF = 1.5, HURRY = 2.6;      // seconds he looks, seconds he shakes his head, and how fast he comes to see it
// G.art: 0 no picture yet, 1 he is on his way, 2 he is looking at it, 3 he has seen it
const CRAYONS = [['Black', '#25222a'], ['Brown', '#8a5228'], ['Red', '#d8262c'], ['Orange', '#f47b16'], ['Yellow', '#f8c81c'], ['Green', '#2f9a43'], ['Blue', '#2568c8'], ['Pink', '#ec5f9d']];
const pad = { colour: 0, thick: false, line: null, idle: 0, far: 0, wax: {} };

// ---------- crayon on paper ----------
function wax(ctx, c) {      // solid colour with the holes that rough paper leaves, always in the same places, so drawing over a line doesn't change it
  if (pad.wax[c]) return pad.wax[c]; const n = 160, k = document.createElement('canvas'); k.width = k.height = n; const x = k.getContext('2d'), q = seeded(11), I = x.createImageData(n, n), rgb = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  for (let i = 0; i < n * n; i++) { const v = q(); I.data.set([...rgb, v < .13 ? 0 : v < .2 ? 120 : 255], i * 4); } x.putImageData(I, 0, 0); return pad.wax[c] = ctx.createPattern(k, 'repeat');
}
function inkFrom(ctx, s, from) {      // the part of a stroke from point number `from` on, as one smooth line
  const P = s.p; ctx.strokeStyle = wax(ctx, s.c); ctx.lineWidth = s.w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); const mid = i => [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2];
  if (P.length === 1) { ctx.moveTo(P[0][0], P[0][1]); ctx.lineTo(P[0][0] + .1, P[0][1]); } else { const a = Math.max(0, from - 2); ctx.moveTo(...(a ? mid(a) : P[0])); for (let i = a + 1; i < P.length - 1; i++) ctx.quadraticCurveTo(P[i][0], P[i][1], ...mid(i)); ctx.lineTo(...P[P.length - 1]); }
  ctx.stroke();
}
function repaint() {
  const c = pad.ctx, w = pad.el.width, h = pad.el.height; c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, w, h); for (const s of paper.strokes) inkFrom(c, s, 0); paper.tex.needsUpdate = true;
  const none = !paper.strokes.length; for (const id of ['dshow', 'dundo', 'dclear']) $(id).disabled = none;
}
function markIt() {      // his marks, in red crayon: 0 out of 10
  const c = pad.ctx, R = '#d8262c', ring = (x, y, a, b, e = 0) => inkFrom(c, { c: R, w: 17, p: [...Array(27)].map((_, i) => { const q = -1.9 + i / 26 * (TAU + e); return [x + Math.cos(q) * a * (1 + i * e * .004), y + Math.sin(q) * b]; }) }, 0), line = (...p) => inkFrom(c, { c: R, w: 17, p }, 0);
  c.save(); c.translate(800, 612); c.rotate(-.16); c.fillStyle = 'rgba(251,248,238,.82)'; c.beginPath(); c.ellipse(0, 0, 178, 112, 0, 0, TAU); c.fill(); ring(-92, 0, 30, 46); line([-46, 52], [-12, -54]); line([18, -30], [38, -46], [38, 46]); ring(92, 0, 30, 46); ring(0, 0, 182, 114, 1.1); c.restore(); paper.tex.needsUpdate = true;
}
function freshPaper() { G.art = 0; paper.strokes = []; pad.line = null; repaint(); }

// ---------- drawing ----------
function openPad() { G.state = 'draw'; release(); pad.idle = 9; $('draw').hidden = false; $('hud').hidden = true; snd.mood(0, 0); snd.rustle(); repaint(); $('draw').focus({ preventScroll: true }); }
function closePad(show) {
  if (G.state !== 'draw' || show && !paper.strokes.length) return; pad.line = null; paper.tex.needsUpdate = true; $('draw').hidden = true; $('hud').hidden = false; G.state = 'play'; held.clear(); act(false); lock(); snd.rustle();
  if (show) { G.art = 1; note('Grandpa\u2019s coming to look at your picture!', 3.5); if (gp.state === 'panic') setState('look'); }
}
function undoLine() { if (pad.line) return; paper.strokes.pop(); repaint(); }
function buildPad() {
  pad.el = $('sheet'); pad.ctx = pad.el.getContext('2d');
  CRAYONS.forEach(([n, c], i) => { const b = document.createElement('button'); b.style.setProperty('--c', c); b.setAttribute('aria-label', n + ' crayon'); b.setAttribute('aria-pressed', String(i === pad.colour)); b.append(document.createElement('i')); b.addEventListener('click', () => { pad.colour = i; [...$('crayons').children].forEach((q, k) => q.setAttribute('aria-pressed', String(k === i))); }); $('crayons').append(b); });
  const at = e => { const r = pad.el.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * pad.el.width, (e.clientY - r.top) / r.height * pad.el.height]; };
  const more = e => { const L = pad.line; if (!L || e.pointerId !== pad.id) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = at(q), l = L.p[L.p.length - 1], d = hyp(p[0] - l[0], p[1] - l[1]); if (d < 2.5) continue; L.p.push(p); inkFrom(pad.ctx, L, L.p.length - 1); if ((pad.far += d) > 110) { pad.far = 0; snd.scribble(); } } };
  const end = e => { if (!pad.line || e.pointerId !== pad.id) return; pad.line = null; repaint(); };
  pad.el.addEventListener('pointerdown', e => { if (G.state !== 'draw' || pad.line || e.button > 0) return; e.preventDefault(); pad.id = e.pointerId; try { pad.el.setPointerCapture(e.pointerId); } catch (_) {} pad.line = { c: CRAYONS[pad.colour][1], w: pad.thick ? 46 : 18, p: [at(e)] }; paper.strokes.push(pad.line); inkFrom(pad.ctx, pad.line, 0); snd.scribble(); });
  pad.el.addEventListener('pointermove', more); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.el.addEventListener(n, end);
  $('dthick').addEventListener('click', () => { pad.thick = !pad.thick; $('dthick').setAttribute('aria-pressed', String(pad.thick)); }); $('dundo').addEventListener('click', undoLine); $('dclear').addEventListener('click', () => { paper.strokes = []; repaint(); });
  $('dshow').addEventListener('click', () => closePad(true)); $('dback').addEventListener('click', () => closePad(false));
  addEventListener('keydown', e => { if (G.state !== 'draw' || e.repeat) return; if (e.code === 'Escape') closePad(false); else if (e.code === 'KeyZ' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); undoLine(); } });
}
function paperLabel(K) { return G.art === 0 ? [K + (paper.strokes.length ? 'finish your picture' : 'draw a picture'), true] : [G.art === 3 ? 'Your picture. Grandpa gave it 0 out of 10.' : G.art === 2 ? 'Grandpa is looking at your picture.' : 'Your picture. Grandpa is coming to see it.', false]; }
const paperHint = r => r === 'dining' && G.art === 0 ? 'There\u2019s paper and crayons on the table\u2026' : '';

// ---------- on the table ----------
function buildPaper(sc) {
  buildPad(); const t = paper.tex = new T.CanvasTexture(pad.el); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
  const g = paper.obj = new T.Group(), L = paper.light, m = new T.Mesh(new T.PlaneGeometry(.3, .225), dynMat({ map: t, vertexColors: false, roughness: .95, emissive: col('#ffffff'), emissiveMap: t, emissiveIntensity: .1 }, L)); m.rotation.x = -PI / 2; m.receiveShadow = true; g.add(m); g.position.set(paper.x, paper.y, paper.z); g.rotation.y = -.09;
  const b = new Batch(), wee = (c, x, z, a) => { b.add(G_.cyl(.0062, .0062, .062, 10), c, x, .0066, z, PI / 2, 0, a); b.add(G_.cyl(.0002, .0056, .014, 10), c, x + Math.sin(a) * -.038, .0066, z + Math.cos(a) * .038, PI / 2, 0, a); };
  [[2, -.36, .02, .5], [6, -.44, -.03, -.9], [4, -.5, .045, 2.2], [5, -.57, -.01, .2], [7, -.4, .085, 1.5]].forEach(([i, x, z, a]) => wee(CRAYONS[i][1], x, z, a)); const w = new T.Mesh(b.geometry(), dynMat({ roughness: .5 }, L)); g.add(w); sc.add(g); freshPaper(); lightUp(L, paper.x, paper.y + .25, paper.z, 9);
}
function updatePaper(dt) { if (G.room === 'dining' || G.room === 'hall' || outdoors(G.room)) lightUp(paper.light, paper.x, paper.y + .25, paper.z, dt); }

// ---------- what he thinks of it ----------
function goSee(base, dt) {      // he drops everything to come and see. He won't touch you on the way
  if (gp.state !== 'art') { setState('art'); gp.repath = 0; gp.corner = false; gp.look = 0; } const [x, z] = paper.view; walkTo(x, z, 0, Math.max(base, HURRY), dt);
  if (hyp(gp.x - x, gp.z - z) < .3 && Math.abs(gp.y) < .06) { gp.speed = 0; setState('judge'); G.art = 2; if (gp.d < 5) note('He\u2019s looking at your picture! Run!', 2.6); return; }
  feet(dt);
}
function judge(dt) {
  const u = gp.t, at = q => u >= q && u - dt < q, [x, z] = paper.view; gp.look = 0; gp.x = damp(gp.x, x, 6, dt); gp.z = damp(gp.z, z, 6, dt); gp.ry += angDiff(Math.atan2(paper.x - x, paper.z - z), gp.ry) * Math.min(1, dt * 8);
  if (at(.5)) snd.rustle(); if (at(1.6) || at(4.4)) snd.hmm(); if (at(LOOKS)) { G.art = 3; markIt(); snd.scribble(); say('trash', true, 3.6); gp.talk = 2.6; }
  if (u >= LOOKS + SCOFF) { setState('look'); gp.t = 1.2; gp.lost = 0; }
}
