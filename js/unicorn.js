'use strict';
// The locked greenhouse, the green key that opens it, and the unicorn inside. Feed her a strawberry and a carrot and she jumps you over the house.
const RIDE = 11.4, FEED = 1.2;                       // seconds the ride lasts, seconds to eat one thing
const STALL = { x: -5.02, z: -10.6, ry: PI }, LEAP = { x: -.6, from: -15.2, to: 14, top: 13 }, TURN_Z = -17.9;
const uni = { fed: {}, joy: 0, ry: PI, gait: 0, y: 0, rear: 0, uni: true, x: -4.72, z: -11.15, R: 1.9 }; uni.at = 1.25;
// Things that lie about in random places. me[id] is true once you have it. home: always in this one place, on his TV chair
const treats = [{ id: 'gkey', n: 'green key', c: '#7dffa0', key: true }, { id: 'berry', n: 'strawberry', c: '#ff9ab0' }, { id: 'carrot', n: 'carrot', c: '#ffc07a' }, { id: 'rkey', n: 'red key', c: '#ff7a70', key: true }, { id: 'card', n: 'keycard', c: '#6ac4ff', key: true },
  { id: 'pkey', n: 'Grandpa\u2019s key', c: '#ffa040', key: true, home: { room: 'telly', at: [-4.86, .548, 2.45], ry: .9, f: 0, h: .55 } }].map(q => ({ ...q, treat: true, light: ownLight() }));

// ---------- the lock ----------
const nav2 = [];                                     // where Grandpa can walk: 1 is added while the greenhouse is locked, 2 while the saloon is, 4 while his bedroom is, 8 while the lab is
const gdoors = [HOUSE_G.z0 - .16, HOUSE_G.z1 + .16].map(z => ({ gdoor: true, x: (HOUSE_G.d0 + HOUSE_G.d1) / 2, y: 1.05, z, R: 1.7 }));
function shutDoors(on) { for (const s of HOUSE_G.shut) s.y1 = on ? HOUSE_G.e : -1; for (const p of HOUSE_G.shutP) p[3] = on ? HOUSE_G.e : -1; }
function buildNavs() {      // one map with every door open, what each lock closes, and from those a map for every mix of locks
  const L = [[shutDoors, 'greenhouse'], [shutDen, 'saloon'], [shutRoom, 'grandpa'], [shutLab, 'lab']], size = NAV.nx * NAV.nz; for (const [f] of L) f(false); buildNav(); const open = NAV.ok;
  const gone = L.map(([f, room]) => { f(true); buildNav(); f(false); const y = ROOMS[room].f * UP, o = ROOMS[room].f * size, out = []; for (let k = 0; k < open.length; k++) if (open[k] && !NAV.ok[k]) out.push(k); for (let j = 0; j < NAV.nz; j++) for (let i = 0; i < NAV.nx; i++) if (roomAt(-7.5 + (i + .5) * NAV.s, NAV.z0 + (j + .5) * NAV.s, y) === room) out.push(o + j * NAV.nx + i); return out; });
  for (let k = 0; k < 16; k++) { const ok = open.slice(), cost = new Uint8Array(ok.length); gone.forEach((c, q) => { if (k & 1 << q) for (const i of c) ok[i] = 0; }); navCost(ok, cost); nav2[k] = [ok, cost]; } for (const [f] of L) f(true); [NAV.ok, NAV.cost] = nav2[15];
}
function setNav() { [NAV.ok, NAV.cost] = nav2[+G.locked + 2 * G.redlock + 4 * G.roomlock + 8 * G.lablock]; gp.path = null; gp.repath = 0; }
function setLock(on) { G.locked = on; shutDoors(on); setNav(); HOUSE_G.doors.forEach(m => { m.want = on ? 0 : 1; }); uni.locks.forEach(m => { m.visible = on; }); }
function openGreenhouse() { me.gkey = false; setLock(false); snd.lock(); snd.clink(); snd.drawer(); me.noise = 7; hud(); note('It\u2019s open! Wait, is that a unicorn?', 3.5); }

// ---------- the green key, the strawberry and the carrot ----------
function makeTreat(id, own) {
  if (id === 'card') return makeCard(own);
  const b = new Batch(), g = new T.Group(); let e = '#ffffff', m = .05, rough = .35;
  const isKey = /key$/.test(id);
  if (isKey) {
    const [c, d, glow_] = { gkey: ['#27b552', '#8af0a4', '#1f9a45'], rkey: ['#d8141c', '#ffb0a0', '#e0161c'], pkey: ['#f07a12', '#ffd9a0', '#ff7a12'] }[id]; if (id === 'rkey') b.add(starGeo(.044, .019, .012), c, 0, 0, .066, -PI / 2); else if (id === 'pkey') b.add(hatGeo(.056, .013), c, 0, 0, .046, PI / 2); else for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + PI / 2; b.add(G_.torus(.02, .0075, 18), c, Math.cos(a) * .022, 0, .062 + Math.sin(a) * .022, PI / 2); } if (id === 'pkey') b.add(G_.box(.054, .0145, .008, .001), '#5a2a0c', 0, 0, .053); else b.add(G_.ball(.012, 10), d, 0, .004, .062, 0, 0, 0, 1, .7, 1); b.add(G_.cyl(.0078, .0078, .12, 12), c, 0, 0, -.03, PI / 2); for (const [z, w] of [[-.082, .034], [-.06, .024], [-.04, .03]]) b.add(G_.box(w, .01, .011, .002), c, w / 2, 0, z); b.add(G_.torus(.0098, .003, 14), d, 0, 0, .022); e = glow_; m = .5; rough = .25;
  } else if (id === 'berry') {
    b.add(G_.lathe([[0, -.058], [.014, -.052], [.03, -.03], [.041, -.002], [.043, .018], [.034, .034], [0, .04]], 24), '#e01f2f'); for (let i = 0; i < 26; i++) { const t = (i + .5) / 26, y = lerp(-.044, .026, t), r = y < 0 ? lerp(.041, .019, clamp(-y / .044, 0, 1)) : .043, a = i * 2.4; b.add(G_.ball(.0028, 6), '#ffe08a', Math.cos(a) * r, y, Math.sin(a) * r); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; b.add(G_.cone(.0095, .036, 6), '#3f9a3a', Math.cos(a) * .019, .041, Math.sin(a) * .019, Math.sin(a) * 1.75, 0, -Math.cos(a) * 1.75, 1, 1, .5); } b.add(G_.cyl(.003, .004, .026, 7), '#5fae4a', 0, .054, 0); e = '#e01f2f'; m = .22;
  } else {
    b.add(G_.lathe([[0, -.115], [.006, -.108], [.016, -.05], [.024, .02], [.03, .07], [.028, .088], [.018, .096], [0, .097]], 20), '#f07a1e'); for (const [y, r] of [[-.06, .0152], [-.02, .0196], [.022, .0246], [.056, .0288]]) b.add(G_.torus(r, .0014, 18, PI * 1.2), '#c9560e', 0, y, 0, PI / 2, 0, y * 40);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, k = .012 + (i % 3) * .009; b.add(G_.tube([[Math.cos(a) * .008, .094, Math.sin(a) * .008], [Math.cos(a) * k, .13, Math.sin(a) * k], [Math.cos(a) * k * 2.1, .172 - (i % 2) * .02, Math.sin(a) * k * 2.1]], .0042, 6), i % 2 ? '#4fae3f' : '#3a8f33'); for (let q = 0; q < 2; q++) b.add(G_.ball(.009, 6), '#5fc04c', Math.cos(a) * k * (1.5 + q * .6), .148 + q * .02 - (i % 2) * .016, Math.sin(a) * k * (1.5 + q * .6), 0, a, 0, 1, .7, .6); } e = '#f07a1e'; m = .2;
  }
  const M = new T.Mesh(b.geometry(), dynMat({ roughness: rough, metalness: isKey ? .35 : 0, emissive: col(e), emissiveIntensity: m }, own)); M.castShadow = false; g.add(M); g.m = M; return g;
}
function hideTreats() {       // a new game: three different places, and none of them where the scissors are. No game can get stuck: the keycard is never in the greenhouse, the saloon or the lab, the red key can be in the lab, the green key in the lab or the saloon, and Grandpa's key is always on his TV chair
  const used = [snips.last]; for (const q of treats) { if (q.home) { me[q.id] = q.got = false; putTreat(q); continue; } let i = STAND; if (G.prize !== q.id) do i = Math.random() * SNIP_AT.length | 0; while (used.includes(i) || i === q.last || SNIP_AT[i].stand || q.id === 'card' && SNIP_AT[i].room === 'lab' || (SNIP_AT[i].room === 'saloon') !== G.stock.includes(q.id) || q.key && SNIP_AT[i].room === 'greenhouse' || Math.random() > (SNIP_AT[i].w || 1)); q.last = i; used.push(i); me[q.id] = q.got = false; putTreat(q, i); }
  uni.fed = {}; uni.joy = 0; me.showT = 0; Object.assign(uni, { ry: STALL.ry, y: 0, rear: 0 }); G.redlock = G.roomlock = G.lablock = true; setLock(true); setDen(true); setRoom(true); setLab(true);
}
function putTreat(q, i) { const p = q.home || SNIP_AT[i]; q.at = p; q.x = p.at[0]; q.y = p.f * UP + p.at[1]; q.z = p.at[2]; q.lie.position.set(q.x, q.y + (q.key ? .012 : q.id === 'berry' ? .072 : .038), q.z); q.lie.rotation.y = p.ry; q.halo.scale.setScalar(p.h || 1); lightUp(q.light, q.x, q.y + .25, q.z, 9); }
const lying = r => treats.filter(q => !q.home && !q.got && q.at.room === r);
function takeTreat(q) {
  me[q.id] = q.got = true; me.showT = G.time + 1.8; me.showId = q.id; snd.tone('sine', 880, 880, .25, .1, .05); snd.tone('sine', 1320, 1320, .3, .08, .13); if (q.key) snd.jingle(.12); hud();
  note(q.home ? 'Grandpa\u2019s key! It opens his bedroom, upstairs.' : q.id === 'card' ? 'Grandpa\u2019s keycard! It opens the big door in the garage.' : q.id === 'rkey' ? 'The red key! It opens the red doors in the garage and the dining room.' : q.id === 'gkey' ? 'The green key! It opens the greenhouse in the back garden.' : G.locked ? `A ${q.n}! Somebody in the greenhouse would love this.` : `A ${q.n}! The unicorn would love this.`, 4);
}
const treatHint = r => { const L = lying(r); return !L.length ? '' : L.some(q => q.id === 'rkey') ? 'Something red is shining in here\u2026' : L.some(q => q.id === 'card') ? 'Something blue is shining in here\u2026' : L.some(q => q.id === 'gkey') ? 'Something green is shining in here\u2026' : 'Something tasty is lying in here\u2026'; };

// ---------- feeding her ----------
const nextFood = () => ['berry', 'carrot'].find(k => me[k] && !uni.fed[k]);
const uniLabel = K => { const k = nextFood(), left = ['berry', 'carrot'].filter(q => !uni.fed[q]); return k ? [K + `feed the unicorn a ${k === 'berry' ? 'strawberry' : 'carrot'}`, true] : [left.length === 2 ? 'The unicorn is hungry. She wants a strawberry and a carrot.' : `Yum! Now she wants a ${left[0] === 'berry' ? 'strawberry' : 'carrot'}.`, false]; };
function feedUnicorn() { const k = nextFood(); if (!k) return; uni.fed[k] = true; me[k] = false; uni.joy = 1.4; snd.magic(uni.fed.berry && uni.fed.carrot ? 1 : 0); snd.snort(); hud(); if (uni.fed.berry && uni.fed.carrot) rideStart(); else note(`She loves it! Now find a ${k === 'berry' ? 'carrot' : 'strawberry'}.`, 3.5); }

// ---------- building her ----------
const HAIR = ['#ff6fb5', '#ff9d4a', '#ffdf5e', '#74dd84', '#5cc4ff', '#ad86ff'];
function buildUnicorn(scene) {
  const L = uni.light = ownLight(), coat = uni.coat = dynMat({ roughness: .55, emissive: col('#fff0fb'), emissiveIntensity: .05 }, L), hair = uni.hair = dynMat({ roughness: .6, emissive: col('#ffffff'), emissiveIntensity: .04 }, L), gold = uni.gold = dynMat({ roughness: .25, metalness: .3, emissive: col('#d99a2a'), emissiveIntensity: .4 }, L), eye = uni.eye = dynMat({ roughness: .1, emissive: col('#000000') }, L), plaid = dynMat({ map: TEX.tartan.t, roughness: .95, side: T.DoubleSide }, L);
  const grp = (to, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); to.add(g); return g; }, part = (to, mat, list, tile = 1) => { const b = new Batch(); for (const [c, q, x = 0, y = 0, z = 0, o = {}] of list) b.add(q, c, x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, o.sx || 1, o.sy || 1, o.sz || 1, tile); const m = new T.Mesh(b.geometry(), mat); m.castShadow = true; to.add(m); return m; };
  const W = '#fbf3fb', P = '#ffc3da', g = uni.g = new T.Group(); scene.add(g); const rig = uni.rig = grp(g, 0, 0, -.38), body = uni.body = grp(rig, 0, 0, .38);
  part(body, coat, [[W, G_.ball(.3, 24), 0, .93, 0, { sx: .86, sy: .88, sz: 1.7 }], [W, G_.ball(.25, 20), 0, .98, .34, { sx: .95 }], [W, G_.ball(.27, 20), 0, .96, -.35, { sx: .96 }]]);
  part(body, plaid, [['#ffffff', new T.CylinderGeometry(.284, .284, .44, 22, 1, true, -1.25, 2.5), 0, .93, -.03, { rx: -PI / 2, sy: 1 }]], .5); part(body, gold, [-1, 1].map(s => ['#ffd76a', G_.torus(.285, .008, 22, 2.5), 0, .93, -.03 + s * .22, { rz: PI / 2 - 1.25 }]));
  // legs, with a knee each and golden hooves
  uni.legs = [[-1, .33], [1, .33], [-1, -.38], [1, -.38]].map(([s, z]) => { const a = grp(body, s * .135, .74, z), b = grp(a, 0, -.36, 0); part(a, coat, [[W, G_.cyl(.092, .056, .4, 16), 0, -.17, 0], [W, G_.ball(.057, 12), 0, -.36, 0]]); part(b, coat, [[W, G_.cyl(.052, .044, .3, 14), 0, -.15, 0]]); part(b, gold, [['#f2c14e', G_.cyl(.05, .073, .09, 16), 0, -.325, 0]]); return [a, b, s]; });
  // neck, head, horn
  const neck = uni.neck = grp(body, 0, 1.06, .42); part(neck, coat, [[W, G_.lathe([[.2, -.12], [.17, .06], [.13, .28], [.115, .46], [.08, .53], [0, .55]], 22), 0, 0, 0, { rx: .42 }]]); const head = uni.head = grp(neck, 0, .47, .2);
  part(head, coat, [[W, G_.ball(.138, 22), 0, .035, .02, { sz: 1.08 }], [W, G_.cyl(.086, .122, .2, 18), 0, -.012, .12, { rx: PI / 2 + .25 }], [W, G_.ball(.095, 18), 0, -.045, .215, { sx: .94, sy: .86, sz: 1.15 }], [P, G_.ball(.078, 16), 0, -.058, .278, { sx: .98, sy: .76, sz: .62 }], ...[-1, 1].flatMap(s => [[W, G_.cone(.042, .14, 12), s * .082, .185, -.02, { rz: -s * .28 }], [P, G_.cone(.025, .1, 10), s * .083, .18, .002, { rz: -s * .28 }], [P, G_.ball(.032, 10), s * .098, -.028, .1, { sx: .35 }]])]);
  uni.jaw = part(head, coat, [[P, G_.ball(.056, 14), 0, 0, .05, { sx: .95, sy: .5, sz: 1.2 }]]); uni.jaw.position.set(0, -.105, .2);
  part(head, eye, [-1, 1].flatMap(s => [['#2a1440', G_.ball(.044, 16), s * .108, .052, .085, { sx: .62, sy: 1.18 }], ['#160a22', G_.ball(.009, 8), s * .032, -.045, .325], ...[-1, 0, 1].map(i => ['#2a1440', G_.cyl(.0022, .003, .034, 5), s * .132, .104 + i * .003, .088 + i * .017, { rz: -s * .9, rx: i * .4 }])])); uni.shine = new T.Group(); head.add(uni.shine); for (const s of [-1, 1]) for (const [x, y, z, r] of [[.131, .077, .099, .0125], [.134, .033, .083, .0062]]) { const m = new T.Mesh(new T.SphereGeometry(r, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff })); m.position.set(s * x, y, z); uni.shine.add(m); }
  const horn = uni.horn = grp(head, 0, .145, .085); horn.rotation.x = .38; part(horn, gold, [['#ffe08a', G_.cone(.031, .38, 18), 0, .17, 0], ['#d99a2a', G_.tube([...Array(45)].map((_, i) => { const t = i / 44, a = t * TAU * 5; return [Math.cos(a) * .031 * (1 - t), -.02 + t * .37, Math.sin(a) * .031 * (1 - t)]; }), .0042, 160)]]);
  // a rainbow mane and tail
  const lock = (to, c, pts, r = .034) => [c, G_.tube(pts, r, 12)]; const mane = []; for (let i = 0; i < 11; i++) { const t = i / 10, y = lerp(.56, .02, t), z = lerp(.1, -.17, t), s = i % 2 ? 1 : -1, c = HAIR[i % 6]; mane.push(lock(neck, c, [[0, y, z], [s * .07, y + .012, z - .045], [s * .15, y - .1, z - .02], [s * .165, y - .22, z + .015], [s * .15, y - .3, z + .04]])); mane.push([c, G_.ball(.04, 10), 0, y + .005, z - .01]); } part(neck, hair, mane); part(head, hair, [0, 1, 2, 3].map(i => lock(head, HAIR[(i + 2) % 6], [[(i - 1.5) * .02, .165, -.03], [(i - 1.5) * .045, .175, .05], [(i - 1.5) * .062, .12, .122], [(i - 1.5) * .07, .05, .142]], .02)));
  const tail = uni.tail = grp(body, 0, 1.04, -.58); part(tail, hair, HAIR.map((c, i) => { const s = (i - 2.5) / 2.5; return lock(tail, c, [[0, 0, .03], [s * .03, .045, -.09], [s * .08, -.1, -.2], [s * .12, -.36, -.23], [s * .1, -.58, -.17], [s * .05, -.7, -.11]], .045); }));
  // stars round her horn, and hearts when she is happy
  const star = snips.glint.material.map, N = 46, pos = new Float32Array(N * 3), cols = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const c = col(HAIR[i % 6]); cols.set([c.r, c.g, c.b], i * 3); } const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setAttribute('color', new T.BufferAttribute(cols, 3)); uni.stars = new T.Points(pg, new T.PointsMaterial({ map: star, size: .13, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); uni.stars.frustumCulled = false; uni.stars.at = [...Array(N)].map((_, i) => ({ a: i * 2.4, k: (i * 37 % 46) / 46, p: V3(STALL.x, 1.4, STALL.z) })); scene.add(uni.stars);
  const hc = document.createElement('canvas'); hc.width = hc.height = 64; { const x = hc.getContext('2d'); x.fillStyle = '#ff5f9e'; x.beginPath(); x.moveTo(32, 56); x.bezierCurveTo(-8, 28, 8, 4, 32, 20); x.bezierCurveTo(56, 4, 72, 28, 32, 56); x.fill(); } const ht = new T.CanvasTexture(hc); ht.encoding = T.sRGBEncoding; uni.hearts = [...Array(6)].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ map: ht, transparent: true, depthWrite: false, fog: false })); s.visible = false; scene.add(s); return s; });
  // the rainbow she jumps along
  const rc = document.createElement('canvas'); rc.width = 128; rc.height = 4; { const x = rc.getContext('2d'); ['#ff4a5a', '#ff9d3a', '#ffe14a', '#5fdc6a', '#4ab4ff', '#6a6aff', '#c06aff'].forEach((c, i) => { x.fillStyle = c; x.fillRect(4 + i * 17.2, 0, 17.2, 4); }); } const rt = new T.CanvasTexture(rc); rt.encoding = T.sRGBEncoding; const n = 90, RP = [], RU = [], RI = []; for (let i = 0; i <= n; i++) { const t = i / n, z = lerp(LEAP.from - .4, LEAP.to + .4, t); for (const s of [-1, 1]) { RP.push(LEAP.x - s * .75, Math.max(.03, leapY(z) - .1), z); RU.push(s < 0 ? 0 : 1, t); } if (i < n) { const k = i * 2; RI.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(RP, 3)); rg.setAttribute('uv', new T.Float32BufferAttribute(RU, 2)); rg.setIndex(RI); uni.bow = new T.Mesh(rg, new T.MeshBasicMaterial({ map: rt, transparent: true, opacity: .62, side: T.DoubleSide, depthWrite: false, fog: false })); uni.bow.n = RI.length; uni.bow.visible = false; uni.bow.frustumCulled = false; scene.add(uni.bow);
  // the green padlocks, and glass in the sliding doors
  uni.locks = gdoors.map((d, i) => { const b = new Batch(), s = i ? 1 : -1; b.add(G_.box(.13, .115, .05, .016), '#25b04f', 0, 0, 0); b.add(G_.torus(.04, .0105, 18, PI), '#dfe9e2', 0, .056, 0); b.add(G_.cyl(.014, .014, .012, 12), '#0d2414', 0, .012, s * .026, PI / 2); b.add(G_.box(.01, .036, .008, .001), '#0d2414', 0, -.014, s * .026); const m = new T.Mesh(b.geometry(), dynMat({ roughness: .3, metalness: .35, emissive: col('#1f9a45'), emissiveIntensity: .35 }, L)); m.position.set(HOUSE_G.d0 + .02, 1.02, d.z + s * .03); m.scale.setScalar(1.35); yard.back.add(m); return m; });
  HOUSE_G.doors.forEach(m => { const p = new T.Mesh(new T.PlaneGeometry(.96, 1.34), HOUSE_G.glassMat); p.position.set(0, 1.31 - m.pivot[1], 0); m.g.add(p); });
  // lying about, and in your hand
  const h = treats.hand = handCan.clone(); h.remove(h.children[h.children.length - 1]); hands.add(h); h.visible = false; treats.hold = {};
  for (const q of treats) {
    const l = q.lie = new T.Group(), t = q.obj = makeTreat(q.id, q.light); if (q.id === 'berry') t.rotation.set(1.75, 0, .3); if (q.id === 'carrot') t.rotation.set(PI / 2, 0, .35); t.scale.setScalar(q.id === 'berry' ? 1.8 : 1.4); l.add(t); scene.add(l); l.visible = false;
    const a = new T.Mesh(new T.PlaneGeometry(.6, .6), snips.halo.material.clone()); a.material.color = col(q.c); a.rotation.x = -PI / 2; a.position.y = q.key ? -.008 : q.id === 'berry' ? -.064 : -.03; l.add(a); q.halo = a; const s = q.glint = new T.Sprite(snips.glint.material.clone()); s.position.set(.01, .05, 0); l.add(s);
    const w = treats.hold[q.id] = makeTreat(q.id, handLight); w.position.set(0, q.id === 'berry' || q.id === 'card' ? .07 : .06, q.key ? -.09 : -.03); w.rotation.set(q.id === 'card' ? 1.15 : q.key ? .5 : q.id === 'berry' ? PI - .3 : PI * .75, 0, .2); w.scale.setScalar(q.id === 'berry' ? 1.3 : 1.15); h.add(w);
  }
}

// ---------- every frame ----------
const uT = V3(), uV = V3();
function gallop(ph, k, tuck = 0) {   // swing the legs: ph is how far through the stride, k how hard, tuck how much they fold for a jump
  uni.legs.forEach(([a, b, s], i) => { const front = i < 2, p = ph + (front ? 0 : PI * .85) + (s > 0 ? .5 : 0); a.rotation.x = lerp(-Math.sin(p) * .75 * k, front ? -1.15 - s * .12 : .85 + s * .1, tuck); b.rotation.x = lerp(Math.max(0, Math.cos(p)) * 1.05 * k, front ? 1.5 : .55, tuck); });
}
function updateUnicorn(dt, t) {
  const play = G.state === 'play' || G.state === 'dead', ride = G.uni && G.state === 'won', n = nite(), g = uni.g;
  for (const q of treats) { q.lie.visible = play && !q.got && !!q.at && !onChair(q); if (q.lie.visible) { q.halo.material.opacity = .5 + .2 * Math.sin(t * 4 + q.x); const s = Math.max(0, Math.sin(t * 2.2 + q.z)) ** 6; q.glint.scale.setScalar(.02 + s * .2); q.glint.material.rotation = t * .5; } }
  // the thing in your hand
  const H = treats.hand, food = G.act === uni ? nextFood() : null, eating = food && me.busy, up = me.upT || 0; H.visible = up > .02 && !ride; if (H.visible) { const id = food || me.showId, p = camera.aspect < 1, e = uni.eat = damp(uni.eat || 0, eating ? 1 : food ? .45 : 0, 9, dt); for (const k in treats.hold) treats.hold[k].visible = k === id; const s = eating ? 1 - .45 * G.hold / FEED : 1; if (treats.hold[id]) treats.hold[id].scale.setScalar((id === 'berry' ? 1.3 : 1.15) * s); H.position.set(lerp(p ? -.13 : -.23, p ? -.02 : -.05, e), lerp(-.55, -.19 + e * .06, up) + Math.sin(me.bob * 2) * .005, lerp(-.42, -.56, e)); H.rotation.set(.1 - e * .35, -.3 + e * .3, .05); }
  const see = g.visible = yard.back.visible; uni.stars.visible = see; uni.bow.visible = ride && G.end > 4.4; if (!see) { for (const h of uni.hearts) h.visible = false; return; }
  uni.coat.color.set(n ? 0x6a5a70 : 0xffffff); uni.hair.color.set(n ? 0x9a3a4a : 0xffffff); uni.eye.emissive.set(n ? 0xff1a0a : 0x000000); uni.shine.visible = !n; uni.bow.material.color.set(n ? 0xff6a5a : 0xffffff);
  if (!ride) { g.position.set(STALL.x, 0, STALL.z); uni.ry = STALL.ry; uni.rear = 0; } lightUp(uni.light, g.position.x, g.position.y + 1.2, g.position.z, dt); g.rotation.y = uni.ry;
  if (!ride) {
    const dx = me.x - STALL.x, dz = me.z - STALL.z, d = hyp(dx, dz), a = angDiff(Math.atan2(dx, dz), uni.ry), care = play && d < 7, want = care && ['berry', 'carrot'].some(k => me[k]) && !G.locked; uni.joy = Math.max(0, uni.joy - dt); const joy = uni.joy > 0 || want && d < 3.5;
    uni.turn = damp(uni.turn || 0, care ? clamp(a, -1.15, 1.15) : Math.sin(t * .3) * .5, 4, dt); uni.nod = damp(uni.nod || 0, eating ? .5 : joy ? .06 : .16 + .05 * Math.sin(t * .7), 6, dt); uni.neck.rotation.set(uni.nod, uni.turn * .75, 0); uni.head.rotation.set((eating ? .25 + Math.sin(t * 20) * .05 : .12) + Math.sin(t * 1.3) * .03, uni.turn * .5, Math.sin(t * .8) * .05); uni.jaw.position.y = -.105 - (eating ? Math.abs(Math.sin(t * 13)) * .03 : 0);
    const hop = joy ? Math.abs(Math.sin(t * 7)) : 0; uni.body.position.y = hop * .05 + Math.sin(t * 1.9) * .004; uni.rig.rotation.x = 0; gallop(t * 7, joy ? .28 : 0); uni.tail.rotation.set(.08 + Math.sin(t * 1.4) * .05, Math.sin(t * (joy ? 7 : 1.7)) * (joy ? .5 : .28), 0);
  }
  g.updateMatrixWorld(true); uni.horn.getWorldPosition(uT); const S = uni.stars, P = S.geometry.attributes.position.array, tr = ride && G.end > 1.5; S.at.forEach((s, i) => { s.k += dt * (tr ? 1.1 : .22); if (s.k > 1) { s.k -= 1; s.p.copy(uT); if (tr) { s.p.copy(g.position); s.p.y += .3 + Math.random() * 1.1; s.p.x += rand(-.5, .5); } else s.p.add(uV.set(rand(-.3, .3), rand(-.35, .25), rand(-.3, .3))); } s.p.y += dt * (tr ? -.5 : .12); P[i * 3] = s.p.x; P[i * 3 + 1] = s.p.y; P[i * 3 + 2] = s.p.z; }); S.geometry.attributes.position.needsUpdate = true; S.material.size = tr ? .2 : .1 + .02 * Math.sin(t * 5); S.material.opacity = tr ? .95 : .7;
  uni.hearts.forEach((h, i) => { const k = clamp((1.4 - uni.joy) / 1.4 * 1.3 - i * .06, 0, 1); h.visible = uni.joy > 0 && k > 0 && k < 1; if (h.visible) { h.position.set(uT.x + Math.sin(i * 2.4 + t * 2) * .22, uT.y + .1 + k * .55 + i * .03, uT.z + Math.cos(i * 2.4) * .22); h.scale.setScalar(.13 * Math.sin(k * PI)); } });
}

// ---------- the ride ----------
const leapY = z => { const m = (LEAP.from + LEAP.to) / 2, h = (LEAP.to - LEAP.from) / 2; return Math.max(0, LEAP.top * (1 - ((z - m) / h) ** 2)); };
function rideStart() {
  G.state = 'won'; G.uni = true; G.end = 0; finish(runKey() + '+unicorn'); setState('rant'); gp.y = floorAt(gp.x, gp.z, gp.y); gp.look = 0; gp.can.visible = false; hands.visible = false; hud(); $('hud').classList.add('fly'); $('note').classList.remove('on'); $('toast').classList.remove('on'); G.moved = G.shout = 0; uni.beat = 0; uni.cam = null; snd.neigh(); release();
  const c = a => new T.CatmullRomCurve3(a.map(p => V3(p[0], 0, p[1])), false, 'centripetal'); uni.out = c([[STALL.x, STALL.z], [-4.4, -10.95], [-3.9, -11.8], [-3.2, -12.42], [-1.9, -13.0], [-.95, -14.5], [LEAP.x, -16.3], [LEAP.x, TURN_Z]]); uni.away = c([[LEAP.x, LEAP.to], [-.2, 15.9], [1.4, 16.9], [3.4, 16.7]]);
}
function rideUnicorn(dt, c) {
  if (CALM && G.end > .8 && G.end < RIDE - .4) G.end = RIDE - .4; const was = G.end, T_ = G.end += dt, g = uni.g, on = (a, b) => clamp((T_ - a) / (b - a), 0, 1), pass = s => was < s && T_ >= s; let k = 0, tuck = 0, rear = 0, look = -.1, y = 0;
  if (T_ < 4.2) { const u = smooth(0, 1, on(1.3, 4.2)), p = uni.out.getPoint(u), q = uni.out.getTangent(Math.max(.02, u)); g.position.set(p.x, 0, p.z); uni.ry += angDiff(T_ < 1.3 ? STALL.ry : Math.atan2(q.x, q.z), uni.ry) * (1 - Math.exp(-(T_ < 1.9 ? 4 : 11) * dt)); k = smooth(1.3, 1.9, T_) * (1 - smooth(3.9, 4.2, T_)); }
  else if (T_ < 5.4) { const u = smooth(0, 1, on(4.2, 5.4)); g.position.set(LEAP.x, 0, TURN_Z); uni.ry = PI + PI * u; rear = Math.sin(on(4.2, 5.4) * PI) * .62; look = .02; }
  else if (T_ < 6.1) { const u = on(5.4, 6.1) ** 1.8; g.position.set(LEAP.x, 0, lerp(TURN_Z, LEAP.from, u)); uni.ry = TAU; k = 1; look = .1; }
  else if (T_ < 9.5) { const u = on(6.1, 9.5), z = lerp(LEAP.from, LEAP.to, u), s = (leapY(z + .1) - leapY(z - .1)) / .2; y = leapY(z); g.position.set(LEAP.x, y, z); uni.ry = TAU; rear = clamp(Math.atan(s) * .5, -.45, .5); tuck = smooth(0, .12, u) * (1 - smooth(.88, 1, u)); look = lerp(.12, -.62, smooth(.1, .5, u)) + .42 * smooth(.62, 1, u); }
  else { const u = smooth(0, 1, on(9.5, 11.2)), p = uni.away.getPoint(u); g.position.set(p.x, 0, p.z); uni.ry = TAU + 3.62 * smooth(.1, 1, u); k = 1 - smooth(.7, 1, u); look = lerp(-.2, .06, u); }
  uni.gait += dt * 13 * Math.max(k, .15); gallop(uni.gait, k, Math.max(tuck, rear > .1 && T_ < 5.4 ? rear * 1.1 : 0)); uni.rear = damp(uni.rear, rear, 14, dt); uni.rig.rotation.x = -uni.rear; uni.body.position.y = Math.abs(Math.sin(uni.gait * .5)) * .07 * k; uni.neck.rotation.set(.2 + Math.sin(uni.gait) * .1 * k, 0, 0); uni.head.rotation.set(.12, 0, 0); uni.tail.rotation.set(.6 * Math.max(k, tuck) + .1, Math.sin(T_ * 6) * .2, 0); uni.jaw.position.y = -.105 - (T_ < .8 || T_ > 4.3 && T_ < 5.2 ? .025 : 0); g.rotation.y = uni.ry; g.updateMatrixWorld(true);
  // you are on her back, looking out over her horn
  uT.set(0, 1.78 + uni.body.position.y, -.16 + .38); uni.rig.localToWorld(uT); const m = smooth(0, 1.2, T_), b = CALM ? 0 : 1; if (!uni.cam) uni.cam = { x: c.position.x, y: c.position.y, z: c.position.z, yaw: me.yaw, pitch: me.pitch }; const C = uni.cam; c.position.set(lerp(C.x, uT.x, m), lerp(C.y, uT.y, m) + Math.sin(m * PI) * .25, lerp(C.z, uT.z, m)); C.p = damp(C.p ?? C.pitch, look - .1 + uni.rear * .35, 6, dt); c.rotation.set(C.p, C.yaw + angDiff(uni.ry + PI, C.yaw) * m, Math.sin(uni.gait) * .012 * k * b); if (m >= 1) C.yaw = uni.ry + PI;
  uT.set(Math.sin(uni.ry), -.05 + look * .8, Math.cos(uni.ry)); torch.visible = true; torch.intensity = 1.9; torch.position.copy(c.position); torch.position.y += .1; torch.target.position.copy(c.position).addScaledVector(uT, 6); near.position.copy(c.position); near.intensity = .3; uni.bow.geometry.setDrawRange(0, Math.floor(uni.bow.n / 3 * smooth(4.5, 6.6, T_)) * 3);
  // sounds, and Grandpa: first on the lawn, right where she jumps, then out at the front
  if (k > .4 && (uni.beat -= dt) < 0) { uni.beat = .115; snd.hoof(.35 * k); } if (pass(4.3)) snd.neigh(); if (pass(6.1)) snd.leap(); if (pass(9.5)) { snd.hoof(1); snd.hoof(.8, .09); }
  if (T_ > 2.9 && !G.moved) { G.moved = 1; Object.assign(gp, { x: LEAP.x + .12, y: 0, z: -12.7, ry: PI, look: 0 }); } if (T_ > 7.4 && G.moved < 2) { G.moved = 2; Object.assign(gp, { x: -.4, y: 0, z: 5.75, ry: .3, look: 0 }); } if (T_ > 4.7 && !G.shout) { G.shout = 1; if (T_ < 7) say('unicorn', true); } if (T_ > 9.9 && G.shout < 2) { G.shout = 2; say('win', true); snd.pipes(); }
  if (T_ > RIDE + .3 && $('end').hidden) endCard(true);
}
