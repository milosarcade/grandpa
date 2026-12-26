'use strict';
// The special settings. Olympic runner: he always runs as fast as his bullet charge. Nightmare: very dark, very wrong.
const SCARE = { group: null, flick: 1, dark: 0, nextDark: 16, next: 9, ghost: null, ghostT: 0, ghostNext: 14, ghostOn: 0 };
const RED = new T.Color(0xff3a22), nite = () => G.night ? 1 : 0;

function buildSpecial(scene) {
  const add = (p, m) => (p.add(m), m), canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
  // ---- Olympic runner: a number, and the gold medal he won ----
  const sp = gp.sport = add(gp.torso, new T.Group()), bib = canvas(256, 170, (x, w, h) => { x.fillStyle = '#f7f4ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#12337f'; x.fillRect(0, 0, w, 34); x.fillRect(0, h - 12, w, 12); x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '700 25px Gabarito, sans-serif'; x.fillText('GRANDPA', w / 2, 26); x.fillStyle = '#c3131a'; x.font = '700 122px Gabarito, sans-serif'; x.fillText('78', w / 2, 146); x.fillStyle = '#777'; for (const [a, b] of [[10, 44], [w - 10, 44], [10, h - 20], [w - 10, h - 20]]) { x.beginPath(); x.arc(a, b, 4, 0, TAU); x.fill(); } });
  const bm = add(sp, new T.Mesh(new T.CylinderGeometry(.243, .243, .165, 18, 1, true, -.52, 1.04), dynMat({ map: bib, vertexColors: false, roughness: .9 }))); bm.position.set(0, .13, .016); bm.castShadow = false; bm.receiveShadow = true;
  gp.make(sp, [['skin', '#2257c4', G_.tube([[-.085, .5, .1], [-.075, .42, .2], [0, .318, .268]], .009, 10), 0, 0, 0], ['skin', '#e8e4da', G_.tube([[.085, .5, .1], [.075, .42, .2], [0, .318, .268]], .009, 10), 0, 0, 0], ['metal', '#f6c832', G_.cyl(.04, .04, .009, 26), 0, .283, .274, { rx: PI / 2 }], ['metal', '#a87a10', G_.torus(.034, .003, 22), 0, .283, .279]]);
  // ---- Veteran: his medals ----
  const vet = gp.vet = add(gp.torso, new T.Group()); gp.make(vet, ['#b3202a', '#1f4b8f', '#2f7a3f'].flatMap((c, i) => { const x = -.145 + i * .045, z = .168 + i * .013, y = .325; return [['skin', c, G_.box(.034, .06, .008, .002), x, y, z, { ry: -.42 }], ['skin', '#f2ecd8', G_.box(.01, .061, .0085, .002), x, y, z, { ry: -.42 }], ['metal', i === 1 ? '#d8dce2' : '#e8b83a', G_.cyl(.019, .019, .007, 18), x, y - .05, z + .004, { rx: PI / 2, rz: .42 }]]; }));
  // ---- Nightmare Grandpa: empty eyes with a red spark, needle teeth, claws ----
  const halo = canvas(64, 64, (x, w) => { const g = x.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, 'rgba(255,90,60,1)'); g.addColorStop(.2, 'rgba(255,20,10,.6)'); g.addColorStop(1, 'rgba(160,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); });
  const red = new T.MeshBasicMaterial({ color: 0xff2a14, fog: false }), black = new T.MeshBasicMaterial({ color: 0x020101 }), glow_ = SCARE.glow = new T.SpriteMaterial({ map: halo, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false });
  const eye = (p, x, y, z, r, h) => { const m = add(p, new T.Mesh(new T.SphereGeometry(r, 10, 8), red)), s = add(p, new T.Sprite(glow_)); m.position.set(x, y, z); s.position.set(x, y, z + r); s.scale.setScalar(h); return m; };
  const f = gp.fright = [add(gp.head, new T.Group()), add(gp.jawG, new T.Group()), ...gp.arms.map(A => add(A.b, new T.Group()))];
  for (const s of [-1, 1]) { const m = add(f[0], new T.Mesh(new T.SphereGeometry(.0365, 18, 14), black)); m.position.set(s * .047, .028, .1); eye(f[0], s * .047, .026, .136, .0085, .13); }
  const maw = add(f[0], new T.Mesh(new T.SphereGeometry(.062, 18, 12), black)); maw.scale.set(1, .75, .72); maw.position.set(0, -.098, .078);
  const fang = '#cfc6a2'; gp.make(f[0], [-3, -2, -1, 0, 1, 2, 3].map(i => ['skin', fang, G_.cone(.0075, i % 2 ? .05 : .034, 6), i * .0145, -.086 - (i % 2 ? .008 : 0), .132 - i * i * .0032, { rx: PI }])); gp.make(f[1], [-2.5, -1.5, -.5, .5, 1.5, 2.5].map((i, k) => ['skin', fang, G_.cone(.0075, k % 2 ? .046 : .032, 6), i * .0145, -.02, .104 - i * i * .0032]));
  gp.arms.forEach((A, k) => gp.make(f[2 + k], [-1.5, -.5, .5, 1.5].map(i => ['skin', '#15100c', G_.cone(.009, .1, 6), 0, -.4, i * .023, { rx: PI + i * .1 }])));
  // ---- the house: watching portraits, things scratched on the walls ----
  const g = SCARE.group = add(scene, new T.Group()); g.visible = false;
  for (const d of decals) if (d.draw.him) for (const s of [-1, 1]) { const q = add(g, new T.Group()); q.position.set(d.x, d.y, d.z); q.rotation.y = d.ry; eye(q, s * .09 * d.w, -.006 * d.h, .004, .008, .1); }
  const says = [['hall', 'HE IS AWAKE'], ['hall', 'RUN'], ['telly', 'HE NEVER|SLEEPS'], ['kitchen', 'HE CAN|HEAR YOU'], ['garage', 'NAE WAY OOT'], ['garage', 'IIII IIII IIII|IIII IIII II'], ['landing', 'BEHIND YOU'], ['landing', 'DON’T LOOK|AT HIM'], ['yours', 'HE WAS IN|HERE'], ['bath', 'HE IS IN|THE WALLS'], ['grandpa', 'GET OUT|GET OUT|GET OUT'], ['dining', 'YOU ARE|DINNER'], ['war', 'STILL|FIGHTING'], ['saloon', 'LAST|ORDERS'], ['lab', 'IT’S|ALIVE']], q = seeded(11);
  SCARE.words = says.map(([room, text]) => { const lines = text.split('|'), W = clamp(Math.max(...lines.map(l => l.length)) * .125, .7, 1.5), H = lines.length * .3 + .16, at = freeWall(room, W, H); if (!at) return room + ': no wall free';
    const t = canvas(512, Math.round(512 * H / W), (x, w, h) => { x.lineCap = 'round'; const step = h / lines.length; lines.forEach((l, k) => { const cw = w * .94 / l.length, size = Math.min(step * .74, cw * 1.55); [...l].forEach((ch, i) => { x.save(); x.translate(w * .03 + cw * (i + .5), step * (k + .5) + (q() - .5) * step * .16); x.rotate((q() - .5) * .22); x.font = `700 ${size * (.92 + q() * .2)}px Gabarito, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = 'rgba(96,8,6,.95)'; x.lineWidth = size * .045; for (let n = 0; n < 4; n++) x.strokeText(ch, (q() - .5) * size * .1, (q() - .5) * size * .1); x.fillStyle = 'rgba(70,4,4,.9)'; x.fillText(ch, 0, 0); if (q() > .45 && ch !== ' ') { const X = (q() - .5) * size * .4, L = size * (.3 + q() * .7), G2 = x.createLinearGradient(0, 0, 0, size * .3 + L); G2.addColorStop(0, 'rgba(80,4,4,.95)'); G2.addColorStop(1, 'rgba(60,2,2,0)'); x.strokeStyle = G2; x.lineWidth = size * .04; x.beginPath(); x.moveTo(X, size * .2); x.lineTo(X + (q() - .5) * 3, size * .3 + L); x.stroke(); } x.restore(); }); }); });
    const m = add(g, new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: t, transparent: true, color: 0x8a8a8a, roughness: .8, emissive: 0x3a0503, emissiveMap: t, emissiveIntensity: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))); m.position.set(at.x, at.y, at.z); m.rotation.y = at.ry; m.receiveShadow = true; return room; });
  // ---- the tall man who is not there when you look twice ----
  const man = canvas(256, 512, (x, w, h) => { x.fillStyle = '#000'; x.shadowColor = '#000'; x.shadowBlur = 14; const E = (a, b, c, d, r = 0) => { x.beginPath(); x.ellipse(a, b, c, d, r, 0, TAU); x.fill(); }; E(128, 70, 25, 34); E(128, 42, 62, 9, .05); E(128, 28, 27, 24); x.beginPath(); x.moveTo(82, 128); x.quadraticCurveTo(128, 92, 174, 128); x.lineTo(160, 300); x.lineTo(154, 505); x.lineTo(134, 505); x.lineTo(128, 330); x.lineTo(120, 505); x.lineTo(100, 505); x.lineTo(94, 300); x.fill(); x.lineWidth = 15; x.lineCap = 'round'; x.strokeStyle = '#000'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(128 + s * 40, 130); x.quadraticCurveTo(128 + s * 74, 230, 128 + s * 58, 338); x.stroke(); x.lineWidth = 4; for (const k of [-2, -1, 0, 1, 2]) { x.beginPath(); x.moveTo(128 + s * 58 + k * 3, 338); x.lineTo(128 + s * 58 + k * 9, 392 - Math.abs(k) * 6); x.stroke(); } x.lineWidth = 15; } });
  const gh = SCARE.ghost = add(g, new T.Group()); gh.m = add(gh, new T.Mesh(new T.PlaneGeometry(1.2, 2.4), new T.MeshBasicMaterial({ map: man, transparent: true, opacity: 0, depthWrite: false }))); gh.m.position.y = 1.2; gh.eyes = add(gh, new T.Group()); for (const s of [-1, 1]) eye(gh.eyes, s * .045, 2.08, .02, .012, .17); gh.visible = false;
}
// an empty bit of wall, with nothing standing in front of it
function freeWall(room, w, h) {
  const R = ROOMS[room], fy = R.f * UP, y = Math.min(1.62, 2.3 - h / 2), used = SCARE.used || (SCARE.used = []); let best = null, bs = -1;
  for (const [ax, at, s, ry] of [['x', R.x0, 1, PI / 2], ['x', R.x1, -1, -PI / 2], ['z', R.z0, 1, 0], ['z', R.z1, -1, PI]]) { const [a, b] = ax === 'x' ? [R.z0, R.z1] : [R.x0, R.x1];
    for (let c = a + w / 2 + .2; c <= b - w / 2 - .2; c += .15) {
      const over = (C, W) => Math.abs(C - c) < (w + W) / 2 + .1, X = d => ax === 'x' ? at + s * d : c, Z = d => ax === 'x' ? c : at + s * d;
      if (HOLES.some(q => q.f === R.f && q.ax === ax && Math.abs(q.at - at) < .3 && over(q.c, q.w))) continue; if (decals.some(d => Math.abs(d.y - fy - y) < 1.2 && Math.abs((ax === 'x' ? d.x : d.z) - at) < .3 && over(ax === 'x' ? d.z : d.x, d.w))) continue; if (used.some(u => hyp(u.x - X(0), u.z - Z(0)) < 2.2 && u.f === R.f)) continue;
      let clear = 0; for (let d = .15; d < 2.6; d += .15) { let hit = false; for (const k of [-w / 2, 0, w / 2]) { const px = X(d) + (ax === 'z' ? k : 0), pz = Z(d) + (ax === 'x' ? k : 0); if (inStair(px, pz) || solids.some(q => q.y1 > fy + y - h / 2 && q.y0 < fy + y + h / 2 && px > q.x0 && px < q.x1 && pz > q.z0 && pz < q.z1)) hit = true; } if (hit) break; clear = d; }
      if (clear > .9 && clear + .3 * Math.random() > bs) { bs = clear + .3 * Math.random(); best = { x: X(.092), y: fy + y, z: Z(.092), ry, f: R.f }; }
    } }
  if (best) used.push(best); return best;
}
// switch the looks on or off
function setSpecial() {
  const n = nite(), M = gp.mats; document.body.classList.toggle('night', !!n); gp.sport.visible = !!G.oly; for (const q of gp.dozer) q.visible = !!G.bull; gp.vet.visible = G.modeId === 'veteran'; for (const q of gp.fright) q.visible = !!n; SCARE.group.visible = !!n; gp.root.scale.set(n ? .93 : 1, n ? 1.08 : 1, n ? .93 : 1);
  gp.skin0 = new T.Color(n ? 0x8fa39c : G.crash ? 0xffa08c : 0xffffff); M.skin.color.copy(gp.skin0); M.knit.color.set(n ? 0x5a5650 : 0xffffff); M.pj.color.set(n ? 0x8a8f8c : 0xffffff); M.tart.color.set(n ? 0x6a5a5a : 0xffffff);
  U.uNight.value = n; scene.fog.color.set(n ? 0x040102 : 0x05070d); scene.background.copy(scene.fog.color); scene.fog.density = n ? .055 : .035; torch.color.set(n ? 0xdfe6cc : 0xfff0d0); torch.angle = n ? .42 : .5; torch.distance = n ? 15 : 13; torch.penumbra = n ? .95 : .62;
  for (const m of lit.shades) { m.material.color.copy(m.userData.c); if (n) { const c = m.material.color, l = c.r * .3 + c.g * .5 + c.b * .2; c.setRGB(l * .3, l * .06, l * .035); } } lit.tv.material.color.setScalar(n ? .5 : 1);
  snd.deep = !!n; SCARE.dark = 0; SCARE.nextDark = 16; SCARE.next = 8; SCARE.ghostNext = 12; SCARE.ghostOn = 0; SCARE.ghost.visible = false;
}
// every frame: lamps that fail, whispers, and somebody standing at the end of the room
function updateSpecial(dt, t) {
  const mad = G.state === 'play' && G.time < gp.rage ? 1 : 0; gp.mad = damp(gp.mad || 0, mad, mad ? 14 : 4, dt); if (gp.mad > .01) gp.mats.skin.color.copy(gp.skin0).lerp(RED, gp.mad * .8); else gp.mats.skin.color.copy(gp.skin0);   // furious: he goes red in the face
  if (!G.night) { SCARE.flick = 1; return; } const S = SCARE, play = G.state === 'play';
  if (play && !CALM) { if ((S.nextDark -= dt) < 0) { S.nextDark = rand(18, 34); S.dark = rand(1.4, 2.4); snd.powerDown(); } S.dark -= dt; } const out = S.dark > 0 ? 0 : 1, wob = CALM ? .8 : .72 + .28 * Math.sin(t * 5.1) * Math.sin(t * 1.9);
  S.flick = damp(S.flick, out * wob, 14, dt); S.glow.opacity = .8 + .2 * Math.sin(t * 2.3);
  if (G.state === 'title') { torch.intensity = 2.3; torch.angle = .5; } else torch.angle = .42;
  if (play) {
    const near_ = !HELPLESS.includes(gp.state) ? clamp(1.3 - (gp.d ?? 9) / 5, 0, 1) : 0; torch.intensity *= CALM ? 1.6 : 1.75 * (1 - near_ * .55 * (.5 + .5 * Math.sin(t * 11) * Math.sin(t * 3.7))); near.intensity = .1;
    if ((S.next -= dt) < 0) { S.next = rand(7, 16); pick([() => snd.whisper(rand(-1, 1)), () => snd.creak(rand(-1, 1)), () => snd.whisper(rand(-1, 1))])(); }
  }
  const g = S.ghost; if (S.ghostOn > 0) { S.ghostOn -= dt; const d = hyp(g.position.x - me.x, g.position.z - me.z); if (d < 2.6 || !play) S.ghostOn = Math.min(S.ghostOn, .12); g.rotation.y = Math.atan2(me.x - g.position.x, me.z - g.position.z); const o = clamp(Math.min(S.ghostOn / .25, (S.ghostL - S.ghostOn) / .5), 0, 1); g.m.material.opacity = .94 * o; g.eyes.visible = o > .5; g.visible = S.ghostOn > 0; }
  else if (play && (S.ghostNext -= dt) < 0) { S.ghostNext = .3; const f = floorOf(me.x, me.z, me.y); if (!inStair(me.x, me.z)) for (let i = 0; i < 14; i++) { const a = me.yaw + PI + rand(-.42, .42), d = rand(3.6, 7), x = me.x + Math.sin(a) * d, z = me.z + Math.cos(a) * d; if (!roomAt(x, z, me.y) || inStair(x, z) || NAV.ok[cellOf(x, z, f)] !== 1 || !canSee(me.x, me.eye, me.z, x, f * UP + 1.6, z) || hyp(x - gp.x, z - gp.z) < 2) continue; g.position.set(x, f * UP, z); S.ghostL = S.ghostOn = rand(1.1, 2); S.ghostNext = rand(16, 32); snd.breath(); break; } }
}
