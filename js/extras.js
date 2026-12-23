// Everything beyond lapping: prize money for style, jumps, the pit lane, special weapons, the money truck,
// weather, and saving a race part-way through. These methods are added to Game (game.js).
const SPECIALS = [
  { id: 'jug', name: 'Juggernaut', blurb: 'Your car grows huge and cannot be hurt. Crush everything you touch for 8 seconds.' },
  { id: 'rocket', name: 'Rocket engine', blurb: 'Almost 300 mph for 5 seconds. Anything in the way is flattened.' },
  { id: 'strike', name: 'Airstrike', blurb: 'Calls a bomb down on each of the five cars ahead of you.' },
  { id: 'shock', name: 'Shockwave', blurb: 'Blasts every car around you into the air.' },
  { id: 'slow', name: 'Time warp', blurb: 'Everyone else drives in slow motion for 6 seconds.' },
];
const KILLS = { gun: ['Shot down', 1500], blast: ['Blown up', 1500], crush: ['Crushed', 1500], ram: ['Takedown', 2500], pin: ['Wall crush', 3000], stomp: ['Stomped from above', 4000] };
const EARN = { purse: 'Finishing place', time: 'Beat the target time', margin: 'Winning margin', clean: 'Never wrecked', kill: 'Wrecks and takedowns', bounty: 'Bounty', truck: 'Money truck', stunt: 'Jumps and stunts', pass: 'Overtakes', cash: 'Cash picked up', weather: 'Bad weather bonus' };
const BOUNTY = 8000, TRUCK_PAY = 10000, LAKE_PAY = [6000, 4000, 2500, 2500], PAR = TRK.par, GRAV = 20;
const lapGap = (a, b) => { const g = a - b; return g - Math.round(g / TRK.LEN) * TRK.LEN; };

Object.assign(Game, {
  // ---- money ----
  // Actions close together build a chain that multiplies the next payout, up to triple.
  award(kind, label, amt, chain = true) {
    if (this.state !== 'race' || !this.P || this.P.out) return;
    if (chain) { this.chain = (this.chainT > 0 ? this.chain : 0) + 1; this.chainT = 6; }
    const m = this.chainT > 0 ? Math.min(3, 1 + .25 * (this.chain - 1)) : 1; amt = Math.round(amt * m / 10) * 10;
    const L = this.led[kind] = this.led[kind] || [0, 0]; L[0]++; L[1] += amt; this.earned += amt; UI.pop(label, amt, m);
  },
  payday(place) { // itemised winnings: [label, amount]
    const P = this.P, T = this.T, L = [], add = (k, v, n) => { if (v > 0) L.push([EARN[k] + (n ? ` (${n})` : ''), Math.round(v / 10) * 10]); };
    add('purse', PAY[place], ORD[place]); const par = PAR + (T.par || 0); add('time', (par - this.time) * 400, `${clock(par)} target`);
    if (place === 0 && this.rank[1]) { const s = clamp((P.s - this.rank[1].s) / Math.max(this.rank[1].v, 45), 0, 20); add('margin', s * 700, `${s.toFixed(1)}s clear`); }
    if (!P.wrecks) add('clean', 1500); for (const k in this.led) add(k, this.led[k][1], k === 'bounty' ? '' : 'x' + this.led[k][0]);
    if (T.pay) add('weather', L.reduce((a, q) => a + q[1], 0) * (T.pay - 1), T.name); return L;
  },
  passes() { // overtakes, worth more when you squeeze through
    const P = this.P, M = P.seen = P.seen || new Map(); for (const o of this.cars) { if (o === P || o.npc) continue; const g = this.gap(o, P), was = M.get(o); M.set(o, g); if (was == null || !(was > 0 && g <= 0 && g > -8) || o.wreck || P.wreck || this.time < (M.get(o.name) || 0)) continue; M.set(o.name, this.time + 15);
      const side = Math.abs(o.d - P.d) - (o.wid + P.wid) / 2, close = side < .8 && this.time - (o.touchT || -9) > 1.5; this.award('pass', P.h > 1.5 ? 'Flew over a rival' : close ? 'Close pass' : 'Overtake', P.h > 1.5 ? 900 : close ? 400 : 150); }
  },

  // ---- ground, ramps and flight ----
  onRoad(s, d) { return d > -TRK.W / 2 - TRK.APRON || PIT.on(s, d) || DIRT.on(s, d); },
  infield(s) { // how far down the infield you can drive here
    if (TRK.both) return .53 - TRK.W / 2;
    const m = TRK.wrap(s), h = foldS(s); if (m > DIRT.s0 && m < DIRT.s3) return Math.min(-33, DIRT.d(m) - 16); if (h >= PIT.half && h < PIT.end) return Math.min(-33, PIT.c(s) - 9); return h < 440 ? PIT.wall + 1.4 : -33;
  },
  roadAim(c) { // off the oval, the car straightens up along the road it is on instead of along the speedway
    if (c.d > -14) return 0; const f = DIRT.on(c.s, c.d, 11) ? s => DIRT.d(s) : foldS(c.s) >= PIT.half && PIT.on(c.s, c.d, 11) ? s => PIT.c(s) : null; if (!f) return 0; const h = c.v * .25; return clamp((f(c.s + h + 1) - f(c.s + h - 1)) / 2 + (f(c.s) - c.d) * .02, -.4, .4);
  },
  groundY(s, d) { // the grass sits lower than the raised roads
    if (d > -19 || (foldS(s) < PIT.half && d < -41)) return 0; const y = TRK.pos(s, d, 0, this.gv = this.gv || new THREE.Vector3()).y, m = TRK.wrap(s); let e = 99; if (m > DIRT.s0 && m < DIRT.s3) e = Math.abs(d - DIRT.d(m)); else if (foldS(s) < PIT.end) e = Math.abs(d - PIT.c(s)); return (-.6 - y) * smooth(-19, -29, d) * smooth(6.5, 9, e);
  },
  fly(c, dt, inp) {
    c.v = Math.max(0, c.v + (inp.nitro ? 5 : -1.5) * dt); c.psi = damp(c.psi, 0, 1.5, dt); c.steer = damp(c.steer, inp.steer, 9, dt); c.slip = c.ax = c.yaw = 0; c.brk = 0; c.thr = inp.thr;
    c.s += c.v * dt / (1 + TRK.k(c.s) * c.d * .92); c.d += (c.v * Math.sin(c.psi) + c.steer * 5) * dt;
    if (Math.abs(inp.steer) > .5) c.tr += inp.steer * 6.9 * dt; else c.tr = damp(c.tr, Math.round(c.tr / TAU) * TAU, 5.5, dt);
  },
  terrain(c, dt) {
    let gh = 0, R = null; for (const r of RAMPS) { const x = lapGap(c.s, r.s); if (x < 0 || x > r.len || Math.abs(c.d - r.d) > r.w / 2 + .5) continue; gh = r.hgt * x / r.len; R = r; if (!c.air && gh - c.h > .95) { c.d = r.d + (c.d < r.d ? -1 : 1) * (r.w / 2 + .6); c.psi = 0; R = null; gh = 0; } }
    if (c.air) { c.airT += dt; c.vh -= GRAV * dt; c.h += c.vh * dt; if (c.me) this.hoops(c); if (c.h <= gh && c.vh < 0) { c.h = gh; this.land(c); } }
    else if (R) { c.h = gh; c.vh = c.v * R.hgt / R.len; c.onr = R; }
    else if (c.onr) { c.air = 1; c.airT = 0; c.tr = 0; c.from = c.onr; c.onr = null; c.hooped = 0; if (c.me) Snd.play('nitro'); }
    else { c.h = 0; if (c.me && c.d < -50 && !c.wreck) { const p = TRK.pos(c.s, c.d, 0, this.gv = this.gv || new THREE.Vector3()); if (LAKE.inside(p.x, p.z)) { if (!this.T.ice) this.splash(c); else if (!this.iced) { this.iced = 1; UI.msg('Ice! Hold it straight.'); } } } }
  },
  hoops(c) { const r = c.from; if (!r || !r.hoop || c.hooped) return; const x = lapGap(c.s, r.s) - r.hoop.x; if (Math.abs(x) > 3 || Math.hypot(c.d - r.d, c.h + .7 - r.hoop.h) > r.hoop.r) return; c.hooped = 1; this.fx.boom(c.wpos.clone().setY(c.wpos.y + c.h), c.vel, .6); Snd.play('cash'); this.award('stunt', 'Ring of fire', r.lake ? 2500 : 600); if (r.lake) this.giveSpecial(); },
  land(c) {
    c.air = 0; const hard = -c.vh; c.vh = 0; const rolls = Math.abs(Math.round(c.tr / TAU)), off = Math.abs(c.tr - Math.round(c.tr / TAU) * TAU), r = c.from, T = c.airT; c.tr = 0; c.from = null; if (!c.me) return;
    const p = TRK.pos(c.s, c.d, 0, this.gv = this.gv || new THREE.Vector3()); if (!this.T.ice && c.d < -50 && LAKE.inside(p.x, p.z)) { this.splash(c); return; }
    this.shake = Math.min(1, .3 + hard * .03); Snd.play('crash', .5); for (let i = 0; i < 10; i++) this.fx.smoke(c.wpos, { x: c.vel.x * .5 + (Math.random() - .5) * 8, y: 0, z: c.vel.z * .5 + (Math.random() - .5) * 8 }, 1, .5, .3); this.fx.sparks(c.wpos, c.vel, 14, 8);
    if (off > 1.1) { UI.msg('Bad landing!'); c.v *= .72; this.hurt(c, 32, null, 1); return; }
    if (!r) return; if (T > .7) this.award('stunt', `Air time ${T.toFixed(1)}s`, T * 300); if (rolls) this.award('stunt', rolls > 1 ? `${rolls} barrel rolls` : 'Barrel roll', 800 * rolls * rolls);
    if (r.lake && TRK.wrap(c.s) > DIRT.b) { this.award('stunt', 'Lake jump', LAKE_PAY[Math.min(3, this.lakes++)]); UI.msg('You cleared the lake!'); }
  },
  splash(c) {
    c.sunk = 1; this.wreck(c, null, 'lake'); const v = { x: 0, y: 0, z: 0 }; for (let i = 0; i < 90; i++) { const a = Math.random() * TAU, q = Math.random() * 11; this.fx.p(0, c.wpos, { x: c.vel.x * .25 + Math.cos(a) * q, y: 6 + Math.random() * 14, z: c.vel.z * .25 + Math.sin(a) * q }, 1 + Math.random() * .9, 1, 4, [.72, .84, .92], .75, 16, .6); }
    Snd.noise(2400, 200, 1.3, .9); this.shake = 1;
  },

  // ---- pit lane: slower, but it fixes the car and refills everything ----
  pit(c, dt) {
    const inLane = c.me && !c.air && foldS(c.s) < PIT.half && c.d < PIT.wall; if (!c.me) return; if (inLane && !c.inPit) { UI.msg('Pit lane: repairing and reloading'); Snd.play('pick'); } c.inPit = inLane; const slow = c.d < -16.5 && !c.air && TRK.wrap(c.s) > 3000 && foldS(c.s) >= PIT.half && PIT.on(c.s, c.d, 14); if (slow) c.d = damp(c.d, PIT.c(c.s), 1.6, dt); // speed limiter and a guiding hand on the way in
    if ((inLane || slow) && c.v > 62) c.v = Math.max(62, c.v - 45 * dt); if (!inLane) return; c.hp = Math.min(c.hpMax, c.hp + c.hpMax * .085 * dt); c.nitro = Math.min(1, c.nitro + .08 * dt);
    this.pitT = (this.pitT || 0) + dt; if (this.pitT > .5) { this.pitT = 0; for (const a of c.arms) { a.left = Math.min(a.ammo, a.left + Math.max(1, Math.round(a.ammo * .045))); a.told = 0; } UI.ammo(c); this.fx.sparks(c.wpos, c.vel, 6, 5); }
  },

  // ---- special weapons ----
  giveSpecial(id) { const P = this.P; if (P.sp) { this.award('cash', 'Spare crate', 500, false); return; } P.sp = id || SPECIALS[Math.random() * SPECIALS.length | 0].id; Snd.play('go'); UI.msg(`${SPECIALS.find(q => q.id === P.sp).name} ready! Press X`); },
  useSpecial() {
    const P = this.P; if (!P || !P.sp || P.wreck || P.out || this.state !== 'race' || this.paused) return; const id = P.sp, c = P.wpos.clone(); P.sp = null; this.shake = Math.max(this.shake, .6); Snd.play('missile'); UI.msg(SPECIALS.find(q => q.id === id).name + '!', 1);
    if (id === 'jug') P.jug = 8; if (id === 'rocket') P.rkt = 5; if (id === 'slow') { P.slow = 6; Snd.tone(900, 80, 1.1, .3, 'sine'); }
    if (id === 'strike') { const T = this.cars.filter(o => o !== P && !o.wreck).map(o => [this.gap(o, P), o]).filter(q => q[0] > 0).sort((a, b) => a[0] - b[0]).slice(0, 5); T.forEach(([, o], i) => this.strikes.push({ t: .7 + i * .4, o })); if (!T.length) { this.award('cash', 'Nobody ahead. Refund', 1000, false); } }
    if (id === 'shock') { this.fx.boom(c, P.vel, 1.5); this.fx.rings[this.fx.ri].s = 5; Snd.play('boom'); for (const o of this.cars) { if (o === P || o.wreck) continue; const g = Math.abs(this.gap(o, P)); if (g > 75) continue; o.air = 1; o.airT = 0; o.tr = 0; o.vh = 11; o.psi = (Math.random() - .5) * .4; this.hurt(o, g < 40 ? 999 : 60, P, 0, 'blast'); } }
  },
  specials(dt) {
    const P = this.P; for (const k of ['jug', 'rkt', 'slow']) if (P[k] > 0) { P[k] -= dt; if (P[k] <= 0) { P[k] = 0; P.inv = Math.max(P.inv, k === 'slow' ? 0 : 1); } } if (P.wreck) P.jug = P.rkt = 0;
    P.big = damp(P.big || 1, P.jug > 0 ? 1.8 : 1, 6, dt); if (P.big < 1.01 && !P.jug) P.big = 1; P.wid = P.wid0 * P.big; P.len = P.len0 * P.big;
    if (P.rkt > 0) for (let i = 0; i < 3; i++) this.fx.p(1, P.G.localToWorld(new THREE.Vector3((Math.random() - .5) * .8, .6, -P.S.L / 2)), { x: P.vel.x * .55, y: Math.random() * 2, z: P.vel.z * .55 }, .3, 1.6, .3, i ? [4, 1.6, .3] : [1.2, 2.4, 6], .9);
    for (const k of this.strikes) { k.t -= dt; if (k.t <= 0 && !k.done) { k.done = 1; const p = k.o.wpos.clone(); this.fx.beam(p.clone().setY(p.y + 160), p, 0xff5020, 1.1, .35); this.blast(p, k.o.s, k.o.d, P, 130, 6); } } this.strikes = this.strikes.filter(k => !k.done);
  },

  // ---- money truck ----
  spawnTruck() {
    const P = this.P, c = makeCar('ram', 0xffb400, '$'); this.scene.add(c.G); Object.assign(c, this.blankCar(), { truck: 1, npc: 1, name: 'Money truck', spec: CARS.find(q => q.id === 'ram'), st: { hp: 260, top: 66, acc: 1, grip: 1.3 }, skill: 1, s: P.s + 300, d: 0, v: 62, mass: 2.6, spill: 0, bornT: this.time });
    c.hp = c.hpMax = 260; c.wid0 = c.wid; c.len0 = c.len; const m = this.beacon(0x35e070); m.position.y = c.top + 1.4; c.G.add(m); c.mark = m; this.cars.push(c); this.place(c, 0); UI.msg('Money truck ahead! Bust it open'); Snd.play('cash');
  },
  beacon(col) { return new THREE.Mesh(this.bcg || (this.bcg = new THREE.OctahedronGeometry(.5)), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(2.2), fog: false })); },
  blankCar() { return { me: false, lap: 0, psi: 0, wreck: 0, inv: 0, steer: 0, spin: 0, lane: 0, laneT: 2, nitro: 1, arms: [], fireT: 99, thr: 1, brk: 0, roll: 0, pitch: 0, kills: 0, prog: 0, h: 0, vh: 0, tr: 0, wpos: new THREE.Vector3(), vel: new THREE.Vector3(), gun: false }; },
  dropCar(c) { this.scene.remove(c.G); c.mat.userData.u.uNum.value?.dispose(); c.mat.dispose(); },
  killed(c, by, kind) { // money for wrecking someone
    if (c.truck) { this.award('truck', 'Money truck busted', TRUCK_PAY); return; } if (this.crime?.(c)) return; const [n, w] = KILLS[kind] || KILLS.gun, v = w * Math.pow(.6, by.hits?.[c.name] || 0); by.hits = by.hits || {}; by.hits[c.name] = (by.hits[c.name] || 0) + 1; // wrecking the same rival again pays less each time
    this.award('kill', `${n}: ${c.name}`, v);
    if (c.bounty) { c.bounty = 0; c.G.remove(c.mark); c.mark = null; this.award('bounty', 'Bounty collected', BOUNTY); }
  },

  // ---- pickups off the racing line, crates, signs, ramps ----
  buildStunts() {
    const S = this.scene, V = new THREE.Vector3(), M = new THREE.Matrix4(), dbl = makeVMat({ side: THREE.DoubleSide }); dbl.userData.glow.value = 1; this.stuntM = dbl;
    const put = (m, s, d, h) => { TRK.basis(s, d, M); m.quaternion.setFromRotationMatrix(M); m.position.copy(TRK.pos(s, d, h, V)); S.add(m); return m; };
    // dirt road, with a skirt so it meets the grass
    const dirt = canvasTex(256, 256, (c, w, h) => { const R = rng(5); c.fillStyle = '#7d5a38'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { c.fillStyle = `hsla(${26 + R() * 10},${30 + R() * 16}%,${20 + R() * 28}%,.35)`; c.fillRect(R() * w, R() * h, 1 + R() * 4, 1 + R() * 10); } c.fillStyle = 'rgba(40,24,12,.3)'; c.fillRect(56, 0, 34, h); c.fillRect(166, 0, 34, h); }, { repeat: 1 });
    const dm = new THREE.MeshLambertMaterial({ map: dirt, side: THREE.DoubleSide }), road = (s0, s1) => { const p = [], uv = [], ix = [], C = [[-10, -.62, -.3], [-6.8, .03, 0], [0, .05, .5], [6.8, .03, 1], [10, -.62, 1.3]], n = Math.round((s1 - s0) / 5); for (let i = 0; i <= n; i++) { const s = lerp(s0, s1, i / n), d0 = DIRT.d(s); for (const [o, u, t] of C) { TRK.pos(s, d0 + o, 0, V); p.push(V.x, u < 0 ? Math.min(-.62, V.y + u) : V.y + u, V.z); uv.push(t, s / 14); } if (i < n) for (let j = 0; j < 4; j++) { const a = i * 5 + j; ix.push(a, a + 1, a + 5, a + 5, a + 1, a + 6); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, dm); m.receiveShadow = true; S.add(m); };
    if (TRACK === 'oval') { road(DIRT.s0, DIRT.a - 1); road(DIRT.b + 1, DIRT.s3); }
    // ramps with chevrons, and a ring of fire past each one
    this.rings = []; const g = new Geo(), pt = (s, d, h) => { TRK.pos(s, d, 0, V); return [V.x, V.y + h, V.z]; };
    for (const r of RAMPS) {
      const w = r.w / 2, n = r.lake ? 12 : 8, e = r.s + r.len; for (let i = 0; i < n; i++) { const a = r.s + r.len * i / n, b = r.s + r.len * (i + 1) / n, h0 = r.hgt * i / n + .03, h1 = r.hgt * (i + 1) / n + .03, o = i % 2 ? { color: 0xffc400, rough: .5, glow: .35 } : { color: 0x15171b, rough: .6 }; g.quad(pt(a, r.d + w, h0), pt(b, r.d + w, h1), pt(b, r.d - w, h1), pt(a, r.d - w, h0), o); for (const q of [w, -w]) g.quad(pt(a, r.d + q, -.7), pt(b, r.d + q, -.7), pt(b, r.d + q, h1), pt(a, r.d + q, h0), { color: i % 2 ? 0xd8231c : 0xf2f2ee, rough: .5, glow: .15 }); }
      g.quad(pt(e, r.d - w, -.7), pt(e, r.d + w, -.7), pt(e, r.d + w, r.hgt), pt(e, r.d - w, r.hgt), { color: 0x2a2d32, rough: .6 });
      const hs = r.s + r.hoop.x, t = put(new THREE.Mesh(new THREE.TorusGeometry(r.hoop.r + .35, .26, 10, 44), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1, .15), fog: false })), hs, r.d, r.hoop.h); this.rings.push({ m: t, r });
      if (!r.lake && !TRK.cross) for (const q of [-1, 1]) { const a = pt(hs, r.d + q * (r.hoop.r + .4), 0); g.cyl(.09, .13, r.hoop.h + .7, 8, { at: [a[0], a[1] + r.hoop.h / 2, a[2]], color: 0x55595d, metal: .7, rough: .4 }); }
    }
    // glowing guide studs down the pit road
    if (TRACK === 'oval') for (let s = -420; s <= 420; s += 20) for (const d of [-42.2, -56.5]) { const a = pt(s, d, .08); g.box(.5, .1, .5, { at: a, color: 0x20e070, glow: 1.6 }); }
    const mesh = new THREE.Mesh(g.build(), dbl); mesh.castShadow = mesh.receiveShadow = true; S.add(mesh);
    // overhead signs
    const sign = (s, d, w, lines, bg, fg, y = 6.2) => { const t = canvasTex(1024, 256, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 12; c.strokeRect(14, 14, W - 28, H - 28); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 900 128px "Saira Condensed",Arial'; c.fillText(lines[0], W / 2, 92, W - 80); c.font = '800 62px "Saira Condensed",Arial'; c.fillText(lines[1], W / 2, 192, W - 80); }), m = put(new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, color: 0xdddddd })), s, d, y); const q = new Geo(); for (const x of [-w / 2, w / 2]) q.box(.3, y + 1.6, .3, { at: [x, -y / 2 + .6, -.2], color: 0x4a4e54, metal: .6, rough: .4 }); const post = new THREE.Mesh(q.build(), vmat()); post.castShadow = true; m.add(post); };
    if (TRACK === 'eight') { for (const r of RAMPS) sign(r.s - 60, r.d, 6.6, ['RAMP', 'JUMP THE CROSSING'], '#111318', '#ffd21f', 5.6); for (const c of TRK.cross) sign(c - 150, 9, 6, ['CROSSING', 'LOOK BOTH WAYS'], '#b3140c', '#ffffff', 5.4); } else {
    sign(DIRT.s0 + 70, DIRT.d(DIRT.s0 + 70), 15, ['LAKE JUMP', 'NEEDS NITRO'], '#7a1410', '#ffd21f'); sign(TRK.LEN - 560, PIT.c(560), 14, ['PIT LANE', 'REPAIR AND RELOAD'], '#0b5a3c', '#ffffff'); sign(240, -12.6, 6.6, ['RAMP', 'KEEP LEFT'], '#111318', '#ffd21f', 5.6); sign(3580, -12.6, 6.6, ['RAMP', 'KEEP LEFT'], '#111318', '#ffd21f', 5.6); }
    // cash: lines of it wherever driving is harder
    const cg = new Geo(); cg.cyl(.55, .55, .12, 24, { rot: [Math.PI / 2, 0, 0], color: 0xffc21a, rough: .25, metal: .6, glow: .5 }); cg.box(.14, .62, .16, { color: 0x2a8a3a, glow: .6 }); const coin = cg.build(), pm = this.picks[0].m.material, add = (s, d, h = 0) => { const m = new THREE.Mesh(coin, pm); S.add(m); this.picks.push({ k: 'cash', m, s, d, h, t: 0 }); };
    if (TRACK === 'eight') for (let i = 0; i < 8; i++) { for (const r of RAMPS) if (i < 4) add(r.s - 70 + i * 16, r.d); add(TRK.cross[0] + 330 + i * 14, 9.5); add(TRK.cross[1] + 330 + i * 14, -9.5); } else
    for (let i = 0; i < 6; i++) { add(-280 + i * 100 + TRK.LEN * (i < 3), -49 + (i % 2) * 5); add(700 + i * 14, 7.1); add(2980 + i * 14, 7.1); } if (TRACK === 'oval') for (let i = 0; i < 4; i++) { add(225 + i * 16, -12.6); add(3565 + i * 16, -12.6); add(1560 + i * 45, DIRT.d(1560 + i * 45)); add(2330 + i * 45, DIRT.d(2330 + i * 45)); }
    // special-weapon crates turn up at random places
    const kg = new Geo(); kg.rbox(1.1, 1.1, 1.1, .12, { color: 0x8a2be2, rough: .25, glow: .8 }); for (const a of [0, 1.571]) kg.box(1.16, .2, 1.16, { rot: [a, 0, 0], color: 0xffd21f, glow: 1.2 }); kg.add(new THREE.TorusGeometry(1.25, .07, 8, 40), { color: 0xd070ff, glow: 1.8 }); const crate = kg.build(); for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(crate, pm); S.add(m); this.picks.push({ k: 'crate', m, s: 900 + i * 1900, d: 0, h: 0, t: 0 }); }
    this.buildWeather();
  },
  moveCrate(q) { q.s = Math.random() * TRK.LEN; q.d = [-7.5, -3, 3, 7][Math.random() * 4 | 0]; },
  grab(q) {
    const P = this.P; q.m.visible = false; Snd.play(q.k === 'cash' ? 'cash' : 'pick'); q.t = { cash: 40, crate: 28 }[q.k] || 16;
    if (q.k === 'cash') this.award('cash', 'Cash', 100, false); else if (q.k === 'crate') { this.giveSpecial(); this.moveCrate(q); }
    else if (q.k === 'ammo') { P.arms.forEach(a => { a.left = Math.min(a.ammo, a.left + Math.ceil(a.ammo * .4)); a.told = 0; }); UI.msg(P.arms.length ? 'Ammo +40%' : 'Ammo: buy a weapon in the shop'); UI.ammo(P); } else if (q.k === 'repair') { P.hp = Math.min(P.hpMax, P.hp + P.hpMax * .3); UI.msg('Repaired +30%'); } else { P.nitro = Math.min(1, P.nitro + .5); UI.msg('Nitro +50%'); }
  },

  // ---- weather ----
  buildWeather() {
    const N = 1500, p = new Float32Array(N * 6), e = new Float32Array(N * 2); for (let i = 0; i < N; i++) { for (let k = 0; k < 3; k++) p[i * 6 + k] = p[i * 6 + 3 + k] = Math.random(); e[i * 2 + 1] = 1; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('e', new THREE.BufferAttribute(e, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { off: { value: new THREE.Vector3() }, cam: { value: new THREE.Vector3() }, tail: { value: new THREE.Vector3() }, col: { value: new THREE.Vector4() } }, vertexShader: 'attribute float e;uniform vec3 off,cam,tail;varying float a;void main(){vec3 b=vec3(44.,26.,44.);vec3 q=mod(position*b+off-cam,b)-b*.5;a=(1.-e*.8)*smoothstep(1.5,6.,length(q));gl_Position=projectionMatrix*viewMatrix*vec4(cam+q-tail*e,1.);}', fragmentShader: 'uniform vec4 col;varying float a;void main(){gl_FragColor=vec4(col.rgb,col.a*a);}' });
    this.wx = new THREE.LineSegments(g, m); this.wx.frustumCulled = false; this.wx.visible = false; this.wx.renderOrder = 7; this.scene.add(this.wx); this.wv = new THREE.Vector3(); this.lc = new THREE.Vector3();
  },
  setWeather(T) {
    ENV.wet.value = T.wet || 0; ENV.snow.value = T.snow || 0; ENV.amt.value = T.amt || 0; ENV.tint.value.set(T.tint || 0xffffff); this.world.trees.color.set(T.tree || 0xffffff); const w = this.world.water; w.color.set(T.ice ? 0xbfd8e4 : 0x16394a); w.roughness = T.ice ? .35 : .08; w.metalness = T.ice ? 0 : .35;
    if (this.wx) { this.wx.visible = !!T.wx; const W = { rain: [[2, -34, 3], [.75, .82, .92, .42]], snow: [[3, -5, 2], [1, 1, 1, .85]], dust: [[26, -1, 8], [.86, .66, .42, .5]] }[T.wx]; if (W) { this.wv.set(...W[0]); this.wx.material.uniforms.col.value.set(...W[1]); } } if (this.stuntM) this.stuntM.userData.glow.value = 1 + (T.lamps || 0) * .6; this.boltT = 15 + Math.random() * 20; this.flash = 0; this.gust = this.gustTo = 0; this.gustT = 6;
  },
  weatherStep(dt) { // the parts that change the race
    const T = this.T; if (this.state !== 'race') return;
    if (T.wind) { this.gustT -= dt; if (this.gustT < 0) { if (this.gustTo) { this.gustTo = 0; this.gustT = 4 + Math.random() * 5; } else { this.gustTo = (Math.random() < .5 ? -1 : 1) * (2 + Math.random() * 1.8); this.gustT = 1.6 + Math.random(); UI.msg(this.gustTo > 0 ? 'Crosswind! Steer left' : 'Crosswind! Steer right'); Snd.noise(300, 900, 1.6, .4, 'bandpass'); } } this.gust = damp(this.gust, this.gustTo, 2.5, dt); for (const c of this.cars) if (!c.wreck) c.d += this.gust * dt * (c.me ? 1 : .6) / c.mass; }
    if (T.wet) { this.boltT -= dt; if (this.boltT < 0) { this.boltT = 18 + Math.random() * 22; this.flash = 1; const near = this.cars.filter(o => !o.wreck && Math.abs(this.gap(o, this.P)) < 260), o = Math.random() < .16 && near[Math.random() * near.length | 0]; Snd.noise(700, 40, 2.2, o ? 1 : .5);
      if (o) { const p = o.wpos.clone(); let a = p.clone(); for (let i = 1; i < 9; i++) { const b = p.clone().add(new THREE.Vector3((Math.random() - .5) * 9, i * 14, (Math.random() - .5) * 9)); this.fx.beam(a, b, 0xb8d0ff, .3, .3); a = b; } this.fx.sparks(p, o.vel, 30, 14); if (o.me) { o.nitro = 1; UI.msg('Struck by lightning! Nitro supercharged'); this.hurt(o, 12, null, 0); this.shake = .8; } else { this.hurt(o, 55, null, 0); UI.msg(`Lightning hit ${o.name}!`); } } } }
  },
  weatherView(dt) {
    const T = this.T, C = this.camera.position; this.flash = Math.max(0, (this.flash || 0) - dt * 2.6); this.fin.uniforms.ex.value = T.expo * (1 + this.flash * 1.6); if (!this.wx.visible) return; const u = this.wx.material.uniforms, k = this.lc, d = dt || 1 / 60; if (this.P === this.players[0]) u.off.value.addScaledVector(this.wv, dt); const O = u.off.value; O.x %= 44; O.y %= 26; O.z %= 44; k.subVectors(C, k); if (k.length() > 8) k.set(0, 0, 0); u.tail.value.copy(this.wv).addScaledVector(k, -1 / d).multiplyScalar(T.wx === 'rain' ? .02 : .009); u.cam.value.copy(C); k.copy(C);
  },

  // ---- once per simulation step ----
  extraStep(dt) {
    const P = this.P; this.weatherStep(dt); if (this.state !== 'race' || !P) return; this.each(() => { this.chainT = Math.max(0, this.chainT - dt); this.specials(dt); this.passes(); }); this.intenseStep?.(dt);
    if (this.truckLap && P.lap === this.truckLap && !P.out) { this.truckLap = 0; this.spawnTruck(); }
    const gone = this.cars.filter(c => c.gone || (c.truck && (this.time - c.bornT > 50 && Math.abs(this.gap(c, P)) > 60))); if (gone.length) { gone.forEach(c => this.dropCar(c)); this.cars = this.cars.filter(c => !gone.includes(c)); }
    if (TRACK === 'oval') this.each(P => { const at = TRK.wrap(P.s), tip = (k, a, t) => { if (!this.tips[k] && at > a && at < a + 60) { this.tips[k] = 1; UI.msg(t); } }; if (P.lap < 3 && !P.wreck) { tip('r', 60, 'Ramp ahead: keep left, off the banking'); tip('l', 1200, 'Lake jump: dirt road on the left. Save nitro!'); } if (P.hp < P.hpMax * .55) tip('p' + P.lap, 3130, 'Pit lane on the left will repair you'); });
    for (const r of this.rings) if (Math.abs(lapGap(r.r.s + r.r.hoop.x, P.s)) < 260) { const a = Math.random() * TAU, q = r.r.hoop.r + .35, p = r.m.localToWorld(new THREE.Vector3(Math.cos(a) * q, Math.sin(a) * q, 0)); this.fx.p(1, p, { x: 0, y: 2, z: 0 }, .5, 1.3, .3, [3.4, 1.1, .2], .8); }
  },

  // ---- game controllers: written into the same fields the touch buttons use ----
  pads() {
    const L = [...(navigator.getGamepads?.() || [])].filter(Boolean); if (!L.length) return; const i = this.players.indexOf(this.P), g = this.players.length > 1 && L.length === 1 ? (i ? L[0] : null) : L[i]; if (!g) return; const b = n => g.buttons[n]?.pressed || g.buttons[n]?.value > .3, T = this.touch, x = g.axes[0] || 0, was = this.P.padWas || {}, now = { sp: b(1) || b(3), w: b(5) || b(4), st: b(9) };
    T.on = 1; T.steer = b(14) ? -1 : b(15) ? 1 : Math.abs(x) > .15 ? x : 0; T.brk = b(6); T.nitro = b(7); T.fire = b(0); T.rear = b(2); if (now.sp && !was.sp) this.useSpecial(); if (now.w && !was.w && this.P.arms.length) this.setWeapon((this.P.wi + 1) % this.P.arms.length); this.P.padWas = now; if (now.st && !was.st) UI.pause(true);
  },

  // ---- saving a race part-way ----
  snap() {
    if (!this.P || this.P.out || !['race', 'grid'].includes(this.state)) return null; if (this.players.length > 1) return null; /* two-player races are not saved part-way */ const K = ['id', 'me', 'num', 'paint', 'name', 'st', 'skill', 's', 'v', 'lap', 'hp', 'hpMax', 'nitro', 'kills', 'gun', 'fin', 'place', 'bounty', 'wrecks', 'sp', 'jug', 'rkt', 'slow', 'nem', 'heavy', 'hits'];
    return { v: 1, tod: Save.opt.playing || 'day', time: this.time, led: this.led, earned: this.earned, lakes: this.lakes, tips: this.tips, truckLap: this.truckLap, wi: this.P.wi || 0, arms: this.P.arms.map(a => [a.id, a.left]), place: this.rank ? this.rank.indexOf(this.P) : 9, track: TRACK, ...this.snapMore?.(), cars: this.cars.filter(c => !c.npc).map(c => { const o = {}; for (const k of K) if (c[k] !== undefined) o[k] = c[k]; o.d = clamp(c.d, -9, 7); if (c.wreck) o.hp = c.hpMax * .75; return o; }) };
  },
  autosave() { const s = this.snap(); if (s) { Save.race = s; save(); } },
});
