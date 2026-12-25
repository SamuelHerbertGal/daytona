// Quiet jokes beside the road: hand-held signs in the stands, odd shops, a billboard that counts, and a police radio. Loaded last, on every track.
const jokeBase = {}; for (const k of ['buildStunts', 'raceReady', 'intenseStep', 'extraStep', 'moreScenic', 'wreck', 'finish', 'snap', 'ground', 'setTime']) jokeBase[k] = Game[k];

// ---- lettering ----
// Letters drawn with a fat marker, stroke by stroke, so no two are quite the same. Each stroke is a line of points in a box one high; the first number is how wide the letter is
const PEN = {
  A: [.7, [[0, 1], [.34, 0], [.7, 1]], [[.13, .66], [.58, .64]]], B: [.6, [[.04, 0], [.02, 1]], [[.03, .02], [.5, .1], [.5, .36], [.05, .47]], [[.05, .47], [.6, .58], [.56, .9], [.02, 1]]], C: [.64, [[.62, .16], [.36, 0], [.06, .24], [.02, .66], [.3, 1], [.64, .84]]], D: [.66, [[.04, 0], [.04, 1]], [[.03, .02], [.44, .08], [.66, .46], [.46, .9], [.03, 1]]],
  E: [.56, [[.54, .02], [.04, 0], [.03, 1], [.56, .97]], [[.04, .48], [.46, .47]]], F: [.54, [[.54, .02], [.04, 0], [.03, 1]], [[.04, .48], [.44, .46]]], G: [.68, [[.62, .16], [.36, 0], [.05, .26], [.03, .68], [.32, 1], [.64, .86], [.65, .56], [.38, .55]]], H: [.66, [[.03, 0], [.02, 1]], [[.63, 0], [.64, 1]], [[.03, .5], [.64, .47]]],
  I: [.12, [[.06, 0], [.06, 1]]], L: [.52, [[.04, 0], [.03, .98], [.52, .96]]], M: [.84, [[.02, 1], [.1, 0], [.42, .68], [.73, 0], [.84, 1]]], N: [.66, [[.03, 1], [.05, 0], [.6, 1], [.62, 0]]], O: [.74, [[.38, 0], [.08, .2], [.02, .6], [.26, .98], [.56, .94], [.74, .56], [.64, .14], [.36, 0]]],
  R: [.62, [[.03, 1], [.04, 0]], [[.03, .02], [.54, .1], [.54, .4], [.05, .52]], [[.24, .5], [.62, 1]]], S: [.58, [[.56, .14], [.3, 0], [.04, .18], [.12, .42], [.48, .56], [.58, .8], [.32, 1], [.02, .86]]], T: [.66, [[0, .02], [.66, 0]], [[.33, .01], [.32, 1]]], U: [.66, [[.03, 0], [.03, .66], [.24, .98], [.48, .94], [.62, .64], [.63, 0]]],
  W: [.94, [[0, 0], [.22, 1], [.47, .3], [.7, 1], [.94, 0]]], Y: [.66, [[0, 0], [.33, .5], [.66, 0]], [[.33, .5], [.31, 1]]], '!': [.14, [[.09, 0], [.06, .68]], [[.05, .93], [.07, .96]]], "'": [.12, [[.08, 0], [.04, .2]]], ',': [.14, [[.09, .92], [.02, 1.2]]], ' ': [.36],
};
const penWide = t => [...t].reduce((a, c) => a + PEN[c][0] + .2, -.2);
function penLine(c, t, x, y, w, h, R, o = {}) { // one line of marker letters, centred in a box. It starts big and gets a bit cramped, like real ones do
  const k = Math.min(h, w / penWide(t)); let u = x + (w - penWide(t) * k) / 2; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = o.ink || '#17171a';
  for (const q of t) {
    const [wd, ...L] = PEN[q], tilt = (R() - .5) * .13, dy = (R() - .5) * .1 * k, m = 1 + (R() - .5) * .12;
    for (let pass = 0; pass < 2; pass++) for (const l of L) { c.lineWidth = k * (o.fat || .15) * (.9 + R() * .22); const P = l.map(([a, b]) => { const X = (a - wd / 2) * k * m + (R() - .5) * k * .035, Y = (b - .5) * k * m + (R() - .5) * k * .035; return [u + wd * k / 2 + X - Y * tilt, y + h / 2 + dy + Y + X * tilt]; }); c.beginPath(); c.moveTo(...P[0]); if (P.length < 3) c.lineTo(...P[1]); else { for (let i = 1; i < P.length - 1; i++) { const n = P[i + 1], e = i === P.length - 2, r = 'ABDEFHIKLMNTWY'.includes(q) && P.length < 6 ? 0 : 1; if (r) c.quadraticCurveTo(...P[i], e ? n[0] : (P[i][0] + n[0]) / 2, e ? n[1] : (P[i][1] + n[1]) / 2); else { c.lineTo(...P[i]); if (e) c.lineTo(...n); } } } c.stroke(); }
    u += (wd + .2) * k;
  }
}
const cardTex = (w, h, lines, o = {}) => canvasTex(w, h, c => { // a piece of a cardboard box, or an old sheet
  const R = rng(o.seed || 5), sheet = o.sheet; c.clearRect(0, 0, w, h); c.beginPath(); const j = () => (R() - .5) * (sheet ? 10 : 7), e = 9; c.moveTo(e + j(), e + j()); if (sheet) for (let i = 1; i <= 8; i++) c.quadraticCurveTo((i - .5) * w / 8, e + 20 + R() * 9, clamp(i * w / 8, e, w - e), e + j()); else c.lineTo(w - e + j(), e + j()); c.lineTo(w - e + j(), h - e + j()); if (sheet) for (let i = 7; i >= 0; i--) c.quadraticCurveTo((i + .5) * w / 8, h - e - R() * 16, clamp(i * w / 8, e, w - e), h - e + j()); else c.lineTo(e + j(), h - e + j()); c.closePath(); c.fillStyle = o.bg || '#c39a63'; c.fill(); c.save(); c.clip();
  if (sheet) { for (let i = 0; i < 46; i++) { const x = R() * w, g = c.createLinearGradient(x - 26, 0, x + 26, 0), a = .03 + R() * .06; g.addColorStop(0, 'rgba(70,80,110,0)'); g.addColorStop(.5, `rgba(70,80,110,${a})`); g.addColorStop(.62, `rgba(255,255,255,${a * 2})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - 26, 0, 52, h); } c.strokeStyle = 'rgba(110,120,150,.35)'; c.lineWidth = 2; c.strokeRect(20, 20, w - 40, h - 40); }
  else { for (let x = 0; x < w; x += 9) { c.fillStyle = `rgba(80,50,20,${R() * .07})`; c.fillRect(x, 0, 4, h); } c.fillStyle = 'rgba(60,36,12,.22)'; c.fillRect(w * (o.fold || .5), 0, 3, h); c.fillStyle = 'rgba(235,215,170,.5)'; c.fillRect(w * (o.fold || .5) + 3, 0, 2, h); }
  const top = h * (o.top || .12), H = h - top * 2, lh = H / lines.length; lines.forEach((t, i) => penLine(c, t, w * .06, top + lh * (i + .09), w * .88, lh * .82, R, { ink: [].concat(o.ink || '#17171a')[i % [].concat(o.ink || 1).length], fat: o.fat })); c.restore();
});
const printTex = (w, h, draw) => canvasTex(w, h, c => { c.textAlign = 'center'; c.textBaseline = 'middle'; draw(c, (t, x, y, px, max, col, st = '900') => { c.font = `${st} ${px}px "Saira Condensed",Arial`; c.fillStyle = col; c.fillText(t, x, y, max); }); });

// ---- fans in the stands ----
const FANS = TRACK === 'oval' ? [
  { sheet: 1, s: 112, w: 30.4, h: 2.7, hold: 7, row: 24, lines: ['LESS RACING, MORE CRASHING'] },
  { s: 18, row: 10, w: 4.2, h: 1.86, two: 1, lines: ['GO LEFT!'], seed: 8, bg: '#f3efe2', ink: '#1a3f9a' },
  { s: 214, row: 9, w: 4.5, h: 2.73, lines: ['THE GUY', 'BEHIND ME', "CAN'T SEE"], seed: 21, bg: '#d9ae70' },
] : TRACK === 'eight' ? [
  { s: 262, row: 7, w: 4.8, h: 2.4, two: 1, lines: ['MY OTHER SEAT', 'IS SAFER'], seed: 13, bg: '#f3efe2', ink: '#1a3f9a' },
  { s: 22, row: 5, w: 3.4, h: 2.6, lines: ['HI', 'MOM'], seed: 4, bg: '#f3efe2', ink: '#b3161c' },
] : [];
const UP = [.07, .39]; // two people in the crowd picture who have both arms up and bounce along with everybody else
const hop = (ph, t, x) => Math.max(0, Math.sin(t * (5 + ph * 5) + ph * 40)) * x; // how far off the seat they are: the same sum as in addCrowd
const RAIL = [.16, .57, .71]; // and people who keep their hands down
if (typeof addCrowd === 'function') {
  const crowdBase = addCrowd; window.addCrowd = addCrowd = function (G, people, upd) { // the sign holders are ordinary people from the crowd
    const J = Game.fanCards = []; for (const f of FANS) {
      const near = people.filter(p => Math.abs(p[0] - f.s) < 6 && (TRACK !== 'eight' || p[1] > 0)), D = [...new Set(near.map(p => p[1].toFixed(2)))].map(Number).sort((a, b) => Math.abs(a) - Math.abs(b)); if (!D.length) continue; const d = D[f.row], y = near.find(p => Math.abs(p[1] - d) < .02)[2], at = (r, e) => people.filter(p => Math.abs(p[1] - D[r]) < .02 && Math.abs(p[0] - f.s) < e);
      const drop = (r, e) => { for (const p of at(r, e)) people.splice(people.indexOf(p), 1); }, r0 = D.indexOf(d);
      if (f.sheet) { drop(r0, f.w / 2 + .5); for (let i = 0; i < f.hold; i++) people.push([f.s + (i / (f.hold - 1) - .5) * (f.w - 1), d - .32, y + .6, RAIL[i % 3]]); /* up on the rail, with their hands on the edge of the sheet */ }
      else { const e = f.two ? [-f.w * .3, f.w * .3] : [0]; drop(r0, f.w * .3 + .6); e.forEach((x, i) => people.push([f.s + x, d, y, UP[i]])); if (f.seed === 21) { drop(r0 + 1, f.w / 2 + .6); people.push([f.s - f.w / 2 + .02, D[r0 + 1], near.find(p => Math.abs(p[1] - D[r0 + 1]) < .02)[2], .78]); } } // and the one behind, leaning out to see something
      J.push({ ...f, d, y });
    } crowdBase(G, people, upd); if (FANS.length) upd.push((dt, t) => Game.waveSigns(t, G.userData.excite.value));
  };
}

const CIVIL = 62.6; // 140 mph in metres per second
{ const m = UI.msg; UI.msg = function (...a) { UI.saidAt = Game.time; return m.apply(this, a); }; }
const JV = new THREE.Vector3();
Object.assign(Game, {
  jokeM(map, o = {}) { const m = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0, roughness: .85, side: o.two ? THREE.DoubleSide : THREE.FrontSide, alphaTest: o.cut ? .5 : 0 }); m.userData.lit = o.lit ?? .22; m.userData.day = o.day || 0; (this.jokeL = this.jokeL || []).push(m); return m; },
  panel(s, d, y, w, h, map, yaw, o = {}) { // yaw: 0 looks back at the cars that are coming, a quarter turn looks across the road
    const m = new THREE.Mesh(o.geo || new THREE.PlaneGeometry(w, h), this.jokeM(map, o)); TRK.pos(s, d, 0, JV); m.position.set(JV.x, o.abs ? y : JV.y + y, JV.z); m.rotation.order = 'YXZ'; m.rotation.set(o.back || 0, TRK.head(s) - Math.PI / 2 + yaw, o.roll || 0); m.receiveShadow = true; m.castShadow = !!o.cast; this.scene.add(m); return m;
  },
  frameFor(m, w, h, legs, y, o = {}) { // back and posts for a sign
    const g = new Geo(), c = { color: o.color || 0x4a4e54, rough: o.rough ?? .5, metal: o.metal ?? .5 }; if (!o.bare) g.box(w + (o.rim ?? .2), h + (o.rim ?? .2), .1, { at: [0, 0, -.07], ...c }); for (const x of legs) g.box(o.post || .16, y + h / 2 + .3, o.post || .16, { at: [x, -(y + .3) / 2 + (o.up ?? 0), -.1 - (o.post || .16) / 2], rot: [0, 0, o.lean ? x * o.lean : 0], ...c }); const k = new THREE.Mesh(g.build(), vmat()); k.castShadow = true; m.add(k); return k;
  },
  buildStunts() {
    jokeBase.buildStunts.call(this); const Y = Math.PI / 2, hw = TRK.W / 2;
    for (const f of this.fanCards || []) {
      if (f.sheet) { // hangs over the rail of the balcony, a little slack between the hands that hold it
        const g = new THREE.PlaneGeometry(f.w, f.h, 48, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), t = (p.getY(i) / f.h + .5), n = f.hold - 1, a = Math.abs(Math.sin((x / (f.w - 1) + .5) * n * Math.PI)); p.setY(i, p.getY(i) - a * .16 * t - .1 * a * (1 - t)); p.setZ(i, .1 * Math.sin(x * 2.3) * (1 - t) + .06 * Math.sin(x * 5.1 + 1)); } g.computeVertexNormals();
        this.sheetP = Float32Array.from(p.array); this.sheet = this.panel(f.s, f.d - 1.3, f.y + 1.2 - f.h / 2, f.w, f.h, cardTex(2700, 240, f.lines, { sheet: 1, bg: '#fffdf6', ink: ['#1b2f7a', '#b3161c'], fat: .18, seed: 9, top: .14 }), -Y, { geo: g, abs: 1, two: 1, cut: 1, cast: 1 });
      } else { const a = f.w / f.h, m = this.panel(f.s, f.d - Math.sign(f.d) * .1, f.y + .93 + f.h / 2, f.w, f.h, cardTex(a > 1 ? 768 : 512, Math.round((a > 1 ? 768 : 512) / a), f.lines, { seed: f.seed, ink: f.ink, bg: f.bg, fat: .2, fold: .3 + f.seed % 5 * .1 }), -Y * .85, { abs: 1, cut: 1, day: .16, roll: (f.seed % 2 ? 1 : -1) * .05, back: -.08 }), b = new THREE.Mesh(m.geometry, new THREE.MeshStandardMaterial({ color: 0xa8834f, roughness: .9, side: THREE.BackSide, map: m.material.map, alphaTest: .5 })); b.material.map = null; m.add(b); m.userData.fan = { y: m.position.y, z: m.rotation.z, two: f.two, half: f.w * .3, seed: f.seed }; (this.cards = this.cards || []).push(m); }
    }
    this['jokes_' + TRACK]?.(Y, hw);
  },
  waveSigns(t, x) { // a sign goes up and down with the hands that hold it. With two people, it tips towards the one who is down
    for (const m of this.cards || []) { const f = m.userData.fan, a = hop(UP[0], t, x), b = f.two ? hop(UP[1], t, x) : a, q = Math.sin(t * 1.7 + f.seed); m.position.y = f.y + (a + b) / 2; m.rotation.z = f.z + (f.two ? Math.atan2(a - b, f.half * 2) : q * .045) + q * .012; }
    const s = this.sheet; if (!s) return; const p = s.geometry.attributes.position, o = this.sheetP; for (let i = 0; i < p.count; i++) { const X = o[i * 3], k = .5 - o[i * 3 + 1] / FANS[0].h; /* the top is held, the bottom hangs loose */ p.setZ(i, o[i * 3 + 2] + k * (.16 + .13 * Math.sin(X * .9 - t * 2.6) + .07 * Math.sin(X * 2.1 - t * 4.3))); p.setY(i, o[i * 3 + 1] + (1 - k * .5) * .05 * Math.sin(X * .7 + t * 3.1)); } p.needsUpdate = true;
  },
  jokes_oval(Y) { // a small trophy shop outside the first turn
    const s = 640, d = TRK.W / 2 + 28, w = 17, h = 3.4, y = 12.4, m = this.panel(s, d, y, w, h, printTex(1280, 256, (c, t) => { c.fillStyle = '#7a1410'; c.fillRect(0, 0, 1280, 256); c.strokeStyle = '#ffd21f'; c.lineWidth = 10; c.strokeRect(14, 14, 1252, 228); t('2ND PLACE TROPHIES', 640, 84, 128, 1180, '#ffe9c0'); t('HALF OFF', 640, 190, 104, 900, '#ffd21f', 'italic 900'); }), -Y * .62, { abs: 1, lit: .8 });
    const g = new Geo(), B = { color: 0xb9a58a, rough: .9 }; g.box(w + .4, h + .4, .3, { at: [0, 0, -.2], color: 0x2a2d30 }); g.box(w + 2, 12, 9, { at: [0, -7.2, -5], ...B }); g.box(w + 2.6, .5, 9.8, { at: [0, -1.4 - .1, -5], color: 0x5a4a3a, rough: .9 }); g.box(w - 3, 3, .1, { at: [-1, -5.4, -.45], color: 0x26303a, rough: .1, metal: .4 }); g.box(1.7, 3.4, .12, { at: [w / 2 - .6, -6.6, -.44], color: 0x5a2a1c });
    for (let i = 0; i < 6; i++) { const x = -w / 2 + 2 + i * 2.2, q = { color: 0xc9ced4, metal: .8, rough: .25, glow: .12 }; g.cyl(.42, .12, .8, 12, { at: [x, -4.9, -.1], ...q }); g.cyl(.08, .08, .5, 8, { at: [x, -5.5, -.1], ...q }); g.box(.6, .3, .5, { at: [x, -5.85, -.1], color: 0x1a1a1c }); } g.box(w - 2.6, .2, .9, { at: [-1, -6.1, -.1], color: 0x6a4a34 });
    const k = new THREE.Mesh(g.build(), vmat()); k.castShadow = k.receiveShadow = true; m.add(k);
  },
  jokes_eight(Y, hw) { // the management of the stand below the roof ramp has thought of everything
    const S = TRK.stands?.find(q => q.d > 0 && q.s > 100); if (!S) return; const w = 21.4, h = 2.3; this.fallM = this.panel(S.s + 33, S.d - 9.85, 20.35, w, h, printTex(1536, 165, (c, t) => { c.fillStyle = '#ffc81a'; c.fillRect(0, 0, 1536, 165); c.save(); for (const x0 of [0, 1396]) { c.beginPath(); c.rect(x0, 0, 140, 165); c.clip(); c.fillStyle = '#141414'; for (let x = x0 - 200; x < x0 + 200; x += 72) { c.beginPath(); c.moveTo(x, 165); c.lineTo(x + 36, 165); c.lineTo(x + 146, 0); c.lineTo(x + 110, 0); c.fill(); } c.restore(); c.save(); } c.restore(); t('CAUTION: FALLING CARS', 768, 89, 146, 1200, '#141414'); }), -Y, { abs: 1, lit: .7 }); this.frameFor(this.fallM, w, h, [], 0, { color: 0x3a3e44 });
  },
  jokes_dirt(Y, hw) { // the muddiest puddle on the road, wet all year round
    let b = null; for (const q of PATCHES) if (!trailIn(q.s, 1, 40) && !inPitZone(q.s) && q.s > 260 && q.d > -1 && Math.abs(TRK.k(q.s)) < 1 / 200 && Math.abs(TRK.k(q.s - 60)) < 1 / 200 && (!b || q.l * q.w > b.l * b.w)) b = q; if (!b) return; this.wash = b;
    const p = [], ix = [], col = [], N = 28; const at = (x, y, a) => { TRK.pos(b.s + x, b.d + y, .055, JV); p.push(JV.x, JV.y, JV.z); col.push(1, 1, 1, a); }; at(0, 0, 1); for (const [r, a] of [[.8, 1], [1.12, 0]]) for (let i = 0; i < N; i++) { const t = i / N * TAU, k = r * (1 + .14 * Math.sin(t * 3 + 1) + .08 * Math.sin(t * 5)); at(Math.cos(t) * b.l * k, Math.sin(t) * b.w * k, a); } for (let i = 0; i < N; i++) { const a = 1 + i, e = 1 + (i + 1) % N; ix.push(0, e, a, a, e, a + N, e, e + N, a + N); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(ix); g.computeVertexNormals(); const m = this.washM = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x3a2716, vertexColors: true, transparent: true, roughness: .5, metalness: 0, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.renderOrder = 1; m.receiveShadow = true; this.scene.add(m);
    const w = 5.6, h = 2.54, y = 3.5, k = this.panel(b.s + 5, hw + 3.4, y, w, h, canvasTex(1024, 464, c => { const R = rng(3); for (let i = 0; i < 4; i++) { c.fillStyle = ['#8d6b45', '#7f5f3c', '#93714b', '#856440'][i]; c.fillRect(0, i * 116, 1024, 113); for (let j = 0; j < 40; j++) { c.fillStyle = `rgba(50,30,12,${R() * .16})`; c.fillRect(R() * 900, i * 116 + R() * 110, 60 + R() * 300, 2); } } c.fillStyle = '#2a1c10'; for (let i = 1; i < 4; i++) c.fillRect(0, i * 116 - 3, 1024, 4); penLine(c, 'FREE', 60, 34, 560, 178, R, { ink: '#f3efe2', fat: .19 }); penLine(c, 'CAR WASH', 60, 246, 900, 178, R, { ink: '#f3efe2', fat: .19 }); c.fillStyle = 'rgba(243,239,226,.8)'; for (const [x, l] of [[150, 26], [480, 40], [790, 30]]) c.fillRect(x, 415, 5, l); }), -.3, { roll: .035, cast: 1 }); this.frameFor(k, w, h, [-2, 1.9], y, { color: 0x6a4d2e, rough: .95, metal: 0, post: .2, lean: .02, rim: 0 });
  },
  jokes_pass(Y, hw) { // a stretch of proper guard rail, right up to the hole in it
    const o = RD.open.find(q => q[0] === 2900), a = o[0] - 1, q = o[2], g = new Geo(), st = { color: 0xb4babf, metal: .7, rough: .4 }, at = (s, y, x = 0) => { TRK.pos(s, q * (hw + .55 + x), 0, JV); return JV.clone().setY(JV.y + y); }; const n = 12, L = 2.1; for (let i = 0; i < n; i++) { const e = i === n - 1, A = at(a - (n - i) * L, .72), B = at(a - (n - 1 - i) * L, e ? .5 : .72, e ? 1.1 : 0), D = B.clone().sub(A), M = new THREE.Matrix4().lookAt(A, B, new THREE.Vector3(0, 1, 0)).setPosition(A.clone().add(B).multiplyScalar(.5)); for (const [y, t] of [[-.13, .1], [0, .05], [.13, .1]]) g.box(t, .13, D.length() + .06, { m: M.clone().multiply(new THREE.Matrix4().makeTranslation(0, y, 0)), ...st }); const P = at(a - (n - i) * L, .35, .16); g.box(.13, 1.1, .13, { at: [P.x, P.y, P.z], color: 0x7d8388, metal: .5, rough: .6 }); }
    const k = new THREE.Mesh(g.build(), vmat()); k.castShadow = k.receiveShadow = true; this.scene.add(k); const w = 3.2, h = 1.9, y = 2.5, m = this.panel(a - 4, q * (hw + 1.9), y, w, h, printTex(960, 570, (c, t) => { c.fillStyle = '#0f3f8a'; c.fillRect(0, 0, 960, 570); c.strokeStyle = '#fff'; c.lineWidth = 12; c.strokeRect(18, 18, 924, 534); t('THIS GUARDRAIL', 480, 116, 124, 850, '#fff', '800'); t('SPONSORED BY', 480, 238, 124, 850, '#fff', '800'); c.fillStyle = '#f4f4f0'; c.fillRect(60, 322, 840, 190); }), -.2 * q); this.frameFor(m, w, h, [-1.1, 1.1], y, { color: 0x8a9096 });
  },
  jokes_city(Y, hw) {
    const roofs = PADS.filter(p => p.perch && p.d < 0 && p.s > 1500 && p.s < 1640).sort((a, b) => a.s - b.s), r = roofs[0]; if (r) { // painted on the first roof that the scaffolding ramp throws you onto
      const m = this.panel(r.s + r.flat / 2, r.d + 1, r.hgt + .16, 14, 17, canvasTex(1024, 682, c => { c.clearRect(0, 0, 1024, 682); c.strokeStyle = c.fillStyle = 'rgba(240,196,40,.95)'; c.lineWidth = 20; c.strokeRect(20, 20, 984, 642); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 300px "Saira Condensed",Arial'; c.fillText('NO', 512, 190, 900); c.fillText('PARKING', 512, 490, 900); c.globalCompositeOperation = 'destination-out'; const R = rng(4); for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(0,0,0,${R() * .5})`; c.fillRect(R() * 1024, R() * 682, 2 + R() * 12, 1 + R() * 4); } }), 0, { back: -Y, lit: .12 }); m.material.transparent = true; m.material.depthWrite = false; m.material.polygonOffset = true; m.material.polygonOffsetFactor = -3; m.renderOrder = 2; this.noPark = r;
    }
    const b = PADS.filter(p => p.perch && p.s > 700 && p.s < 860 && Math.abs(p.d) > hw).sort((x, y) => x.s - y.s)[1]; if (b) { // a finished building, nearly
      const q = Math.sign(b.d), s = b.s + b.flat / 2, g = new Geo(), M = (x, y, z) => { TRK.pos(s, q * (hw + 6.3), 0, JV); return new THREE.Matrix4().makeRotationY(TRK.head(s) + (q > 0 ? Math.PI : 0)).setPosition(JV).multiply(new THREE.Matrix4().makeTranslation(x, y, z)); }; g.box(21, 5.6, 1.2, { m: M(0, 2.8, -.1), color: 0xa89c8a, rough: .95 }); g.box(21.2, .3, 1.5, { m: M(0, 5.7, -.1), color: 0x8a7f70, rough: .9 }); for (let i = 0; i < 7; i++) g.box(.06, 5.4, .04, { m: M(-9 + i * 3, 2.75, .51), color: 0x8f8474, rough: 1 });
      const k = new THREE.Mesh(g.build(), vmat()); k.castShadow = k.receiveShadow = true; this.scene.add(k); this.doorM = this.panel(s - 4.6, q * (hw + 5.62), 3.3, 11, 2, printTex(1408, 256, (c, t) => { c.fillStyle = '#f6f4ea'; c.fillRect(0, 0, 1408, 256); c.fillStyle = '#1f8a4a'; c.fillRect(0, 0, 1408, 26); c.fillRect(0, 230, 1408, 26); t('DOORS COMING SOON', 704, 134, 178, 1300, '#17171a'); }), q > 0 ? -Y : Y, { lit: .5 }); this.doorS = s;
    }
  },
  jokes_highway(Y, hw) {
    for (const o of [0, RD.twin]) { const s = LANE.at[0] + o + 252, w = 6.6, h = 2.5, y = 2.9, d = LANE.c + 7.6, m = this.panel(s, d, y, w, h, printTex(1056, 400, (c, t) => { c.fillStyle = '#f6f2e4'; c.fillRect(0, 0, 1056, 400); c.fillStyle = '#c0201a'; c.fillRect(0, 0, 1056, 150); t('GAS STATION CLOSED', 528, 80, 124, 980, '#fff'); t('NOBODY HERE HAS', 528, 218, 104, 980, '#17171a', '800'); t('EVER NEEDED GAS', 528, 326, 104, 980, '#17171a', '800'); }), -.35, { lit: .5 }); this.frameFor(m, w, h, [-2.4, 2.4], y, { color: 0xc8c8c4 }); }
    const w = 13, h = 5.6, y = 6.6, q = this.tally = { s: 1800, d: hw + 10, y, w, h, n: 412, legs: [-3.6, 3.6] }, C = document.createElement('canvas'); C.width = 1300; C.height = 560; const T = new THREE.CanvasTexture(C); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; q.c = C.getContext('2d'); q.T = T; q.m = this.panel(q.s, q.d, y, w, h, T, -.16, { lit: .75 }); this.frameFor(q.m, w, h, q.legs, y, { color: 0x5b6064, post: .5, rim: .4 }); this.tallyDraw();
  },
  tallyDraw() {
    const q = this.tally, c = q.c, D = String(q.n).padStart(q.n ? 3 : 1, '0'); c.fillStyle = '#f4f1e6'; c.fillRect(0, 0, 1300, 560); c.fillStyle = '#0b5a3c'; c.fillRect(0, 0, 1300, 200); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = '900 158px "Saira Condensed",Arial'; c.fillText('DAYS WITHOUT A CRASH', 650, 108, 1220);
    [...D].forEach((t, i) => { const x = 650 + (i - (D.length - 1) / 2) * 220; c.fillStyle = '#15171a'; c.beginPath(); c.roundRect(x - 98, 232, 196, 296, 16); c.fill(); c.fillStyle = q.n ? '#f4f1e6' : '#ff5a3a'; c.font = '900 290px "Saira Condensed",Arial'; c.fillText(t, x, 392, 180); c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(x - 98, 378, 196, 5); }); q.T.needsUpdate = true;
  },
  tallyZero() { const q = this.tally; if (!q?.n) return; q.n = 0; q.flip = .7; Snd.noise(2600, 900, .16, .35, 'bandpass'); },
  tallyShot(c, q, m) { const p = q.m.position.clone(); this.fx.tracer(m, p, 0xffc880, c.vel); Snd.play('mg'); this.fx.sparks(p, { x: 0, y: 0, z: 0 }, 18, 8, 1); this.tallyZero(); },
  moreScenic(c, w, back, put) { jokeBase.moreScenic?.call(this, c, w, back, put); if (!back && this.tally?.n && ['pistol', 'mg', 'blaster'].includes(w.id)) put('tallyShot', this.tally, this.tally.s, 6, 110); },
  tallyStep(dt) {
    const q = this.tally; if (q.flip > 0) { q.flip -= dt; if (q.flip <= 0) { q.n = 0; this.tallyDraw(); } else if ((q.flip * 14 | 0) !== q.was) { q.was = q.flip * 14 | 0; const n = q.n; q.n = q.flip < .12 ? 0 : 100 + Math.random() * 899 | 0; this.tallyDraw(); q.n = n; } }
    q.m.rotation.z = damp(q.m.rotation.z, q.bent || 0, 5, dt); q.m.position.y = damp(q.m.position.y, q.y0 - (q.bent ? .8 : 0), 4, dt);
    for (const c of this.cars) {
      const x = lapGap(c.s, q.s), was = c.tallyX; c.tallyX = x; if (was == null || Math.abs(x) > 40 || !(was < 0 && x >= 0 || was > 0 && x <= 0) || c.lift || c.heli || c.space) continue; const e = c.d - q.d, h = c.h, r = c.wid / 2 + .35;
      const leg = !q.bent && h < q.y - q.h / 2 && q.legs.find(l => Math.abs(e - l) < r), face = h + 1 > q.y - q.h / 2 && h < q.y + q.h / 2 && Math.abs(e) < q.w / 2 + .5; if (leg === undefined && !face || leg === false && !face) continue;
      q.bent = (leg || e || 1) > 0 ? -.13 : .13; this.tallyZero(); this.shake = Math.max(this.shake, c.me ? .7 : 0); if (c.me) this.as(c, () => Snd.play('crash', .8)); c.v *= .8; const p = TRK.pos(q.s, c.d, h + .7, new THREE.Vector3()); this.fx.sparks(p, c.vel, 26, 12, 1); // the post snaps, and the sign hangs crooked
    }
  },
  raceReady(old) {
    jokeBase.raceReady.call(this, old); this.radio = {}; UI.saidAt = -9; for (const c of this.players) { c.tame = !old || !!old.tame; c.v0 = undefined; c.shovedT = 0; } for (const m of this.jokeL || []) m.emissiveIntensity = Math.max(m.userData.day, (this.T.lamps || 0) * m.userData.lit);
    if (this.washM) this.washM.visible = !this.T.wet && !this.T.snow; const q = this.tally; if (q) { q.y0 = q.y0 ?? q.m.position.y; q.n = 412; q.bent = 0; q.flip = 0; q.m.rotation.z = 0; q.m.position.y = q.y0; for (const c of this.cars) c.tallyX = null; this.tallyDraw(); }
  },
  wreck(c, by, kind) { jokeBase.wreck.call(this, c, by, kind); const q = this.tally; if (q?.n && Math.abs(lapGap(c.s, q.s)) < 45) this.tallyZero(); }, // a crash right under the sign counts too
  ground(c) { const b = this.wash, G = jokeBase.ground.call(this, c); return b && G === 'dirt' && !c.air && Math.abs(lapGap(c.s, b.s)) < b.l && Math.abs(c.d - b.d) < b.w + .5 ? 'mud' : G; },
  washStep() { // everybody who drives through comes out dirtier
    const b = this.wash; if (!this.washM.visible) return; for (const c of this.cars) { const on = !c.air && !c.wreck && !c.lift && c.v > 8 && Math.abs(lapGap(c.s, b.s)) < b.l && Math.abs(c.d - b.d) < b.w + c.wid * .35; if (on && !c.washed && this.players.some(p => Math.abs(this.gap(c, p)) < 130)) { if (c.me) { c.mud = Math.min(1, (c.mud || 0) + .45); this.as(c, () => Snd.noise(900, 260, .4, .4, 'bandpass')); } for (let i = 0; i < 22; i++) { const q = i % 2 ? 1 : -1; this.fx.p(0, c.G.localToWorld(this.v[0].set(q * c.wid * .45, .2, c.len * .25)), { x: c.vel.x * .6 + (Math.random() - .5) * 9, y: 2 + Math.random() * 5, z: c.vel.z * .6 + (Math.random() - .5) * 9 }, .8, .16 + Math.random() * .3, .5, [.1, .066, .035], .95, 15); } } c.washed = on; }
  },
  radioStep(dt) { // what the police say to each other. Each line once per chase, only when they can see what they are talking about, and never on top of another message
    const P = this.offender || this.P, R = this.radio; if (!this.stars || !P) { this.radio = {}; return; } if (P.wreck || P.out || P.inPit) return;
    const see = m => this.cars.some(c => c.cop && !c.park && !c.wreck && Math.abs(this.gap(c, P)) < m), say = (k, t) => { if (R[k] || this.time - (UI.saidAt ?? -9) < 2.6) return; R[k] = 1; this.as(P, () => { UI.msg(`Police radio: "${t}"`); Snd.noise(3000, 2200, .14, .16, 'bandpass'); }); };
    if (P.space) { if (P.space.t > 1.2) say('space', 'Not our problem.'); return; } if (P.id === 'ufo' && P.air && P.h > 4 && see(110)) say('ufo', 'What are we chasing?" "It\'s a... balloon?');
    if (TRACK === 'oval') { const turn = TRK.k(P.s) > 1 / 420; R.turn = turn ? R.was === false || R.turn > 0 ? (R.turn || 0) + dt : 0 : 0; /* counts from the start of the turn, not when a chase begins halfway round */ R.was = turn; if (R.turn > 0 && R.turn < 4 && !P.air && !P.lift && !P.heli && !P.ride && !P.roof && see(110)) { if (!R.left) { say('left', 'Turning left.'); if (R.left) R.leftS = P.s; } else if (P.s - R.leftS > 700) say('still', 'Still left.'); } }
  },
  intenseStep(dt) {
    jokeBase.intenseStep.call(this, dt); this.radioStep(dt); if (this.tally) this.tallyStep(dt); if (this.wash) this.washStep();
    if (this.state === 'race') for (const c of this.players) if (c.tame && !c.fin) { // the start is rolling, so there is time to slow down. A shove from behind is not your fault either
      if (c.v - (c.v0 ?? c.v) > 1.2 && !(c.rkt > 0) && this.cars.some(o => o !== c && o.wpos.distanceTo(c.wpos) < 9)) c.shovedT = this.time + 9; c.v0 = c.v; if (this.time > 14 && !c.wreck && c.v > CIVIL + 2 && !(c.shovedT > this.time)) c.tame = false;
    }
  },
  snap() { const s = jokeBase.snap.call(this); if (s) s.tame = !!this.P.tame; return s; },
  finish() { if (this.P.tame) this.secret('citizen'); return jokeBase.finish.call(this); },
});
