// What is different about driving on the open roads: walls and side roads, ordinary traffic, one enormous jump per road,
// and the secrets that belong to each of them. Loaded last, and only on those roads.
const LANES = { highway: [-8.25, -2.75, 2.75, 8.25], city: [-6.6, 0, 6.6], dirt: [-4, 4], pass: [-3.6, 3.6] }[TRACK], AGAINST = [-19, -24.7, -30.2, -35.2];
// how many vehicles, how far ahead they turn up, and which kinds: [kind, how common, speed]
const FLOW = {
  highway: { own: 8, opp: 6, near: 420, far: 900, kinds: [['car', 6, 30], ['semi', 3, 25], ['tanker', 1.4, 24], ['bus', 1, 27]] },
  city: { own: 5, opp: 0, near: 240, far: 480, kinds: [['cab', 4, 19], ['car', 3, 19], ['double', 1.6, 14]] },
  dirt: { own: 2, opp: 0, near: 300, far: 560, kinds: [['tractor', 2, 14], ['pickup', 2, 24]] },
  pass: { own: 2, opp: 0, near: 260, far: 520, kinds: [['jingle', 3, 17], ['pickup', 1, 22]] },
}[TRACK];
const CIVNAME = { car: 'a car', cab: 'a taxi', pickup: 'a pickup', semi: 'a truck', tanker: 'a fuel tanker', bus: 'a bus', double: 'a bus', tractor: 'a tractor', jingle: 'a truck' }, HEAVY = { semi: 9, tanker: 9, bus: 7, double: 7, tractor: 3, jingle: 5 };
const roadBase = {}; for (const k of ['hunt', 'terrain', 'land', 'place', 'view', 'liftStep', 'dropCar', 'killed', 'raceReady', 'intenseStep', 'spawnCop', 'weaken']) roadBase[k] = Game[k];

Object.assign(Game, {
  // ---- where you can drive ----
  limits(c, lim) {
    const s = TRK.wrap(c.s), hw = TRK.W / 2, e = hw - lim; let inn = -lim, out = lim;
    if (RD.wrong) { const gap = inGap(s), over = c.d < -14; if (c.air || c.onr?.top || c.onr?.kick) { inn = RD.wrong[0] + e; if (over) return [inn, out]; } else if (over || gap) inn = RD.wrong[0] + e; if (over && !gap) out = RD.wrong[1] - e; }
    if (c.d > -14 && inPitZone(s)) { const m = laneC(s), w = LANE.w / 2, [a, b] = LANE.cut, z = pitS(s), D = inDoor(s); if (D) { const x = z > D[1] - 30 ? 1 - (D[1] - z) / 30 : z < D[0] + 12 ? 1 - (z - D[0]) / 12 : 0, l = lim, r = m - w + e; if (x > 0 && c.me && !c.air && c.d > l && c.d < r) { const q = (l + r) / 2; c.d = c.d < q ? lerp(c.d, Math.min(c.d, lerp(q, l, x)), .3) : lerp(c.d, Math.max(c.d, lerp(q, r, x)), .3); } /* the stacks of tyres at the end push you to one side */ out = m + w - e; } else if (z < a || z > b) { out = m + w - e; const x = z < a ? 1 - (a - z) / 30 : 0, l = lim, r = hw + .8 + e; if (x > 0 && c.me && !c.air && c.d > l && c.d < r) c.d = c.d < (l + r) / 2 ? lerp(c.d, Math.min(c.d, lerp((l + r) / 2, l, x)), .3) : lerp(c.d, Math.max(c.d, lerp((l + r) / 2, r, x)), .3); /* and so does the point where the wall in between begins */ } else if (c.d > (hw + m - w) / 2 + .2) { inn = m - w + e; out = m + w - e; } }
    if (inSpur(s) && c.d > -14) out = spurOut(s) - e;
    if (c.me && RD.open) for (const q of [1, -1]) if (openEdge(s, q) && c.d * q > lim - .1) { if (c.d * q > hw + .5) { this.tumble(c, q); return [-99, 99]; } if (q > 0) out = 99; else inn = -99; }
    return [inn, out];
  },
  sideAim(c) { const s = TRK.wrap(c.s), hw = TRK.W / 2; if (c.d < hw - .8) return 0; if (inPitZone(s)) { const h = c.v * .25; const near = !inDoor(s) || Math.abs(laneC(s) - c.d) < LANE.w / 2 + .5; const turn = (laneC(s + h + 1) - laneC(s + h - 1)) / 2; return near && (pitS(s) > LANE.cut[0] || this.onPath(c, turn)) ? clamp(turn + (laneC(s) - c.d) * .02, -.4, .4) : 0; } return inSpur(s) ? clamp((RD.spur.c - c.d) * .012, -.1, .1) : 0; },
  inLane(c) { const s = pitS(TRK.wrap(c.s)); return s > LANE.at[1] && s < LANE.at[2] && c.d > Math.max(TRK.W / 2 + .5, inDoor(s) ? LANE.c - LANE.w / 2 - 1 : 0); },
  pullIn(c) { const s = pitS(TRK.wrap(c.s)), hw = TRK.W / 2; return s > LANE.at[0] && s < LANE.cut[0] && c.d > hw - 3.4 && c.steer > .12; }, // steer right near the side road and it draws you in
  cornerV(c, b) { const g = this.gripAt(c) * .97, far = Math.min(260, c.v * c.v / b / 2 + 12); let v = 1e9; for (let x = 0; x < far; x += 9) { const k = Math.abs(TRK.k(c.s + x)); if (k > 1e-4) v = Math.min(v, Math.sqrt(g / k + 2 * b * x)); } return v; }, // fastest speed that still makes the next corner, braking at b
  behindCar(c) { let v = 1e9; for (const o of this.cars) { if (o === c || o.wreck || o.air || o.opp || (o.me && (c.cop || c.nem)) || Math.abs(o.d - c.d) > (o.wid + c.wid) / 2 - .1) continue; const g = this.gap(o, c) - (o.len + c.len) / 2; if (g > -1 && g < 150) v = Math.min(v, Math.sqrt(o.v * o.v + 24 * Math.max(0, g - 2)) + (g > 5 ? 2 : 0)); } return v; }, // fastest speed that will not run into the car in front
  leapNear(c, d, far, any) { return RAMPS.find(r => { const x = lapGap(r.s, c.s); return (r.leap || (any && r.kick)) && x > -r.len - 4 && x < far && Math.abs(d - r.d) < r.w / 2 + 1.4; }); },
  tight(c) { if (!ROAD || !RD.slide || c.air || c.v < 26) return 0; const k = TRK.k(c.s + c.v * .28), q = TRK.k(c.s); const m = Math.abs(k) > Math.abs(q) ? k : q; return Math.abs(m) > 1 / 150 ? -Math.sign(m) : 0; }, // in, or just before, a tight corner: 1 = right, -1 = left
  slideShow(c, k, dt) {
    if (c.onr?.perch) return; if (c.me && (c.drift || this.tight(c))) { const lim = TRK.W / 2 - c.wid / 2 - .3, q = Math.sign(c.d); if (Math.abs(c.d) > lim - 2.4 && c.psi * q > 0 && !openEdge(c.s, q) && !this.pullIn(c)) c.psi = damp(c.psi, 0, 9, dt); } // near the wall a slide brushes along it instead of slamming in 
    else if (c.me && !c.air && c.v > 20) { const lim = TRK.W / 2 - c.wid / 2 - .3, q = Math.sign(c.d); if (Math.abs(c.d) > lim - 2.6 && c.psi * q > Math.min(.04, 3.4 / c.v) && !openEdge(c.s, q) && !this.pullIn(c) && !(RD.wrong && inGap(c.s)) && !inStreet(TRK.wrap(c.s)) && !(q > 0 && (inSpur(TRK.wrap(c.s)) || inPitZone(c.s) && (inDoor(c.s) || pitS(TRK.wrap(c.s)) < LANE.cut[0]))) && !(TRAILS.length && trailIn(TRK.wrap(c.s), q, 20))) c.psi = damp(c.psi, Math.min(.04, 3.4 / c.v) * q, 16, dt); } // the last bit before a guard rail straightens you out, so you brush it instead of ramming it
    // the look of a powerslide: the car hangs sideways and throws up smoke, stones and sparks
    if (!c.me) { const t = !c.civ && !c.wreck && this.tight(c); c.slide = damp(c.slide || 0, t ? t * clamp(.28 + Math.abs(k) * c.v * .3, .3, .65) : 0, 5, dt); } const w = Math.abs(c.slide || 0); if (w < .2 || c.air || c.v < 20) return; const n = this.near(c); if (n < .5 || Math.random() > (c.me ? .9 : .35)) return;
    const out = -Math.sign(c.slide), p = this.sp0 = this.sp0 || new THREE.Vector3(), q = this.sp1 = this.sp1 || new THREE.Vector3(), rough = RD.dust || RD.wild; TRK.pos(c.s - c.len * .36, c.d + out * (.5 + w * 2.2) + (Math.random() - .5) * 1.3, .25, p); TRK.pos(c.s - c.len * .36, c.d + out * (7 + w * 2.2), .25, q).sub(p); q.multiplyScalar(w * 1.3).addScaledVector(c.vel, .35); const tone = RD.dust && this.T.wet ? [.13, .085, .05] : RD.dust ? [.34, .25, .15] : RD.wild ? [.42, .38, .33] : [.62, .62, .64];
    this.fx.p(0, p, { x: q.x, y: 1.4 + Math.random(), z: q.z }, 1.1, .7, 3.6 + w * 2.4, tone, .34); if (rough && Math.random() < .6) this.fx.p(0, p, { x: q.x * 1.5 + (Math.random() - .5) * 4, y: 3 + Math.random() * 5, z: q.z * 1.5 + (Math.random() - .5) * 4 }, .8, .16, .1, [.2, .17, .14], 1, 18);
    const lim = TRK.W / 2 - c.wid / 2 - .5; if (c.me && c.d * out > lim - .7) { c.brink = (c.brink || 0) + dt; this.fx.sparks(p, c.vel, 3, 7); this.shake = Math.max(this.shake, .3); }
  },
  tooFast(P) { if (P.air || P.onr || P.rkt > 0 || this.inLane(P) || this.leapNear(P, P.d, 280)) return false; return P.v > this.cornerV(P, 17) * (this.keys.gas ? 1 : .93); }, // the car eases off by itself before tight corners; W pushes harder, and a drift (more grip) lets it go faster still
  dodge(c, t) { const hw = TRK.W / 2; if (c.d < -14 || t < -14) return t; const r = c.haul ? null : this.leapNear(c, clamp(t, -hw, hw), 130, 1); if (r) t = r.d + (r.d < 0 ? 1 : -1) * (r.w / 2 + c.wid / 2 + .8);
    if (!c.civ && !c.haul) { // go round slow traffic early, on whichever side has room
      let b = null, bg = 1e9; for (const o of this.cars) if (o.civ && !o.opp && !o.wreck) { const g = this.gap(o, c); if (g > -o.len / 2 - 3 && g < 26 + Math.max(0, c.v - o.v) * 2.8 && g < bg && Math.min(Math.abs(o.d - t), Math.abs(o.d - c.d)) < (o.wid + c.wid) / 2 + .5) { b = o; bg = g; } }
      if (b) { const w = (b.wid + c.wid) / 2 + 1, m = hw - c.wid / 2 - .6; let q = c.d < b.d ? -1 : 1; if (Math.abs(b.d + q * w) > m) q = -q; t = b.d + q * w; if (this.cars.some(o => o !== c && o !== b && !o.wreck && Math.abs(this.gap(o, c)) < 7 && (o.d - c.d) * Math.sign(t - c.d) > 0 && Math.abs(o.d - c.d) < 3.2)) t = c.d; }
    }
    return clamp(t, c.wid / 2 + .6 - hw, hw - c.wid / 2 - .6); },
  hunt(c, P, t) { // the police follow you onto the wrong side of the highway, but only through a gap. Viper Kane does not dare.
    const q = roadBase.hunt.call(this, c, P, t); if (!RD.wrong) return q; const over = P.d < -14, gap = inGap(c.s); if (c.d < -14) return over || !gap ? clamp(over && this.stars ? P.d : c.d, -36.5, -17.5) : t; return over ? (c.cop && gap && this.stars && Math.abs(this.gap(P, c)) < 200 ? P.d : clamp(t, -10, 10)) : q;
  },

  // ---- ordinary traffic ----
  rig(kind) { // trucks, buses and tractors: one mesh each, nose at +z like the cars
    this.rigGeo = this.rigGeo || {}; const L = { semi: 15.5, tanker: 15.5, bus: 12, double: 10.5, tractor: 4.6, jingle: 8 }[kind], W = kind === 'tractor' ? 2.1 : 2.55, H = { semi: 4, tanker: 3.6, bus: 3.4, double: 4.3, tractor: 2.7, jingle: 3.8 }[kind], F = L / 2;
    if (!this.rigGeo[kind]) {
      const g = new Geo(), K = { color: 0x0c0c0d, rough: .85 }, GL = { color: 0x101a24, rough: .08, metal: .4 }, wheel = (z, r = .52, w = .5) => { for (const s of [1, -1]) { g.cyl(r, r, w, 18, { at: [s * (W / 2 - w / 2), r, z], rot: [0, 0, 1.571], ...K }); g.cyl(r * .5, r * .5, w + .03, 12, { at: [s * (W / 2 - w / 2), r, z], rot: [0, 0, 1.571], color: 0xb8bcc0, metal: .8, rough: .3 }); } }, lights = (y, x = 1) => { for (const s of [1, -1]) { g.box(.32, .2, .06, { at: [s * x, y, F + .01], color: 0xfff4d8, glow: 1.6 }); g.box(.3, .2, .06, { at: [s * x, y, -F - .01], color: 0xff1a10, glow: 1.6 }); } };
      if (kind === 'semi' || kind === 'tanker') {
        const C = { color: kind === 'semi' ? 0xb0231c : 0x1c4a8a, rough: .35, metal: .2 }; g.rbox(2.45, 2.5, 2, .16, { at: [0, 1.95, F - 2.6], ...C }); g.rbox(2.2, 1.15, 1.7, .16, { at: [0, 1.25, F - .9], ...C }); g.box(2.1, .85, .08, { at: [0, 2.45, F - 1.58], ...GL }); for (const s of [1, -1]) { g.box(.06, .75, .9, { at: [s * 1.23, 2.45, F - 2.3], ...GL }); g.cyl(.08, .08, 2.6, 10, { at: [s * 1.2, 2.5, F - 3.75], color: 0xc8ccd0, metal: 1, rough: .2 }); } g.box(1.4, .7, .06, { at: [0, 1.25, F], color: 0xc8ccd0, metal: .9, rough: .25 });
        if (kind === 'semi') { g.rbox(2.55, 2.85, 11, .06, { at: [0, 2.55, F - 9.9], color: 0xeceae4, rough: .5 }); for (const s of [1, -1]) g.box(.02, 1, 7, { at: [s * 1.285, 2.7, F - 9.9], color: 0xffb21a, rough: .5 }); g.box(2.3, 2.5, .04, { at: [0, 2.5, F - 15.42], color: 0xb8bcc0, metal: .4 }); }
        else { g.cyl(1.22, 1.22, 10.6, 26, { at: [0, 2.35, F - 9.9], rot: [1.571, 0, 0], color: 0xd4d9dd, metal: .9, rough: .18 }); for (const z of [-4.2, 0, 4.2]) g.cyl(1.25, 1.25, .16, 26, { at: [0, 2.35, F - 9.9 + z], rot: [1.571, 0, 0], color: 0xd8231c, glow: .3 }); g.box(1.6, .12, 9, { at: [0, 3.6, F - 9.9], color: 0x55595d }); g.box(1.3, .6, .05, { at: [0, 2.2, F - 15.26], color: 0xff7a10, glow: .6 }); }
        g.box(.9, .35, 13, { at: [0, .9, F - 8.4], color: 0x1b1d20 }); for (const z of [F - 1.2, F - 3.6, F - 4.8, F - 13, F - 14.2]) wheel(z); lights(.95, .85);
      }
      if (kind === 'bus' || kind === 'double') { const two = kind === 'double', C = { color: two ? 0xc8141c : 0x2a6ab0, rough: .35 }; g.rbox(W, H - .45, L, .2, { at: [0, .45 + (H - .45) / 2, 0], ...C }); for (const y of two ? [1.75, 3.35] : [2.35]) { for (const s of [1, -1]) g.box(.05, .85, L - 1.4, { at: [s * W / 2, y, 0], ...GL }); g.box(W - .3, .9, .06, { at: [0, y, F], ...GL }); g.box(W - .6, .7, .06, { at: [0, y, -F], ...GL }); } g.box(W + .02, .16, L - .3, { at: [0, two ? 2.6 : 1.55, 0], color: two ? 0xf2efe6 : 0xffc21a }); g.box(1.5, .3, .05, { at: [0, two ? 2.58 : 3.12, F + .02], color: 0xffb020, glow: 1.3 }); g.box(W - .3, .08, L - .4, { at: [0, H, 0], color: 0xe8e6e0 }); wheel(F - 2.2); wheel(-F + 2.4); lights(.8); }
      if (kind === 'tractor') { const C = { color: 0x2a7a2a, rough: .45 }; g.rbox(.9, .85, 2.2, .1, { at: [0, 1.25, 1], ...C }); g.box(.7, .5, .06, { at: [0, 1.2, 2.12], color: 0x1b1d20 }); g.box(1.3, .1, 1.5, { at: [0, 2.65, -.75], ...C }); for (const x of [-.58, .58]) for (const z of [-1.4, -.1]) g.box(.08, 1.4, .08, { at: [x, 1.95, z], color: 0x1b1d20 }); g.rbox(.7, .7, .5, .08, { at: [0, 1.4, -1], color: 0xf2c21a }); g.cyl(.05, .05, 1, 8, { at: [.25, 2.1, 1.3], color: 0x333333 }); wheel(-.95, .85, .5); wheel(1.55, .48, .32); g.cyl(.16, .16, .2, 10, { at: [0, 2.82, -.75], color: 0xff8a10, glow: 2 }); g.box(.7, .5, .06, { at: [0, 1.1, -1.7], color: 0xff5a10, glow: .9 }); }
      if (kind === 'jingle') { const cs = [0xd8231c, 0xf2c21a, 0x1a8a4a, 0x2a6ad8, 0xe86a1a, 0xc03a9a]; g.rbox(2.45, 2.2, 2, .12, { at: [0, 1.7, F - 1.1], color: 0xe8641a, rough: .4 }); g.box(2.1, .8, .06, { at: [0, 2.2, F - .08], ...GL }); g.box(2.5, 1, 1.4, { at: [0, 3.3, F - .9], rot: [-.25, 0, 0], color: 0xf2c21a }); g.box(2.55, 2.5, 5.4, { at: [0, 2.25, F - 4.9], color: 0x1a7a8a, rough: .5 }); for (const s of [1, -1]) for (let i = 0; i < 6; i++) { g.box(.05, 1.1, .74, { at: [s * 1.28, 2.75, F - 2.65 - i * .9], color: cs[i], rough: .4 }); g.box(.06, .5, .6, { at: [s * 1.28, 1.6, F - 2.65 - i * .9], color: cs[(i + 3) % 6], glow: .3 }); } for (let i = 0; i < 6; i++) g.box(.38, 2, .05, { at: [-1.02 + i * .41, 2.3, -F + .38], color: cs[i], glow: .2 }); for (let i = 0; i < 9; i++) g.cyl(.04, .06, .3, 6, { at: [-1.1 + i * .275, .55, F], color: 0xe8c860, metal: 1, rough: .2 }); wheel(F - 1.3); wheel(-F + 1.6); lights(1, .95); }
      this.rigGeo[kind] = g.build();
    }
    const G = new THREE.Group(), body = new THREE.Group(), m = new THREE.Mesh(this.rigGeo[kind], this.stuntM); m.castShadow = m.receiveShadow = true; body.add(m); const b = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.35, L * 1.12), _blob); b.rotation.x = -Math.PI / 2; b.position.y = .025; b.renderOrder = 1; const chassis = new THREE.Group(); chassis.add(body); G.add(chassis, b); const q = { value: 0 };
    return { id: kind, G, chassis, body, wheels: [], mat: { color: new THREE.Color(1, 1, 1), userData: { u: { uDmg: q, uBrake: q, uHead: q, uNum: { value: null } } }, dispose() { } }, S: { L, r: .5, block: 1 }, len: L, wid: W, top: H };
  },
  civ(kind, s, d, v, opp) { // take one that has already driven past, or build a new one
    this.pool = this.pool || {}; const P = this.pool[kind] = this.pool[kind] || []; let q = P.pop();
    if (!q) { if (HEAVY[kind]) q = this.rig(kind); else { q = makeCar({ car: pick(['maxima', 'maxima', 'jeep']), cab: 'maxima', pickup: 'ram' }[kind], kind === 'cab' ? 0xffb800 : pick([0xb8bcc0, 0x2a4a7a, 0x7a2a2a, 0xe8e6e0, 0x3a5a3a, 0x1c1e22]), null); if (kind === 'cab') { const b = new THREE.Mesh(this.txg || (this.txg = new THREE.BoxGeometry(.75, .22, .3)), this.txm || (this.txm = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.8, .5) }))); b.position.set(0, q.top + .09, 0); q.body.add(b); } } }
    const c = { ...q, ...this.blankCar(), core: q, civ: 1, npc: 1, kind, opp: opp ? 1 : 0, name: CIVNAME[kind], spec: CARS[0], st: { hp: HEAVY[kind] ? 130 : 40, top: 40, acc: 1, grip: 1.2 }, skill: 1, s, d, lane: d, pace: v, v: opp ? -v : v, psi: opp ? Math.PI : 0, mass: HEAVY[kind] || .35, wid0: q.wid, len0: q.len, seen: null }; c.hp = c.hpMax = c.st.hp; this.scene.add(c.G); this.cars.push(c); this.place(c, 0); return c;
  },
  dropCar(c) { if (!c.civ) return roadBase.dropCar.call(this, c); this.scene.remove(c.G); c.body.rotation.set(0, 0, 0); c.body.position.set(0, 0, 0); c.chassis.rotation.set(0, 0, 0); c.chassis.position.set(0, 0, 0); this.pool[c.kind].push(c.core); },
  addTraffic(P, opp) {
    const F = FLOW, K = F.kinds; let r = Math.random() * K.reduce((a, q) => a + q[1], 0), k = K[0]; for (const q of K) { r -= q[1]; if (r < 0) { k = q; break; } } const s = P.s + F.near + Math.random() * (F.far - F.near), L = opp ? AGAINST : LANES, d = L[Math.random() * L.length | 0]; if (TRK.long && s > TRK.LEN + (opp ? POST - 60 : -150)) return;
    let beside = 0; for (const o of this.cars) { const g = Math.abs(lapGap(o.s, s)); if (o.civ) { if (!!o.opp !== !!opp) continue; if (g < 55 && Math.abs(o.d - d) < 2) return; if (g < 32) beside++; } else if (g < 75 || (o.haul && g < 160)) return; } if (beside >= Math.max(1, L.length - 2)) return; // there is always a way through
    if (!opp && this.leapNear({ s }, d, 160)) return; this.civ(k[0], s, d, k[2] * (.92 + Math.random() * .16), opp);
  },
  streetStep(dt, on) { // side streets: when you come near, cars drive across. The lights turn red just before they do
    this.lights = this.lights || RD.streets.map(s => ({ s, t: Math.random() * 3, red: 0 })); const hw = TRK.W / 2;
    this.lights.forEach((x, i) => {
      const near = on.some(p => { const g = lapGap(x.s, p.s); return g > 30 && g < 430; }); x.t -= dt; if (near && x.t < 0) { x.t = 6 + Math.random() * 5; const n = 2 + (Math.random() * 2 | 0); for (let k = 0, a = Math.random() < .5 ? 1 : -1; k < n; k++) { const w = Math.random() < .6 ? a : -a, v = 16 + Math.random() * 5, c = this.civ(Math.random() < .14 ? 'double' : Math.random() < .5 ? 'cab' : 'car', x.s - w * 3.3, -w * (hw + 84 + k * 15), v, 1); c.across = w; c.v = 0; c.psi = w * Math.PI / 2; [c.len, c.wid] = [c.wid0, c.len0]; this.place(c, 0); } }
      let red = 0; for (const c of this.cars) if (c.across && !c.wreck && Math.abs(lapGap(c.s, x.s)) < 8 && c.d * c.across > -hw - 34 && c.d * c.across < hw + 3) red = 1; if (red && !x.red && on.some(p => Math.abs(lapGap(x.s, p.s)) < 220)) { Snd.tone(392, 392, .22, .16, 'square'); Snd.tone(494, 494, .22, .14, 'square'); } x.red = red;
      const M = ROADSIDE.signals?.[i]; if (M) { M[0].color.setRGB(...(red ? [5, .25, .15] : [.12, .02, .02])); M[1].color.setRGB(...(red ? [.02, .1, .04] : [.3, 4, 1])); }
    });
  },
  crossing(c, dt) { // one of the cars on a side street
    let v = c.pace; for (const o of this.cars) if (o !== c && o.across === c.across && !o.wreck && Math.abs(lapGap(o.s, c.s)) < 3) { const g = (o.d - c.d) * c.across - (o.len0 + c.len0) / 2; if (g > -3 && g < 9) v = Math.min(v, o.pace * .8); } c.pace0 = damp(c.pace0 ?? c.pace, v, 2, dt); c.d += c.across * c.pace0 * dt; c.v = 0; c.spin += 30 * dt; c.psi = c.across * Math.PI / 2; c.h = c.ax = c.yaw = c.slip = 0; if (c.d * c.across > TRK.W / 2 + 130) c.gone = 1;
  },
  sideHit(m, o, ol, ow, sd, p) { // you, or somebody else, meets a car that is driving across
    if (ow < .45) { m.d -= sd * (ow + .15); this.fx.sparks(p, m.vel, 12, 9); if (m.me) { this.hurt(m, 10, null, 1); this.jolt(m, .5); Snd.play('scrape'); } return; }
    const big = HEAVY[o.kind], by = m.cop && this.stars ? this.offender : null, v = m.v; if (m.me) { this.hurt(m, v * (big ? 1.1 : .5), null, 1, 'head'); this.jolt(m, 1.2); if (!m.wreck) { m.v *= big ? .35 : .55; m.inv = Math.max(m.inv, .8); } } else { this.hurt(m, m.cop ? 9999 : v * .8, by, 0, 'head'); if (!m.wreck) { m.v *= .6; m.inv = Math.max(m.inv, .8); } }
    this.fx.boom(p, { x: m.vel.x * .3, y: 0, z: m.vel.z * .3 }, .7); this.fx.sparks(p, m.vel, 30, 12); Snd.play('crash', this.near(m)); if (big) this.wreck(o, null, 'ram'); else { this.wreck(o, null, 'ram'); o.s = m.s + 6; o.v = o.wv = Math.min(70, v * .95); o.d += Math.sign(o.d - m.d || 1) * 1.5; } /* knocked down the road, clear of the camera */
  },
  trafficStep(dt) {
    this.trT = (this.trT || 0) - dt; const on = this.players.filter(p => !p.out); if (!on.length) return; if (RD.streets) this.streetStep(dt, on);
    for (const c of this.cars) if (c.civ && !c.wreck && (on.every(p => { const g = this.gap(c, p); return g < -130 || g > FLOW.far + 250; }) || (TRK.long && (c.s < 20 - PRE || c.s > TRK.LEN + POST - 60)))) c.gone = 1;
    if (this.trT < 0) { this.trT = .3; const P = on[Math.random() * on.length | 0]; for (const opp of [0, 1]) { const most = opp ? FLOW.opp : FLOW.own, n = this.cars.filter(c => c.civ && !!c.opp === !!opp && !c.gone && this.gap(c, P) > -20 && this.gap(c, P) < FLOW.far + 100).length; if (n < most) this.addTraffic(P, opp); } }
    on.forEach((P, i) => { const key = 'g' + i; for (const o of this.cars) { if (!o.civ || o.wreck) continue; const g = this.gap(o, P), was = o[key]; o[key] = g; if (P.wreck || P.lift) continue;
      if (o.opp && was > 0 && g <= 0 && g > -12 && P.h < 1.5 && (P.d < -14 || o.across) && Math.abs(o.d - P.d) - (o.wid + P.wid) / 2 < 1.5) this.as(P, () => { this.award('pass', 'Near miss', 500); Snd.noise(900, 200, .35, .5, 'bandpass'); P.miss = (P.miss || []).filter(t => this.time - t < 6); P.miss.push(this.time); if (P.miss.length >= 3) this.secret('needle'); });
      if (P.air && P.vh < 0 && o.top > 2.4 && Math.abs(g) < o.len / 2 + 1 && Math.abs(o.d - P.d) < o.wid / 2 + .9 && P.h < o.top + .3 && P.h > o.top - 1.8) this.as(P, () => { P.h = o.top; P.vh = 13; P.tr = 0; this.shake = .4; Snd.play('crash', .5); this.fx.sparks(P.wpos.clone().setY(P.wpos.y + P.h), P.vel, 12, 8); this.award('stunt', 'Bounced off a roof', 1500); this.secret('stones'); }); } });
  },
  cruise(c, dt) { // how traffic drives: steady speed, one lane, no surprises
    if (c.across) return this.crossing(c, dt);
    if (c.air) { c.vh -= GRAV * dt; c.h += c.vh * dt; if (c.h <= 0) { c.h = c.vh = c.air = 0; } } const w = c.opp ? -1 : 1; let v = c.pace, t = c.opp ? c.lane : this.dodge(c, c.lane); if (!c.opp) v = Math.min(v, this.cornerV(c, 6) * .85); for (const x of RD.streets && this.lights || []) if (x.red) { const g = lapGap(x.s - 12, c.s) - c.len / 2; if (g > -3 && g < 45) v = Math.min(v, Math.max(0, g * .55 - .5)); } // ordinary drivers stop at a red light
    for (const o of this.cars) { if (o === c || o.wreck || o.air || !!o.opp !== !!c.opp) continue; const g = this.gap(o, c) * w - (o.len + c.len) / 2; if (g > 0 && g < 22 && Math.abs(o.d - c.d) < 2.2) v = Math.min(v, Math.max(0, Math.abs(o.v) - 1 + (g - 8) * .4)); if (o.me && o.id === 'interceptor' && g > -150 && g < 0 && !c.opp) { t = this.dodge(c, c.lane < o.d ? -99 : 99); v *= .7; } }
    const T = this.hauler; if (T && !c.opp && this.gap(c, T) > -60 && this.gap(c, T) < 260 && c.lane > -1) t = c.lane > 5 ? -8.25 : -2.75; c.brk = v < c.v * w - 2 ? 1 : 0; c.v = damp(c.v, v * w, 1.1, dt); const was = c.d; c.d = damp(c.d, t, .8, dt); c.psi = (c.opp ? Math.PI : 0) + clamp((c.d - was) / dt / Math.max(8, Math.abs(c.v)), -.12, .12) * w; c.s += c.v * dt / (1 + TRK.k(c.s) * c.d * .92); c.ax = c.yaw = c.slip = 0;
    if (!c.air) { c.h = 0; for (const r of RAMPS) if (r.jump && Math.abs(c.d - r.d) < r.w / 2 + .5) { const x = lapGap(c.s, r.s), b = r.back || 6; if (x > 0 && x < r.len + b) c.h = x < r.len ? rampH(r, x, c.d) : rampH(r, r.len, c.d) * (1 - (x - r.len) / b); } }
  },
  makeWay(me, o) { // traffic you keep pushing pulls over
    o.pushed = this.time - (o.pushAt || 0) < .5 ? (o.pushed || 0) + this.time - o.pushAt : 0; o.pushAt = this.time; if (o.pushed > .8) { o.pushed = 0; const q = o.d > me.d + .2 || (Math.abs(o.d - me.d) <= .2 && o.d < 0) ? 1 : -1; o.lane = clamp(o.d + q * 4, RD.wrong && o.opp ? -36 : 2 - TRK.W / 2, TRK.W / 2 - 2); }
  },
  bump(a, b, g, dd, ol, ow) { // a and b touch, and at least one of them is traffic
    if (a.civ && b.civ) { if (a.opp === b.opp) { const s = Math.sign(g) || 1; a.s -= s * ol / 2; b.s += s * ol / 2; } return; }
    const o = a.civ ? a : b, m = o === a ? b : a, sd = Math.sign(o === b ? dd : -dd) || 1, ahead = this.gap(o, m) > 0; if (m.haul) { o.d += sd * ow; return; } const p = m.wpos.clone().lerp(o.wpos, m.me ? .3 : .5); p.y += .7;
    if (o.across) return this.sideHit(m, o, ol, ow, sd, p);
    if (o.opp) {
      if (ow < .4) { m.d -= sd * (ow + .1); m.psi = -sd * .03; this.fx.sparks(p, m.vel, 12, 9); if (m.me) { this.hurt(m, 14, null, 1); this.jolt(m, .5); Snd.play('scrape'); } return; }
      const by = m.cop && this.stars ? this.offender : null; if (m.me) { this.hurt(m, 430, null, 1, 'head'); this.jolt(m, 1.2); if (!m.wreck) { m.v *= .4; m.inv = Math.max(m.inv, 1); } } else this.hurt(m, 9999, by, 0, 'head'); this.fx.boom(p, { x: 0, y: 0, z: 0 }, 1); Snd.play('boom', this.near(m)); if (!o.wreck) this.wreck(o, null, 'ram'); /* also a bus or a truck: one crash, one bang, and then the way is clear */ return;
    }
    if (m.me && ahead && ow >= ol) this.makeWay(m, o); if (ow < ol) { m.d -= sd * ow * (o.mass > 1 ? 1 : .6); o.d += sd * ow * (o.mass > 1 ? 0 : .4); m.psi *= .5; if (Math.random() < .3) this.fx.sparks(p, m.vel, 3, 5); if (m.me && Math.random() < .2) { Snd.play('scrape'); this.jolt(m, .15); } return; }
    if (!ahead) { o.s -= ol; return; } m.s -= ol; const rv = m.v - o.v; if (rv <= 0) return; const big = o.mass > 1; if (!big && rv > 38) { m.v -= 12; this.hurt(o, 9999, m.me ? m : null, 0, 'ram'); if (m.me) this.hurt(m, Math.min(10, m.hp - 1), null, 1); } else { m.v = o.v + (big ? -1 : 3); o.v += rv * (big ? .06 : .45); if (m.me) this.hurt(m, Math.min(rv * .4, m.hp - 1), null, 1); }
    this.fx.sparks(p, m.vel, 8 + rv * .4, 8); if (m.me) { this.jolt(m, Math.min(.9, rv * .03)); Snd.play('crash', Math.min(1, rv / 25)); }
  },
  killed(c, by, kind) {
    if (!c.civ) return roadBase.killed.call(this, c, by, kind); this.crime(c); if (c.kind !== 'tanker') return;
    const L = this.cars.filter(o => o !== by && !o.civ && !o.wreck && !o.haul && Math.abs(this.gap(o, c)) < 45); this.flash = .8; for (let i = 0; i < 3; i++) this.fx.boom(TRK.pos(c.s + (i - 1) * 7, c.d, 2, new THREE.Vector3()), c.vel, 1.6); this.fx.rings[this.fx.ri].s = 6; Snd.play('boom'); this.blast(c.wpos.clone(), c.s, c.d, by, 260, 45); if (L.length) this.secret('tanker');
  },
  spawnCop(s, d, park) { // a roadblock clears the ordinary traffic; a chase car starts on your side of the divider
    if (park) for (const c of this.cars) if (c.civ && !c.opp && Math.abs(lapGap(c.s, s)) < 110) c.gone = 1; const P = this.offender; if (!park && P.d < -14) d = clamp(P.d + (d > 0 ? 4 : -4), -35, -19); const w = TRK.W / 2 - 1.6; if (park) { if (P.d < -14) d -= 27; else d *= Math.min(1, w / 6.6); } return roadBase.spawnCop.call(this, s, d, park);
  },

  // ---- the big jumps ----
  terrain(c, dt) { const r = c.onr; roadBase.terrain.call(this, c, dt); if (r?.leap && c.me && c.air && c.from === r && !c.airT && !c.wreck && lapGap(c.s, r.s) > r.len - 5) this.leap(c, r); },
  leap(c, r) {
    const miss = c.v < r.leap.need, p = leapPath(r, miss), path = p.at, off = TRK.pos(c.s, c.d + (c.sk || 0), c.h, new THREE.Vector3()).sub(path(0)); p.at = (k, out) => { const w = 1 - smooth(0, .3, k); return path(k, out).addScaledVector(off, w); }; /* the flight starts where the car leaves the jump, also beside its middle */ c.lift = { r, p, miss, base: TRK.long ? 0 : Math.floor(c.s / TRK.LEN) * TRK.LEN, k: 0, tr: 0, v: miss ? Math.max(32, c.v * .8) : Math.max(c.v, 52), at: p.at(0), dir: new THREE.Vector3() }; c.air = 0; c.from = null; c.h = 3; c.vh = 0; c.drift = 0; c.psi = 0; this.shake = .5; Snd.play('nitro'); if (!miss) { Snd.noise(300, 1500, 1.6, .6, 'bandpass'); this.big(r.leap.name + '!'); }
  },
  liftStep(c, dt, inp) {
    const L = c.lift; if (!L.at) return roadBase.liftStep.call(this, c, dt); L.t = (L.t || 0) + dt;
    if (L.fall) { L.vy -= 22 * dt; L.at.addScaledVector(L.go, dt); L.at.y += L.vy * dt; L.tr += dt * 3.2 * L.fall; c.v = damp(c.v, 0, .6, dt); if (L.t < 1.7) return; c.lift = null; c.h = c.vh = 0; c.d = 0; c.psi = 0; c.v = 22; c.inv = 2.6; c.wrecks++; c.hp = Math.max(c.hpMax * .25, c.hp - c.hpMax * .25); this.camPos = null; this.cd = null; return; }
    const p = L.p, k0 = L.k; L.k = Math.min(1, L.k + L.v * dt / (p.D * 1.1)); p.at(Math.min(1, L.k + .01), L.dir).sub(p.at(Math.max(0, L.k - .01), this.lv = this.lv || new THREE.Vector3())).normalize(); p.at(L.k, L.at); c.s = L.base + lerp(p.s0, p.s1, L.k); c.d = lerp(L.r.d, p.d1, L.k); c.v = L.v; c.steer = damp(c.steer, inp?.steer || 0, 8, dt); c.psi = c.ax = c.yaw = c.slip = 0; if (!L.miss) c.nitro = Math.min(1, c.nitro + dt * .1);
    if (inp?.roll) L.tr += inp.steer * 5.4 * dt; else L.tr = damp(L.tr, Math.round(L.tr / TAU) * TAU + c.steer * .2, 5, dt); if (L.k < 1 || k0 >= 1) return;
    c.lift = null; c.h = c.vh = 0; c.s = L.base + p.s1; c.d = p.d1; const q = L.r.leap, rolls = Math.abs(Math.round(L.tr / TAU)), off = Math.abs(L.tr - Math.round(L.tr / TAU) * TAU); this.shake = 1; Snd.play('crash', .7); this.fx.sparks(L.at, c.vel, 26, 10); for (let i = 0; i < 14; i++) this.fx.smoke(L.at, { x: c.vel.x * .4 + (Math.random() - .5) * 9, y: 0, z: c.vel.z * .4 + (Math.random() - .5) * 9 }, 1.4, .5, .35);
    if (L.miss) { UI.msg(q.short, 1); if (q.lose.die) this.hurt(c, 9999, null, 1); else { c.v *= .5; this.hurt(c, Math.min(35, c.hp - 1), null, 1); } return; }
    c.v = Math.min(c.v, this.cornerV(c, 10)); c.inv = .8; if (off > 1.1) { UI.msg('Bad landing!'); c.v *= .78; if (Math.abs(L.tr) > 2.7) this.hurt(c, 24, null, 1); return; }
    const n = this.leaps = (this.leaps || 0) + 1, again = this.leapt.has(q); this.leapt.add(q); /* the big jumps are a second way to earn a speedway legend */ if (TRACK === 'city' ? n >= 3 : this.leapt.size > 1) { const f = { highway: 'water', pass: 'blimp', city: 'roof' }[TRACK]; if (f) this.feat(f); } const known = Save.leapt = Save.leapt || {}, id = TRACK + q.name; this.award('stunt', q.name, q.pay * (again ? .25 : known[id] ? .4 : 1)); known[id] = 1; /* the first time ever pays best */ if (rolls) this.award('stunt', rolls > 1 ? `${rolls} barrel rolls` : 'Barrel roll', 800 * trick(rolls)); if (n === 1) this.giveSpecial(); if (FEATS.some(f => f.id === q.id)) this.feat(q.id); else if (q.id) this.secret(q.id, 1);
  },
  tumble(c, q) { // over an edge with no guard stones
    if (c.lift || c.air) return; const h = TRK.head(c.s), go = new THREE.Vector3(Math.cos(h), 0, -Math.sin(h)).multiplyScalar(c.v * .7).add(new THREE.Vector3(Math.sin(h), 0, Math.cos(h)).multiplyScalar(q * 9)); c.lift = { fall: q, at: TRK.pos(c.s, c.d, 0, new THREE.Vector3()), go, vy: 2, tr: 0, dir: go.clone().normalize() }; c.h = 3; c.drift = 0; this.chainT = 0; UI.msg('Over the edge!', 1); Snd.noise(900, 120, 1.6, .7);
  },
  place(c, dt) {
    const L = c.lift, was = L?.at && (this.pw = this.pw || new THREE.Vector3()).copy(c.wpos); roadBase.place.call(this, c, dt); if (!L?.at) return; const G = c.G; G.position.copy(L.at); G.up.set(0, 1, 0); G.lookAt(this.v[3].copy(L.at).add(L.dir)); G.translateY(.7); G.rotateZ(L.tr); G.translateY(-.7); if (dt > 0) { c.vel.copy(L.at).sub(was).divideScalar(dt); if (c.vel.length() > 200) c.vel.set(0, 0, 0); } c.wpos.copy(L.at);
  },
  view(dt) { // in a big jump the camera follows the car through the air instead of along the road
    roadBase.view.call(this, dt); 
    const L = this.P.lift; if (!L?.at || L.free || this.P.out) return; const C = this.camera, k = 1 /* gliding in and out: see roofs.js */, m = this.peek() ? -1 : 1, a = this.v[0].copy(L.at).addScaledVector(L.dir, -9.5 * m), b = this.v[1].copy(L.at).addScaledVector(L.dir, 9 * m); a.y += 3.4; b.y += .4; if (L.fall) { a.copy(TRK.pos(this.P.s, 0, 3.2)); b.copy(L.at); } C.position.lerp(a, k); const q = C.quaternion.clone(); C.up.set(0, 1, 0); C.lookAt(b); C.quaternion.slerpQuaternions(q, C.quaternion.clone(), k);
  },
  land(c) { const r = c.from, n = Math.abs(Math.round(c.tr / TAU)), hp = c.hp; roadBase.land.call(this, c); if (c.me && TRACK === 'dirt' && r?.jump && n && c.hp === hp) { const b = c.bun = c.bun?.lap === c.lap ? c.bun : { lap: c.lap, L: new Set() }; b.L.add(r); if (b.L.size > 1) this.secret('bunny'); } },

  // ---- things that break ----
  propMesh(k, w) {
    const g = new Geo(); if (k === 'gate') { for (const [y, n] of [[.45, 6], [-.15, 6]]) for (let i = 0; i < n; i++) g.box(w / n, .34, .08, { at: [(i + .5) * w / n - w / 2, y, 0], color: i % 2 ? 0xf4f4f0 : 0xff4a10, glow: .35 }); for (const x of [-w * .4, w * .4]) { g.box(.12, 1.5, .12, { at: [x, 0, 0], color: 0xd8d8d4 }); g.box(.14, .1, 1, { at: [x, -.7, 0], color: 0xd8d8d4 }); g.cyl(.14, .14, .16, 12, { at: [x, .84, 0], color: 0xffb020, glow: 2.6 }); } const m = new THREE.Mesh(g.build(), this.stuntM), s = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), new THREE.MeshBasicMaterial({ color: 0xdddddd, side: THREE.DoubleSide, map: canvasTex(512, 128, (c, W, H) => { c.fillStyle = '#ff7a10'; c.fillRect(0, 0, W, H); c.strokeStyle = '#111'; c.lineWidth = 8; c.strokeRect(8, 8, W - 16, H - 16); c.fillStyle = '#111'; c.font = '900 84px "Saira Condensed",Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ROAD CLOSED', W / 2, H / 2 + 5, W - 40); }) })); s.position.set(0, 1.35, .06); m.add(s); return m; }
    if (k === 'hay') { for (const [x, y] of [[-.6, -.42], [.62, -.42], [0, .42]]) { g.rbox(1.15, .8, 1.6, .06, { at: [x, y, 0], color: 0xd0a848, rough: .95 }); for (const z of [-.4, .4]) g.box(1.17, .82, .05, { at: [x, y, z], color: 0x8a6a2a, rough: .9 }); } return new THREE.Mesh(g.build(), this.stuntM); }
    if (k === 'hydrant') { const C = { color: 0xd8231c, rough: .4, glow: .15 }; g.cyl(.2, .24, .8, 14, { at: [0, -.1, 0], ...C }); g.add(new THREE.SphereGeometry(.22, 14, 8), { at: [0, .32, 0], ...C }); g.cyl(.1, .1, .62, 10, { at: [0, .05, 0], rot: [0, 0, 1.571], color: 0xf2c21a }); return new THREE.Mesh(g.build(), this.stuntM); }
    if (k === 'rock') { const e = new THREE.IcosahedronGeometry(1.35, 1), p = e.attributes.position; for (let i = 0; i < p.count; i++) { const q = 1 + .16 * Math.sin(p.getX(i) * 5 + p.getZ(i) * 3); p.setXYZ(i, p.getX(i) * q, p.getY(i) * q * .85, p.getZ(i) * q); } e.computeVertexNormals(); return new THREE.Mesh(e, new THREE.MeshStandardMaterial({ color: 0x8a8178, roughness: .95, flatShading: true })); } return null;
  },
  weaken(q, by, c) { const was = q.t > 0; roadBase.weaken.call(this, q, by, c); if (!was && q.t > 0) this.as(c, () => this.broken(q, c)); },
  broken(q, c) {
    if (q.k === 'hay') { this.hay++; if (this.hay === 3) { this.secret('hay'); this.giveSpecial(); } } if (q.k === 'hydrant') this.jets.push({ s: q.s, d: q.d - 2.2, lap: c.lap });
    if (q.k === 'vault') { this.robbed = 1; if (this.stars) this.secret('inside'); this.offender = c; this.calm = 0; this.heat = Math.max(this.heat + 2, 4); this.copT = 1; setTimeout(() => { if (this.state === 'race' && this.stars) UI.msg('The alarm is ringing. Win with the police on your tail!', 1); }, 2100); }
  },
  roadSigns(sign) {
    const hw = TRK.W / 2, r = RD.ramps[0], pit = [['PIT STOP', 'GOOD AS NEW'], '#0b5a3c', '#ffffff']; for (const o of RD.twin ? [0, RD.twin] : [0]) sign(LANE.at[0] + o - 60, hw - 3.2, 6.6, pit[0], pit[1], pit[2], 5.6); const L = { highway: ['ROAD CLOSED', 'BRIDGE OUT'], city: ['SHORT CUT', '170 MPH'], dirt: ['BARN JUMP', '145 MPH'], pass: ['CLIFF', '155 MPH OR ELSE'] }[TRACK]; for (const r of RD.ramps) if (r.leap) sign(r.s - (RD.spur ? 95 : 55), r.d, 5.8, L, '#111318', '#ffd21f', 5.4);
    if (TRACK === 'city') sign(330, -12.8, 5.2, ['WELCOME TO NICE CITY', 'PLEASE BE NICE'], '#0b5a3c', '#ffffff', 4.2, 1);
    if (RD.wrong) { sign(400, -5.5, 12, ['NO U-TURNS', 'WE MEAN IT'], '#0b5a3c', '#ffffff', 6.6); for (const o of [0, RD.twin]) sign(LANE.at[0] + o - 260, 4, 14, ['REST STOP', 'NEXT RIGHT'], '#0b5a3c', '#ffffff', 6.8); }
  },
  roadCombo(id, P, at, near) { // what these places do to a special
    const road = at === 'road' || at === 'line'; if (id === 'shock' && RD.wrong && P.d < -14) { for (const o of this.cars) if (o.opp && !o.wreck && Math.abs(this.gap(o, P)) < 450) { o.air = 1; o.vh = 14 + Math.random() * 8; o.lane = o.d = clamp(o.d, -36, -18); o.pace = 12; } this.secret('parting'); }
    if (id === 'shock' && TRACK === 'pass' && road) { this.cars.filter(o => !o.me && !o.civ && !o.wreck && !o.haul && this.gap(o, P) > 0 && this.gap(o, P) < 420).forEach((o, i) => this.slides.push({ t: .7 + i * .35, o, by: P })); Snd.noise(120, 40, 3.4, 1.3); this.shake = 1.1; this.secret('landslide'); }
    if (id === 'twister' && TRACK === 'dirt' && road) { const q = this.fields[this.fields.length - 1]; if (q?.k === 'twister') q.t += 5; this.secret('raiser'); }
    if (id === 'wings' && TRACK === 'pass') { const s = TRK.wrap(P.s); if (s < 2500) this.secret('glide'); }
  },

  // ---- once per race and once per step ----
  raceReady(old) { roadBase.raceReady.call(this, old); this.lights = null; this.jets = []; this.slides = []; this.hay = this.robbed = this.leaps = 0; this.tipped = {}; this.leapt = new Set((old?.leapt || []).map(i => RAMPS[i]?.leap)); this.leaps = old?.leaps || 0; this.trT = 0; for (const c of this.players) { c.lift = c.hook = null; c.miss = []; } for (const [k] of FLOW.kinds) if (HEAVY[k]) { const p = (this.pool = this.pool || {})[k] = this.pool[k] || []; if (!p.length) p.push(this.rig(k)); } },
  intenseStep(dt) {
    roadBase.intenseStep.call(this, dt); this.trafficStep(dt);
    for (const q of this.slides) { q.t -= dt; if (q.t > 0 || q.done) continue; q.done = 1; const p = q.o.wpos.clone(); for (let i = 0; i < 3; i++) this.fx.smoke(p, { x: q.o.vel.x * .5, y: 3, z: q.o.vel.z * .5 }, 3, .4, .6, 1.6); this.fx.boom(p.clone().setY(p.y + 1), q.o.vel, .8); this.hurt(q.o, 9999, q.by, 0, 'rock'); } this.slides = this.slides.filter(q => !q.done);
    for (const r of RAMPS) if (r.spout && this.players.some(p => Math.abs(lapGap(p.s, r.spout[0])) < 220)) for (let i = 0; i < 2; i++) this.fx.p(0, TRK.pos(r.spout[0] + Math.random() * 5, r.spout[1] + (Math.random() - .5) * r.w, .6, this.sp0 = this.sp0 || new THREE.Vector3()), { x: (Math.random() - .5) * 2, y: 3 + Math.random() * 5, z: (Math.random() - .5) * 2 }, .9, .3, 1.5, [.78, .88, .96], .45, 14, .3); // the burst water main
    for (const j of this.jets) { if (j.ice) continue; if (this.players.some(p => Math.abs(lapGap(p.s, j.s)) < 260)) { const p = TRK.pos(j.s, j.d, .2, new THREE.Vector3()); for (let i = 0; i < 4; i++) this.fx.p(0, p, { x: (Math.random() - .5) * 3, y: 15 + Math.random() * 6, z: (Math.random() - .5) * 3 }, 1.3, .7, 3.2, [.78, .88, .96], .6, 15, .3); }
      for (const c of this.cars) if (!c.air && !c.wreck && !c.lift && !c.haul && !(c.me && c.lap <= j.lap) && Math.abs(lapGap(c.s, j.s)) < 3 && Math.abs(c.d - j.d) < 2.4) { c.air = 1; c.airT = 0; c.tr = 0; c.onr = null; c.vh = c.me ? 17 : 9; c.from = null; if (c.me) this.as(c, () => { Snd.noise(2600, 500, 1, .8); this.award('stunt', 'Geyser', 1200); this.secret('geyser'); }); } }
    this.each(P => {
      const s = TRK.wrap(P.s), hw = TRK.W / 2; if (P.wreck || P.out) { P.wrongT = P.wrongM = 0; return; }
      if (RD.wrong) {
        if (P.d < -14) { P.wrongT = (P.wrongT || 0) + dt; P.wrongM = (P.wrongM || 0) + P.v * dt; if (P.wrongT > 10) this.secret('salmon', 1); if (P.wrongM > 1609) this.feat('grain'); } else P.wrongT = P.wrongM = 0;
        const x = lapGap(P.s, RD.camera); if (P.camX < 0 && x >= 0 && x < 9 && P.d > -14 && P.v > 40) { this.flash = .9; if (P.v > 98.3) this.secret('cheese'); else UI.msg(`Snap! ${Math.round(P.v * 2.237)} mph`); } P.camX = x;
      }
      if (RD.top) { P.topT = P.v < 2 && s > RD.top[0] && s < RD.top[1] ? (P.topT || 0) + dt : 0; if (P.topT > 3) { P.topT = -1e3; this.flash = 1; this.secret('summit'); } P.edgeT = !P.air && !P.lift && [1, -1].some(q => openEdge(s, q) && P.d * q > hw - 1.5) ? (P.edgeT || 0) + dt : 0; if (P.edgeT > 1.5) { P.edgeT = -1e3; this.secret('edge'); } }
      if (RD.dust) { P.mudT = P.drift && this.T.wet ? (P.mudT || 0) + dt : 0; if (P.mudT > 3) { P.mudT = -1e3; this.secret('mud'); } }
      const tip = (k, at, len, t) => { const x = lapGap(P.s, at); if (!this.tipped[k] && x > 0 && x < len) { this.tipped[k] = 1; UI.msg(t); } }, r = RD.ramps[0], L = r.leap; if (RD.slide && Save.races < 10 && !this.tipped.dr && !P.drift && !P.lift && !P.way && P.v > 45 && Math.abs(TRK.k(P.s + P.v * 1.3)) > 1 / 150) { this.tipped.dr = 1; UI.msg(this.touch.on ? 'Tight corner! Hold the brake to drift' : `Tight corner! Hold ${this.slowKey()} to drift`); } if (P.lap < 2 && !(Save.secrets[L.id] || Save.feats[L.id])) tip('j', r.s - 330, 60, { highway: 'That closed road on the right looks fast', city: 'Unfinished car park on the left. How fast can you hit it?', dirt: 'That hay stack on the right goes all the way up', pass: 'That snow is piled up right at the edge of the cliff...' }[TRACK]); if (P.hp < P.hpMax * .55) for (const o of RD.twin ? [0, RD.twin] : [0]) tip('p' + P.lap + o, LANE.at[0] + o - 260, 80, 'Pit stop ahead on the right');
    });
  },
});
