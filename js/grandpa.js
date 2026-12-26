'use strict';
// Grandpa: how he looks, how he shuffles, and how he thinks.
const V3 = (x, y, z) => new T.Vector3(x, y, z), DOWN = V3(0, -1, 0);
const gp = { x: 0, y: 0, z: 0, ry: 0, state: 'sit', t: 0, phase: 0, speed: 0, look: 0, path: null, repath: 0, seen: 0, known: null, cool: 0, jaw: 0, pose: {} };

function buildGrandpa(scene) {
  const M = { skin: dynMat({ map: TEX.plain.t, roughness: .6 }), knit: dynMat({ map: TEX.knit.t, roughness: .95 }), pj: dynMat({ map: TEX.pyjama.t, roughness: .9 }), tart: dynMat({ map: TEX.tartan.t, roughness: .95 }), metal: dynMat({ map: TEX.plain.t, roughness: .3, metalness: .5 }) }, tile = { skin: 1, knit: .22, pj: .16, tart: .3, metal: 1 };
  const make = (parent, list) => { const b = {}; for (const [m, c, g, x = 0, y = 0, z = 0, o = {}] of list) (b[m] || (b[m] = new Batch())).add(g, c, x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, o.sx || 1, o.sy || 1, o.sz || 1, tile[m]); for (const m in b) { const q = new T.Mesh(b[m].geometry(), M[m]); q.castShadow = q.receiveShadow = true; parent.add(q); } return parent; };
  gp.make = make; gp.mats = M; const grp = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const SK = '#d79c7c', SK2 = '#c07a5e', HAIR = '#efece4', CARD = '#7d6a34', DK = '#4a3d1c';
  const root = gp.root = new T.Group(); scene.add(root); const body = gp.body = grp(root), torso = gp.torso = grp(body, 0, .8, 0);
  make(torso, [
    ['pj', '#fff', G_.lathe([[0, -.1], [.15, -.09], [.185, 0], [.19, .08], [0, .1]], 20), 0, 0, 0, { sz: .85 }],
    ['knit', CARD, G_.lathe([[.175, -.13], [.205, -.1], [.232, .06], [.236, .16], [.215, .3], [.2, .42], [.13, .52], [.07, .55], [0, .55]], 26), 0, 0, .01, { sz: .88 }],
    ['knit', DK, G_.torus(.19, .024, 26), 0, -.11, .01, { rx: PI / 2, sy: .9 }], ['knit', CARD, G_.ball(.16), 0, .1, .09, { sy: 1.1, sz: .8 }],
    ['pj', '#fff', G_.cone(.085, .2, 4), 0, .44, .15, { rx: PI + .28, sz: .5 }], ['skin', SK, G_.cyl(.052, .062, .14, 14), 0, .56, .03, { rx: .4 }],
    ['knit', DK, G_.box(.03, .42, .03, .01), .0, .17, .222, { rx: -.12 }], ...[0, 1, 2, 3].map(i => ['skin', '#2c1a0c', G_.ball(.015, 8), .012, .02 + i * .1, .245 - Math.abs(i - 1) * .012]),
    ['knit', DK, G_.box(.11, .09, .02, .01), .13, 0, .185, { ry: .5 }], ['knit', DK, G_.box(.11, .09, .02, .01), -.13, 0, .185, { ry: -.5 }], ['tart', '#fff', G_.box(.07, .06, .02, .005), .14, .055, .182, { ry: .5, rz: .2 }],
    ...[-1, 1].map(s => ['knit', CARD, G_.ball(.088), s * .2, .44, 0, { sy: .9 }]),
  ]);
  // ---- head ----
  const neck = gp.neck = grp(torso, 0, .6, .06), head = gp.head = grp(neck, 0, .13, .02);
  const wr = (y, w, z) => ['skin', SK2, G_.torus(w, .0035, 14, PI * .5), 0, y - w * .82, z, { rz: PI * .25 }];
  make(head, [
    ['skin', SK, G_.ball(.125, 26), 0, .03, -.01, { sx: .9, sy: 1.12, sz: 1.02 }], ['skin', SK, G_.ball(.095, 20), 0, -.045, .035, { sx: 1, sy: .75 }],
    ['skin', '#cb7357', G_.ball(.034, 14), 0, -.012, .142, { sx: 1.05, sy: 1 }], ['skin', SK, G_.ball(.024, 12), 0, .022, .122, { sy: 1.7 }], ...[-1, 1].map(s => ['skin', '#cb7357', G_.ball(.017, 10), s * .024, -.018, .132]),
    ...[-1, 1].flatMap(s => [['skin', SK, G_.ball(.038, 12), s * .117, .005, -.01, { sx: .4, sy: 1.35, sz: .9 }], ['skin', SK2, G_.ball(.022, 10), s * .124, .005, .0, { sx: .4, sy: 1.3 }], ['skin', '#dd8a70', G_.ball(.034, 12), s * .066, -.035, .098, { sz: .55 }],
      ...[0, 1, 2, 3, 4, 5].map(i => ['skin', HAIR, G_.ball(.03, 9), s * (.103 + (i % 2) * .02), .03 + (i % 3) * .026, -.035 - i * .013, { sx: 1.1, sy: .75, sz: 1.3, rz: s * .6 }]), ['skin', HAIR, G_.cone(.02, .075, 7), s * .15, .055, -.05, { rz: -s * 1.1 }], ['skin', HAIR, G_.cone(.018, .07, 7), s * .145, .09, -.07, { rz: -s * .8 }],
      ['skin', '#fbf8ee', G_.ball(.029, 14), s * .047, .028, .094], ['skin', '#5a3a34', G_.torus(.028, .006, 14), s * .047, .026, .1, { sy: .9 }]]),
    ...[-2, -1, 0, 1, 2].map(i => ['skin', HAIR, G_.ball(.032, 9), i * .037, -.02 + Math.abs(i) * .012, -.118, { sz: .7 }]),
    wr(.112, .06, .098), wr(.092, .07, .108), ['skin', '#b98263', G_.ball(.012, 8), .05, .13, .055, { sz: .4 }], ['skin', '#b98263', G_.ball(.009, 8), -.06, .12, .05, { sz: .4 }],
    ['skin', '#2a0d0c', G_.ball(.05, 14), 0, -.083, .076, { sy: .6, sz: .75 }], ['skin', '#f2ecd2', G_.box(.062, .016, .012, .004), 0, -.067, .118],
    ...[-1, 1].flatMap(s => [0, 1, 2].map(i => ['skin', HAIR, G_.ball(.021, 9), s * (.013 + i * .02), -.05 - i * .009, .131 - i * .011, { sy: .85, sz: .7, rz: -s * .4 }])),
    ...[-1, 1].flatMap(s => [['metal', '#1a1412', G_.torus(.041, .0055, 22), s * .049, .028, .13], ['metal', '#1a1412', G_.cyl(.004, .004, .14, 6), s * .102, .036, .062, { rx: PI / 2, rz: s * .16 }]]), ['metal', '#1a1412', G_.torus(.013, .005, 10, PI), 0, .03, .132],
  ]);
  gp.pupils = [-1, 1].map(s => { const g = grp(head, s * .047, .028, .094); make(g, [['skin', '#0d0a08', G_.ball(.0095, 10), 0, 0, .0245]]); return g; });
  gp.brows = [-1, 1].map(s => { const g = grp(head, s * .05, .082, .118); make(g, [0, 1, 2, 3].map(i => ['skin', HAIR, G_.ball(.0165, 8), s * (-.024 + i * .018), i === 1 ? .004 : 0, .004 - i * .006, { sx: 1.2, sy: .8 }]).concat([['skin', HAIR, G_.cone(.007, .035, 6), s * .042, .012, -.01, { rz: -s * .9 }]])); return g; });
  const jaw = gp.jawG = grp(head, 0, -.055, .02); make(jaw, [['skin', SK, G_.ball(.066, 16), 0, -.052, .05, { sy: .62 }], ['skin', SK, G_.ball(.03, 12), 0, -.066, .092], ['skin', '#f2ecd2', G_.box(.054, .015, .012, .004), 0, -.03, .092], ['skin', '#a4483c', G_.ball(.026, 10), 0, -.035, .066, { sy: .4 }], ...[-1, 0, 1].map(i => ['skin', '#e0d6cc', G_.ball(.019, 8), i * .023, -.078, .088 - Math.abs(i) * .012, { sy: .7 }])]);
  const lens = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .1, blending: T.AdditiveBlending, depthWrite: false, fog: false }); gp.lens = lens; for (const s of [-1, 1]) { const m = new T.Mesh(new T.CircleGeometry(.038, 20), lens); m.position.set(s * .049, .028, .131); head.add(m); }
  // ---- cowboy hat ----
  const hat = gp.hat = grp(head, 0, .098, -.012); make(hat, [['skin', '#7a4a24', hatCrown(), 0, 0, 0], ['skin', '#8a5529', hatBrim(1), 0, 0, 0], ['skin', '#5e3718', hatBrim(-1), 0, -.004, 0], ['tart', '#fff', G_.cyl(.1235, .127, .026, 30, true), 0, .02, 0, { sx: .95, sz: 1.14 }], ['metal', '#f2c640', hatStar(), 0, .024, .147]]);
  // ---- the bullet he thinks he sees, and the stars when he hits the wall ----
  const see = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false }), bl = gp.bullet = grp(root, .5, 1.7, -1.6), lathe = pts => { const g = new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 24); g.rotateX(PI / 2); return g; };
  const brass = (c, e) => new T.MeshPhongMaterial({ color: c, emissive: e, specular: 0xffe9b0, shininess: 60, transparent: true, opacity: 0 }); bl.mats = [brass(0xd9992b, 0x6b4308), brass(0xc05a2a, 0x5c220a), see(0xeaf4ff, 0)]; bl.scale.setScalar(1.7); bl.add(new T.Mesh(lathe([[0, -.26], [.088, -.26], [.088, -.235], [.076, -.225], [.076, -.21], [.088, -.2], [.088, .06]]), bl.mats[0]), new T.Mesh(lathe([[.08, .06], [.076, .13], [.056, .22], [.026, .28], [0, .295]]), bl.mats[1]));
  for (const [x, y, l] of [[-.07, .05, .5], [.08, .02, .7], [0, -.07, .6]]) { const m = new T.Mesh(new T.BoxGeometry(.008, .008, l), bl.mats[2]); m.position.set(x, y, -.34 - l / 2); bl.add(m); } bl.visible = false;
  const sr = gp.stars = grp(root, 0, .74, -1.62), sm = new T.MeshBasicMaterial({ color: 0xffd23c }); for (let i = 0; i < 5; i++) { const m = new T.Mesh(hatStar(), sm); m.scale.setScalar(2.6); m.position.set(Math.cos(i / 5 * TAU) * .3, 0, Math.sin(i / 5 * TAU) * .3); sr.add(m); } sr.visible = false;
  // ---- arms and legs, posed by where the hands and feet should be ----
  const limb = (list, l) => { const g = grp(body); g.userData.l = l; return make(g, list); };
  gp.arms = [-1, 1].map(s => ({ s, a: limb([['knit', CARD, G_.cyl(.072, .058, .28, 14), 0, -.14, 0], ['knit', CARD, G_.ball(.058), 0, -.28, 0]], .28), b: limb([['knit', CARD, G_.cyl(.058, .05, .22, 14), 0, -.11, 0], ['knit', DK, G_.cyl(.054, .054, .04, 14), 0, -.21, 0], ['skin', SK, G_.ball(.042, 12), 0, -.27, 0, { sy: 1.15, sx: .75 }], ...[-1.5, -.5, .5, 1.5].map(i => ['skin', SK, G_.cyl(.0105, .009, .075, 7), 0, -.325, i * .019, { rz: s * .12, rx: -i * .13 }]), ['skin', SK, G_.cyl(.012, .01, .06, 7), -s * .012, -.275, .045, { rx: -.9 }]], .28), h: V3(0, 0, 0) }));
  gp.legs = [-1, 1].map(s => ({ s, a: limb([['pj', '#fff', G_.cyl(.085, .068, .4, 14), 0, -.2, 0], ['pj', '#fff', G_.ball(.068), 0, -.4, 0]], .4), b: limb([['pj', '#fff', G_.cyl(.068, .075, .33, 14), 0, -.165, 0], ['skin', SK, G_.cyl(.034, .034, .1, 10), 0, -.36, 0]], .4), f: make(grp(body), [['tart', '#fff', G_.ball(.062, 14), 0, .045, .075, { sy: .75, sz: 1.35 }], ['tart', '#fff', G_.ball(.056, 14), 0, .05, -.02, { sy: .85, sz: 1.2 }], ['knit', '#e8dcc0', G_.torus(.047, .014, 14), 0, .078, -.02, { rx: PI / 2 }], ['skin', '#2a1a10', G_.box(.1, .014, .25, .005), 0, .008, .03], ['knit', '#e8dcc0', G_.ball(.02, 8), 0, .1, .09]]) }));
  gp.stick = make(grp(body), [['skin', '#5a3216', G_.cyl(.013, .011, .86, 9), 0, .43, 0], ['skin', '#5a3216', G_.torus(.05, .014, 12, PI), 0, .86, .05, { ry: PI / 2 }], ['metal', '#d9b45a', G_.cyl(.016, .016, .03, 9), 0, .8, 0], ['skin', '#1a1a1a', G_.cyl(.016, .018, .035, 9), 0, .016, 0]]);
  gp.can = makeCan(M.metal); gp.can.visible = false; body.add(gp.can);
}
// the hat: a pinched crown and a brim that curls up at the sides
const BRIM = (a, r) => { const x = Math.cos(a) * r, z = Math.sin(a) * r * 1.13, k = (r - .1) / .135; return [x, .085 * k * k * Math.abs(Math.cos(a)) ** 2.4 - .012 * k * Math.abs(Math.sin(a)) ** 3, z]; };
function hatBrim(side) {
  const P = [], n = 44, m = 6, v = (i, j) => P.push(...BRIM(i / n * TAU, lerp(.1, .235, j / m))); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const [a, b] of side > 0 ? [[0, 0], [1, 1], [0, 1], [0, 0], [1, 0], [1, 1]] : [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) v(i + a, j + b);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.computeVertexNormals(); return smoothNormals(g);
}
function hatCrown() {
  const g = new T.LatheGeometry([[.128, -.012], [.124, .02], [.119, .07], [.108, .115], [.088, .138], [.05, .142], [0, .14]].map(p => new T.Vector2(...p)), 40), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const up = smooth(.06, .14, y); x *= .95 * (1 - .3 * up * smooth(-.02, .1, z)); z *= 1.14; y -= up * .042 * Math.exp(-((x / .032) ** 2)) + up * .012 * smooth(0, .1, z); p.setXYZ(i, x, y, z); } g.computeVertexNormals(); return smoothNormals(g.toNonIndexed());
}
function hatStar() { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + PI / 2, r = i % 2 ? .0085 : .02; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } return new T.ExtrudeGeometry(s, { depth: .005, bevelEnabled: false }); }
function smoothNormals(g) { const p = g.attributes.position, n = g.attributes.normal, M = {}; const K = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 5000)).join(); for (let i = 0; i < p.count; i++) { const q = M[K(i)] || (M[K(i)] = [0, 0, 0]); q[0] += n.getX(i); q[1] += n.getY(i); q[2] += n.getZ(i); } for (let i = 0; i < p.count; i++) { const q = M[K(i)], l = hyp(...q) || 1; n.setXYZ(i, q[0] / l, q[1] / l, q[2] / l); } return g; }
let canTex; const canMats = {};
function makeCan(metal, own) {   // 12 cm tall
  canTex = canTex || canTexture(); const g = new T.Group(), white = q => { q.setAttribute('color', new T.BufferAttribute(new Float32Array(q.attributes.position.count * 3).fill(1), 3)); return q; };
  const side = new T.Mesh(white(new T.CylinderGeometry(.034, .034, .1, 28, 1, true)), dynMat({ map: canTex, roughness: .32, metalness: .25 }, own)); side.position.y = .06; g.add(side);
  const b = new Batch(); for (const [a, c, h, y] of [[.027, .034, .01, .115], [.026, .027, .004, .121], [.034, .027, .01, .005]]) b.add(G_.cyl(a, c, h, 28), '#c9ced2', 0, y, 0); b.add(G_.torus(.008, .0025, 12), '#e6eaec', 0, .1245, .004, PI / 2); const m = new T.Mesh(b.geometry(), dynMat({ roughness: .3, metalness: .4 }, own)); g.add(m); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
const _a = V3(), _b = V3(), _c = V3(), _d = V3();
function bend(a, b, from, to, pole) {        // two-bone reach
  const la = a.userData.l, lb = b.userData.l; _a.copy(to).sub(from); let d = clamp(_a.length(), .06, la + lb - .002); _a.normalize(); const k = Math.acos(clamp((la * la + d * d - lb * lb) / (2 * la * d), -1, 1));
  _b.copy(pole).addScaledVector(_a, -pole.dot(_a)).normalize(); _c.copy(_a).multiplyScalar(Math.cos(k)).addScaledVector(_b, Math.sin(k)); a.position.copy(from); a.quaternion.setFromUnitVectors(DOWN, _c);
  b.position.copy(from).addScaledVector(_c, la); _d.copy(from).addScaledVector(_a, d).sub(b.position).normalize(); b.quaternion.setFromUnitVectors(DOWN, _d);
}
const fallen_ = s => s !== 'tumble' && s !== 'floor' && s !== 'getup' && s !== 'sit';
const P0 = { lean: .42, headX: -.2, headY: 0, headZ: 0, jaw: .05, brow: .1, crouch: 0, sway: 0, lx: -.3, ly: .62, lz: .16, rx: .33, ry: .84, rz: .34, sx: .36, sz: .38, st: 0, turn: 0 };
function poseGrandpa(dt, t, eye) {
  const p = gp.pose, w = {}, s = gp.state, mv = clamp(gp.speed / 1.6, 0, 1.3), ph = gp.phase, u = gp.t; Object.assign(w, P0); let k = 9;
  w.sway = Math.sin(ph) * .05 * mv; w.crouch = Math.abs(Math.cos(ph)) * .018 * mv; w.sz = .34 + Math.sin(ph) * .17 * mv; w.rz = w.sz - .02; w.headZ = Math.sin(ph + .6) * .05 * mv; w.headY = clamp(gp.look, -1.1, 1.1);
  if (s === 'hunt') { w.jaw = .28 + .1 * Math.sin(t * 7); w.brow = -.45; w.lean = .5; w.lx = -.16; w.ly = 1.14 + .03 * Math.sin(t * 9); w.lz = .56; w.headX = -.36; }
  else if (s === 'look') { w.headY = Math.sin(u * 2.4) * .95; w.brow = .25; w.turn = Math.sin(u * 2.4) * .2; }
  else if (s === 'can' || s === 'art') { w.jaw = .32; w.brow = .5; w.lx = -.1; w.ly = 1.0; w.lz = .6; w.headX = -.05; }
  else if (s === 'swing') { k = 24; const q = u < .3 ? 0 : 1; w.jaw = .5; w.brow = -.55; w.st = q ? 1 : -1; w.rx = .22; w.ry = q ? .92 : 1.62; w.rz = q ? .62 : .02; w.lean = q ? .62 : .12; w.lx = -.2; w.ly = 1.12; w.lz = .5; }
  else if (s === 'ouch') { w.lean = .75; w.jaw = .3; w.brow = .6; w.lx = -.14; w.ly = .88; w.lz = -.2; w.headX = -.4; w.crouch = .05; }
  else if (s === 'drink') {
    if (u < .55) { k = 12; w.lean = 1.15; w.crouch = .22; w.lx = -.08; w.ly = .14; w.lz = .55; w.headX = -.3; w.brow = .5; w.jaw = .3; }
    else if (u < 1.25) { w.lean = .3; w.lx = -.06; w.ly = 1.12; w.lz = .4; w.headX = .15; w.brow = .4; w.jaw = .12; }
    else if (u < 3.7) { const g = Math.sin((u - 1.25) * 11) * .03; w.lean = -.02; w.crouch = g * .4; w.lx = -.03; w.ly = 1.5 + g * .4; w.lz = .3; w.headX = -.62 + g; w.jaw = .3; w.brow = .45; }
    else { w.lean = .02 + .04 * Math.sin(u * 16); w.lx = -.5; w.ly = 1.02; w.lz = .3; w.headX = u > 4.1 && u < 4.75 ? -.3 : .1; w.jaw = u > 4.1 && u < 4.75 ? .55 : .12; w.brow = .55; w.sway = .05 * Math.sin(u * 5); }
  } else if (s === 'judge') {      // bent over the table with a hand on his chin, then he shakes his head
    if (u < LOOKS) { const c = smooth(2.2, 2.9, u) - smooth(4.6, 5.3, u); w.lean = .62 + .2 * c; w.crouch = .03 + .05 * c; w.headX = .42; w.headZ = u > 1.2 ? .2 * Math.sin((u - 1.2) * 1.7) : 0; w.brow = -.2 + .5 * Math.sin(u * 1.3); w.jaw = .06; w.lx = -.05; w.ly = 1.2 - .12 * c; w.lz = .5 + .06 * c; }
    else { w.lean = .24; w.headX = .05; w.headY = .5 * Math.sin((u - LOOKS) * 10); w.brow = -.6; w.lx = -.5; w.ly = 1.02 + .14 * Math.sin(u * 9); w.lz = .42; }
  } else if (s === 'sit') { w.lean = .02; w.crouch = .36; w.lx = -.3; w.ly = .62; w.lz = .3; w.rx = .3; w.ry = .62; w.rz = .3; w.headX = .35 + .06 * Math.sin(t * 1.4); w.jaw = .1 + .1 * Math.max(0, Math.sin(t * 1.4)); w.sx = .42; w.sz = .5; w.brow = .3; }
  else if (s === 'caught') { k = 16; w.lean = .5; w.jaw = .62 + .06 * Math.sin(t * 40); w.brow = -.6; w.headX = -.44; w.headY = 0; w.lx = -.3; w.ly = 1.42; w.lz = .5; w.rx = .32; w.ry = 1.5; w.rz = .3; w.st = -1; w.headZ = .12 * Math.sin(t * 9); }
  else if (s === 'title') { w.lean = .5; w.headX = -.34 + .02 * Math.sin(t * 1.1); w.headZ = .1 * Math.sin(t * .7); w.headY = gp.look; w.jaw = .24 + .06 * Math.sin(t * .8); w.brow = -.62; w.lx = -.2; w.ly = 1.08 + .02 * Math.sin(t * 1.7); w.lz = .5; }
  else if (s === 'rant') { w.lean = .2; w.jaw = .3 + .25 * Math.sin(t * 13); w.brow = -.5; w.st = -1; w.rx = .3; w.ry = 1.6 + .1 * Math.sin(t * 11); w.rz = .2; w.lx = -.3; w.ly = 1.3 + .1 * Math.sin(t * 12); w.lz = .35; w.headX = -.2; }
  else if (s === 'tipsy') { const q = Math.sin(u * 3.1), z = Math.sin(u * 5.3); w.sway = .13 * q; w.lean = .1 + .16 * z; w.headZ = .32 * q; w.headX = -.12 + .15 * z; w.crouch = .05 + .04 * Math.abs(z); w.brow = .6; w.jaw = .12; w.lx = -.42; w.ly = 1.12 + .12 * z; w.lz = .3; w.turn = .2 * z; }
  else if (s === 'panic') { k = 16; const z = Math.sin(u * 34); w.lean = u > LOCK ? .5 : -.06; w.crouch = u > LOCK ? .1 : .03; w.jaw = .5; w.brow = .75; w.headZ = .05 * z; w.turn = u < .55 ? .5 : 0; w.headX = -.1; w.lx = -.34; w.ly = 1.62 + .03 * z; w.lz = .16; w.rx = .36; w.ry = 1.5; w.rz = .2; w.st = -1; }
  else if (s === 'charge') { k = 20; w.lean = .52; w.headX = -.4; w.jaw = .55; w.brow = .75; w.lx = -.34; w.ly = 1.66 + .08 * Math.sin(u * 30); w.lz = .3; w.rx = .36; w.ry = 1.6 + .08 * Math.cos(u * 30); w.rz = .3; w.st = -1; w.sway = .03 * Math.sin(u * 30); }
  else if (s === 'tumble') { k = 20; w.lean = .55; w.headX = .3; w.jaw = .55; w.brow = .8; w.lx = -.4; w.ly = 1.15 + .3 * Math.sin(u * 19); w.lz = .45; w.rx = .42; w.ry = 1.2 + .3 * Math.cos(u * 17); w.rz = .4; w.st = -1; }
  else if (s === 'floor') { k = 13; w.lean = .02; w.headX = .1; w.headZ = .3; w.brow = .4; w.jaw = u < .5 ? .5 : .2 + .22 * Math.max(0, Math.sin((u - .7) * 4.4)); w.lx = -.7; w.ly = 1.42; w.lz = .1; w.rx = .72; w.ry = 1.2; w.rz = .08; }
  else if (s === 'getup') { w.lean = .75; w.crouch = .24 * (1 - u / .9); w.brow = .3; w.jaw = .2; w.lx = -.3; w.ly = .55; w.lz = .3; w.headZ = .2 * Math.sin(u * 14); }
  if (gp.talk > 0) { gp.talk -= dt; w.jaw = Math.max(w.jaw, .16 + .2 * Math.abs(Math.sin(t * 15))); }
  const run = gp.run = damp(gp.run || 0, G.oly && gp.speed > 2.4 && s !== 'charge' ? 1 : 0, 9, dt);
  if (run > .4 && ['hunt', 'search', 'can', 'art'].includes(s)) { const c = Math.sin(ph); k = 22; w.lean = .4; w.headX = -.3; w.jaw = .3; w.lx = -.27; w.ly = 1.06 - .16 * c; w.lz = .26 - .34 * c; w.rx = .27; w.ry = 1.06 + .16 * c; w.rz = .26 + .34 * c; w.st = -1; w.crouch = .03 + .04 * Math.abs(Math.cos(ph)); w.turn = .16 * c; }
  // crashout: the cane goes round and round, and so does the other fist
  const wild = gp.wild = G.crash && !['drink', 'judge', 'sit', 'tipsy', 'tumble', 'floor', 'getup', 'caught', 'rant'].includes(s); if (wild) { const q = gp.cane = .5 - .5 * Math.cos(t * WAVE), a = Math.sin(t * WAVE * .5 + 1); k = 45; w.rx = .27; w.ry = lerp(1.68, 1.0, q); w.rz = lerp(-.02, .6, q); w.lx = -.34; w.ly = 1.42 + .26 * a; w.lz = .34 + .16 * a; w.jaw = .42 + .16 * Math.sin(t * 17); w.brow = -.7; w.headZ += .1 * Math.sin(t * 21); w.turn = .2 * (q - .5); w.lean = Math.max(w.lean, s === 'title' ? .1 : .34); if (s !== 'title' && G.state === 'play' && Math.floor(t * WAVE / TAU) !== Math.floor((t - dt) * WAVE / TAU)) snd.swish(); }
  if (G.night && fallen_(s)) { w.headZ += .3 * Math.sin(t * .8); if (Math.sin(t * 1.7) + Math.sin(t * 4.3) > 1.5) { w.headZ += .55; k = 26; } w.jaw = w.jaw * 1.35 + (s === 'caught' ? .55 : .16); if (s === 'hunt' && run < .4 && !wild) { w.lx = -.2; w.ly = 1.3 + .05 * Math.sin(t * 5); w.lz = .66; } }
  // bulldozer: shoulder down to push, arms out to float
  if (G.bull && gp.push > 0 && fallen_(s)) { k = 22; w.lean = .62 + .03 * Math.sin(t * 40); w.headX = -.3; w.jaw = .4; w.brow = -.7; w.sway = .012 * Math.sin(t * 47); } else if ((gp.airK || 0) > .3 && ['hunt', 'search', 'can', 'art', 'look'].includes(s)) { w.lean = .2; w.lx = -.55; w.ly = 1.12 + .06 * Math.sin(t * 2.4); w.lz = .3; w.headX = -.2; w.headZ += .05 * Math.sin(t * 1.9); if (!wild) { w.rx = .5; w.ry = 1.15 + .06 * Math.cos(t * 2.1); w.rz = .34; w.st = -1; } }
  for (const q in w) p[q] = p[q] === undefined ? w[q] : damp(p[q], w[q], q === 'headY' ? 7 : k, dt);
  const r = gp.root; r.position.set(gp.x, gp.y + (gp.airK || 0) * (.05 + .04 * Math.sin(t * 3.1)), gp.z); r.rotation.y = gp.ry; r.updateMatrixWorld();
  const fall = gp.fall = s === 'floor' ? (u < .5 ? (u / .5) ** 2.2 : 1 - .05 * Math.max(0, Math.sin((u - .5) * 16)) * Math.exp(-(u - .5) * 7)) : s === 'getup' ? 1 - smooth(0, .85, u) : 0; gp.body.rotation.x = -fall * PI / 2; gp.body.position.y = .2 * Math.sin(fall * PI / 2);
  const tuck = s === 'tumble' ? 1 : 0; if (tuck) { const q = clamp(u / TUMBLE, 0, 1), a = q ** 1.15 * PI * 3.5, c = tumbleMid(q); gp.body.rotation.x = a; gp.body.position.set(0, c[0] - .85 * Math.cos(a), c[1] - .85 * Math.sin(a)); } else gp.body.position.z = 0;
  { const bl = gp.bullet, on = s === 'panic' || s === 'charge', o = bl.o = damp(bl.o || 0, on ? .92 : 0, on ? 7 : 12, dt); bl.visible = o > .02; bl.mats[0].opacity = bl.mats[1].opacity = o; bl.mats[2].opacity = o * .6; bl.position.set(.5 + .08 * Math.sin(t * 9), 1.95 + .05 * Math.sin(t * 13), s === 'panic' ? -2.4 + 1.6 * smooth(0, 1.2, u) : -.8); bl.rotation.set(.42 + .1 * Math.sin(t * 13), -.55 + .12 * Math.cos(t * 9), 0); const st = gp.stars; st.visible = !!(gp.ko || gp.fell) && s === 'floor' && u > FALL; st.rotation.y = t * 3.2; st.position.y = .74 + .03 * Math.sin(t * 5); for (const m of st.children) m.rotation.y = -t * 5; }
  gp.hatT = damp(gp.hatT || 0, s === 'floor' && u > .35 ? 1 : 0, 10, dt); gp.hat.rotation.set(-.2 + gp.hatT * .75, 0, s === 'tipsy' ? .12 * Math.sin(u * 3.1) : 0); gp.hat.position.set(0, .098 + gp.hatT * .02, -.012 + gp.hatT * .05);
  gp.torso.position.set(p.sway, .8 - p.crouch, s === 'sit' ? -.1 : 0); gp.torso.rotation.set(p.lean, p.turn, p.sway * .8); gp.torso.updateMatrix(); gp.neck.rotation.set(-p.lean * .82 + p.headX * .6 + .12, p.headY, p.headZ, 'YXZ'); gp.jawG.rotation.x = p.jaw;
  gp.brows.forEach((b, i) => { const q = i ? 1 : -1; b.rotation.z = -p.brow * q * .9; b.position.y = .082 + p.brow * .016; }); gp.pupils.forEach(g => { g.rotation.set(s === 'drink' ? Math.sin(t * 9) * .5 : 0, clamp(gp.look - p.headY, -.5, .5) + (s === 'drink' ? Math.cos(t * 9) * .5 : 0), 0); });
  gp.lens.opacity = G.night ? 0 : damp(gp.lens.opacity, s === 'hunt' || s === 'swing' || s === 'title' ? .34 : .1, 5, dt); gp.lens.color.setRGB(1, s === 'hunt' || s === 'swing' ? .55 : 1, s === 'hunt' || s === 'swing' ? .35 : 1);
  for (const L of gp.legs) { const q = ph + (L.s > 0 ? PI : 0), st = Math.sin(q), sit = s === 'sit', fz = sit ? .42 : Math.cos(q) * .17 * mv * (1 + run * .75) + (mv < .1 ? L.s * .04 : 0), fy = (sit ? 0 : Math.max(0, -st) * (.035 + run * .11) * mv) + (fall > .02 ? fall * (L.s > 0 ? .16 : .02) : 0) + tuck * .3; L.f.position.set(L.s * .115, fy, fz + tuck * .22); L.f.rotation.set((gp.airK || 0) * (.55 + .12 * Math.sin(t * 2.7 + L.s)) - Math.max(0, -st) * .18 * mv, L.s * .22, 0); bend(L.a, L.b, V3(L.s * .1 + p.sway, .8 - p.crouch, sit ? -.1 : -.02), V3(L.s * .115, fy + .06, fz - .03), V3(L.s * .25, .1, 1)); }
  const hs = gp.arms.map(A => V3(A.s * .205, .43, 0).applyMatrix4(gp.torso.matrix)), H = [V3(p.lx, p.ly - p.crouch * .3, p.lz), V3(p.rx, p.ry - p.crouch * .3, p.rz)];
  gp.arms.forEach((A, i) => { bend(A.a, A.b, hs[i], H[i], V3(A.s * .9, -.35, -.6)); A.h.copy(A.b.position).add(_a.set(0, -.3, 0).applyQuaternion(A.b.quaternion)); });
  const S = gp.stick, h = gp.arms[1].h, st = p.st; S.position.copy(h); if (fall > .02) { S.position.set(.5, .3 * fall, -.17 * fall); S.rotation.set(0, 0, -.25 * fall); } else if (wild) { const a = lerp(-.75, 1.75, gp.cane), tgt = V3(.06, Math.cos(a), Math.sin(a)).normalize(); S.quaternion.setFromUnitVectors(V3(0, 1, 0), tgt); S.position.copy(h).addScaledVector(tgt, -.12); } else if (s === 'sit') { S.position.set(.52, 0, .2); S.rotation.set(-.2, 0, .1); } else { _a.set(p.sx, 0, p.sz).sub(h).normalize(); const up = V3(.05, .8, -.45).normalize(), dn = V3(0, .25, 1).normalize(), tgt = st < 0 ? _a.lerp(up, -st) : _a.lerp(dn, st); S.quaternion.setFromUnitVectors(DOWN, tgt.normalize()); S.position.copy(h).addScaledVector(tgt, st > -.4 && st < .4 ? .84 : .1); if (st < -.4 || st > .4) { S.quaternion.setFromUnitVectors(V3(0, 1, 0), tgt); S.position.copy(h).addScaledVector(tgt, -.12); } }
  if (gp.can.visible) { gp.can.position.copy(gp.arms[0].h); const tip = s === 'drink' && u > 1.25 && u < 3.7 ? -2.0 : 0; gp.canTip = damp(gp.canTip || 0, tip, 9, dt); gp.can.rotation.set(gp.canTip, 0, 0); gp.can.position.y -= .05 + gp.canTip * .02; gp.can.position.z += .03 - gp.canTip * .025; }
}

// ---------- how he thinks ----------
const GRAB = 1.12, HIT = 1.38, CANE = 1.2, WAVE = 13;   // WAVE: crashout swings the cane twice a second
const toPlayer = () => Math.atan2(me.x - gp.x, me.z - gp.z);
function setState(s) { if (gp.state !== s) { gp.state = s; gp.t = 0; } }
function walkTo(x, z, f, speed, dt) {        // true when he gets there
  if (G.bull) return bullTo(x, z, f, speed, dt); const my = floorOf(gp.x, gp.z, gp.y); if (my === f && hyp(x - gp.x, z - gp.z) < .18) { gp.speed = 0; return true; }
  if ((gp.repath -= dt) <= 0 || !gp.path || gp.goalKey !== f + ',' + x.toFixed(1) + ',' + z.toFixed(1)) { if (gp.repath <= 0) { gp.repath = .22; gp.goalKey = f + ',' + x.toFixed(1) + ',' + z.toFixed(1); gp.path = findPath(gp.x, gp.z, my, x, z, f); } }
  const P = gp.path; if (!P) { gp.speed = 0; return true; }
  let i = 0, best = 1e9; for (let k = 0; k < Math.min(P.pts.length, 14); k++) { const q = P.pts[k], d = hyp(q[0] - gp.x, q[1] - gp.z); if (d < best) { best = d; i = k; } }
  let aim = P.pts[Math.min(i + 2, P.pts.length - 1)]; const st = inStair(gp.x, gp.z);
  if (!st) for (let k = Math.min(i + 24, P.pts.length - 1); k > i + 2; k--) { const q = P.pts[k]; if (q[2] === my && !inStair(q[0], q[1]) && straight(gp.x, gp.z, q[0], q[1], my)) { aim = q; break; } }
  let dx = aim[0] - gp.x, dz = aim[1] - gp.z; const d = hyp(dx, dz) || 1, v = speed * (st ? .82 : 1); gp.speed = v; const s = Math.min(v * dt, d); gp.x += dx / d * s; gp.z += dz / d * s;
  if (d > .05) gp.ry += angDiff(Math.atan2(dx, dz), gp.ry) * Math.min(1, dt * 6.5); collide(gp, .29); return false;
}
function senses(dt) {
  const dx = me.x - gp.x, dz = me.z - gp.z, dy = me.y - gp.y, d = hyp(dx, dz), a = Math.abs(angDiff(Math.atan2(dx, dz), gp.ry + gp.look * .8)), los = d < 12 && Math.abs(dy) < 2.6 && canSee(gp.x, gp.y + 1.45, gp.z, me.x, me.y + 1.1, me.z, d < 1.1);
  if (me.hide) { gp.d = hyp(d, dy); gp.los = false; if (me.hide.seen) { gp.known = [...me.hide.out, 0]; gp.seen = 1; gp.lost = 0; return 1; } gp.seen = Math.min(gp.seen, 0) - dt; gp.lost += dt; return 0; }   // hidden: he only knows if he watched you climb in
  if (me.honey && G.time > (gp.sniff || 0)) { gp.sniff = G.time + 1.6; gp.known = [me.x, me.z, floorOf(me.x, me.z, me.y)]; gp.seen = Math.max(gp.seen, .3); gp.lost = 0; }   // he wants his honey back, and he can smell it
  gp.d = hyp(d, dy); gp.los = los; const sees = los && (a < 1.25 || d < 1.7), loud = me.noise * (Math.abs(dy) > 1.6 ? .5 : 1) * (los ? 1 : .8), hears = gp.d < loud;
  if (sees || hears) { gp.known = [me.x, me.z, floorOf(me.x, me.z, me.y)]; gp.seen = sees ? 1.4 : .5; gp.lost = 0; } else { gp.seen -= dt; gp.lost += dt; if (gp.seen > 0) gp.known = [me.x, me.z, floorOf(me.x, me.z, me.y)]; } return sees ? 2 : hears ? 1 : 0;
}
const freeSpot = room => { const r = ROOMS[room]; for (let i = 0; i < 40; i++) { const x = rand(r.x0 + .5, r.x1 - .5), z = rand(r.z0 + .5, r.z1 - .5); if (NAV.ok[cellOf(x, z, r.f)] === 1 && !inStair(x, z) && roomAt(x, z, r.f * UP) === room) return [x, z, r.f]; } return [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, r.f]; };
function updateGrandpa(dt) {
  gp.t += dt; gp.cool -= dt; const s = gp.state, M = G.mode, own = M.speed + M.per * G.found, base = own * (G.oly ? TRIPLE : 1) * (G.time < gp.rage ? FURY : 1); gp.speed = 0;   // Olympic runner: as fast as the bullet charge, all the time
  if (s === 'panic' || s === 'charge') { gp.d = hyp(me.x - gp.x, me.z - gp.z, me.y - gp.y); gp.los = canSee(gp.x, gp.y + 1.45, gp.z, me.x, me.y + 1.1, me.z); return bullet(dt, own); }
  if (s === 'tumble') return tumble(dt);
  if (['drink', 'judge', 'tipsy', 'floor', 'getup'].includes(s)) { gp.d = hyp(me.x - gp.x, me.z - gp.z, me.y - gp.y); gp.los = canSee(gp.x, gp.y + (s === 'floor' ? .5 : 1.45), gp.z, me.x, me.y + 1.1, me.z); if (s === 'judge') return judge(dt); if (s !== 'drink') return booze(dt); }
  if (s === 'drink') return drink(dt); if (s === 'caught' || s === 'title' || s === 'rant') return;
  if (s === 'sit') { gp.d = hyp(me.x - gp.x, me.z - gp.z, me.y - gp.y); if (G.time > M.grace || (gp.d < 2.6 && G.time > 3) || (me.y < 1 && gp.d < 5 && me.noise > 4) || me.honey || G.art === 1) { setState('look'); gp.x = -5.5; gp.z = 2.45; gp.known = [-1.4, 2.6, 0]; say('wake'); if (G.oly) snd.pistol(); } return; }
  if (G.time >= gp.booze && G.time >= gp.rage && s !== 'swing' && !inStair(gp.x, gp.z) && (!G.bull || !gp.wall && !gp.push && roomToFall(gp.x, gp.z, .25))) { gp.booze += BOOZE; gp.lie = clearWay(); gp.ko = gp.fell = false; setState('tipsy'); gp.look = 0; say('drinks', true, SLUR + .6); gp.talk = SLUR - .3; return; }
  const sense = senses(dt), lookAt = gp.los ? angDiff(toPlayer(), gp.ry) : 0; gp.look = damp(gp.look, s === 'look' ? 0 : clamp(lookAt, -1.1, 1.1), 6, dt);
  // an Irn-Bru beats everything
  const c = G.drop; if (c && s === 'swing' && Math.abs(c.y - gp.y) < (G.bull ? 1.4 : 1) && hyp(c.x - gp.x, c.z - gp.z) < 3) c.smelt = true;   // even halfway through a swing
  if (c && s !== 'ouch' && (s !== 'swing' || c.smelt)) { const d = hyp(c.x - gp.x, c.z - gp.z), near = Math.abs(c.y - gp.y) < (G.bull ? 1.4 : 1), a = Math.abs(angDiff(Math.atan2(c.x - gp.x, c.z - gp.z), gp.ry)); if (near && d < 10 && (a < 1.9 || d < 3) && canSee(gp.x, gp.y + 1.45, gp.z, c.x, c.y + .12, c.z) || c.smelt) { if (s !== 'can') { setState('can'); c.smelt = true; say('can', true); } if (d < .72 && near && (!G.bull || Math.abs(c.y - gp.y) < .06)) { setState('drink'); gp.fed++; gp.took = 0; return; } walkTo(c.x, c.z, floorOf(c.x, c.z, c.y), G.oly ? base : Math.min(base * 1.1, Math.max(base, 3.75)), dt); if (gp.speed === 0 && !G.bull) { const q = Math.atan2(c.x - gp.x, c.z - gp.z); gp.x += Math.sin(q) * dt; gp.z += Math.cos(q) * dt; } return feet(dt); } }
  if (s === 'can' && !c) setState('look');
  if (G.art === 1 && s !== 'ouch') return goSee(base, dt);      // you drew him a picture
  if (s === 'swing') { gp.ry += angDiff(toPlayer(), gp.ry) * Math.min(1, dt * 5); if (gp.t > .3 && !gp.swung) { gp.swung = true; snd.swish(); } if (gp.t > .44) { if (gp.d < HIT && reaches() && Math.abs(angDiff(toPlayer(), gp.ry)) < 1.1) return G.caught(); setState('ouch'); say(pick(['miss1', 'miss2'])); } return; }
  if (s === 'ouch') { if (gp.t > .85) setState('hunt'); return; }
  if (me.hide?.seen && Math.abs(gp.y) < .3 && hyp(gp.x - me.hide.out[0], gp.z - me.hide.out[1]) < .75) { [me.x, me.z] = me.hide.out; me.hide = null; me.eye = 1.3; snd.rustle(); return G.caught(); }   // pulled out by the ear
  if (G.mode.wild) { if (gp.d < CANE && reaches() && Math.abs(me.y - gp.y) < 1.1 && Math.abs(angDiff(toPlayer(), gp.ry)) < 1.25) return G.caught(); }   // no wind-up: the cane is always coming down
  else if (gp.d < GRAB && reaches() && Math.abs(me.y - gp.y) < 1.1 && gp.t > .15) { setState('swing'); gp.swung = false; return; }
  if (sense === 2 && s === 'hunt' && G.time >= gp.charge && G.time >= gp.rage && gp.booze - G.time > 8 && gp.d > (M.ambush ? 4.2 : 2.8) && gp.d < 11 && Math.abs(me.y - gp.y) < .3 && !(G.bull && (gp.wall || inAir(gp.x, gp.z, gp.y))) && clearRun()) { gp.charge = G.time + AGAIN; gp.smashed = false; gp.push = 0; gp.corner = false; gp.inCorner = 0; gp.look = 0; say('bullet', true, 2.8); snd.whizz(); if (M.ambush) { gp.dir = gp.ry = toPlayer(); setState('charge'); } else { setState('panic'); G.warn(); } return; }   // the veteran shouts it while he is already running
  if (sense || gp.seen > 0) {
    if (s !== 'hunt') { if (gp.lostAt === undefined || G.time - gp.lostAt > 3) say(sense === 2 ? pick(['see1', 'see2', 'see3']) : pick(['lost2', 'lost3'])); setState('hunt'); }
    let [x, z, f] = gp.known; const room = roomAt(me.x, me.z, me.y), door = !G.bull && noWayOut(room); gp.corner = false;
    if (door && f === floorOf(gp.x, gp.z, gp.y)) {   // one way out: stay between you and it, and close in
      const dg = hyp(gp.x - door[0], gp.z - door[1]), dp = hyp(x - door[0], z - door[1]), here = roomAt(gp.x, gp.z, gp.y) === room || dg < 1;
      if (here && dg < dp + .2) { gp.corner = true; const vx = x - door[0], vz = z - door[1], q = clamp(((gp.x - door[0]) * vx + (gp.z - door[1]) * vz) / (vx * vx + vz * vz), 0, 1), k = Math.min(1, Math.max(q, .12) + .3); if (gp.d > 1.5) { const X = door[0] + vx * k, Z = door[1] + vz * k; if (NAV.ok[cellOf(X, Z, f)] === 1) { x = X; z = Z; } } gp.inCorner = (gp.inCorner || 0) + dt; if (gp.inCorner > .8 && !gp.said) { gp.said = true; say(pick(['corner1', 'corner2']), true); } } else { gp.inCorner = 0; gp.said = false; }
    } else { gp.inCorner = 0; gp.said = false; }
    walkTo(x, z, f, base, dt); if (gp.speed === 0 && gp.los) gp.ry += angDiff(toPlayer(), gp.ry) * Math.min(1, dt * 5);
  } else if (s === 'hunt') { if (walkTo(...gp.known, base, dt) || gp.t > 25) { setState('look'); gp.lostAt = G.time; say(pick(['lost1', 'lost2', 'lost3'])); } }
  else if (s === 'look') { if (gp.t > 1.7) { setState('search'); gp.repath = 0; const mine = roomAt(me.x, me.z, me.y), hunch = gp.lost > 16 || Math.random() < G.mode.hunch + (G.bull ? .25 : 0); gp.known = freeSpot(hunch ? mine : pick(Object.keys(ROOMS).filter(r => (!outdoors(r) || G.time - (G.outside ?? -99) < 30) && !(r === 'greenhouse' && G.locked) && !(r === 'saloon' && G.redlock) && !(r === 'grandpa' && G.roomlock) && !(r === 'lab' && G.lablock)))); } }
  else if (s === 'search') { if (walkTo(...gp.known, base * .85, dt) || gp.t > 22) { setState('look'); if (Math.random() < .5) say(pick(['lost1', 'lost2', 'lost3'])); } }
  else setState('look');
  feet(dt);
}
function feet(dt) {     // slippers and stick
  if (G.bull) return dozerFeet(dt);
  const on = inStair(gp.x, gp.z); if (on && !gp.on) gp.trip = floorAt(gp.x, gp.z, gp.y) > 2.5 && Math.random() < TRIP ? rand(.3, 1.3) : 0; gp.on = on; if (on && gp.trip && gp.z > STAIR.z0 + gp.trip) return trip();
  gp.y = floorAt(gp.x, gp.z, gp.y); const a = gp.phase; gp.phase += gp.speed * dt * (G.oly && gp.state !== 'charge' ? 2.1 : 3.5); const n = q => Math.floor(q / PI); if (n(gp.phase) !== n(a)) { snd.shuffle(); if (n(gp.phase) % 2) snd.stick(); }
}
// After 1 minute, then every 3 minutes: “Oooh, I have had 1 or 2 drinks”, and down he goes
const FIRST = 60, BOOZE = 180, SLUR = 3.2, FALL = .5, LIE = 3, GETUP = .9, HELPLESS = ['drink', 'judge', 'sit', 'tipsy', 'tumble', 'floor', 'getup'];
function clearWay() {   // the direction with the most room to fall in
  let best = 0, bs = -1; for (let i = 0; i < 16; i++) { const a = gp.ry + PI + i / 16 * TAU, q = { x: gp.x, z: gp.z, y: gp.y }; let d = 0; for (; d < 1.8; d += .1) { const X = gp.x + Math.sin(a) * d, Z = gp.z + Math.cos(a) * d; q.x = X; q.z = Z; collide(q, .24); if (hyp(q.x - X, q.z - Z) > .02 || inStair(X, Z)) break; } const s = d - Math.abs(angDiff(a, gp.ry + PI)) * .05; if (s > bs) { bs = s; best = a; } } return best;
}
function booze(dt) {
  const s = gp.state, u = gp.t, at = q => u >= q && u - dt < q;
  if (s === 'tipsy') { gp.ry += angDiff(gp.lie + PI, gp.ry) * Math.min(1, dt * 2.6); if (at(.05) || at(SLUR - .35)) snd.hic(); if (u >= SLUR) setState('floor'); }
  else if (s === 'floor') { if (at(FALL)) { snd.thud(); if (!gp.ko) G.fizz(10); } if (!gp.ko && !gp.fell && (at(FALL + .5) || at(FALL + 1.9))) snd.snore(); if (u >= FALL + (gp.ko ? KNOCK : LIE)) setState('getup'); }
  else if (u >= GETUP) { setState('look'); gp.lost = 0; if (gp.fell) { gp.fell = false; gp.rage = G.time + ANGRY; gp.known = [me.x, me.z, floorOf(me.x, me.z, me.y)]; gp.seen = 1.2; setState('hunt'); snd.growl(); G.furious(); } }
}
// Sometimes he misses a step on the way down. "Oh God!" He rolls to the bottom, lies there for 3 seconds,
// then gets up furious: one and a half times as fast for 2 seconds
const TRIP = .35, TUMBLE = 1.35, FURY = 1.5, ANGRY = 2;
const tumbleMid = q => [q < .2 ? lerp(.85, .47, q / .2) : q < .85 ? .47 + .1 * Math.abs(Math.sin(q * 16)) : lerp(.47 + .1 * Math.abs(Math.sin(13.6)), .2, (q - .85) / .15), -.85 * smooth(0, 1, q)];   // where his middle is: height, and how far behind his feet
function trip() {
  gp.trip = 0; gp.ko = false; gp.fell = true; gp.look = 0; gp.speed = 0; gp.path = null; gp.from = [gp.x, gp.z]; let z = 2.95; const X = 1.38; while (z > 2 && (bump(X, z, .22, { y: 0 }) || bump(X, z - .85, .22, { y: 0 }))) z -= .1; gp.to = [X, z]; setState('tumble'); say('ohgod', true, 2);
}
function tumble(dt) {
  const q = clamp(gp.t / TUMBLE, 0, 1), k = q ** 1.25, c = tumbleMid(q), turns = v => Math.floor((Math.max(0, v) / TUMBLE) ** 1.15 * 3.5); gp.ry += angDiff(0, gp.ry) * Math.min(1, dt * 14); gp.x = lerp(gp.from[0], gp.to[0], k); gp.z = lerp(gp.from[1], gp.to[1], k); gp.y = floorAt(gp.x, gp.z + c[1], gp.y); gp.d = hyp(me.x - gp.x, me.z - gp.z, me.y - gp.y); gp.los = canSee(gp.x, gp.y + .8, gp.z, me.x, me.y + 1.1, me.z);
  if (turns(gp.t) !== turns(gp.t - dt)) snd.tumble();
  if (q >= 1) { gp.ry = 0; gp.y = 0; gp.on = false; setState('floor'); gp.t = FALL; snd.thud(); snd.crash(); G.shake = 1; }
}
// "Oh no, a bullet's chasin' me!" He thinks he is back in the war: he aims at you, then runs three times as fast
// in one straight line. He can't steer. Whatever he hits first, you or the wall, he hits hard.
const CHARGE1 = 12, AGAIN = 30, LOCK = 1.15, WIND = 1.6, KNOCK = 4, TRIPLE = 3;
const bump = (x, z, r, q = { y: gp.y }) => { q.x = x; q.z = z; collide(q, r); return hyp(q.x - x, q.z - z) > .02 || inStair(x, z); };
const reaches = () => gp.los && !blocked(panes, gp.x, gp.y + 1, gp.z, me.x, me.y + 1, me.z);      // he can see through the greenhouse, but not hit through it
function clearRun() { const n = Math.ceil((gp.d - .3) / .1); for (let i = 0; i <= n; i++) if (bump(lerp(gp.x, me.x, i * .1 / gp.d), lerp(gp.z, me.z, i * .1 / gp.d), .28)) return false; return true; }
function bullet(dt, base) {
  if (gp.state === 'panic') { if (gp.t < LOCK) gp.dir = toPlayer(); gp.ry += angDiff(gp.dir, gp.ry) * Math.min(1, dt * 12); if (gp.t >= WIND) { gp.ry = gp.dir; setState('charge'); } return; }
  const n = Math.max(1, Math.ceil(base * TRIPLE * dt / .05)), leap = base * TRIPLE * dt / n; gp.speed = base * TRIPLE;
  for (let i = 0; i < n; i++) {
    const x = gp.x + Math.sin(gp.dir) * leap, z = gp.z + Math.cos(gp.dir) * leap; if ((G.bull ? !ploughs(x, z) : bump(x, z, .28)) || gp.t > 5) { gp.speed = 0; gp.ko = true; gp.wall = null; if (G.bull) dropDown(); snd.crash(); G.shake = 1; setState('floor'); return; }
    const c = G.drop; if (c && Math.abs(c.y - gp.y) < 1 && hyp(c.x - x, c.z - z) < .72) { gp.speed = 0; gp.wall = null; gp.fed++; gp.took = 0; setState('drink'); say('can', true); return; }   // not even a bullet beats an Irn-Bru
    gp.x = x; gp.z = z; if (!(me.slide > 0) && !me.hide && Math.abs(me.y - gp.y) < 1 && hyp(me.x - x, me.z - z) < .6) return G.caught();
  }
  feet(dt);
}
function drink(dt) {
  const u = gp.t, c = G.drop, at = q => u >= q && u - dt < q; gp.look = 0;
  if (c && !gp.took) { gp.ry += angDiff(Math.atan2(c.x - gp.x, c.z - gp.z), gp.ry) * Math.min(1, dt * 9); if (u > .5) { G.takeCan(); gp.took = 1; gp.can.visible = true; gp.canTip = 0; } }
  if (at(1.0)) snd.slurp(); if (u > 1.4 && u < 3.7 && Math.floor(u / .5) !== Math.floor((u - dt) / .5)) { snd.gulp(); G.fizz(3); } if (at(3.75)) say('ahh', true); if (at(4.15)) { G.fizz(16); } if (at(4.55)) { snd.burp(); gp.can.visible = false; G.toss(); }
  if (u >= G.STUN) { setState('look'); gp.t = 1.2; gp.lost = 0; }
}
