'use strict';
// Grandpa's bedroom is locked, both doors, and only his own key opens it. He keeps it on his TV chair, and he starts every game sitting on it.
const hisRoom = { at: 2, z: [3.2, -4.25], doors: [], shut: [], gates: [], locks: [] };      // the two doorways on the landing
const odoors = hisRoom.z.map(z => ({ odoor: true, x: hisRoom.at - .14, y: UP + 1.05, z, R: 1.7 }));

// ---------- the lock ----------
function shutRoom(on) { for (const s of hisRoom.shut) s.y1 = on ? UP + DOOR_H : -1; for (const p of hisRoom.gates) { p[2] = on ? UP : -1; p[3] = on ? UP + DOOR_H : -1; } }
function setRoom(on) { G.roomlock = on; shutRoom(on); setNav(); hisRoom.doors.forEach(m => { m.want = on ? 0 : 1; }); hisRoom.locks.forEach(m => { m.visible = on; }); }
function openRoom() { me.pkey = false; setRoom(false); snd.lock(); snd.clink(); snd.drawer(); me.noise = 7; hud(); note('It\u2019s open! This is Grandpa\u2019s own bedroom.', 3.5); }
const onChair = q => !!q.home && gp.state === 'sit';      // he is sitting on it, so you can't see it or take it
const chairHint = r => treats.some(q => q.home && !q.got && q.at.room === r) ? 'Grandpa keeps his key on his TV chair\u2026' : '';

// ---------- building it ----------
const hatShape = k => { const s = new T.Shape(), q = (a, b, c, d) => s.quadraticCurveTo(a * k, b * k, c * k, d * k); s.moveTo(-k, .2 * k); q(-.55, -.3, 0, -.3); q(.55, -.3, 1, .2); q(.72, .04, .52, .04); s.lineTo(.42 * k, .62 * k); q(.36, .86, .18, .8); q(0, .66, -.18, .8); q(-.36, .86, -.42, .62); s.lineTo(-.52 * k, .04 * k); q(-.72, .04, -1, .2); return s; };
const hatGeo = (k, d) => { const g = new T.ExtrudeGeometry(hatShape(k), { depth: d, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, -d / 2); return g; };      // a cowboy hat, seen from the front
function roomDoors() {      // called with baseY upstairs
  const X = hisRoom.at, planks = ['#5a2c16', '#522712', '#603018', '#4f2511', '#592b15'];
  for (const c of hisRoom.z) {
    const a0 = c - .52, a1 = c + .52;      // each door swings right back against the wall, inside his room
    hisRoom.doors.push(mover('turn', -3.0, [X + .1, 0, a1], () => { planks.forEach((k, i) => bx('wood', k, .05, 2.03, .2, X, 1.035, a1 - .105 - i * .2075, { r: .006 })); bx('plain', '#1d0d06', .02, 2.02, 1.03, X, 1.035, c, { r: .002 }); for (const s of [-1, 1]) { for (const y of [.32, 1.72]) bx('wood', '#35180b', .025, .13, 1.0, X + s * .034, y, c, { r: .006 }); shp('plain', '#f08a24', hatGeo(.24, .014), X + s * .034, 1.24, c, { ry: PI / 2, m: { rough: .45 } }); shp('plain', '#e0a83a', G_.ball(.028, 10), X + s * .06, 1.02, a0 + .24, gold); } }));
    solid(X - .08, X + .08, a0, a1, UP, UP + DOOR_H); hisRoom.shut.push(Object.assign(solids[solids.length - 1], { wall: 'x', at: X }));
    hisRoom.gates.push([X - .03, X + .03, UP, UP + DOOR_H, a0, a1]); occ.push([X - .012, X + .012, UP, UP + DOOR_H, a0, a1]); bx('wood', '#8a5a2a', .24, .03, 1.06, X, .012, c);
    decals.push({ x: X - .1, y: UP + 2.3, z: c, w: 1.12, h: .2, ry: -PI / 2, draw: (x, s) => { x.fillStyle = '#efe0b8'; x.fillRect(0, 0, s, s); x.strokeStyle = '#4a2412'; x.lineWidth = s * .05; x.strokeRect(s * .015, s * .04, s * .97, s * .92); x.fillStyle = '#4a2412'; x.font = `900 ${s * .56}px Georgia`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(s / 2, s * .54); x.scale(.2, 1.12); x.fillText('GRANDPA\u2019S ROOM', 0, 0, s * 4.5); x.restore(); } });
  }
  // you cannot reach through its walls either, not even from the stairs
  const [n, s] = hisRoom.z; panes.push(...hisRoom.gates); for (const [a, b] of [[-5, s - .52], [s + .52, n - .52], [n + .52, 5]]) panes.push([X - .03, X + .03, 1.3, UP + 3, a, b]);
}
function roomLocks() {      // an orange padlock on each door, with a wee hat on it
  hisRoom.locks = hisRoom.z.map(c => { const b = new Batch(), L = ownLight(), x = hisRoom.at - .1, z = c - .36; b.add(G_.box(.15, .13, .055, .018), '#f07a12', 0, 0, 0); b.add(G_.torus(.045, .012, 18, PI), '#e6ecec', 0, .064, 0); for (const s of [-1, 1]) b.add(hatGeo(.045, .008), '#2a1204', 0, -.012, s * .028); const m = new T.Mesh(b.geometry(), dynMat({ roughness: .3, metalness: .3, emissive: col('#ff7a12'), emissiveIntensity: .4 }, L)); m.position.set(x, UP + 1.02, z); m.rotation.y = -PI / 2; m.scale.setScalar(1.4); house.add(m); lightUp(L, x, UP + 1.1, z, 9); return m; });
}
