'use strict';
// The rules, you, the camera, the controls and what is on screen.
const $ = id => document.getElementById(id);
const MODES = {      // speed is metres a second. You run at 3.9
  sleepy: { n: 'Sleepy', speed: 1.4, per: .08, cold: 12, grace: 12, hunch: .3 },
  grumpy: { n: 'Grumpy', speed: 1.75, per: .15, cold: 22, grace: 9, hunch: .45 },
  raging: { n: 'Raging', speed: 3.6, per: .05, cold: 35, grace: 6, hunch: .65, fast: true },   // barely slower than you: 3.75 once you have all 3 keys
  veteran: { n: 'Veteran', speed: 3.9, per: 0, cold: 35, grace: 6, hunch: .65, fast: true, ambush: true },   // locked: exactly your speed, and he charges with no warning
};
const RUN = 3.9, TIPTOE = 1.8, SEARCH = .95, UNLOCK = 1.1, KEYS = 3, KEYCOL = ['#ffcf3a', '#c58bff', '#4fd0e8'];      // not red or green: those open rooms
const LINES = {      // what the captions say; the recordings are made by voice/make_voices.py
  wake: 'Right! Whaur\u2019s that wee rascal?', title: 'Come tae Grandpa.', see1: 'There ye are!', see2: 'Come here, ye wee rascal!', see3: 'I see you!', lost1: 'Whaur are ye hidin\u2019?', lost2: 'I\u2019ll find ye!', lost3: 'Ye cannae hide frae Grandpa!',
  can: 'Oh, look! Irn-Bru!', ahh: 'Aye! That\u2019s the stuff!', corner1: 'I\u2019ve got ye cornered noo!', corner2: 'There\u2019s nowhere tae run!', miss1: 'Stand still!', miss2: 'Jings! My back!', key1: 'Who\u2019s touchin\u2019 ma keys?', key2: 'Haw! That\u2019s ma key!', key3: 'Gie me back my keys!', door: 'Get away from that door!', chute: 'Get oot o\u2019 my laundry!', got: 'Got ye!', win: 'Haw! Come back here!',
  bullet: 'Oh no, a bullet\u2019s chasin\u2019 me!',
  ohgod: 'Oh God!', through: 'Comin\u2019 through!', comingup: 'I\u2019m comin\u2019 up!', unicorn: 'Oi! That\u2019s ma unicorn!', saloon: 'Who\u2019s that in my saloon?', lab: 'Who\u2019s that in my secret lab?',
  honey: 'That\u2019s ma honey!', bees: 'No! Not the bees!',
  drinks: 'Oooh, I have had 1 or 2 drinks!', trash: 'It looks trash. Get better at drawing.',
};
const SOIL = ['A slug', 'A prize leek', 'A very cross spider', 'Just compost', 'A worm. He waves.', 'Somebody\u2019s trowel', 'Carrot seeds from 1981', 'A mouldy sandwich'];
const JUNK = ['One slipper', 'A boiled sweet from 1974', 'Spare false teeth', 'A tin of buttons', 'Nine batteries, all flat', 'A very old biscuit', 'Half a crossword', 'A map of Fife', 'Odd socks', 'Just fluff', 'A photo of Grandpa', 'A comb. He is bald.', 'Elastic bands', 'A broken yo-yo', 'Toenail clippers', 'A bus ticket from 1988', 'Mints, stuck together', 'Empty. Hurry up!'];

const me = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, noise: 0, can: true, bob: 0, eye: 0, vx: 0, vz: 0 };
const G = { STUN: 5, state: 'load', mode: MODES.grumpy, modeId: 'grumpy', time: 0, found: 0, used: 0, have: 0, drop: null, manual: false, fridge: 0, flash: 0, bolt: 9, room: '', searched: 0, best: {}, splits: {}, run: [], shake: 0, runs: 0, again: false, set: null, sprint: false, oly: false, night: false, crash: false, bull: false };
const SETTINGS = [['oly', 'olympic', 'Olympic runner'], ['night', 'nightmare', 'Nightmare'], ['crash', 'crashout', 'Crashout'], ['bull', 'bulldozer', 'Bulldozer']], SWITCH = SETTINGS.map(q => q[0]);      // the special settings: switch, name in the record book, name on screen
// Crashout goes on top of any mood: the cane never stops. A raging Grandpa who crashes out also gets a bit faster, between Raging and you
const moodNow = () => { const M = MODES[G.modeId]; return G.crash ? { ...M, ...(G.modeId === 'raging' ? { speed: 3.75, per: .03 } : {}), wild: true } : M; };
// what you have beaten, read from your best times. A win counts for its mood and for every special setting that was on
const beaten = () => { const wins = Object.keys(G.best).map(k => k.split('+')); return { moods: ['sleepy', 'grumpy', 'raging'].filter(m => wins.some(w => w[0] === m)), extras: SETTINGS.map(q => q[1]).filter(m => wins.some(w => w.includes(m))) }; };
const unlocked = () => { const b = beaten(); return b.moods.length === 3 && b.extras.length >= 2; };
function showLock() {
  const b = beaten(), open = unlocked(); $('m4').disabled = !open; $('lock').hidden = open; $('lock').textContent = `Beat Sleepy, Grumpy and Raging (${b.moods.length} of 3) and 2 special settings (${Math.min(2, b.extras.length)} of 2) to unlock Veteran.`;
  for (const [id, k] of [['m1', 'sleepy'], ['m2', 'grumpy'], ['m3', 'raging']]) $(id).parentNode.classList.toggle('done', b.moods.includes(k)); for (const [id, k] of SETTINGS) $(id).parentNode.classList.toggle('done', b.extras.includes(k));
  if (!open && G.modeId === 'veteran') { G.modeId = 'grumpy'; $('m2').checked = true; }
}
const runKey = () => [G.modeId, ...SETTINGS.filter(q => G[q[0]]).map(q => q[1])].join('+');   // best times are kept apart for each mix of settings
const opt = { look: 1, sound: true };
try { Object.assign(opt, JSON.parse(localStorage.getItem('grandpa.opt') || '{}')); G.best = JSON.parse(localStorage.getItem('grandpa.best') || '{}'); G.splits = JSON.parse(localStorage.getItem('grandpa.splits') || '{}'); } catch (e) {}
// Crashout used to take the place of the mood, at the speed that Raging with Crashout has now, so those old times move there
for (const k of Object.keys(G.best)) if (k.startsWith('crashout')) { const p = k.split('+').slice(1), e = p[p.length - 1] === 'bee' ? [p.pop()] : [], to = ['raging', ...p, 'crashout', ...e].join('+'); if (!(G.best[to] <= G.best[k])) { G.best[to] = G.best[k]; if (G.splits[k]) G.splits[to] = G.splits[k]; } delete G.best[k]; delete G.splits[k]; }
const save = () => { try { localStorage.setItem('grandpa.opt', JSON.stringify(opt)); localStorage.setItem('grandpa.best', JSON.stringify(G.best)); localStorage.setItem('grandpa.splits', JSON.stringify(G.splits)); } catch (e) {} };

// ---------- drawing ----------
const scene = new T.Scene(), camera = new T.PerspectiveCamera(72, 1, .04, 40); scene.background = new T.Color(0x03050a); scene.fog = new T.FogExp2(0x05070d, .035); camera.rotation.order = 'YXZ'; scene.add(camera);
const gl = new T.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' }); gl.outputEncoding = T.sRGBEncoding; gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.25; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.physicallyCorrectLights = false;
const torch = new T.SpotLight(0xfff0d0, 2.6, 13, .5, .62, 1.6); torch.castShadow = true; torch.shadow.mapSize.set(1024, 1024); torch.shadow.camera.near = .12; torch.shadow.camera.far = 13; torch.shadow.bias = -.0006; torch.shadow.normalBias = .02; scene.add(torch, torch.target);
const near = new T.PointLight(0xbfd0ff, .16, 3.2, 1.5); scene.add(near);
let dpr = Math.min(devicePixelRatio || 1, 1.75);
function resize() { const w = innerWidth, h = innerHeight; gl.setPixelRatio(dpr); gl.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 84 : 72; camera.updateProjectionMatrix(); }
addEventListener('resize', resize);

const handLight = ownLight(), dropLight = ownLight(); let hands, handCan, torchG, dropMesh, padlocks = [], keyFly, bits = [], tossed;
const buf = [0, 0, 0, 0, 0, 0], kv = new T.Vector3();
function lightUp(u, x, y, z, dt) {        // give a moving thing the light of the spot it stands in
  lightAt(x, y, z, undefined, 0, 0, buf, 1, kv); const f = 1 + G.flash * 7, tv = U.uTv.value, bz = U.uBuzz.value, r = buf[0] + buf[3] * .34 * f + buf[4] * .45 * tv + buf[5] * bz, g = buf[1] + buf[3] * .5 * f + buf[4] * .68 * tv + buf[5] * .72 * bz, b = buf[2] + buf[3] * .92 * f + buf[4] * tv + buf[5] * .4 * bz, k = 1 - Math.exp(-10 * dt), A = u.uAmb.value, K = u.uKey.value;
  A.r = lerp(A.r, r * .75 + .02, k); A.g = lerp(A.g, g * .75 + .024, k); A.b = lerp(A.b, b * .75 + .034, k); K.r = lerp(K.r, r * 1.3, k); K.g = lerp(K.g, g * 1.3, k); K.b = lerp(K.b, b * 1.3, k); u.uKeyDir.value.lerp(kv, k);
}
function buildThings() {
  hands = new T.Group(); camera.add(hands); const sk = dynMat({ map: TEX.plain.t, roughness: .7 }, handLight), pj = dynMat({ map: TEX.stars.t, roughness: .9 }, handLight), mk = (list, m, tile) => { const b = new Batch(); for (const [c, g, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1] of list) b.add(g, c, x, y, z, rx, ry, rz, sx, sy, sz, tile); return new T.Mesh(b.geometry(), m); };
  const SKIN = '#e2ab8a', sleeve = () => { const g = new T.CylinderGeometry(.036, .058, .4, 18); g.translate(0, -.2, 0); return g; }, cuff = () => G_.torus(.038, .008, 18);
  const arm = (g, wx, wy, wz, lean) => { const a = new T.Group(); a.add(mk([['#fff', sleeve(), 0, 0, 0]], pj, .4), mk([['#e4572e', cuff(), 0, -.004, 0, PI / 2]], sk, 1)); a.position.set(wx, wy, wz); a.rotation.set(-1.0, 0, lean, 'YXZ'); g.add(a); };
  // left hand wrapped round the can, so the label shows
  handCan = new T.Group(); handCan.add(mk([[SKIN, G_.ball(.03, 16), -.043, -.012, .004, 0, 0, .12, .62, 1.35, 1.05], [SKIN, G_.ball(.027, 14), -.046, -.05, .022, 0, 0, 0, .8, 1.1, 1], ...[0, 1, 2, 3].map(i => [SKIN, G_.tube([[-.043, 0, -.012], [-.024, .002, -.041], [.012, .003, -.044], [.038, .001, -.022], [.0405, 0, .002]], .0092 - i * .0006, 14), 0, .024 - i * .0195, 0]), [SKIN, G_.tube([[-.05, -.03, .022], [-.04, -.004, .036], [-.018, .014, .0445], [.004, .02, .0445]], .0112, 12)]], sk, 1)); arm(handCan, -.05, -.062, .03, -.25);
  const c = makeCan(null, handLight); c.position.set(0, -.052, 0); c.rotation.y = -1.3; c.children.forEach(o => o.castShadow = false); handCan.add(c); hands.add(handCan);
  // right hand round the torch
  torchG = new T.Group(); torchG.add(mk([[SKIN, G_.ball(.034, 16), .024, -.004, .006, 0, 0, 0, .6, .85, 1.25], ...[0, 1, 2, 3].map(i => [SKIN, G_.tube([[.026, .01, 0], [.027, -.016, 0], [.004, -.03, 0], [-.022, -.016, 0], [-.025, .006, 0], [-.012, .02, 0]], .0098, 14), 0, 0, -.036 + i * .02]), [SKIN, G_.tube([[.03, .004, .034], [.02, .024, .014], [.006, .03, -.014], [.002, .027, -.036]], .0115, 12)]], sk, 1)); arm(torchG, .026, -.018, .05, .25);
  torchG.add(mk([['#2b2f33', G_.cyl(.0185, .0185, .19, 20), 0, 0, -.02, PI / 2], ['#e4572e', G_.cyl(.034, .02, .055, 22), 0, 0, -.14, -PI / 2], ['#e4572e', G_.cyl(.035, .035, .03, 22), 0, 0, -.18, PI / 2], ['#f4d35e', G_.box(.012, .006, .024, .002), 0, .02, -.075]], dynMat({ map: TEX.plain.t, roughness: .35, metalness: .3 }, handLight), 1)); const len = new T.Mesh(new T.CircleGeometry(.031, 20), new T.MeshBasicMaterial({ color: 0xfff6d8, side: T.DoubleSide, fog: false })); len.position.set(0, 0, -.196); torchG.add(len); hands.add(torchG);
  dropMesh = makeCan(null, dropLight); dropMesh.visible = false; dropMesh.scale.setScalar(1.35); scene.add(dropMesh); const halo = new T.Mesh(new T.CircleGeometry(.3, 28), new T.MeshBasicMaterial({ color: col('#ff7a12'), transparent: true, opacity: .28, blending: T.AdditiveBlending, depthWrite: false, fog: false })); halo.rotation.x = -PI / 2; halo.position.y = .012; dropMesh.add(halo); dropMesh.halo = halo;
  tossed = makeCan(null, dropLight); tossed.visible = false; tossed.scale.setScalar(1.2); scene.add(tossed);
  for (let i = 0; i < KEYS; i++) { const b = new Batch(); b.add(G_.box(.11, .1, .04, .014), KEYCOL[i], 0, 0, 0); b.add(G_.torus(.035, .009, 16, PI), '#dfe5e5', 0, .05, 0); b.add(G_.cyl(.012, .012, .01, 12), '#1a1208', 0, .01, -.021, PI / 2); b.add(G_.box(.008, .03, .006, .001), '#1a1208', 0, -.012, -.021); const m = new T.Mesh(b.geometry(), dynMat({ roughness: .3, metalness: .4 }, dropLight)); m.position.set(.03, .9 + i * .2, 4.835); scene.add(m); padlocks.push(m); }
  keyFly = [0, 1, 2].map(i => { const b = new Batch(); b.add(G_.torus(.032, .009, 20), KEYCOL[i], 0, .06, 0); b.add(G_.cyl(.008, .008, .1, 10), KEYCOL[i], 0, -.02, 0); b.add(G_.box(.03, .012, .008, .002), KEYCOL[i], .015, -.06, 0); b.add(G_.box(.022, .012, .008, .002), KEYCOL[i], .012, -.04, 0); const m = new T.Mesh(b.geometry(), dynMat({ roughness: .25, metalness: .3, emissive: new T.Color(KEYCOL[i]).multiplyScalar(.35) }, handLight)); m.visible = false; camera.add(m); return { m, t: 9 }; });
  const pg = new T.SphereGeometry(1, 8, 6); for (let i = 0; i < 40; i++) { const m = new T.Mesh(pg, new T.MeshBasicMaterial({ color: col('#ff8a1c'), transparent: true, depthWrite: false })); m.visible = false; scene.add(m); bits.push({ m, l: 0, v: V3() }); }
}
G.fizz = n => { for (let i = 0; i < n; i++) { const b = bits.find(q => q.l <= 0); if (!b) return; gp.head.getWorldPosition(b.m.position); b.m.position.x += Math.sin(gp.ry) * .16; b.m.position.z += Math.cos(gp.ry) * .16; b.v.set(rand(-.5, .5), rand(.3, 1.1), rand(-.5, .5)); b.l = b.L = rand(.6, 1.2); b.r = rand(.008, .026); b.m.visible = true; } };
G.toss = () => { gp.arms[0].b.getWorldPosition(tossed.position); tossed.visible = true; tossed.in = ROOMS[roomAt(gp.x, gp.z, gp.y)]; tossed.v = V3(-Math.sin(gp.ry) * 1.6, 2.6, -Math.cos(gp.ry) * 1.6); tossed.fl = floorAt(gp.x, gp.z, gp.y); };
function updateBits(dt) {
  for (const b of bits) if (b.l > 0) { b.l -= dt; b.m.position.addScaledVector(b.v, dt); b.v.y += dt * .3; b.m.scale.setScalar(b.r * (1 + (1 - b.l / b.L) * .8)); b.m.material.opacity = Math.min(1, b.l * 3); if (b.l <= 0) b.m.visible = false; }
  if (tossed.visible && tossed.v) { const p = tossed.position; tossed.v.y -= 9 * dt; p.addScaledVector(tossed.v, dt); tossed.rotation.x += dt * 13; const q = { x: p.x, y: p.y, z: p.z }; if (p.y < tossed.fl + .05) { p.y = tossed.fl + .045; tossed.v.y *= -.35; tossed.v.x *= .5; tossed.v.z *= .5; snd.clink(); if (Math.abs(tossed.v.y) < .5) { tossed.v = null; tossed.rotation.set(PI / 2, 0, 1); } } const R = tossed.in; p.x = clamp(p.x, R.x0 + .4, R.x1 - .4); p.z = clamp(p.z, R.z0 + .5, R.z1 - .2); }
  for (const k of keyFly) { if (k.t > 1.5) { k.m.visible = false; continue; } k.t += dt; k.m.visible = true; const q = k.t / 1.5; k.m.position.set(0, lerp(-.16, .02, smooth(0, .25, q)) + smooth(.75, 1, q) * .25, -.42); k.m.rotation.y = k.t * 6; k.m.scale.setScalar(1.1 * smooth(0, .15, q) * (1 - smooth(.85, 1, q))); }
}

// ---------- the screen ----------
const keyIcon = (c, on) => `<svg viewBox="0 0 24 40" aria-hidden="true"><g fill="none" stroke="${on ? c : '#fff'}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" opacity="${on ? 1 : .32}"><circle cx="12" cy="10" r="6.5"/><path d="M12 17v18M12 34h6M12 27h5"/></g></svg>`;
function hud() { $('keys').innerHTML = KEYCOL.map((c, i) => keyIcon(c, i < G.found)).join(''); $('keys').setAttribute('aria-label', `${G.found} of 3 keys`); $('cancount').className = me.can ? 'on' : ''; $('cantxt').textContent = me.can ? 'Put down' : 'No Irn-Bru'; $('honey').hidden = !me.honey; $('snips').hidden = !me.snips || !tied(); for (const q of treats) $(q.id).hidden = !me[q.id]; }
let capT = 0, toastT = 0, noteT = 0;
function say(id, now, hold = 2.8) { if (gp.cool > 0 && !now) return; gp.cool = Math.max(3.2, hold); gp.talk = 1.3; snd.say(id); const up = gp.y > 1.5 ? 1 : 0, mu = me.y > 1.5 ? 1 : 0, w = G.state !== 'play' || gp.los ? '' : up !== mu ? up ? ' (upstairs)' : ' (downstairs)' : ` (${roomAt(gp.x, gp.z, gp.y) === 'grandpa' ? 'his bedroom' : ROOMS[roomAt(gp.x, gp.z, gp.y)].n.toLowerCase()})`; $('cap').innerHTML = ''; const b = document.createElement('b'); b.textContent = 'Grandpa' + w + ':'; $('cap').append(b, ' ' + LINES[id]); $('cap').hidden = false; capT = hold; }
function note(t, d = 2.4) { $('note').textContent = t; $('note').classList.add('on'); noteT = d; }
function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); toastT = 1.8; }
const touch = () => document.body.classList.contains('touch');

// ---------- a game ----------
// `same` puts everything back where it was in the last game, so you can practise a route: the same dice, thrown again
const loaded = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function newGame(same) {
  G.again = !!(same === true && G.sprint && G.set && G.set.key === runKey()); if (!G.again) G.set = { key: runKey(), seed: Math.random() * 2 ** 31 | 0, last: [snips.last, ...treats.map(q => q.last)], gold: [], best: {} }; const luck = Math.random; G.runs++;
  Object.assign(G, { state: 'play', mode: moodNow(), time: 0, found: 0, have: 0, used: 0, drop: null, fridge: 0, room: '', searched: 0, act: null, hold: 0, end: 0, told: {}, bolt: 8, sinceSeen: 0, honey: true, pour: 0, outside: undefined, bee: false, uni: false, shout: false });
  Object.assign(me, { x: -5.2, y: UP, z: 2.6, yaw: -PI / 2, pitch: 0, can: true, noise: 0, vx: 0, vz: 0, eye: UP + 1.5, slide: 0, hide: null, honey: false, latch: false, show: 0 });
  Object.assign(gp, { x: -4.88, y: 0, z: 2.45, ry: -PI / 2, state: 'sit', t: 0, phase: 0, look: 0, path: null, repath: 0, seen: 0, lost: 0, lostAt: undefined, known: null, cool: 0, d: 9, los: false, talk: 0, corner: false, inCorner: 0, said: false, fed: 0, speed: 0, goalKey: '', booze: FIRST, charge: CHARGE1, ko: false, fell: false, rage: 0, trip: 0, on: false, sniff: 0, wall: null, push: 0, slab: 0, smashed: false, airK: 0 }); clearMarks();
  gp.can.visible = false; dropMesh.visible = tossed.visible = false; for (const m of movers) { m.want = 0; m.open = 0; m.set = false; } padlocks.forEach((p, i) => { p.visible = true; p.fall = 0; p.position.y = .9 + i * .2; });
  snips.last = G.set.last[0]; treats.forEach((q, i) => q.last = G.set.last[i + 1]); Math.random = loaded(G.set.seed);
  // three keys, in three different rooms, on both floors
  const hide = spots.filter(s => !s.fridge && !s.chute); for (const s of spots) { s.key = -1; s.done = false; } let rooms; const inRooms = ['telly', 'kitchen', 'garage', 'dining', 'greenhouse', 'yours', 'bath', 'grandpa', 'war', 'lab'];
  stockUp(); const inside = G.stock.includes('key') ? ['saloon'] : [];      // the saloon holds one of them, or none
  do rooms = [...inside, ...inRooms.map(r => [Math.random(), r]).sort((a, b) => a[0] - b[0]).map(q => q[1])].slice(0, 3); while (rooms.every(r => ROOMS[r].f) || rooms.every(r => !ROOMS[r].f)); rooms.forEach((r, i) => pick(hide.filter(s => s.room === r)).key = i);
  hideScissors(); hideTreats(); Math.random = luck; freshPaper();
  for (const id of ['title', 'end', 'pause', 'draw']) $(id).hidden = true; $('hud').hidden = false; $('hud').classList.remove('fly'); $('fade').className = ''; $('cap').hidden = true; hud(); timer(); toast('Your bedroom'); note(touch() ? 'Find 3 keys. Hold Use to search things.' : 'Find 3 keys. Hold E to search things.', 5); snd.start(); snd.say('title', 0); freshRun(); hands.visible = true; torch.visible = near.visible = true;
}
G.takeCan = () => { G.drop = null; dropMesh.visible = false; if (gp.d < 5) note('He\u2019s stunned! Run past him!', 2.6); };
G.caught = () => {
  if (G.state !== 'play') return; G.state = 'dead'; G.end = 0; G.bonk = false; setState('caught'); const a = Math.atan2(me.x - gp.x, me.z - gp.z); gp.ry = a; gp.y = me.y = floorAt(me.x, me.z, me.y); const near_ = G.night ? .92 : .8; gp.x = me.x - Math.sin(a) * near_; gp.z = me.z - Math.cos(a) * near_; me.want = a + 0; snd.sting(); if (G.night) snd.scream(); say('got', true); $('note').classList.remove('on'); release();
};
// an escape goes in the record book. The bee ending has a best time of its own
function finish(key) { if (G.again) { const B = G.set.best, b = B[key]; G.record = !b || G.time < b; G.was = b; G.opened = false; if (G.record) B[key] = G.time; return; }      // practice: the real records stay as they were
  G.set.best[key] = G.time; const b = G.best[key], t = G.time, shut = !unlocked(); G.record = !b || t < b; G.was = b; if (G.record) { G.best[key] = t; if (key === runKey()) G.splits[key] = G.run.slice(); save(); } G.opened = shut && unlocked(); showLock(); }
function win() { G.state = 'won'; G.end = 0; finish(runKey()); setState('rant'); Object.assign(gp, { x: -.5, y: 0, z: 1.9, ry: 0, look: 0 }); hands.visible = false; say('win', true); snd.pipes(); release(); }
const mmss = t => { const c = Math.floor(t * 100 + 1e-6); return `${c / 6000 | 0}:${String((c / 100 | 0) % 60).padStart(2, '0')}.${String(c % 100).padStart(2, '0')}`; };   // 0:47.32
// the speedrun timer: game time, so it stops when you pause. Each key is a split, compared with your best run
const bestLine = () => { const a = G.best[runKey()], b = G.best[runKey() + '+bee'], c = G.best[runKey() + '+unicorn']; $('bests').textContent = [a && `Best escape: ${mmss(a)}`, b && `Bee ending: ${mmss(b)}`, c && `Unicorn ending: ${mmss(c)}`].filter(Boolean).join(' \u00b7 '); };
function timer() { const b = refEnd(); $('pb').textContent = b ? `${G.again ? 'Practice best' : 'Best'} ${mmss(b)}` : ''; $('splits').innerHTML = ''; G.run = []; }
function split() { const i = G.run.length, b = refKey(i), gold = G.set.gold; G.run.push(G.time); gold[i] = Math.min(gold[i] ?? 1e9, G.time); const d = b === undefined ? 0 : Math.round((G.time - b) * 100) / 100, li = document.createElement('li'); li.textContent = `Key ${i + 1}  ${mmss(G.time)}`; if (b !== undefined) { const e = document.createElement('em'); e.className = d <= 0 ? 'up' : 'down'; e.textContent = `${d <= 0 ? '\u2212' : '+'}${Math.abs(d).toFixed(2)}`; li.append(' ', e); } $('splits').append(li); if (G.sprint) runnerSplit(i, b); }
G.furious = () => note('He\u2019s furious! Run!', 2);
G.warn = () => { if (!G.told.bullet) { G.told.bullet = true; note('He thinks a bullet is chasing him! Get out of his way!', 3); } };
function endCard(won) {
  $('end').hidden = false; $('hud').hidden = true; $('end').className = 'sheet ' + (won ? 'won' : 'lost'); $('endh').textContent = G.bee ? 'The bee ending' : G.uni ? 'The unicorn ending' : won ? 'You got out!' : 'Grandpa got you'; $('endp').textContent = won ? (G.bee ? 'You gave the bees their $10,000 honey back, so they flew you right over the house. ' : G.uni ? 'You fed the unicorn, so she jumped you right over the house. ' : '') + `You escaped ${G.mode.n} Grandpa${SWITCH.some(k => G[k]) ? ' in ' + SETTINGS.filter(q => G[q[0]]).map(q => q[2]).join(', ').replace(/, ([^,]*)$/, ' and $1') + ' mode' : ''} in ${mmss(G.time)}.` + (G.again ? ` ${G.was === undefined ? 'That\u2019s your first practice time.' : G.record ? `Your best practice yet, by ${(G.was - G.time).toFixed(2)} seconds.` : `Your practice best is ${mmss(G.was)}.`} Practice doesn\u2019t change your records.` : G.record ? G.was ? ` New record! That\u2019s ${(G.was - G.time).toFixed(2)} seconds faster.` : ' That\u2019s your first record!' + (G.opened ? ' You\u2019ve unlocked Veteran!' : '') : ` Your best is ${mmss(G.was)}.`) : me.honey ? 'He always knows where you are while you\u2019ve got his honey. Hide, or put an Irn-Bru down, then give it to the bees while he\u2019s busy.' : G.bull && G.found < 3 ? 'Walls won\u2019t stop him, but he has to push before they break, and he floats slowly. When you hear him rumble, move, and go up or down the stairs to get away.' : G.crash && !G.oly && G.found < 3 ? 'His cane never stops, so one step too close and he\u2019s got you. Keep running, and put your Irn-Bru down before he reaches you.' : G.mode.ambush && !G.oly && G.found < 3 ? 'He charges in a straight line, with no warning. Stay round corners, and never stand at the far end of a room from him.' : G.oly && G.found < 3 ? 'You can\u2019t outrun an Olympic runner. Hide round corners, tiptoe, use the laundry chute, and put your Irn-Bru down early.' : G.found === 0 ? G.mode.fast ? 'He\u2019s nearly as fast as you when he\u2019s raging. Run early, tiptoe when he\u2019s lost you, and save your Irn-Bru.' : 'He\u2019s slow, but he can block a doorway. Leave a room before he gets to the door.' : G.used + G.found < 3 ? `You had ${G.found} of 3 keys. When he corners you, put your Irn-Bru down and run past while he drinks it.` : 'So close! You had all 3 keys. All that was left was the front door.';
  runCard(won); $(G.sprint ? 'same' : 'again').focus({ preventScroll: true });
}
function toTitle() { G.state = 'title'; G.bee = G.uni = false; for (const q of treats) me[q.id] = false; me.hide = null; me.honey = false; Object.assign(gp, { x: .02, y: 0, z: 1.75, ry: -.32, state: 'title', look: 0, speed: 0, phase: 0, pose: {} }); gp.can.visible = false; for (const id of ['end', 'pause', 'hud']) $(id).hidden = true; $('title').hidden = false; $('fade').className = ''; hands.visible = false; dropMesh.visible = tossed.visible = false; snd.mood(.12, 0); bestLine(); }
function pause(on) { if (on && G.state === 'play') { G.state = 'pause'; $('pause').hidden = false; release(); $('resume').focus({ preventScroll: true }); snd.mood(0, 0); } else if (!on && G.state === 'pause') { G.state = 'play'; $('pause').hidden = true; lock(); } }

// ---------- controls ----------
const held = new Set(), stick = { id: null, x: 0, y: 0 }, ptr = new Map(); let using = false, mouseLook = false;
const act = on => { using = on; };
const KEY = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr', ShiftLeft: 'q', ShiftRight: 'q' };
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return; if (KEY[e.code]) { held.add(KEY[e.code]); if (G.state === 'play') e.preventDefault(); }
  if (e.code === 'KeyR' && G.sprint && !e.repeat && !e.ctrlKey && !e.metaKey && ['play', 'pause', 'dead', 'won'].includes(G.state)) return begin(true);
  if (skipBees()) return; if (G.state !== 'play') { if (e.code === 'Escape' && G.state === 'pause' && !e.repeat) pause(false); return; }
  if (e.code === 'KeyE' || e.code === 'Enter') { act(true); e.preventDefault(); } if ((e.code === 'KeyQ' || e.code === 'Space' || e.code === 'KeyF') && !e.repeat) { putDown(); e.preventDefault(); } if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) pause(true); if (e.code === 'KeyM' && !e.repeat) mute();
});
addEventListener('keyup', e => { held.delete(KEY[e.code]); if (e.code === 'KeyE' || e.code === 'Enter') act(false); });
addEventListener('blur', () => { held.clear(); act(false); if (!G.manual) pause(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && !G.manual) pause(true); if (snd.ac) document.hidden ? snd.ac.suspend() : snd.ac.resume(); });
function lock() { if (touch() || G.manual) return; try { const p = $('c').requestPointerLock?.(); p?.catch?.(() => {}); } catch (e) {} }
function release() { held.clear(); act(false); stick.id = null; stick.x = stick.y = 0; $('stick').style.display = 'none'; if (document.pointerLockElement) document.exitPointerLock(); }
document.addEventListener('pointerlockchange', () => { const on = !!document.pointerLockElement; if (mouseLook && !on && G.state === 'play') pause(true); mouseLook = on; });
const turn = (dx, dy, k) => { me.yaw -= dx * k * opt.look; me.pitch = clamp(me.pitch - dy * k * opt.look, -1.35, 1.35); };
const skipBees = () => { const e = G.bee ? FLY : G.uni ? RIDE : 0; return G.state === 'won' && G.end > 1 && G.end < e && !!(G.end = e); };      // press anything to skip a flying ending
$('c').addEventListener('pointerdown', e => {
  if (skipBees() || G.state !== 'play') return; if (e.pointerType !== 'touch') { if (!document.pointerLockElement) lock(); if (e.button === 2) putDown(); else if (mouseLook) act(true); ptr.set(e.pointerId, [e.clientX, e.clientY]); return; }
  document.body.classList.add('touch'); if (e.clientX < innerWidth * .42 && stick.id === null) { stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; const s = $('stick'); s.style.display = 'block'; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.firstElementChild.style.transform = ''; } else ptr.set(e.pointerId, [e.clientX, e.clientY]); try { $('c').setPointerCapture(e.pointerId); } catch (_) {}
});
addEventListener('pointermove', e => {
  if (G.state !== 'play') return; if (mouseLook && e.pointerType !== 'touch') { turn(clamp(e.movementX, -180, 180), clamp(e.movementY, -180, 180), .0023); return; }
  if (e.pointerId === stick.id) { let x = (e.clientX - stick.ox) / 48, y = (e.clientY - stick.oy) / 48; const l = Math.max(1, hyp(x, y)); stick.x = x / l; stick.y = y / l; $('stick').firstElementChild.style.transform = `translate(${stick.x * 34}px,${stick.y * 34}px)`; return; }
  const p = ptr.get(e.pointerId); if (p) { turn(e.clientX - p[0], e.clientY - p[1], .0062); p[0] = e.clientX; p[1] = e.clientY; }
});
const lift = e => { ptr.delete(e.pointerId); if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; $('stick').style.display = 'none'; } else if (e.pointerType !== 'touch') act(false); };
addEventListener('pointerup', lift); addEventListener('pointercancel', lift); addEventListener('contextmenu', e => e.preventDefault());
$('useb').addEventListener('pointerdown', e => { e.preventDefault(); act(true); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $('useb').addEventListener(n, () => act(false)); $('canb').addEventListener('pointerdown', e => { e.preventDefault(); putDown(); });
function mute() { opt.sound = snd.toggle(); save(); showSound(); } const showSound = () => { for (const b of document.querySelectorAll('.mute')) { b.setAttribute('aria-pressed', String(!snd.on)); b.classList.toggle('off', !snd.on); b.setAttribute('aria-label', snd.on ? 'Turn sound off' : 'Turn sound on'); } };
document.querySelectorAll('.mute').forEach(b => b.addEventListener('click', () => { snd.start(); mute(); })); $('pauseb').addEventListener('click', () => pause(true)); $('resume').addEventListener('click', () => pause(false));
const begin = same => { snd.start(); newGame(same); lock(); }; for (const id of ['same', 'redo']) $(id).addEventListener('click', () => begin(true)); $('sprint').addEventListener('click', () => { snd.start(); setSprint(!G.sprint, true); opt.sprint = G.sprint; save(); }); $('play').addEventListener('click', begin); $('again').addEventListener('click', begin); $('quit').addEventListener('click', toTitle); $('menu').addEventListener('click', toTitle);
const blurb = () => { $('pace').textContent = G.crash ? G.oly ? 'He\u2019s crashing out! He runs as fast as a bullet and never stops swinging his cane.' : `He\u2019s crashing out! ${G.modeId === 'veteran' ? 'He\u2019s exactly as fast as you, he charges with no warning' : G.modeId === 'raging' ? 'He\u2019s almost exactly as fast as you' : 'He\u2019s slow'}, ${MODES[G.modeId].fast ? 'and' : 'but'} he never stops swinging his cane.` : G.oly ? 'He runs as fast as a bullet, all the time, so you can\u2019t outrun him.' : G.modeId === 'veteran' ? 'He\u2019s exactly as fast as you, and he charges with no warning.' : MODES[G.modeId].fast ? 'He\u2019s raging, so he\u2019s nearly as fast as you, and he can corner you.' : 'He\u2019s slow, but he can corner you.'; if (G.bull) $('pace').textContent += ' He smashes through walls and floats up through floors.'; };
document.querySelectorAll('[name=mode]').forEach(r => r.addEventListener('change', () => { G.modeId = r.value; opt.mode = r.value; save(); setSpecial(); blurb(); bestLine(); }));
for (const k of SWITCH) $(k).addEventListener('change', e => { G[k] = opt[k] = e.target.checked; save(); setSpecial(); blurb(); bestLine(); });
// Random: any mood you have unlocked and 1 or 2 special settings, never the same mix twice running
let dice = 0;
function rollSettings() {
  const now = () => G.modeId + SWITCH.map(k => !!G[k]), was = now(), moods = ['sleepy', 'grumpy', 'raging', ...(unlocked() ? ['veteran'] : [])];
  do { G.modeId = pick(moods); const on = SWITCH.map(k => [Math.random(), k]).sort((a, b) => a[0] - b[0]).slice(0, Math.random() < .5 ? 1 : 2).map(q => q[1]); for (const k of SWITCH) G[k] = on.includes(k); } while (now() === was);
  opt.mode = G.modeId; document.querySelector(`[name=mode][value=${G.modeId}]`).checked = true; for (const k of SWITCH) $(k).checked = opt[k] = G[k]; save(); setSpecial(); blurb(); bestLine(); snd.start(); snd.rummage(); $('random').firstElementChild.style.transform = `rotate(${dice += 360}deg)`;
}
$('random').addEventListener('click', rollSettings);
$('sens').addEventListener('input', () => { opt.look = +$('sens').value; save(); });
if (opt.mode && MODES[opt.mode]) { G.modeId = opt.mode; document.querySelector(`[value=${opt.mode}]`).checked = true; } showLock(); for (const k of SWITCH) $(k).checked = G[k] = !!opt[k]; blurb(); $('sens').value = opt.look; if (!opt.sound) snd.on = false; showSound();
if (matchMedia('(hover: none) and (pointer: coarse)').matches) document.body.classList.add('touch');

// ---------- you ----------
function putDown() {
  if (G.state !== 'play') return; if (!me.can) { note(G.fridge > 0 ? 'No Irn-Bru left. There\u2019s another getting cold in the fridge.' : 'No Irn-Bru left. There\u2019s one in the kitchen fridge.'); return; } if (G.drop || me.slide > 0) return; if (me.hide) { note('Climb out first.'); return; }
  const p = { x: me.x, z: me.z, y: me.y }, sx = -Math.sin(me.yaw), sz = -Math.cos(me.yaw); for (let i = 0; i < 8; i++) { const q = { x: p.x + sx * .1, z: p.z + sz * .1, y: me.y }, o = { ...q }; collide(q, .08); if (hyp(q.x - o.x, q.z - o.z) > .02) break; p.x = q.x; p.z = q.z; }
  p.y = floorAt(p.x, p.z, me.y); me.can = false; G.used++; G.drop = { ...p }; dropMesh.position.set(p.x, p.y, p.z); dropMesh.rotation.y = me.yaw; dropMesh.visible = true; G.dropT = 0; snd.clink(); hud(); $('note').classList.remove('on');
}
function target() {        // what you are looking at, close enough to touch
  let best = null, bs = .9; const fx = -Math.sin(me.yaw) * Math.cos(me.pitch), fy = Math.sin(me.pitch), fz = -Math.cos(me.yaw) * Math.cos(me.pitch), ey = me.y + 1.45;
  const test = (x, y, z, R, o) => { const dx = x - me.x, dy = y - ey, dz = z - me.z, h = hyp(dx, dz); if (h > R || Math.abs(y - me.y) > 2.2) return; const d = hyp(h, dy) || 1, a = Math.acos(clamp((dx * fx + dy * fy + dz * fz) / d, -1, 1)), s = a * .8 + h * .16 - (h < .6 && o !== paper ? .5 : 0); if (s < bs && canSee(me.x, ey, me.z, lerp(x, me.x, .4), Math.max(y, me.y + .9), lerp(z, me.z, .4)) && !blocked(panes, me.x, me.y + 1, me.z, x, me.y + 1, z)) { bs = s; best = o; } };
  for (const s of spots) if (!s.done || s.fridge || s.chute) test(s.x, s.y, s.z, s.R || 1.75, s); test(-.4, 1.15, 4.86, 1.8, 'door'); if (me.z < -4.5 || me.z > LAB.z0) for (const h of hides) test(h.x, h.y, h.z, h.R, h); if (me.z < -4.5) { test(HIVE[0], .75, HIVE[1] + .3, 1.9, 'hive'); if (me.y < 1) test(paper.x, paper.y, paper.z, 1.6, paper); } if (G.drop && gp.state !== 'drink') test(G.drop.x, G.drop.y + .1, G.drop.z, 1.5, 'can'); if (!me.snips) test(snips.x, snips.y, snips.z, 1.7, 'snips');
  for (const q of treats) if (!q.got && !onChair(q)) test(q.x, q.y, q.z, 1.7, q); if (me.z < -4.5 && me.y < 1) { if (G.locked) for (const d of gdoors) test(d.x, d.y, d.z, d.R, d); else test(uni.x, uni.at, uni.z, uni.R, uni); } if (G.redlock && me.y < 1) for (const d of rdoors) test(d.x, d.y, d.z, d.R, d); if (G.lablock && me.y < 1) for (const d of cdoors) test(d.x, d.y, d.z, d.R, d); if (G.roomlock && me.y > 2) for (const d of odoors) test(d.x, d.y, d.z, d.R, d); return best;
}
function interact(dt) {
  if (me.hide) return hiding(dt);
  const t = me.slide > 0 ? null : target(); if (t !== G.act) { if (G.act?.fridge) G.act.m.want = 0; G.act = t; G.hold = 0; } let label = '', need = 0, ok = true; if (!using) me.latch = false; const K = touch() ? 'Hold Use: ' : 'Hold E: ';
  if (!t) { G.hold = 0; } else if (t === 'door') { const left = KEYS - G.have; if (G.found > G.have) { label = K + `unlock padlock ${G.have + 1} of 3`; need = UNLOCK; } else { label = left === 1 ? 'Front door: 1 padlock left. Find the key.' : `Front door: ${left} padlocks left. Find the keys.`; ok = false; } }
  else if (t === 'snips') { label = K + 'pick up the scissors'; need = .25; }
  else if (t === 'can') { label = K + 'pick up your Irn-Bru'; need = .25; }
  else if (t.treat) { label = K + 'pick up ' + (t.home ? '' : 'the ') + t.n; need = .25; }
  else if (t.paper) { [label, ok] = paperLabel(K); if (ok) need = 1; }
  else if (t.gdoor) { if (me.gkey) { label = K + 'unlock the greenhouse with the green key'; need = UNLOCK; } else { label = 'Greenhouse: locked. Find the green key.'; ok = false; } }
  else if (t.rdoor) { if (me.rkey) { label = K + 'unlock the red door with the red key'; need = UNLOCK; } else { label = 'Red door: locked. Find the red key.'; ok = false; } }
  else if (t.odoor) { if (me.pkey) { label = K + 'unlock Grandpa\u2019s room with his key'; need = UNLOCK; } else { label = 'Grandpa\u2019s room: locked. His key is on his TV chair.'; ok = false; } }
  else if (t.cdoor) { if (me.card) { label = K + 'swipe Grandpa\u2019s keycard'; need = UNLOCK; } else { label = 'Garage door: locked. Find the keycard.'; ok = false; } }
  else if (t === uni) { [label, ok] = uniLabel(K); if (ok) need = FEED; }
  else if (t === 'hive') { if (me.honey) { label = K + 'give the bees their honey back'; need = POUR; if (!G.hold) G.hold = G.pour; } else { label = 'Beehive: the bees want their honey back. Is it in the fridge?'; ok = false; } }
  else if (t.hide) { label = K + (t.kind === 'bush' ? 'hide in the big bush' : 'hide in the ' + t.name); need = .4; }
  else if (t.fridge) { if (tied() && (me.can || G.fridge > 0)) { if (me.snips) { label = K + 'cut the string off the honey'; need = CUT; if (!G.hold) G.hold = G.cut; } else { label = 'The honey is tied up with string. Find the scissors!' + (me.can ? '' : ` Next Irn-Bru in ${Math.ceil(G.fridge)} s.`); ok = false; } } else if (G.honey && (me.can || G.fridge > 0)) { label = K + 'take the honey, worth $10,000'; need = .6; } else if (me.can) { label = 'Fridge: you already have an Irn-Bru'; ok = false; } else if (G.fridge > 0) { label = `Fridge: next Irn-Bru is cold in ${Math.ceil(G.fridge)} s`; ok = false; } else { label = K + 'take an Irn-Bru'; need = .7; } }
  else if (t.chute) { label = K + 'dive down the laundry chute'; need = .45; } else { label = K + 'search the ' + t.name.replace(/^the /, '').replace(/^grandpa\u2019s/, 'Grandpa\u2019s'); label = label.replace('the Grandpa', 'Grandpa'); need = SEARCH; }
  const busy = ok && using && t && !me.latch, cut = ok && need === CUT && t.fridge; if (busy) { const a = G.hold; G.hold += dt; me.noise = Math.max(me.noise, 2.6); if (Math.floor(a / .3) !== Math.floor(G.hold / .3)) t === 'door' || t.gdoor || t.rdoor || t.odoor ? snd.lock() : t.cdoor ? snd.beep() : t.paper ? snd.scribble() : t === uni ? snd.munch() : t === 'hive' ? snd.pour() : !t.treat && t !== 'can' && t !== 'snips' && !cut && snd.rummage(); if (t === 'hive') G.pour = G.hold; if (cut) { G.cut = Math.min(G.hold, CUT - 1e-4); snipping(a); } if (t.m) t.m.want = Math.min(1, .25 + G.hold / need * .3); if (G.hold >= need) { G.hold = 0; done(t); } } else { if (G.hold > 0 && t?.m && !t.done) t.m.want = 0; G.hold = 0; }
  if (t?.fridge && G.honey) t.m.want = 1;                  // the fridge swings open, so you see the honey and its string
  if (cut && !busy) G.hold = G.cut; if (t === 'hive' && ok && !busy) G.hold = G.pour;       // what you have poured stays poured
  $('prompt').textContent = label; $('prompt').className = label ? ok ? 'on' : 'on no' : ''; $('ring').style.setProperty('--p', need ? clamp(G.hold / need, 0, 1) : 0); $('dot').className = t && ok ? 'on' : ''; if (touch()) $('useb').classList.toggle('ready', !!t && ok); me.busy = !!busy;
}
function done(t) {
  if (t === 'can') { G.drop = null; dropMesh.visible = false; me.can = true; G.used--; snd.clink(); hud(); return; }
  if (t === 'snips') return takeScissors(); if (t.treat) return takeTreat(t); if (t.paper) return openPad(); if (t.gdoor) return openGreenhouse(); if (t.rdoor) return openDen(); if (t.odoor) return openRoom(); if (t.cdoor) return openLab(); if (t === uni) return feedUnicorn();
  if (t === 'door') { const p = padlocks[G.have]; p.fall = .01; G.have++; snd.lock(); snd.jingle(.05); me.noise = 9; if (G.have === 1) say('door', true); if (G.have === KEYS) win(); return; }
  if (t === 'hive') return beeEnding(); if (t.hide) return hideIn(t);
  if (t.fridge && tied() && (me.can || G.fridge > 0)) { G.cut = CUT; snd.snip(); hud(); note('The string is off! Grab the honey!', 2.5); return; }
  if (t.fridge && G.honey && (me.can || G.fridge > 0)) { me.show = G.time + 2.6; return takeHoney(t); }
  if (t.fridge) { me.can = true; G.fridge = G.mode.cold; t.m.want = 1; setTimeout(() => t.m.want = 0, 900); snd.slurp && snd.clink(); note('A fresh Irn-Bru!'); hud(); return; }
  if (t.chute) { t.m.want = 1; setTimeout(() => t.m.want = 0, 700); me.slide = .95; snd.chute(); return; }
  t.done = true; t.m.want = 1; snd.drawer(); G.searched++;
  if (t.key >= 0) { const i = G.found++; split(); keyFly[i].t = 0; snd.jingle(.2); snd.tone('sine', 660, 660, .3, .12); snd.tone('sine', 990, 990, .5, .12, .12); note(G.found === KEYS ? 'That\u2019s all 3 keys! Get to the front door!' : `A key! ${KEYS - G.found} to go.`, 4); hud(); const n = G.found, run = G.runs; setTimeout(() => { if (G.state === 'play' && G.runs === run) say('key' + n, true); }, G.sprint ? 4200 : 900); } else note(pick(t.room === 'greenhouse' && Math.random() < .7 ? SOIL : t.room === 'saloon' ? BAR_JUNK : t.room === 'lab' ? LAB_JUNK : JUNK));
}
// he pushes you aside, a little at a time and never into a wall: one big push in a corner could put you outside the house
function shoved(ax, az, k) { const x = me.x, z = me.z; me.x += ax * k; me.z += az * k; collide(me, .27); const q = { x: me.x, z: me.z, y: me.y }; collide(q, .27); if (hyp(q.x - me.x, q.z - me.z) > .02) { me.x = x; me.z = z; } }
function movePlayer(dt) {
  if (me.slide > 0) {      // whee
    me.slide -= dt; const q = 1 - me.slide / .95; if (q < .5) { me.x = damp(me.x, -7.05, 9, dt); me.z = damp(me.z, -1.15, 9, dt); me.eye = lerp(UP + 1.5, UP - .2, q * 2); } else { me.x = -7.05; me.z = -1.15; me.y = 0; me.eye = lerp(2.2, .8, q * 2 - 1); } $('fade').className = q > .28 && q < .72 ? 'blink' : ''; me.noise = 8;
    if (me.slide <= 0) { me.x = -6.42; me.y = 0; me.z = -1.15; me.yaw = -PI / 2; $('fade').className = ''; if (gp.y > 1.5) setTimeout(() => G.state === 'play' && say('chute', true), 600); } return;
  }
  if (me.hide) { const h = me.hide; me.yaw += ((held.has('tl') ? 1 : 0) - (held.has('tr') ? 1 : 0)) * dt * 1.6; me.yaw = h.yaw + clamp(angDiff(me.yaw, h.yaw), -.55, .55); me.pitch = clamp(me.pitch, -.22, .22); me.noise = me.v = 0; return; }
  me.yaw += ((held.has('tl') ? 1 : 0) - (held.has('tr') ? 1 : 0)) * dt * 2.5; let fx = (held.has('r') ? 1 : 0) - (held.has('l') ? 1 : 0) + stick.x, fz = (held.has('b') ? 1 : 0) - (held.has('f') ? 1 : 0) + stick.y; const l = hyp(fx, fz); if (l > 1) { fx /= l; fz /= l; } const tip = held.has('q') || (stick.id !== null && l < .55), sp = me.busy ? 0 : tip ? TIPTOE : RUN, c = Math.cos(me.yaw), s = Math.sin(me.yaw), tx = (fx * c + fz * s) * sp, tz = (-fx * s + fz * c) * sp;
  me.vx = damp(me.vx, tx, 13, dt); me.vz = damp(me.vz, tz, 13, dt); const ox = me.x, oz = me.z; me.x += me.vx * dt; me.z += me.vz * dt; collide(me, .27);
  if (!HELPLESS.includes(gp.state) && Math.abs(gp.y - me.y) < 1.4) { const dx = me.x - gp.x, dz = me.z - gp.z, d = hyp(dx, dz) || 1e-3; if (d < .58) shoved(dx / d, dz / d, Math.min(.58 - d, .1)); }
  me.y = floorAt(me.x, me.z, me.y); const v = hyp(me.x - ox, me.z - oz) / dt; const b = me.bob; me.bob += v * dt * 2.15; if (Math.floor(b / PI) !== Math.floor(me.bob / PI)) snd.step(tip ? .05 : .2, tip);
  me.noise = damp(me.noise, v < .4 ? 0 : tip ? 1.4 : 6.2, 9, dt); me.v = v; me.eye = damp(me.eye, me.y + (tip ? 1.36 : 1.5), 15, dt);
}
function step(dt) {        // one tick of the game, with no drawing
  G.time += dt; if (G.fridge > 0) G.fridge -= dt; movePlayer(dt); interact(dt); if (G.state !== 'play') return; updateGrandpa(dt); if (G.state !== 'play') return;
  const r = roomAt(me.x, me.z, me.y); if (outdoors(r)) G.outside = G.time; if (r !== G.room) { G.room = r; toast(ROOMS[r].n); const key = spots.some(s => s.room === r && s.key >= 0 && !s.done), sn = !me.snips && snips.at.room === r, tr = treatHint(r), ck = chairHint(r) || paperHint(r), hint = r === 'saloon' ? denHint() : key ? sn || tr ? 'Something jingles in here, and something shines\u2026' : 'Something jingles in here\u2026' : tr || (sn ? 'Something shiny is lying in here\u2026' : ck); if (key || sn || tr || ck) { if (key) snd.jingle(.05); if (gp.state === 'panic' || gp.state === 'charge') ; else if (G.time > 6) note(hint); else { const run = G.runs; setTimeout(() => G.state === 'play' && G.runs === run && note(hint), 5200); } } }
  if (gp.corner && gp.inCorner > .5 && me.can && !G.told.can) { G.told.can = true; note(touch() ? 'He\u2019s got you cornered! Tap Put down.' : 'He\u2019s got you cornered! Press Q to put your Irn-Bru down.', 4); }
  tricks(dt);
}
G.step = step;

// ---------- every frame ----------
const cam = { x: 0, y: 0, z: 0 }, aimT = V3(), tmp = V3(); let last = 0, slow = 0, frames = 0, lt = 0, beat = 0, clockT = 0;
function sounds(dt) {
  if (!snd.ac) return; const pan = (x, z) => clamp(Math.sin(Math.atan2(x - me.x, z - me.z) - me.yaw - PI) * -.9, -.9, .9), d = gp.d ?? 6, same = Math.abs(gp.y - me.y) < 1.5, close = G.state !== 'play' && G.state !== 'pause';
  snd.gp.set(close ? .9 : clamp((gp.los ? 1.1 : same ? .75 : .5) / (1 + d * .2), 0, 1), close ? 0 : pan(gp.x, gp.z), close || gp.los ? 9000 : same ? 1700 : 750);
  const fly = G.bee && G.state === 'won', hd = hyp(me.x - HIVE[0], me.z - HIVE[1], me.y); snd.hive.set(fly ? .16 : G.state === 'play' ? (outdoors(G.room) ? .3 : .04) / (1 + hd * hd * .12) * (1 + (G.pour || 0) * .25) : 0, fly ? 0 : pan(HIVE[0], HIVE[1]), fly ? 2600 : outdoors(G.room) ? 1700 : 400); if (G.state === 'play' && outdoors(G.room) && (yard.hum -= dt) < 0) { yard.hum = rand(.5, 1.8); Math.random() < .06 ? snd.owl() : snd.cricket(rand(-1, 1)); }
  const td = hyp(me.x + 7, me.z - 2.5, me.y), tr = G.room === 'telly'; snd.telly.set(G.state === 'title' ? 0 : (tr ? .12 : .05) * clamp(1.4 - td / 7, 0, 1) * (.6 + .4 * Math.sin(G.time * 9)), pan(-7, 2.5), tr ? 3000 : 600); const cd = hyp(me.x + 1.2, me.z + 4.7, me.y - 1); snd.clock.set(G.state === 'title' ? .3 : .5 / (1 + cd * .5), pan(-1.2, -4.7), 3500);
  if ((clockT -= dt) < 0) { clockT = 1; lt ^= 1; snd.tone('triangle', lt ? 1500 : 1150, 700, .035, .6, 0, { bus: snd.clock.i }); }
  if (G.state === 'play') { const hot = gp.state === 'hunt' || gp.state === 'swing', c = clamp(1 - d / 7, 0, 1); snd.mood(.13, hot ? .02 + c * .07 : 0); if (d < 6.5 && !HELPLESS.includes(gp.state) && (beat -= dt) < 0) { beat = lerp(.42, 1.05, clamp(d / 6.5, 0, 1)); snd.heart(.25 + c * .55); } }
}
function frame(now) {
  requestAnimationFrame(frame); if (G.manual) return; const raw = (now - last) / 1000; last = now; const dt = clamp(raw, .001, 1 / 20);
  if (raw < .2 && G.state === 'play') { slow = damp(slow || raw, raw, 1.5, raw); if (++frames > 90 && slow > 1 / 38 && dpr > .75) { dpr = Math.max(.75, dpr * .82); frames = 0; resize(); } }
  draw(dt, now / 1000);
}
function draw(dt, t) {
  if (G.state === 'play') { const n = Math.ceil(dt / .017); for (let i = 0; i < n && G.state === 'play'; i++) step(dt / n); } const st = G.state; updateCoach(dt, t);
  if ((G.bolt -= dt) < 0) { G.bolt = rand(13, 28); G.boltT = 0; snd.thunder(rand(.4, .8)); } if (G.boltT !== undefined) { G.boltT += dt; const b = G.boltT; G.flash = (CALM ? .25 : 1) * (b < .09 ? 1 : b < .2 ? .25 : b < .3 ? .8 : Math.max(0, .8 - (b - .3) * 1.9)); }
  if (st === 'pause' || st === 'draw' && (pad.idle += dt) > .3) { pad.idle = 0; gl.render(scene, camera); } if (st === 'pause' || st === 'draw') return;
  if (gp.state === 'title') { gp.t += dt; gp.look = Math.sin(t * .5) * .16 - .05; } if (gp.state === 'rant') gp.look = 0;
  U.uGain.value = st === 'title' ? .5 + .06 * Math.sin(t * 9) * Math.sin(t * 2.3) : 1; U.uGain.value *= SCARE.flick; poseGrandpa(dt, t); lightUp(DYN, gp.x, gp.y + 1.2, gp.z, dt); lightUp(dropLight, G.drop ? G.drop.x : -.4, (G.drop ? G.drop.y : 0) + .3, G.drop ? G.drop.z : 4.5, dt * 3); updateHouse(dt, t, G.flash || 0); updateBits(dt);
  if (G.drop) { G.dropT += dt; dropMesh.halo.material.opacity = .2 + .1 * Math.sin(t * 5); } for (const p of padlocks) if (p.fall) { p.fall += dt; p.position.y -= p.fall * 9 * dt; if (p.position.y < .05) { p.position.y = .05; p.fall = 0; p.rotation.x = 1.4; } }
  const c = camera, bob = CALM ? .25 : 1;
  if (st === 'title') { const p = innerWidth < innerHeight; c.position.set(p ? -.5 : -1.0 + Math.sin(t * .13) * .1, p ? 1.2 : 1.12, p ? 4.0 : 3.45); aimT.set(p ? .05 : -.42, p ? 1.62 : 1.24, 1.5); c.lookAt(aimT); torch.visible = true; torch.position.set(-.75, .22, 3.1); torch.target.position.set(.1, 1.35, 1.6); torch.intensity = 1.15; near.position.set(-1, 1.6, 3.2); }
  else if (st === 'won' && G.bee) flyBees(dt, c); else if (st === 'won' && G.uni) rideUnicorn(dt, c);
  else if (st === 'won') { G.end += dt; c.position.set(-.45, 1.5, lerp(3.7, 4.55, smooth(0, 5, G.end))); aimT.set(innerWidth > 759 ? -1.25 : -.45, 1.25, 1.6); c.lookAt(aimT); torch.intensity = 1.8; torch.position.set(-.8, 1.5, 4.4); torch.target.position.set(-.5, 1.1, 1.8); if (G.end > 2.6 && $('end').hidden) endCard(true); }
  else {
    const dead = st === 'dead'; if (dead) { G.end += dt; const k = 1 - Math.exp(-13 * dt); gp.head.getWorldPosition(tmp); const a = Math.atan2(me.x - tmp.x, me.z - tmp.z); me.yaw += angDiff(a, me.yaw) * k; me.pitch = damp(me.pitch, Math.atan2(tmp.y - .05 - me.eye, hyp(tmp.x - me.x, tmp.z - me.z)), 13, dt); if (G.end > 1.25 && !G.bonk) { G.bonk = true; snd.bonk(); $('fade').className = 'out'; $('cap').hidden = true; } if (G.end > 2 && $('end').hidden) endCard(false); }
    const v = clamp((me.v || 0) / RUN, 0, 1) * bob, sh = CALM ? 0 : dead ? .012 : (G.shake = Math.max(0, (G.shake || 0) - dt * 2.2)) * .035 * clamp(1.3 - gp.d / 9, 0, 1); c.position.set(me.x + Math.cos(me.yaw) * Math.sin(me.bob) * .022 * v + rand(-sh, sh), me.eye + Math.abs(Math.cos(me.bob)) * .04 * v + rand(-sh, sh), me.z - Math.sin(me.yaw) * Math.sin(me.bob) * .022 * v); c.rotation.set(me.pitch, me.yaw, Math.sin(me.bob) * .004 * v);
    lightUp(handLight, me.x, me.y + 1.3, me.z, dt); const p = c.aspect < 1; const jar = me.honey && (!me.can || G.time < me.show || G.act === 'hive' || hyp(me.x - HIVE[0], me.z - HIVE[1]) < 3.5) && !(me.slide > 0); const snp = me.snips && !jar && !(me.slide > 0) && (G.time < me.showS || G.act?.fridge && tied() && (me.can || G.fridge > 0)); const trt = !jar && !snp && !(me.slide > 0) && (G.time < me.showT || G.act === uni && !!nextFood()); me.upT = damp(me.upT ?? 0, trt ? 1 : 0, 10, dt); me.upS = damp(me.upS ?? 0, snp ? 1 : 0, 10, dt); me.up = damp(me.up ?? 1, me.can && !jar && !snp && !trt && !(me.slide > 0) ? 1 : 0, 8, dt); me.upJ = damp(me.upJ ?? 0, jar ? 1 : 0, 8, dt); hands.visible = !dead && !me.hide; const X = p ? .15 : .27; handCan.position.set(-X, lerp(-.55, -.205, me.up) + Math.sin(me.bob * 2) * .006 * v, -.44 + Math.cos(me.bob) * .008 * v); handCan.rotation.set(.16, -.12, .08); { const po = me.po = damp(me.po ?? 0, me.busy && G.act === 'hive' ? 1 : 0, 7, dt); jars.hand.visible = me.upJ > .02; jars.hand.position.set(lerp(-X, -.07, po), lerp(-.55, -.19 + po * .06, me.upJ) + Math.sin(me.bob * 2) * .006 * v, -.44 - po * .04); jars.hand.rotation.set(.16 - po * 1.15, .2, .08 + po * .25); } torchG.position.set(X, -.225 + Math.cos(me.bob * 2) * .006 * v + (me.busy ? .02 * Math.sin(t * 20) : 0), -.46); torchG.rotation.set(.13, .16, 0);
    torch.intensity = me.hide ? 0 : 2.6; tmp.set(.2, -.16, -.1).applyMatrix4(c.matrixWorld); torch.position.lerp(tmp, 1); tmp.set(0, -.12, -5).applyMatrix4(c.matrixWorld); torch.target.position.lerp(tmp, 1 - Math.exp(-(CALM ? 60 : 15) * dt)); near.position.set(me.x, me.eye, me.z); near.intensity = .16;
    if (dead) { gp.head.getWorldPosition(torch.target.position); torch.position.set(me.x, me.eye - .28, me.z); torch.intensity = 1.5; near.intensity = .5; }
  }
  updateSpecial(dt, t); c.updateMatrixWorld(); updateGarden(dt, t); updateScissors(dt, t); updateUnicorn(dt, t); updateBulldozer(dt, t); updateLab(dt, t); updatePaper(dt); sounds(dt);
  if (st === 'play') {
    $('now').textContent = mmss(G.time);
    const d = gp.d ?? 9, hot = !HELPLESS.includes(gp.state); $('dread').style.opacity = hot ? clamp(1.15 - d / 4.2, 0, .95) : 0; const jd = gp.state === 'judge' && gp.t < LOOKS, s = gp.state === 'drink' || jd, fl = gp.state === 'floor' && gp.t > FALL; $('stun').hidden = !s && !fl; if (s || fl) { const T_ = jd ? LOOKS : s ? G.STUN : gp.ko ? KNOCK : LIE, l = T_ - (s ? gp.t : gp.t - FALL); $('stunbar').style.transform = `scaleX(${clamp(l / T_, 0, 1)})`; $('stuns').textContent = `${jd ? 'Looking at your picture' : s ? 'Drinking your Irn-Bru' : gp.ko ? 'Knocked out' : gp.fell ? 'Fell down the stairs' : 'Collapsed'}: ${clamp(Math.ceil(l), 1, T_)}`; }
  } else { $('dread').style.opacity = st === 'dead' ? .4 : 0; $('stun').hidden = true; }
  if (capT > 0 && (capT -= dt) <= 0) $('cap').hidden = true; if (toastT > 0 && (toastT -= dt) <= 0) $('toast').classList.remove('on'); if (noteT > 0 && (noteT -= dt) <= 0) $('note').classList.remove('on');
  gl.render(scene, camera);
}
G.draw = draw;

(function load() {
  paintAll(); paintGarden(); paintSaloon(); paintLab(); buildGrandpa(scene); buildThings(); resize(); const it = buildHouse(scene);
  (function more() { const t0 = performance.now(); let r; do r = it.next(); while (!r.done && performance.now() - t0 < 60); if (!r.done) { $('bar').style.transform = `scaleX(${r.value})`; return setTimeout(more, 0); } buildUnicorn(scene); buildPaper(scene); buildNavs(); buildSpecial(scene); buildBulldozer(scene); setSpecial(); toTitle(); if (opt.sprint) setSprint(true); draw(.016, 0); $('load').hidden = true; $('start').hidden = false; requestAnimationFrame(q => { last = q; frame(q); }); })();
})();
