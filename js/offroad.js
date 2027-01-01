// Little side trips that always lead back to the race: tracks beside the open roads, a barn to drive through,
// and on the speedway the service ramp, the edges of the grandstand roof and the circus behind it. Loaded last.
const offBase = {}; for (const k of ['view', 'groundY', 'fly', 'bounds', 'terrain', 'place', 'grab', 'buildStunts', 'raceReady', 'wreck', 'extraStep', 'roadAim', 'onRoad', ...(ROAD ? ['limits'] : [])]) offBase[k] = Game[k];
// the service ramp: from a gap in the outside wall in turn 4 up to the grandstand roof
const RISE = TRACK !== 'oval' ? null : { s0: 3036, s1: 3452, w: 4.6, d: s => lerp(13.2, ROOF.d, smooth(3232, 3442, s)), y: s => lerp(TRK.pos(3210, 9.9).y, ROOF.y, smooth(3210, 3450, s)) };
// how much of the ramp you are on: at its foot the banked road comes up to the ramp, so the car first climbs the bank and then levels out
const onRise = (c, dt = 0) => { const at = TRK.wrap(c.s), to = at > 3238 ? 1 : smooth(8.9, 10.9, c.d), k = c.riseK ?? 1; return c.riseK = k + clamp(to - k, -5 * dt, 5 * dt); };
const TENT = { d: 77, y: 9 };
if (!ROAD) Object.assign(window, { TRAILS: [], TRAILY: () => 0 }); // the speedway and the figure-8 have no such ground (roads.js is not loaded there)
const besideC = c => ROAD && TRAILS.length ? trailIn(TRK.wrap(c.s), Math.sign(c.d)) : null;

Object.assign(Game, {
  // ---- side tracks on the open roads ----
  limits(c, lim) {
    const L = offBase.limits.call(this, c, lim), t = c.me && besideC(c); if (!t || Math.abs(c.d) < TRK.W / 2 - 3) return L; const s = TRK.wrap(c.s), e = TRK.W / 2 - lim, q = t.q; let far = q * (trailOut(t, s) - e), near = null;
    if (t.barn && s > t.barn - 1 && s < t.barn + BARN.len && c.h < BARN.h - 1.2) { const m = trailC(t, s), x = c.d - m, w = BARN.w; if (Math.abs(x) < w + 1) return [m - w + e + .4, m + w - e - .4]; if (x * q > 0) near = m + q * (w + e + .4); else far = m - q * (w + e + .4); } // barn walls are solid
    if (q > 0) { L[1] = far; if (near != null) L[0] = near; } else { L[0] = far; if (near != null) L[1] = near; } return L;
  },
  onRoad(s, d) { if (!ROAD || Math.abs(d) < TRK.W / 2 + .5 || !TRAILS.length) return offBase.onRoad.call(this, s, d); const t = trailIn(TRK.wrap(s), Math.sign(d)); return !t || Math.abs(d - trailC(t, s)) < t.w + 1.5; },
  roadAim(c) { // on a side track the car straightens up along the track
    const t = Math.abs(c.d) > TRK.W / 2 - .8 && besideC(c); if (!t) return offBase.roadAim.call(this, c); const s = TRK.wrap(c.s), m = trailC(t, s), x = m - c.d, h = c.v * .25, f = s > t.b - 110; if (Math.abs(x) > 9 && !f) return 0; return clamp((trailC(t, s + h + 1) - trailC(t, s + h - 1)) / 2 + (f || Math.abs(x) < 6 ? x * .02 : 0), -.4, .4);
  },

  // their ground (see TRAILY in roads.js): the camera rides over it evenly, not over every clod; what lies there to be picked up is shown on top of it
  groundY(s, d) { let y = offBase.groundY.call(this, s, d); if (this.trailCam && !this.onWay && TRAILS.length) for (let k = -2; k <= 2; k++) y += TRAILY(s + k * 4, d) / 5; return y; },
  view(dt) { this.trailCam = 1; try { return offBase.view.call(this, dt); } finally { this.trailCam = 0; } },
  pickLift(q) { return TRAILY(q.s, q.d); },
  trailRide(c, dt) { // it slides towards the low side, shakes and throws up dust
    const slope = (TRAILY(c.s, c.d + .8) - TRAILY(c.s, c.d - .8)) / 1.6, v = Math.abs(c.v), t = besideC(c); if (c.air || c.h > .1 || v < 1) return;
    const to = c.d - clamp(slope, -.3, .3) * Math.min(v, 42) * .14 * dt; if (to * t.q < trailOut(t, TRK.wrap(c.s)) - c.wid / 2 - .4) c.d = to;
    if (v > 12 && Math.random() < dt * (6 + Math.abs(slope) * 30)) this.fx.smoke(c.wpos.clone().setY(c.wpos.y + TRAILY(c.s, c.d) + .2), { x: c.vel.x * .25 + (Math.random() - .5) * 3, y: 1 + Math.random() * 2, z: c.vel.z * .25 + (Math.random() - .5) * 3 }, .8, .35, .3);
    if (c.me && v > 20 && Math.abs(c.d) > TRK.W / 2 + 1 && Math.random() < dt * 4) this.jolt(c, Math.min(.09, v * .0018));
  },

  // ---- the speedway: over the wall, up the ramp, off the roof ----
  bounds(c) {
    if (c.tent) return; const q = Math.sign(c.d), sd = ROAD && c.me && !c.wreck && Math.abs(c.d) > TRK.W / 2 - 1 && trailIn(TRK.wrap(c.s), q, 50);
    if (sd) { const lim = TRK.W / 2 - c.wid / 2 + .42, [a, b] = this.limits(c, lim), to = clamp(c.d, a, b); if (c.h < 1.3) this.hold(c, a, b); if (to !== c.d) { c.d = Math.abs(to - c.d) > 1 ? lerp(c.d, to, .3) : to; const s = TRK.wrap(c.s); c.psi = lerp(c.psi, clamp((trailOut(sd, s + 4) - trailOut(sd, s - 4)) / 8, -.4, .4) * q, .25); c.v *= .9985; if (!c.air && c.v > 15 && Math.random() < .25) { Snd.play('scrape'); this.fx.sparks(TRK.pos(c.s, c.d + Math.sign(to) * .9, .5, new THREE.Vector3()), c.vel, 2, 4); } } return; } // the fences out here only guide you: no crash, no damage
    if (RISE && c.me && !c.air && !c.roof && !c.wreck && c.steer > .35 && c.d > 2) { const at = TRK.wrap(c.s); if (at > 3040 && at < 3230) c.d += 7 * c.steer / 60; } // the gap in the wall draws you in
    if (RISE && c.me && !c.homing && !c.wreck && !this.auto) {
      const at = TRK.wrap(c.s), lim = TRK.W / 2 - c.wid / 2 + .42; if (!c.air && at > 3052 && at < 3238 && c.d > lim - .05 && c.d < lim + 1.5 && c.steer <= .35) { c.d = Math.max(Math.min(c.d, lim), c.d - 8 / 60); c.psi = Math.min(c.psi, 0); return; } /* no wall here, just the lip of the ramp */
      if (!c.air && at > 3052 && at < 3238 && c.d > lim - .8 && c.steer > .35) { c.roof = 1; c.roofUp = c.edge = c.roofT = c.h = c.riseK = 0; c.drift = c.slide = 0; c.onr = null; if (!this.tips.up) { this.tips.up = 1; UI.msg('Up to the grandstand roof!', 1); } return; }
      if (c.air && c.d > lim && foldS(c.s) < 560) { const y = c.h + TRK.pos(c.s, c.d, 0, this.gv).y; if (y > ROOF.y - 1 || (c.vh > 0 && y > 9 && y + c.vh * c.vh / 40 > ROOF.y + 1)) return; if (y > 6) { if (c.d < lim + 14 && foldS(c.s) > 440 && TRK.wrap(c.s) > 2000) { c.d = damp(c.d, lim, 10, 1 / 60); return; } /* turned a little early: you wait beside the track until the stand is there */ c.homing = 1; return; } } /* high enough to reach the roof: go on. Too low: back to the track */
    }
    return offBase.bounds.call(this, c);
  },
  roofing(c, dt, inp) {
    const a0 = TRK.wrap(c.s), was = a0 > RISE.s0 && a0 < ROOF.s0, m0 = was ? RISE.d(a0) : ROOF.d; let x = c.d - m0; const x0 = x; c.v = inp.brk ? Math.max(0, c.v - (inp.bite || 22) * dt) : damp(c.v, inp.nitro ? 112 : was ? 88 : 96, 1.2, dt); c.s += c.v * dt / (1 + TRK.k(c.s) * c.d * .92); c.steer = damp(c.steer, inp.steer, 9, dt); x += c.steer * 9 * dt;
    const at = TRK.wrap(c.s), up = at > RISE.s0 && at < ROOF.s0, m = up ? RISE.d(at) : ROOF.d, w = up ? RISE.w - c.wid / 2 : 9.2, side = Math.sign(x), out = Math.abs(x) >= w && inp.steer * side > .4; if (up && x > w) x = Math.max(w, Math.min(x, damp(x0, w, 7, dt))); /* the high kerb on the outside of the ramp is solid */ else if (Math.abs(x) > w && !(side < 0 && at < 3236 && inp.steer < -.4)) x = damp(x, w * side, 7, dt); c.d = m + x;
    /* a low kerb runs along the edge: brushing it does nothing, leaning on it takes you over */ c.edge = out ? (c.edge || 0) + dt : 0; if (out && Math.random() < .5) this.fx.sparks(c.wpos.clone().setY(c.wpos.y + c.h + .2), c.vel, 2, 5); if (c.edge > .35 && (side < 0 ? !up || at > 3262 : !up && (at > 3460 || at < 470))) return this.offRoof(c, side);
    if (at < 3236 && side < 0 && inp.steer < -.4 && c.d < 9.2) { c.roof = c.h = c.edge = 0; c.riseK = 1; c.psi = Math.min(c.psi, -.05); return; } /* changed your mind: back onto the track */
    c.psi = damp(c.psi, c.steer * .06 + (up ? Math.atan((RISE.d(at + 2) - RISE.d(at - 2)) / 4) : 0), 12, dt); c.ax = c.yaw = c.slip = 0; c.brk = inp.brk; c.roofUp = Math.max(0, (c.roofUp || 0) - 9 * dt); const y = TRK.pos(c.s, c.d, 0, this.gv = this.gv || new THREE.Vector3()).y; if (up) onRise(c, dt); else c.riseK = 1; c.h = (up ? lerp(y, RISE.y(at), c.riseK) : ROOF.y) + c.roofUp - y;
    if (up) { c.roofT = 0; return; } c.roofT += dt; if (c.roofT > .7) { c.roofT = 0; if (c.v > 60) this.award('stunt', 'Roof run', 400, false); }
    if (at > ROOF.s1 && at < 2000) { c.roof = 0; c.air = 1; c.airT = 0; c.vh = 7; c.homing = 1; c.drop = 1; c.stomps = 0; this.award('stunt', 'Grandstand roof', c.roofed ? 2500 : 12000); c.roofed = 1; this.feat('roof'); UI.msg('Aim for a car!', 1); Snd.play('nitro'); }
  },
  offRoof(c, side) { c.roof = c.edge = 0; c.air = 1; c.airT = 0; c.tr = 0; c.from = null; c.stomps = 0; if (side < 0) { c.vh = 3; c.homing = 1; UI.msg('Off the roof! Aim for a car', 1); } else { c.vh = -4; c.tent = 1; UI.msg('Over the back!', 1); } Snd.play('nitro'); },
  fly(c, dt, inp) {
    offBase.fly.call(this, c, dt, inp); if (RISE && c.me && !c.homing && !c.tent && c.steer > .3 && c.d > 3 && foldS(c.s) < 560 && c.h > 30) c.d += c.steer * 13 * dt; /* high over the front stretch you can glide across to the roof */ if (!c.tent) return; c.tr = 0; if (c.tent === 1) { c.d = damp(c.d, TENT.d, 2.6, dt); c.v = damp(c.v, 48, 3, dt); } else { c.d = damp(c.d, TENT.d - 4, 1, dt); c.v = damp(c.v, 88, 2.5, dt); }
  },
  terrain(c, dt) {
    const flew = RISE && c.me && c.air && !c.wreck, v = this.gv = this.gv || new THREE.Vector3(), y0 = flew ? c.h + TRK.pos(c.s, c.d, 0, v).y : 0; offBase.terrain.call(this, c, dt); if (!flew || c.wreck) return; if (!c.air) { c.tent = 0; return; } const y = c.h + TRK.pos(c.s, c.d, 0, v).y, at = TRK.wrap(c.s);
    if (c.tent === 1 && y < TENT.y) { c.tent = 2; c.vh = 45; c.h += TENT.y - y; this.shake = .6; Snd.tone(110, 420, .5, .4, 'sine'); for (let i = 0; i < 20; i++) this.fx.p(0, c.wpos.clone().setY(c.wpos.y + c.h), { x: c.vel.x * .5 + (Math.random() - .5) * 16, y: 4 + Math.random() * 10, z: c.vel.z * .5 + (Math.random() - .5) * 16 }, 1, .3, .3, i % 2 ? [.9, .2, .15] : [1, .85, .3], 1, 12); this.award('stunt', 'Bounced off the big top', 1500); this.secret('bigtop'); return; }
    if (c.tent === 2 && y > ROOF.y + 7) { c.tent = 0; c.homing = 1; return; } if (c.tent || c.homing || c.meteor || c.space) return;
    if (c.vh < 0 && y <= ROOF.y && y0 >= ROOF.y - .5 && Math.abs(c.d - ROOF.d) < 10.5 && (at > ROOF.s0 || at < ROOF.s1 - 20)) { c.air = 0; c.vh = c.tr = c.edge = c.roofT = c.roofUp = 0; c.from = null; c.roof = 1; this.shake = .5; Snd.play('crash', .5); this.award('stunt', 'Rooftop landing', 3000); }
  },
  place(c, dt) {
    offBase.place.call(this, c, dt); if (TRAILS.length && !c.way && !c.lift && !c.roof && !c.pad) { // it stands on that ground and leans with it
      const y = TRAILY(c.s, c.d), gd = (TRAILY(c.s, c.d + .8) - TRAILY(c.s, c.d - .8)) / 1.6, gs = (TRAILY(c.s + 1.4, c.d) - TRAILY(c.s - 1.4, c.d)) / 2.8; if (y || gd || gs) { TRK.basis(c.s, c.d, this.M); const A = this.tA = this.tA || new THREE.Vector3(), k = smooth(3, .5, c.h || 0); c.G.position.y += y; c.G.rotateOnWorldAxis(A.setFromMatrixColumn(this.M, 2).normalize(), Math.atan(gd) * k); c.G.rotateOnWorldAxis(A.setFromMatrixColumn(this.M, 0).normalize(), Math.atan(gs) * k); } }
    if (!RISE || !c.roof) return; const at = TRK.wrap(c.s); if (at < RISE.s0 || at > ROOF.s0) return; const x = c.d - RISE.d(at), P = (s, o) => { const p = TRK.pos(s, RISE.d(s) + o, 0, new THREE.Vector3()); p.y = RISE.y(s); return p; }, a = P(at - 1.5, x), b = P(at + 1.5, x); const k = onRise(c), y = TRK.pos(c.s, c.d, 0, this.gv = this.gv || new THREE.Vector3()).y, Q = (this.gq = this.gq || new THREE.Quaternion()).copy(c.G.quaternion); c.G.position.copy(a).add(b).multiplyScalar(.5); c.G.position.y = lerp(y, c.G.position.y, k); c.G.up.set(0, 1, 0); c.G.lookAt(c.G.position.clone().add(b).sub(a)); c.G.rotateY(-(c.steer || 0) * .06); if (k < 1) c.G.quaternion.slerp(Q, 1 - k);
  },
  wreck(c, by, kind) { c.tent = c.edge = 0; return offBase.wreck.call(this, c, by, kind); },
  raceReady(old) { offBase.raceReady.call(this, old); for (const c of this.players) { c.tent = c.edge = c.roofed = c.cropped = c.barned = 0; }
    // now and then the weather turns during the race: clouds, a first bolt, and then it is a thunderstorm
    this.rate = 1; this.shot = 0; this.front = !old && !this.play && Save.races > 1 && (this.T === TIMES.day || this.T === TIMES.sunset) && Math.random() < .17 ? { at: TRK.END * (.35 + Math.random() * .2), t: 0 } : null; if (this.front) { const now = Save.opt.playing; this.setTime('storm'); this.setTime(now); } /* paint that sky now, not in the middle of a corner */ },
  turnWeather(dt) {
    const F = this.front, P = this.players[0]; if (!F || P.s < F.at) return; if (!F.t) { UI.msg('Dark clouds ahead...', 1); Snd.noise(300, 40, 2.6, .5); } F.t += dt; if (F.t < 8) { this.dark = Math.max(this.dark || 0, F.t / 8 * .7); return; }
    this.front = null; this.dark = 0; Save.opt.playing = 'storm'; this.setTime('storm'); this.flash = 1; this.boltT = 2.5; Snd.noise(700, 40, 2.4, 1); this.each(() => UI.msg('Here comes the storm! Slippery, but it pays more', 1));
  },
  photo() { // neck and neck at the line: the last moment plays in slow motion
    const P = this.P, to = TRK.END - P.s; if (this.players.length > 1 || this.shot === 2) return; if (this.shot) { if (P.fin || P.wreck || performance.now() - this.shotAt > 3500) { this.rate = 1; this.shot = 2; if (P.fin) { const o = this.cars.filter(c => c !== P && !c.npc).sort((a, b) => Math.abs(this.gap(a, P)) - Math.abs(this.gap(b, P)))[0]; setTimeout(() => UI.msg(`Photo finish! ${(Math.abs(this.gap(o, P)) / Math.max(P.v, 20)).toFixed(2)} seconds`, 1), 300); } } return; }
    if (to > 0 && to < 32 && P.v > 35 && !P.wreck && !P.air && this.cars.some(o => o !== P && !o.npc && !o.wreck && !o.fin && Math.abs(this.gap(o, P)) < 7)) { this.shot = 1; this.shotAt = performance.now(); this.rate = .28; Snd.noise(900, 90, 1.6, .5, 'lowpass'); }
  },

  // ---- what there is to find ----
  buildStunts() {
    offBase.buildStunts.call(this); const S = this.scene, kg = new Geo(); kg.rbox(1.1, 1.1, 1.1, .12, { color: 0x8a2be2, rough: .25, glow: .8 }); for (const a of [0, 1.571]) kg.box(1.16, .2, 1.16, { rot: [a, 0, 0], color: 0xffd21f, glow: 1.2 }); const geo = kg.build(), gift = (s, d, h = 0) => { const m = new THREE.Mesh(geo, this.picks[0].m.material); S.add(m); this.picks.push({ k: 'gift', m, s, d, h, t: 0 }); };
    if (ROAD) for (const t of TRAILS) { const s = lerp(t.a, t.b, t.gift); gift(s, trailC(t, s)); } if (RISE) { gift(2790, -58); this.buildRise(S); }
  },
  buildRise(S) { // the ramp on its pillars, kerbs along the roof, a row of circus tents behind the stands
    const g = new Geo(), V = new THREE.Vector3(), at = (s, o, u) => { const p = TRK.pos(s, RISE.d(s) + o, 0, V); return [p.x, RISE.y(s) + u, p.z]; }, W = RISE.w + .3, st = { color: 0x8d9298, rough: .7, metal: .2 };
    const N = 92; for (let i = 0; i < N; i++) { const a = lerp(RISE.s0 + 8, RISE.s1, i / N), b = lerp(RISE.s0 + 8, RISE.s1, (i + 1) / N), I = s => a < 3240 ? Math.max(-W, 9.6 - RISE.d(s)) : -W; g.quad(at(a, W, 0), at(b, W, 0), at(b, I(b), 0), at(a, I(a), 0), i % 2 ? { color: 0x6e747a, rough: .8 } : { color: 0x7a8087, rough: .8 }); g.quad(at(a, W, -.6), at(b, W, -.6), at(b, -W, -.6), at(a, -W, -.6), st); for (const o of [W, -W]) { if (o < 0 && a < 3243) continue; const c = i % 2 ? { color: 0xd8231c, rough: .5 } : { color: 0xf2f2ee, rough: .5 }; g.quad(at(a, o, -.6), at(b, o, -.6), at(b, o, o > 0 ? .8 : .22), at(a, o, o > 0 ? .8 : .22), c); } }
    for (let s = 3222; s < RISE.s1; s += 18) for (const o of [-3.4, 3.4]) { const p = at(s, o, -.6), h = p[1] + 1; g.cyl(.35, .45, h, 8, { at: [p[0], p[1] - h / 2, p[2]], ...st }); } // pillars
    for (const s of [3060, 3085, 3110, 3135, 3160, 3184, 3208]) { const p = TRK.pos(s, 9.6, 1.6).clone(), m = new THREE.Matrix4().makeRotationY(TRK.head(s)).setPosition(p.x, p.y + 1.6, p.z); g.box(.12, .2, 1.6, { m: m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, 1)), color: 0x20e070, glow: 1.4 }); }
    for (let s = -548; s < ROOF.s1; s += 14) for (const o of [-10.2, 10.2]) { const p = TRK.pos(s + 7, ROOF.d + o, 0, V); g.box(13.9, .24, .3, { m: new THREE.Matrix4().makeRotationY(TRK.head(s + 7)).setPosition(p.x, ROOF.y - .02, p.z), color: 0xe2e2de, rough: .6 }); }
    for (let s = -520, i = 0; s < 660; s += 30, i++) { const p = TRK.pos(s, TENT.d, 0, V).clone(), C = [[0xc8281e, 0xf4efe2], [0x1d56b8, 0xf4efe2], [0xd89a18, 0xf4efe2]][i % 3], n = 16, R = 13.5, h0 = 3.4, q = (a, r, y) => [p.x + Math.cos(a) * r, p.y + y, p.z + Math.sin(a) * r]; for (let k = 0; k < n; k++) { const a = k * TAU / n, b = (k + 1) * TAU / n, o = { color: C[k % 2], rough: .85 }; g.quad(q(b, R, 0), q(a, R, 0), q(a, R, h0), q(b, R, h0), o); g.quad(q(b, R, h0), q(a, R, h0), q(a, R * .42, 6.2), q(b, R * .42, 6.2), o); g.quad(q(b, R * .42, 6.2), q(a, R * .42, 6.2), q(a, .1, TENT.y + .6), q(b, .1, TENT.y + .6), o); } g.cyl(.08, .08, 3, 5, { at: [p.x, p.y + TENT.y + 1.8, p.z], color: 0xeeeeee }); g.box(1.5, .8, .06, { at: [p.x + .8, p.y + TENT.y + 2.8, p.z], color: C[0] }); }
    const m = new THREE.Mesh(g.build(), this.stuntM); m.castShadow = m.receiveShadow = true; S.add(m);
  },
  grab(q) { if (q.k !== 'gift') return offBase.grab.call(this, q); q.m.visible = false; q.t = 75; Snd.play('pick'); this.giveSpecial(); },
  extraStep(dt) {
    offBase.extraStep.call(this, dt); this.photo(); if (this.state !== 'race') return; this.turnWeather(dt); for (const P of this.players) { if (P.nOn && !P.wreck && !P.out && P.id !== 'jet' && !(P.driftT > .8)) this.exhaust(P, .7, 1.7); /* nitro spits blue fire */ const t = !P.wreck && !P.out && Math.abs(P.d) > TRK.W / 2 && besideC(P); if (!t) continue; this.as(P, () => {
      this.trailRide(P, dt);
      if (!P.air && P.v > 12) for (let i = 0; i < 2; i++) if (Math.random() < P.v / 90) this.fx.p(0, P.wpos.clone().setY(P.wpos.y + TRAILY(P.s, P.d)), { x: P.vel.x * .3 + (Math.random() - .5) * 4, y: 1 + Math.random() * 2, z: P.vel.z * .3 + (Math.random() - .5) * 4 }, .9, .6, 3, this.T.snow ? [.86, .9, .95] : [.42, .32, .2], .3);
      const C = TRK.crop; if (C && !P.cropped && !P.air && Math.hypot(P.wpos.x - C[0], P.wpos.z - C[1]) < 13) { P.cropped = 1; this.flash = .4; for (let i = 0; i < 12; i++) setTimeout(() => Snd.tone(300 + (i * 5 % 7) * 90, 300 + (i * 3 % 7) * 90, .16, .16, 'sine'), i * 110); this.secret('crop'); }
      if (t.barn && P.onr?.roof && !P.barned) { P.barned = 1; this.award('stunt', 'Barn roof', 1500); if (TRACK === 'dirt') this.secret('cat'); } }); }
  },
});
