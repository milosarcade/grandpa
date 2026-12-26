'use strict';
// Speedrunner mode: a mini Grandpa in the corner who coaches you, points for risky and quick moves,
// and help with practising: a time to beat for every key, and "same places again" with R.
const SAYS = {      // what he says; the recordings are made by voice/make_coach.py. Each one has a mood to act out
  hello: ['I\u2019m your coach! Now run!', 'cheer'], go: ['On your marks, get set, go!', 'boss'], again: ['The same places again. You know the way!', 'boss'],
  close1: ['That was close!', 'shock'], close2: ['He nearly had you!', 'shock'], dodge1: ['What a dodge!', 'cheer'], dodge2: ['Too slow, big man!', 'cheer'], bullet: ['You dodged the bullet!', 'cheer'],
  fast: ['Fast fingers!', 'cheer'], combo: ['What a combo!', 'cheer'], points: ['Look at all those points!', 'cheer'], key: ['A key! Don\u2019t stop now!', 'cheer'], keys: ['That\u2019s all 3! Get to the door!', 'cheer'],
  still: ['Don\u2019t just stand there!', 'boss'], behind: ['You\u2019re falling behind! Hurry up!', 'boss'], same: ['Just as fast as before!', 'cheer'], record: ['A new record!', 'cheer'], out: ['You got out! But you can go faster!', 'boss'],
  dead1: ['Don\u2019t give up! Go again!', 'sad'], dead2: ['He got you! Go again!', 'sad'],
};
const TRICK = {     // points, name, and whether it is always worth the same. Any other trick is worth less each time you repeat it
  cane: [150, 'Dodged his cane'], bullet: [200, 'Dodged the bullet'], whisker: [300, 'Bullet missed you by a whisker'], close: [100, 'Close call'], skin: [160, 'Nearly caught'], corner: [200, 'Out of the corner'],
  turn: [60, 'Quick turn'], lost: [60, 'Lost him'], chute: [150, 'Chute escape'], short: [40, 'Laundry shortcut'], hide: [150, 'He walked right past you'], cheeky: [50, 'Cheeky run past'],
  stun: [75, 'Irn-Bru stun'], swig: [200, 'Irn-Bru just in time'], nonstop: [30, 'Non-stop running'], quick: [25, 'Fast fingers', 1], key: [250, 'Key', 1], ahead: [50, 'Faster than before', 1], door: [75, 'Door unlocked', 1], lock: [50, 'Padlock off', 1],
};
const REACT = { cane: ['dodge1', 'dodge2'], bullet: ['bullet'], whisker: ['bullet'], close: ['close1'], skin: ['close2', 'close1'], swig: ['close1'] };
const COMBO = 5, TOPMULT = 5, HINTS = ['Dodge him and turn fast to score points!', 'Nearly getting caught scores points too!', 'Tricks close together make a combo!'];
const RUNNER = {}, CO = { mood: 'idle', moodT: 0, talk: 0, show: 0, quiet: 0, ph: 0, jog: 0, pose: {}, clips: {}, next: null, hint: 0, wait: 0, shown: 0, skip: 0 };
const TRIES = { points: {} }; try { TRIES.points = JSON.parse(localStorage.getItem('grandpa.points') || '{}'); } catch (e) {}

// ---------- the times to beat ----------
const refKey = i => (G.again ? G.set.gold : G.splits[runKey()] || [])[i];                 // your best time at key i: in these same places, or in your record run
const refEnd = () => G.again ? G.set.best[runKey()] : G.best[runKey()];
function freshRun() { if (RUNNER.open) lastPoints(false); Object.assign(RUNNER, { open: G.sprint, key: runKey(), pts: 0, mult: 1, combo: 0, done: {}, sum: {}, was: 'sit', near: 99, close: 9, corner: '', cornerT: 0, trail: [], turnT: 0, slid: false, past: false, cheek: false, run: 0, lag: 9, searched: 0, searchT: -9, chain: 0, locks: 4, have: 0, swung: -9, still: 0, idle: 0, tip: 0, hid: 0, seg: [], late: false, best: false, big: 0, tricks: 0 }); CO.shown = CO.show = CO.quiet = 0; CO.next = null; $('pops').textContent = ''; if (G.sprint) { goal(); coach([G.again ? 'again' : 'go'], '', 3); } }
function goal() { const i = G.run.length, r = i < KEYS ? refKey(i) : refEnd(), n = i < KEYS ? `Key ${i + 1}` : 'Escape'; RUNNER.to = r; $('goal').textContent = r === undefined ? `${n}: no time yet` : `${n}: beat ${mmss(r)}`; RUNNER.late = false; $('goal').className = ''; }
const secs = d => Math.round(Math.abs(d)), told = d => { const n = secs(d); return !n ? [['same'], SAYS.same[0]] : d < 0 ? [[n > 10 ? 'loads' : 'n' + n, 'faster'], `You\u2019re ${n}s faster than before, keep up the good work!`] : n > 10 ? [['behind'], `You\u2019re ${n}s slower than before. Hurry up!`] : [['n' + n, 'slower'], `You\u2019re ${n}s slower than before. Move your slippers!`]; };
function runnerSplit(i, b) {        // you found key i, and b was the time to beat
  RUNNER.seg[i] = b === undefined ? undefined : G.time - b; award('key', 0, `Key ${i + 1}`); if (b !== undefined && b - G.time >= .5) award('ahead', Math.min(200, 25 * secs(b - G.time)), `${secs(b - G.time)}s faster`);
  if (b === undefined) coach([i === KEYS - 1 ? 'keys' : 'key'], '', 3, 3); else { const [c, t] = told(G.time - b); coach(c, t, 4.4, 3, G.time - b > .5 ? 'boss' : 'cheer'); } goal();
}

// ---------- points ----------
function award(id, more = 0, text) {
  if (!G.sprint) return; const [p, n, flat] = TRICK[id], k = RUNNER.done[id] = (RUNNER.done[id] || 0) + 1, v = Math.max(10, Math.round((p + more) * (flat ? 1 : Math.max(.2, .7 ** (k - 1))) / 5) * 5); RUNNER.mult = RUNNER.combo > 0 ? Math.min(TOPMULT, RUNNER.mult + 1) : 1; RUNNER.combo = COMBO; const got = v * RUNNER.mult; RUNNER.pts += got; RUNNER.sum[n] = (RUNNER.sum[n] || 0) + got; RUNNER.tricks++;
  const li = document.createElement('li'), b = document.createElement('b'); b.textContent = '+' + got.toLocaleString('en'); li.append(b, ' ' + (text || n)); if (RUNNER.mult > 1) { const e = document.createElement('em'); e.textContent = '\u00d7' + RUNNER.mult; li.append(' ', e); } li.t = 1.7; $('pops').append(li); while ($('pops').children.length > 3) $('pops').firstChild.remove(); snd.point(RUNNER.mult);
  const big = [2500, 6000, 12000].filter(q => RUNNER.pts >= q).length; if (big > RUNNER.big) { RUNNER.big = big; coach(['points'], '', 3, 2); } else if (RUNNER.mult === 4) coach(['combo'], '', 2.6, 2); else if (REACT[id]) coach([REACT[id][RUNNER.tricks % REACT[id].length]], '', 2.6, 1); else if (id === 'quick' && RUNNER.chain === 3) coach(['fast'], '', 2.4, 1);
}
function tricks(dt) {        // one tick of the game: did you just do something good?
  if (!G.sprint) return; const s = gp.state, was = RUNNER.was, d = gp.d, v = me.v || 0, hot = !HELPLESS.includes(s) && s !== 'art', chased = s === 'hunt' || s === 'swing' || s === 'charge', slide = me.slide > 0, out = !me.hide && !slide; RUNNER.was = s; if (RUNNER.combo > 0) RUNNER.combo -= dt;
  if (was === 'swing' && s === 'ouch') award('cane'); if (was === 'swing' && s === 'can') RUNNER.swung = G.time; if (was !== 'drink' && s === 'drink') award(was === 'charge' || was === 'swing' || G.time - RUNNER.swung < 4 ? 'swig' : 'stun');
  if (s === 'charge') { if (was !== 'charge') RUNNER.near = 99; if (Math.abs(me.y - gp.y) < 1) RUNNER.near = Math.min(RUNNER.near, d); } else if (was === 'charge' && s === 'floor' && gp.ko && RUNNER.near < 7) award(RUNNER.near < 1.4 ? 'whisker' : 'bullet');
  if (hot && s !== 'charge' && out && d < 1.9 && reaches()) RUNNER.close = Math.min(RUNNER.close, d); else if (RUNNER.close < 9 && (d > 3 || !hot || slide)) { award(RUNNER.close < 1.25 ? 'skin' : 'close'); RUNNER.close = 9; }
  if (gp.corner && gp.inCorner > .6 && (s === 'hunt' || s === 'swing')) { RUNNER.corner = G.room; RUNNER.cornerT = G.time; } else if (RUNNER.corner && G.room !== RUNNER.corner) { if (G.time - RUNNER.cornerT < 7) award('corner'); RUNNER.corner = ''; }
  RUNNER.turnT -= dt; if (v > 2.6 && out) { const h = Math.atan2(me.vx, me.vz), L = RUNNER.trail; L.push([G.time, h]); while (L[0][0] < G.time - .5) L.shift(); if (RUNNER.turnT <= 0 && chased && d < 4 && L.some(q => Math.abs(angDiff(h, q[1])) > 1.75)) { award('turn'); RUNNER.turnT = 3; L.length = 0; } }
  if (was === 'hunt' && s === 'look') award('lost'); if (slide && !RUNNER.slid) award(chased && d < 9 ? 'chute' : 'short'); RUNNER.slid = slide;
  if (me.hide && hot && !me.hide.seen && d < 2.7) RUNNER.past = true; else if (RUNNER.past && (!me.hide || d > 4)) { RUNNER.past = false; award('hide'); }
  if (['drink', 'floor', 'judge', 'tipsy'].includes(s)) { if (!RUNNER.cheek && out && d < 1.5 && v > 2.5) { RUNNER.cheek = true; award('cheeky'); } } else RUNNER.cheek = false;
  RUNNER.lag = v > 3.2 || slide ? 0 : RUNNER.lag + dt; RUNNER.run = RUNNER.lag > .35 ? 0 : RUNNER.run + dt; if (RUNNER.run > 6) { RUNNER.run = 0; award('nonstop'); }
  if (G.searched > RUNNER.searched) { RUNNER.searched = G.searched; if (G.time - RUNNER.searchT < 3.5) { RUNNER.chain++; award('quick'); } else RUNNER.chain = 0; RUNNER.searchT = G.time; }
  const locks = !!G.locked + !!G.redlock + !!G.roomlock + !!G.lablock; if (locks < RUNNER.locks && G.time > .1) award('door'); RUNNER.locks = locks; if (G.have > RUNNER.have) { RUNNER.have = G.have; award('lock'); }
  // where the time goes, for the tip at the end
  if (me.hide) RUNNER.hid += dt; else if (v > .4 && v < 2.2 && !me.busy && !slide) RUNNER.tip += dt; if (v < .4 && !me.busy && out && G.time > 2) { RUNNER.still += dt; RUNNER.idle += dt; if (RUNNER.idle > 4) { RUNNER.idle = -8; coach(['still'], '', 2.6, 1); } } else RUNNER.idle = Math.min(0, RUNNER.idle + dt);
  if (!RUNNER.late && RUNNER.to !== undefined && G.time > RUNNER.to) { RUNNER.late = true; $('goal').className = 'late'; coach(['behind'], '', 3, 2); }
}
function lastPoints(won) {        // the end of a run: the bonus for escaping, and is it your best score?
  if (won) { const t = Math.round(Math.max(0, 300 - G.time)) * 5, add = (n, v) => { if (v) { RUNNER.pts += v; RUNNER.sum[n] = v; } }; add('Escaped', 1000); add('Time bonus', t); if (G.record && G.was) add('Beat your best', 500); }
  RUNNER.open = false; const k = RUNNER.key, b = TRIES.points[k] || 0; RUNNER.top = b; RUNNER.best = RUNNER.pts > b; if (RUNNER.best) { TRIES.points[k] = RUNNER.pts; try { localStorage.setItem('grandpa.points', JSON.stringify(TRIES.points)); } catch (e) {} }
}
function tipFor(won) {
  const w = RUNNER.seg.map((d, i) => [d === undefined ? -9 : d - (RUNNER.seg[i - 1] || 0), i]).sort((a, b) => b[0] - a[0])[0], n = q => Math.round(q); if (w && w[0] > 3) return `You lost the most time finding key ${w[1] + 1}: ${n(w[0])} seconds.`;
  if (RUNNER.still > 5 && RUNNER.still > G.time * .08) return `You stood still for ${n(RUNNER.still)} seconds. Look around while you run.`; if (RUNNER.tip > 10 && RUNNER.tip > RUNNER.hid) return `You tiptoed for ${n(RUNNER.tip)} seconds. Only tiptoe when he\u2019s lost you.`; if (RUNNER.hid > 8) return `You hid for ${n(RUNNER.hid)} seconds. An Irn-Bru gets rid of him faster.`;
  if (!won && !G.used) return 'You never put your Irn-Bru down. It gives you 5 free seconds.'; return G.again ? 'You know this house now. Try finding the keys in a different order.' : 'Go again with the same places, and learn the quickest way round.';
}
function runCard(won) {        // the breakdown on the end card
  $('same').hidden = $('breakdown').hidden = !G.sprint; $('end').classList.toggle('run', !!G.sprint); $('again').className = G.sprint ? 'alt' : 'go'; $('again').textContent = G.sprint ? 'New places' : 'Play again'; if (!G.sprint) return; lastPoints(won); const row = (a, b, c, k) => { const li = document.createElement('li'), s = document.createElement('span'), e = document.createElement('b'); s.textContent = a; e.textContent = b; li.append(s, e); if (c) { const m = document.createElement('em'); m.className = k; m.textContent = c; li.append(m); } return li; };
  $('total').textContent = RUNNER.pts.toLocaleString('en') + ' points'; $('topscore').textContent = RUNNER.best ? RUNNER.top ? `Your best score! It was ${RUNNER.top.toLocaleString('en')}.` : 'Your first score to beat.' : `Your best is ${RUNNER.top.toLocaleString('en')}.`;
  $('times').replaceChildren(...G.run.map((t, i) => row(`Key ${i + 1}`, mmss(t), RUNNER.seg[i] === undefined ? '' : (RUNNER.seg[i] <= 0 ? '\u2212' : '+') + Math.abs(RUNNER.seg[i]).toFixed(1), RUNNER.seg[i] <= 0 ? 'up' : 'down')), ...Object.entries(RUNNER.sum).filter(q => q[0] !== 'Key').sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n, v]) => row(n, '+' + v.toLocaleString('en')))); $('tipline').textContent = tipFor(won);
  if (!won) return coach([pick(['dead1', 'dead2'])], '', 6, 4); if (!G.was) return coach(G.again ? ['out'] : ['record'], G.again ? '' : 'You got out! That\u2019s your first record!', 6, 4, 'cheer'); const d = G.time - G.was, [c, t] = told(d); if (d <= 0 && !G.again) coach(['record', ...c], 'A new record! ' + t, 7, 4, 'cheer'); else if (d <= 0) coach(c, t, 6, 4, 'cheer'); else coach(['out'], `You got out! But you were ${Math.max(1, secs(d))}s slower than before.`, 6, 4);
}

// ---------- his voice ----------
function loadVoice() { if (CO.asked) return; CO.asked = true; const s = document.createElement('script'); s.src = 'js/coach_voice.js'; document.head.append(s); }
function decodeVoice() {
  if (CO.decoded || !snd.ac || typeof COACH_VOICES === 'undefined') return; CO.decoded = true; const ac = snd.ac, g = snd.wee = ac.createGain(); g.gain.value = .75; g.connect(snd.master);
  for (const n in COACH_VOICES) { const s = atob(COACH_VOICES[n]), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); ac.decodeAudioData(u.buffer, b => { const q = b.getChannelData(0); let a = 0, z = q.length - 1; while (a < z && Math.abs(q[a]) < .012) a++; while (z > a && Math.abs(q[z]) < .012) z--; CO.clips[n] = { b, a: a / b.sampleRate, l: (z - a) / b.sampleRate }; }, () => {}); }      // the silence round each clip is cut off, so numbers join on neatly
}
// say something: more important lines cut in, less important ones are dropped, and he waits for the big Grandpa to finish talking
function coach(ids, text, hold = 3, pri = 1, mood) { if (!G.sprint || CO.next && CO.next.pri > pri || pri < 2 && (CO.quiet > 0 || CO.show > .8) || CO.show > .4 && CO.pri > pri) return; CO.next = { ids, text: text || SAYS[ids[0]][0], hold, pri, mood: mood || SAYS[ids[0]]?.[1] || 'cheer', wait: 0 }; }
function speakUp(q) {
  CO.next = null; CO.pri = q.pri; CO.mood = q.mood; CO.moodT = 0; $('say').textContent = q.text; $('coach').classList.add('on'); const ac = snd.ac, C = q.ids.map(n => CO.clips[n]).filter(Boolean); for (const s of CO.src || []) try { s.stop(); } catch (e) {} CO.src = []; let l = 0;
  if (ac && C.length === q.ids.length) { let at = ac.currentTime + .02; for (const c of C) { const s = ac.createBufferSource(); s.buffer = c.b; s.connect(snd.wee); s.start(at, c.a, c.l + .02); at += c.l; l += c.l; CO.src.push(s); } } CO.talk = l || Math.min(3, q.text.length * .055); CO.show = Math.max(q.hold, CO.talk + .7); CO.quiet = CO.talk + 4;
}

// ---------- the mini Grandpa: the real one built again, very small, with a big head, a stopwatch and a whistle ----------
function buildCoach() {
  if (CO.scene) return; const sc = CO.scene = new T.Scene(), L = ownLight(), M = new Map(), mats = new Map(); L.uAmb.value.setRGB(.44, .43, .46); L.uKey.value.setRGB(.95, .86, .72); L.uKeyDir.value.set(.45, .6, .8).normalize();
  const mine = m => { const f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.uniforms.uNight = { value: 0 }; }; return m; }; for (const k in gp.mats) { const m = gp.mats[k]; mats.set(m, mine(dynMat({ map: m.map, roughness: m.roughness, metalness: m.metalness }, L))); }
  const skip = new Set([gp.bullet, gp.stars, gp.can, gp.sport, gp.vet, ...gp.dozer, ...gp.fright, ...gp.jets].filter(Boolean)), twin = o => { if (skip.has(o) || !o.isGroup && !o.isMesh || o.isInstancedMesh) return null; const q = o.isMesh ? new T.Mesh(o.geometry, mats.get(o.material) || o.material.clone()) : new T.Group(); q.rotation.order = o.rotation.order; q.position.copy(o.position); q.rotation.copy(o.rotation); q.scale.copy(o.scale); q.userData.l = o.userData.l; M.set(o, q); for (const c of o.children) { const k = twin(c); if (k) q.add(k); } return q; };
  CO.root = twin(gp.root); CO.root.position.set(0, 0, 0); CO.root.rotation.set(0, 0, 0); CO.root.scale.set(1, 1, 1); sc.add(CO.root); for (const k of ['body', 'torso', 'neck', 'head', 'jawG', 'hat', 'stick']) CO[k] = M.get(gp[k]); CO.brows = gp.brows.map(b => M.get(b)); CO.pupils = gp.pupils.map(b => M.get(b));
  CO.arms = gp.arms.map(A => ({ s: A.s, a: M.get(A.a), b: M.get(A.b), h: V3() })); CO.legs = gp.legs.map(A => ({ s: A.s, a: M.get(A.a), b: M.get(A.b), f: M.get(A.f) })); CO.head.scale.setScalar(2.05); CO.root.scale.set(1.16, .94, 1.16); CO.body.position.set(0, 0, 0); CO.body.rotation.set(0, 0, 0); CO.hat.rotation.set(-.2, 0, 0); CO.hat.position.set(0, .098, -.012);
  const mk = list => { const b = new Batch(); for (const [c, g, x, y, z, rx = 0, ry = 0, rz = 0] of list) b.add(g, c, x, y, z, rx, ry, rz); return new T.Mesh(b.geometry(), mine(dynMat({ map: TEX.plain.t, roughness: .4, metalness: .2 }, L))); };
  const w = CO.watch = new T.Group(); w.add(mk([['#ff7a12', G_.cyl(.092, .092, .04, 30), 0, 0, 0, PI / 2], ['#fffdf4', G_.cyl(.074, .074, .044, 30), 0, 0, 0, PI / 2], ['#ff7a12', G_.cyl(.016, .016, .05, 12), 0, .112, 0], ['#c9ced2', G_.cyl(.026, .026, .02, 14), 0, .142, 0], ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => ['#1b2230', G_.box(.006, i % 3 ? .01 : .018, .004, .001), Math.sin(i / 12 * TAU) * .06, Math.cos(i / 12 * TAU) * .06, .023, 0, 0, -i / 12 * TAU])])); const h = CO.tick = mk([['#d3161d', G_.box(.011, .066, .005, .001), 0, .026, 0]]); h.position.z = .027; w.add(h); CO.body.add(w);
  const wh = mk([['#1c1c22', G_.torus(.105, .008, 30), 0, .47, .03, PI / 2 + .25], ['#1c1c22', G_.cyl(.006, .006, .2, 8), .035, .36, .19, .3, 0, .28], ['#1c1c22', G_.cyl(.006, .006, .2, 8), -.035, .36, .19, .3, 0, -.28], ['#d3222a', G_.ball(.038, 16), 0, .235, .262], ['#d3222a', G_.box(.036, .026, .07, .006), .034, .25, .275, 0, .9]]); CO.torso.add(wh);
  CO.cam = new T.PerspectiveCamera(24, .8, .1, 20); CO.cam.position.set(0, 1.3, 5); CO.cam.lookAt(0, 1.03, 0);
}
function startCoach() {        // his own small see-through picture, made the first time the mode is switched on
  buildCoach(); if (CO.gl || CO.broken) return; try { const r = CO.gl = new T.WebGLRenderer({ canvas: $('wee'), alpha: true, antialias: true }); r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.25; r.setClearColor(0, 0); } catch (e) { CO.broken = true; $('wee').hidden = true; }
}
const MOODS = {      // where the head, face and hands go. Left hand: stopwatch. Right hand: cane, up when `up` is 1
  idle: u => ({ headY: .22 * Math.sin(u * .7), headX: Math.sin(u * .45) > .55 ? .3 : 0, headZ: .05 * Math.sin(u * 1.1), brow: .15 }),
  cheer: u => ({ lean: 0, headX: -.12, headZ: .12 * Math.sin(u * 8), jaw: .4, brow: .7, lx: -.46, ly: 1.62 + .08 * Math.sin(u * 14), lz: .18, rx: .46, ry: 1.58 + .08 * Math.cos(u * 14), rz: .16, up: 1, hop: Math.abs(Math.sin(u * 7)) * .11 }),
  boss: u => ({ lean: .26, headX: -.1, headZ: .05 * Math.sin(u * 9), jaw: .2, brow: -.75, lx: -.26, ly: 1.28 + .03 * Math.sin(u * 11), lz: .52, rx: .42, ry: 1.36 + .09 * Math.sin(u * 13), rz: .26, up: 1 }),
  shock: u => ({ lean: -.1, headX: -.06, headZ: .03 * Math.sin(u * 40), jaw: .62, brow: .95, lx: -.3, ly: 1.5, lz: .26, rx: .36, ry: 1.42, rz: .2, up: 1, crouch: .05 }),
  sad: u => ({ lean: .34, headX: .22, headY: .3 * Math.sin(u * 2.6), headZ: .1, jaw: .08, brow: .5, lx: -.24, ly: .8, lz: .2, crouch: .06 }),
};
function poseCoach(dt, t) {
  const p = CO.pose, u = CO.moodT += dt, play = G.state === 'play', scare = play && !HELPLESS.includes(gp.state) && gp.state !== 'art' && gp.d < 2.3 && gp.los && !me.hide, mood = scare ? 'shock' : CO.show > 0 ? CO.mood : G.state === 'dead' ? 'sad' : 'idle', j = CO.jog = damp(CO.jog, play && !me.hide && (me.v || 0) > 2.4 && (mood === 'idle' || mood === 'boss') ? 1 : 0, 8, dt), c = CO.ph += dt * (CALM ? 3 : 11) * j;
  const w = { lean: .08, headX: 0, headY: 0, headZ: 0, jaw: .05, brow: .15, crouch: 0, sway: .02 * Math.sin(t * 1.3), lx: -.27, ly: 1.12, lz: .4, rx: .36, ry: .84, rz: .26, up: 0, hop: 0, ...MOODS[mood](u) }, q = Math.sin(c); if (j > .05 && !w.up) { w.lean = .2; w.ly += .13 * q * j; w.ry += .2 * j - .13 * q * j; w.up = j; } if (CALM) w.hop = 0;
  if (CO.talk > 0) { CO.talk -= dt; w.jaw = .14 + .3 * Math.abs(Math.sin(t * 13)) * (.6 + .4 * Math.sin(t * 5.3)); } for (const k in w) p[k] = p[k] === undefined ? w[k] : damp(p[k], w[k], k === 'jaw' || k === 'hop' ? 26 : 11, dt);
  CO.root.position.y = p.hop + Math.abs(q) * .035 * j; CO.torso.position.set(p.sway, .8 - p.crouch, 0); CO.torso.rotation.set(p.lean, .12 * q * j, p.sway * .8); CO.torso.updateMatrix(); CO.neck.rotation.set(-p.lean * .82 + p.headX * .8, p.headY, p.headZ, 'YXZ'); CO.jawG.rotation.x = p.jaw; CO.brows.forEach((b, i) => { b.rotation.z = -p.brow * (i ? 1 : -1) * .9; b.position.y = .082 + p.brow * .016; }); CO.pupils.forEach(g => g.rotation.set(0, clamp(-p.headY * .6, -.4, .4), 0));
  CO.legs.forEach(l => { const a = c + (l.s > 0 ? PI : 0), y = Math.max(0, Math.sin(a)) * .17 * j; l.f.position.set(l.s * .13, y, .02 + y * .3); l.f.rotation.set(y * 1.6, l.s * .3, 0); bend(l.a, l.b, V3(l.s * .1 + p.sway, .8 - p.crouch, -.02), V3(l.s * .13, y + .06, -.01 + y * .3), V3(l.s * .25, .1, 1)); });
  const H = [V3(p.lx, p.ly - p.crouch * .3, p.lz), V3(p.rx, p.ry - p.crouch * .3, p.rz)]; CO.arms.forEach((A, i) => { bend(A.a, A.b, V3(A.s * .205, .43, 0).applyMatrix4(CO.torso.matrix), H[i], V3(A.s * .9, -.35, -.6)); A.h.copy(A.b.position).add(V3(0, -.3, 0).applyQuaternion(A.b.quaternion)); });
  const h = CO.arms[0].h, r = CO.arms[1].h, st = CO.stick, up = p.up > .5, dir = V3(.38, 0, .34).sub(r).normalize().lerp(V3(.25, .95, .1), p.up).normalize(); CO.watch.position.set(h.x, h.y + .09, h.z + .05); CO.watch.rotation.set(-.12, .15, .08); CO.tick.rotation.z = -(play ? G.time : t * .2) * TAU / (play ? 4 : 1); st.position.copy(r).addScaledVector(dir, up ? -.2 : .84); st.quaternion.setFromUnitVectors(V3(0, 1, 0), up ? dir : dir.negate());
}

// ---------- every frame ----------
function updateCoach(dt, t) {
  const st = G.state, on = G.sprint && (st === 'play' || st === 'title' || st === 'dead' || st === 'won'), C = $('coach'); if (C.hidden !== !on) C.hidden = !on; C.classList.toggle('byend', !$('end').hidden); if (!on) return;
  decodeVoice(); if (CO.quiet > 0) CO.quiet -= dt; if (CO.show > 0 && (CO.show -= dt) <= 0) { C.classList.remove('on'); CO.moodT = 0; CO.pri = 0; } const q = CO.next; if (q) { q.wait += dt; if (q.wait > 1.7 || !snd.ac || !(snd.until > snd.ac.currentTime)) speakUp(q); }
  if (st === 'title' && CO.show <= 0 && (CO.wait -= dt) <= 0) { CO.wait = 1.2; const L = [...HINTS, touch() ? 'Start again as often as you like. Everything stays where it was.' : 'Press R to start again with everything in the same places.']; CO.show = 5; CO.pri = 0; CO.mood = 'boss'; CO.talk = 0; $('say').textContent = L[CO.hint++ % L.length]; C.classList.add('on'); }
  if (st === 'play') { CO.shown = Math.abs(RUNNER.pts - CO.shown) < 2 ? RUNNER.pts : damp(CO.shown, RUNNER.pts, 12, dt); $('pts').textContent = Math.round(CO.shown).toLocaleString('en'); $('mult').textContent = RUNNER.combo > 0 && RUNNER.mult > 1 ? '\u00d7' + RUNNER.mult : ''; $('combo').style.transform = `scaleX(${clamp(RUNNER.combo / COMBO, 0, 1)})`; for (const li of [...$('pops').children]) { li.t -= dt; if (li.t < .3) li.className = 'off'; if (li.t <= 0) li.remove(); } }
  CO.skip += dt; if (CO.skip < 1 / 34 || !CO.gl) return; poseCoach(Math.min(.1, CO.skip), t); CO.skip = 0; const e = $('wee'), W = e.clientWidth, H = e.clientHeight; if (W && (CO.w !== W || CO.h !== H)) { CO.w = W; CO.h = H; CO.gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); CO.gl.setSize(W, H, false); CO.cam.aspect = W / H; CO.cam.updateProjectionMatrix(); } CO.gl.render(CO.scene, CO.cam);
}
function setSprint(on, hi) {
  G.sprint = !!on; document.body.classList.toggle('sprint', G.sprint); $('sprint').setAttribute('aria-pressed', String(G.sprint)); $('sprinton').textContent = G.sprint ? 'on' : 'off'; if (!on) { $('coach').hidden = true; CO.next = null; CO.show = 0; for (const s of CO.src || []) try { s.stop(); } catch (e) {} return; } startCoach(); loadVoice(); CO.wait = .6; CO.show = 0; if (hi) coach(['hello'], '', 3.4, 4);
}
