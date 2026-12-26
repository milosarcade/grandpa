// ---------- the string round the honey, and the scissors that cut it ----------
const CUT = 2.4, STRANDS = 3;                        // seconds to cut all of it, one snip for each strand
const SPOTLIT_AT = [4.75, 1.0, 7.05];                // the glowing stand in the lab
// Where the scissors can turn up, one of these each game: x, height above that floor, z, which way they point, floor
const SNIP_AT = [
  { room: 'hall', at: [-1.72, .852, .08], ry: .2, f: 0 }, { room: 'telly', at: [-3.18, .892, .4], ry: 1.2, f: 0 }, { room: 'telly', at: [-6.0, .024, 3.7], ry: 2.2, f: 0 },
  { room: 'kitchen', at: [-4.72, .786, -1.78], ry: 1.9, f: 0 }, { room: 'garage', at: [4.62, .722, 2.3], ry: .7, f: 0 }, { room: 'garage', at: [4.05, .934, -4.42], ry: 1.3, f: 0 },
  { room: 'landing', at: [.55, .026, -4.3], ry: 1.1, f: 1 }, { room: 'yours', at: [-5.75, .642, .55], ry: 2.6, f: 1 }, { room: 'bath', at: [-4.8, .02, -2.6], ry: .5, f: 1 },
  { room: 'grandpa', at: [5.08, .77, 4.52], ry: 1.7, f: 1 }, { room: 'grandpa', at: [5.75, .706, .45], ry: 2.3, f: 1 }, { room: 'garden', at: [3.7, .462, -10.5], ry: 1.4, f: 0 }, { room: 'garden', at: [-2.9, .02, -12.3 + BACK], ry: .4, f: 0 },
  { room: 'dining', at: [.36, .787, -7.5], ry: .3, f: 0 }, { room: 'war', at: [1.42, .468, -7.4], ry: 1.2, f: 1 },
  // in the locked saloon: on the bar, the poker table, the corner barrel, the piano stool and the floor behind the bar. h: a smaller glow, for small places. Only used for the 2 things that are always in there
  ...[[4.35, 1.064, -8.46, .6], [4.96, .79, -6.4, 2.1], [7.04, .912, -9.52, 1.0, .72], [2.86, .499, -6.2, .4, .42], [5.9, .026, -9.2, 1.7]].map(([x, y, z, ry, h]) => ({ room: 'saloon', at: [x, y, z], ry, f: 0, h })),
  // by each of the 6 places in the greenhouse. w: these come up less often, so all 6 together count as two places
  ...[[-5.06, .868, -7.62, .5], [-4.74, .022, -9.1, 2.3], [-4.7, .022, -6.9, .9], [-2.76, .798, -7.86, 1.8], [-3.0, .022, -9.2, 2.7], [-2.98, .022, -6.9, 1.3]].map(([x, y, z, ry]) => ({ room: 'greenhouse', at: [x, y, z], ry, f: 0, w: 1 / 3 })),
  // in the secret lab. On the stand: only for the one thing that is always there. Then by the bench drawer and on the filing cabinet: these come up half as often
  { room: 'lab', at: [SPOTLIT_AT[0], SPOTLIT_AT[1], SPOTLIT_AT[2]], ry: 0, f: 0, h: .7, stand: 1 }, { room: 'lab', at: [3.4, .927, 8.56], ry: 1.1, f: 0, w: .5 }, { room: 'lab', at: [7.08, 1.124, 5.5], ry: .8, f: 0, h: .7, w: .5 },
], STAND = SNIP_AT.findIndex(p => p.stand);
const snipLight = ownLight(), snips = { strands: [] }; let snipT = 0;
function makeScissors(own) {      // two halves that turn on a screw. The blades point to -z
  const g = new T.Group(), mat = dynMat({ roughness: .28, metalness: .35, emissive: col('#ffffff'), emissiveIntensity: .05 }, own); g.halves = [];
  for (const s of [-1, 1]) {
    const b = new Batch(); b.add(G_.cone(.0195, .15, 4), '#a9b8c2', s * .0055, s * .0026, -.068, -PI / 2, 0, 0, 1, 1, .2); b.add(G_.tube([[s * .003, s * .002, -.004], [-s * .01, s * .002, .026], [-s * .021, 0, .05]], .0068, 10), '#9fb0ba');
    b.add(G_.torus(.0235, .0078, 22), '#e0262e', -s * .031, 0, .079, PI / 2, 0, -s * .2, .92, 1.25, 1); if (s > 0) b.add(G_.cyl(.0068, .0068, .014, 14), '#f4d35e', 0, 0, 0);
    const m = new T.Mesh(b.geometry(), mat); m.castShadow = false; g.add(m); g.halves.push([m, s]);
  }
  g.open = a => { for (const [m, s] of g.halves) m.rotation.y = -s * a; }; g.open(.2); return g;
}
function tieString(jar) {         // butcher's string: two loops over the lid, one round the neck, and a bow
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#fff3d6'; x.fillRect(0, 0, 32, 32); x.strokeStyle = '#c3131a'; x.lineWidth = 9; for (const o of [-32, 0, 32]) { x.beginPath(); x.moveTo(o - 4, 36); x.lineTo(o + 36, -4); x.stroke(); }
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(26, 1); const m = new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .3, roughness: .9 }), R = .0031;
  const line = (pts, closed) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V3(...p)), closed, 'catmullrom', .35), 90, R, 7, closed), m), loop = a => line([[.05, .001], [.0595, .012], [.0595, .05], [.0595, .084], [.0535, .1], [.0515, .128], [.044, .1335], [0, .135], [-.044, .1335], [-.0515, .128], [-.0535, .1], [-.0595, .084], [-.0595, .05], [-.0595, .012], [-.05, .001], [0, -.001]].map(([r, y]) => [Math.cos(a) * r, y, Math.sin(a) * r]), true);
  const neck = line([...Array(18)].map((_, i) => [Math.cos(i / 18 * TAU) * .0585, .0865 + Math.sin(i * 1.7) * .0008, Math.sin(i / 18 * TAU) * .0585]), true);
  const top = new T.Group(); top.add(loop(PI / 4)); for (const s of [-1, 1]) { top.add(line([[0, .139, 0], [s * .02, .158, .006], [s * .043, .16, .012], [s * .04, .143, .014], [s * .016, .138, .005]], true)); top.add(line([[0, .139, .002], [s * .013, .142, .022], [s * .02, .137, .046], [s * .027, .118, .058]], false)); } const knot = new T.Mesh(G_.ball(.0068, 10), m); knot.position.y = .14; top.add(knot);
  const out = [neck, loop(-PI / 4), top]; jar.add(...out); return out;       // cut in this order, so the bow goes last
}
function buildScissors(scene) {
  snips.lie = makeScissors(snipLight); snips.lie.scale.setScalar(1.35); snips.lie.visible = false; scene.add(snips.lie);
  const soft = document.createElement('canvas'); soft.width = soft.height = 64; { const x = soft.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#777'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
  const h = new T.Mesh(new T.PlaneGeometry(.6, .6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(soft), color: col('#bfe6ff'), transparent: true, opacity: .3, blending: T.AdditiveBlending, depthWrite: false, fog: false })); h.rotation.x = -PI / 2; h.position.y = -.004; snips.lie.add(h); snips.halo = h;
  const star = document.createElement('canvas'); star.width = star.height = 64; const x = star.getContext('2d'); x.translate(32, 32); x.fillStyle = '#fff'; for (const r of [0, PI / 2]) { x.save(); x.rotate(r); x.beginPath(); x.moveTo(-31, 0); x.quadraticCurveTo(0, -3, 31, 0); x.quadraticCurveTo(0, 3, -31, 0); x.fill(); x.restore(); } x.beginPath(); x.arc(0, 0, 5, 0, TAU); x.fill();
  snips.glint = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(star), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); snips.lie.add(snips.glint); snips.glint.position.set(.004, .02, -.05);
  snips.strands = tieString(jars.fridge);
  snips.hand = handCan.clone(); snips.hand.remove(snips.hand.children[snips.hand.children.length - 1]); const s = snips.held = makeScissors(handLight); s.position.set(.0, .034, -.118); s.rotation.set(.42, -.16, .5); s.scale.setScalar(1.3); snips.hand.add(s); hands.add(snips.hand); snips.hand.visible = false;
}
function hideScissors() {         // a new game: tie the string again and put the scissors somewhere new
  let i = STAND; if (G.prize !== 'snips') do i = Math.random() * SNIP_AT.length | 0; while (i === snips.last || SNIP_AT[i].stand || (SNIP_AT[i].room === 'saloon') !== G.stock.includes('snips') || Math.random() > (SNIP_AT[i].w || 1)); snips.last = i; putScissors(i); me.snips = false; me.showS = 0; G.cut = 0;
}
function putScissors(i) { const p = SNIP_AT[i]; snips.at = p; snips.x = p.at[0]; snips.y = p.f * UP + p.at[1]; snips.z = p.at[2]; snips.lie.position.set(snips.x, snips.y + .006, snips.z); snips.lie.rotation.y = p.ry; snips.halo.scale.setScalar(p.h || 1); lightUp(snipLight, snips.x, snips.y + .25, snips.z, 9); }
const tied = () => G.honey && G.cut < CUT;
function snipping(a) {            // a is where the cut was, one tick ago
  const n = CUT / STRANDS; if (Math.floor(a / n) !== Math.floor(Math.min(G.cut, CUT) / n + 1e-6)) { snd.snip(); note(pick(['Snip!', 'Snip snip!']), 1); }
}
function takeScissors() { me.snips = true; me.showS = G.time + 1.8; snd.snip(); snd.tone('sine', 880, 880, .25, .1, .05); hud(); note(G.honey ? 'Scissors! Now you can cut the string off the honey in the fridge.' : 'Scissors!', 4); }
function updateScissors(dt, t) {
  const play = G.state === 'play' || G.state === 'dead', L = snips.lie; L.visible = play && !me.snips && !!snips.at; if (L.visible) { snips.halo.material.opacity = .5 + .2 * Math.sin(t * 4); const g = Math.max(0, Math.sin(t * 2.2)) ** 6; snips.glint.scale.setScalar(.02 + g * .2); snips.glint.material.rotation = t * .5; L.halves && L.open(.2); }
  const n = CUT / STRANDS; snips.strands.forEach((s, i) => { const off = !G.honey || G.cut >= n * (i + 1) - 1e-6; s.fall = off ? Math.min(1, (s.fall || 0) + dt * 2.6) : 0; s.visible = s.fall < 1; s.position.y = -s.fall * s.fall * .09; s.scale.set(1 + s.fall * .5, 1 - s.fall * .75, 1 + s.fall * .5); });
  // in your hand: they open and shut once for every strand
  const cutting = me.busy && G.act && G.act.fridge && tied() && me.snips, q = snips.q = damp(snips.q ?? 0, cutting ? 1 : 0, 9, dt), H = snips.hand; if (cutting) snipT = Math.abs(Math.sin(G.cut / n * PI)); H.visible = me.upS > .02 && !!me.snips; if (!H.visible) return; const p = camera.aspect < 1;
  snips.held.open(.04 + .42 * snipT * q + .1 * (1 - q)); H.position.set(lerp(p ? -.13 : -.23, p ? -.05 : -.09, q), lerp(-.55, -.185 + q * .035, me.upS) + Math.sin(me.bob * 2) * .005, lerp(-.42, -.47, q)); H.rotation.set(.1, -.3 + q * .1, .05);
}
