// Things you can do without any special weapon: flips, gliding tricks, riding a missile, the grapple in midair, the wall and burnouts.
// Nothing here puts anything on the track. Loaded last, and wraps the methods from the other files.
const skillBase = {}; for (const k of ['input', 'fly', 'liftStep', 'land', 'place', 'terrain', 'bounds', 'limits', 'gravity', 'hurt', 'fire', 'riding', 'extraStep', 'wreck', 'resetCombos', 'view', 'target', 'killed', 'sonic']) skillBase[k] = Game[k];
KILLS.whip = ['Whipped off the road', 2500];
const RD_WILD = !!(ROAD && RD.wild), EAGLE_V = 156.5; // 350 mph
const offTurn = a => Math.abs(a - Math.round(a / TAU) * TAU), FLIP = 7.4, WALL_V = 58, wallSide = s => TRACK === 'oval' ? 1 : TRACK === 'eight' && Math.abs(TRK.k(s)) > .001 ? Math.sign(TRK.k(s)) : 0; // which side has a tall fence to drive on

Object.assign(Game, {
  slowKey() { return this.touch.on ? 'the brake' : this.P === this.players[1] ? 'the down arrow' : 'S'; },
  input(dt) {
    const inp = skillBase.input.call(this, dt), P = this.P, K = this.keys, T = this.touch, B = !!(K.brk || T.brk), up = P.air || !!P.lift?.at; inp.hold = B;
    if (!up) { P.airB = B ? 1 : 0; P.flipT = 0; } else if (!B) P.airB = P.flipT = 0; else if (!P.airB) P.flipT = (P.flipT || 0) + dt; // S has to be pressed in the air, so a drift that carries over a bump never turns into a flip
    const trick = up && P.flipT > 0; inp.roll = trick && Math.abs(inp.steer) > .5; inp.flip = trick && !inp.roll && P.flipT > .1; /* in the air S is for tricks: alone a backflip, with left or right a barrel roll */ this.burnout(P, inp, B && (K.nitro || T.nitro), dt); return inp;
  },

  // ---- things to do in a drift ----
  target(c, back, range) { // your guns follow the nose of the car, also in a slide, and reach anybody right beside you
    let t = skillBase.target.call(this, c, back, range); if (!c.me || back) return t; if (!t && c.inPit) t = this.cars.filter(o => o !== c && !o.wreck && !o.haul && !o.civ && !o.me && this.gap(o, c) > -15 && this.gap(o, c) < Math.min(range, 130)).sort((a, b) => Math.abs(this.gap(a, c)) - Math.abs(this.gap(b, c)))[0] || null; /* from the pit lane you shoot across at the track */ range = Math.min(range, this.T.sight || 1e9); const A = c.psi + (c.slide || 0); let b = t, bs = t ? Math.hypot(this.gap(t, c), t.d - c.d) + (t.civ ? 500 : 0) : 1e9;
    for (const o of this.cars) { if (o === c || o.wreck || o.haul || o.civ || o.h > 6) continue; const g = this.gap(o, c), x = o.d - c.d, q = Math.hypot(g, x); if (q > range) continue; let a = Math.atan2(x, g) - A; a = Math.abs(a - Math.round(a / TAU) * TAU); if (!(q < 13 && g > -4) && !(a < .16 + 1.4 / q && g > 0)) continue; const sc = q * (1 + a * .7); if (sc < bs) { bs = sc; b = o; } } return b;
  },
  swing(c, t) { // the gun on the roof turns to its target, and what it shoots flies that way too
    const g = this.gap(t, c), x = t.d - c.d; c.aim = Math.atan2(x, g) - c.psi - (c.slide || 0); c.aimT = .5; const q = this.shots[this.shots.length - 1]; if (!q || q.c !== c || q.born || q.back) return; q.born = 1; if (q.sky) return; const n = Math.hypot(g, x) < 13, T = n ? .13 : Math.max(.12, (g - 3) / Math.max(20, q.v - t.v)); q.lat = Math.abs(x) / T;
    if (n) { q.t = t; q.s = c.s + clamp(g, -2, 2); q.v = t.v + (g - clamp(g, -2, 2)) / T; if (q.w.id === 'grenade') { q.dr = x / T; q.vh = 2; q.life = .4; } }
  },
  killed(c, by, kind) { if (by.drift && !c.civ && (!kind || kind === 'gun' || kind === 'zap') && by.fired && this.time - by.fired < 1) this.secret('driveby'); return skillBase.killed.call(this, c, by, kind); },
  sliding(P, dt) {
    for (const o of this.cars) if (o.blind > 0 && o !== P) { if (P === this.players[0]) { o.blind -= dt; if (!o.me && o.v > 32) o.v -= 17 * dt; } }
    if (P.whips && this.time > P.whipE) P.whips = 0; if (!P.drift || P.air) return; const w = Math.abs(P.slide || 0), out = -Math.sign(P.slide || 1), G = this.ground(P); if (w < .25) return;
    for (const o of this.cars) { if (o === P || o.wreck || o.haul || o.civ || o.h > 1.5 || o.ride) continue; const g = this.gap(o, P), x = (o.d - P.d) * out, reach = (o.wid + P.wid) / 2;
      if (g < 3 && g > -(o.len + P.len) / 2 - 2 && x > reach * .5 && x < reach + 2 && !(o.whipT > this.time)) { o.whipT = this.time + 1.5; P.whips = (P.whips || 0) + 1; P.whipE = this.time + 6; P.driftT += .8; o.psi += out * .16; o.d += out * .35; o.v *= .88; const p = o.wpos.clone().lerp(P.wpos, .4); p.y += .6; this.fx.sparks(p, P.vel, 24, 10); Snd.play('crash', .8); this.shake = Math.max(this.shake, .45); this.hurt(o, o.me ? 12 : 42, P, 0, 'whip'); this.award('stunt', 'Tail whip', 700); if (P.whips === 2) this.secret('whip'); }
      else if ((G === 'mud' || G === 'snow') && P.driftT > .4 && g < -4 && g > -30 && Math.abs(o.d - P.d) < 4.5 && !(o.blind > 0)) { o.blind = 2.6; if (G === 'mud') o.mud = 1; this.award('stunt', G === 'mud' ? 'Mud in the eye' : 'Snow in the eye', 500); this.secret('mudpie'); } }
  },

  // ---- backflips ----
  tumbling(c, dt, on) { c.fl = on ? (c.fl || 0) + FLIP * dt : damp(c.fl || 0, Math.round((c.fl || 0) / TAU) * TAU, 5.5, dt); },
  fly(c, dt, inp) {
    if (c.me) {
      if (c.airB && c.wing > 0) inp = { ...inp, brk: 0 }; // still holding S from before the wings opened: that is not a dive
      if (c.slid && c.airB && c.h > 1.2 && c.from && !c.from.jump && !(c.wing > 0) && !c.skims && !c.meteor && !(c.mis > 0)) { c.fs = (c.fs || 0) + (c.driftWay || 1) * 7 * dt; } else c.fs = damp(c.fs || 0, Math.round((c.fs || 0) / TAU) * TAU, 5.5, dt); // S held since the slide: a flat spin
      inp = this.misHands(c, inp); this.tumbling(c, dt, inp.flip && !(c.wing > 0) && !c.skims && !c.meteor && !(c.mis > 0));
    }
    if (!(c.mis > 0)) return skillBase.fly.call(this, c, dt, inp); const tr = c.tr; skillBase.fly.call(this, c, dt, inp); c.tr = damp(tr, Math.round(tr / TAU) * TAU, 8, dt); /* a roll you have finished still counts */ c.vh = damp(c.vh, 1.2, 3, dt); c.v = damp(c.v, inp.nitro ? 155 : 122, 1.6, dt); c.d += c.steer * 8 * dt;
  },
  liftStep(c, dt, inp) {
    const L = c.lift; if (!L.at || L.fall) return skillBase.liftStep.call(this, c, dt, inp); L.v0 = L.v0 ?? L.v; if (inp?.nitro) L.v = Math.min(L.v0 * 1.3, L.v + 24 * dt); this.tumbling(c, dt, inp?.flip); const end = L.k + L.v * dt / (L.p.D * 1.1) >= 1, n = Math.round((c.fl || 0) / TAU), rolls = Math.round(L.tr / TAU), hp = c.hp; if (end && offTurn(c.fl || 0) > 1.1) L.tr = 1.6;
    if (L.eagle) { const keep = [this.leapt, this.leaps]; this.leapt = new Set(); this.leaps = 1; try { skillBase.liftStep.call(this, c, dt, inp); } finally { [this.leapt, this.leaps] = keep; } /* not one of the two cliff jumps */ for (let i = 0; i < 4; i++) { const p = c.lift ? L.at.clone() : c.wpos.clone(); p.x += (Math.random() - .5) * 3; p.y += .6 + Math.random(); p.z += (Math.random() - .5) * 3; this.fx.p(1, p, { x: c.vel.x * .85, y: c.vel.y * .85, z: c.vel.z * .85 }, .4, 2, .5, i % 2 ? [4, 1.4, .2] : [4, 2.6, .5], .8); } if (!c.lift && !c.wreck) { this.slam(c, 2); c.rkt = 0; c.v = Math.min(c.v, 88); c.inv = 1.8; } }
    else skillBase.liftStep.call(this, c, dt, inp); if (!c.lift) { c.fl = 0; if (!L.miss && !c.wreck && c.hp === hp) { this.flipped(n, rolls); this.spun(rolls); if (c.charged > 0) this.discharge(c); } }
  },
  land(c) {
    if (c.mis > 0) this.loose(c, 1); if (!c.me) return skillBase.land.call(this, c); const n = Math.round((c.fl || 0) / TAU), rolls = Math.round(c.tr / TAU), hp = c.hp, r = c.from, T = c.airT, off = Math.max(offTurn(c.tr), offTurn(c.fl || 0), offTurn(c.fs || 0)), flat = Math.abs(Math.round((c.fs || 0) / TAU)), bad = offTurn(c.fl || 0) > 1.1 || offTurn(c.fs || 0) > 1.1 || offTurn(c.tr) > 1.1; if (r?.crest && T < 1.2) r.jump = 1; /* short hops forgive a crooked landing */ if (bad && Math.abs(c.tr) < 2.7 && Math.abs(c.fl || 0) < 1.1 && Math.abs(c.fs || 0) < 2.7) { c.tr = 0; c.v *= .95; } /* never got properly upside down: it just drops back on its wheels */ else if (bad) c.tr = 1.6; c.fl = c.fs = 0; skillBase.land.call(this, c); if (!bad && !c.wreck && !c.air && c.hp === hp) { this.flipped(n, rolls); this.spun(rolls); if (flat) { this.award('stunt', flat > 1 ? `Flat spin x${flat}` : 'Flat spin', 1000 * flat * flat); this.secret('frisbee'); } }
    this.touchdown(c, off, T, r);
  },
  spun(rolls) { rolls = Math.abs(rolls); if (rolls >= 5) this.secret('drill'); if (rolls < 4 || rolls <= (Save.rolls || 3)) return; Save.rolls = rolls; this.award('stunt', `New record: ${rolls} rolls`, rolls * 1500); }, // most barrel rolls in one jump
  onWall(P, dt) { // along the top of the highway's middle barrier, on the belly of the car
    const r = P.onr?.top ? P.onr : null; if (!r) { const n = Math.round((P.s - (P.wall0 ?? P.s))); if (P.wall0 != null && n >= 60 && !P.wreck) this.award('stunt', `Rode the barrier ${n}m`, Math.min(6000, n * 8)); P.wall0 = null; return; }
    if (P.wall0 == null) { P.wall0 = P.s; Snd.play('scrape'); } if (P.s - P.wall0 > 500) this.secret('beam'); const left = r.s + r.len + r.flat - P.s, st = Math.abs(P.steer); if (r.off && left < 90) { P.d = Math.min(P.d + 6 * dt, -11); P.psi = 0; } else { if (st < .3) P.psi = damp(P.psi, 0, 9, dt); P.d += ((P.d - r.d) * .95 + Math.sin(this.time * 1.7 + P.wall0) * .9) * dt; } /* it is narrow and it tips: keep correcting */ // something stands on the barrier ahead: slide off in time
    if (P.v > 20) { this.grind(P, 0, Math.random() < .5 ? 1 : -1); if (Math.random() < .2) Snd.play('scrape'); this.shake = Math.max(this.shake, .1); }
  },
  rod(P) { // a storm: spin in the air and you are the best lightning rod around
    if (!this.T.wet || P.charged > 0 || (P.rodT || 0) > this.time || P.h > 60 || !(P.air || P.lift?.at) || Math.abs(P.lift?.at ? P.lift.tr : P.tr) < TAU * .8) return; P.rodT = this.time + 40; this.flash = 1; this.shake = .7; Snd.noise(700, 40, 2.2, 1); const p = P.lift?.at ? P.lift.at.clone() : P.wpos.clone().setY(P.wpos.y + P.h + 1); this.strike(p); this.fx.sparks(p, P.vel, 24, 12, 1); this.charge(P, 'Lightning found you! Land near two cars');
  },
  flipped(n, rolls) { if (!n) return; this.award('stunt', n > 1 ? `${n} backflips` : 'Backflip', 1200 * trick(n)); if (rolls) this.secret('flip'); },

  // ---- shots bounce off a spinning car ----
  hurt(c, dmg, by, crash, kind) {
    if (c.me && by && !this.echo && !crash && (!kind || kind === 'gun') && c.air && !c.wreck && (Math.abs(Math.sin(c.tr / 2)) > .25 || Math.abs(Math.sin((c.fl || 0) / 2)) > .25 || Math.abs(Math.sin((c.fs || 0) / 2)) > .25)) return this.as(c, () => { const a = c.wpos.clone().setY(c.wpos.y + c.h + .8); this.fx.tracer(a, by.wpos.clone().setY(by.wpos.y + .8), 0xffa040, c.vel); this.fx.sparks(a, c.vel, 8, 9); Snd.tone(1700, 2600, .09, .25, 'triangle'); if (this.time - (c.defT ?? -9) > 2) { c.defT = this.time; this.award('stunt', 'Bullets bounced back', 800); this.secret('deflect'); } this.echo = 1; try { this.hurt(by, dmg * (by.me ? 1 : 12), c, 0, 'gun'); } finally { this.echo = 0; } }); // the other player only gets back what they sent
    return skillBase.hurt.call(this, c, dmg, by, crash, kind);
  },

  // ---- weapons in midair ----
  fire(c, w, back) {
    if (c.me && !c.wreck && !(c.mis > 0) && !c.loosing && !c.meteor) {
      if (['missile', 'fireworks'].includes(w.id) && this.aloft(c) && (!Save.opt.auto || this.keys.fire || this.touch.fire) /* auto-fire never takes you along */) { this.rideShot(c, w); return; }
      const t = c.air && this.target(c, false, w.range); if (c.air && w.id === 'hook' && (!t || t.civ) && !c.reel && !this.players.some(p => p.heli) && this.time > (this.heliT || 0)) { c.reel = 1.6; Snd.tone(300, 1500, .4, .25, 'sawtooth'); UI.msg('Got the helicopter!', 1); return; }
    }
    const t = c.me && !back && !c.air ? this.target(c, back, w.range) : null, n = this.shots.length, r = skillBase.fire.call(this, c, w, back); if (t) { if (this.shots.length > n || !['grenade', 'blaster', 'missile', 'fireworks'].includes(w.id)) this.swing(c, t); } return r;
  },
  aloft(c) { // really flying, off any jump, big or small. Not the short hop over a bump, and not while something else carries you
    const L = c.lift; if (L) return !!L.at && !L.fall && !L.miss && !L.down; if (!c.air) return false; const g = this.gravity(c); return !!c.skims || c.airT + (c.vh + Math.sqrt(Math.max(0, c.vh * c.vh + 2 * g * c.h))) / g > (c.from?.len ? .35 : .7);
  },
  rideShot(c, w) { // in the air a rocket always takes you along, whoever is ahead. Let it go and it chases them
    if (c.lift && !c.lift.sim) { const L = c.lift; c.psi = TRK.head(c.s) - Math.atan2(-L.dir.z, L.dir.x); this.release(c, { v: L.v, at: L.at.clone(), g: GRAV, vy: L.dir.y * L.v, tr: L.tr }); c.psi = 0; c.lift.wide = 1; } // it was on its way to one place: from here on it flies like any other
    const L = c.lift; if (L) { L.g = L.g1 = GRAV; L.vy = Math.max(L.vy, 4); L.rode = 1; if (!L.line) L.wide = L.lit = 1; this.roadSeen(c, L); } else c.vh = Math.max(c.vh, 4);
    c.wing = c.dive = 0; c.mis = 3.2; c.misW = w.id; c.misHold = 1; this.misMesh(c); Snd.play('missile'); this.shake = .5; this.award('stunt', w.id === 'missile' ? 'Missile ride' : 'Rocket ride', 1500); this.secret('rodeo'); UI.msg(`Riding the ${w.id === 'missile' ? 'missile' : 'rocket'}! Press ${this.slowKey()} to let it go`, 1); // last, so that it is not covered
  },
  misHands(c, inp) { // S lets it go, a tap is enough. If you were still holding S when you got on, that one does not count
    if (!inp || !(c.mis > 0)) return inp; if (!inp.hold) c.misHold = 0; if (c.misHold) return { ...inp, hold: 0, flip: false, roll: false, brk: 0 }; if (inp.hold) this.loose(c); return inp;
  },
  misMesh(c) { if (!c.misM) { if (!this.misG) { const g = new Geo(), W = { color: 0xe8eaec, rough: .3 }, R = { color: 0xd8231c, rough: .35, glow: .15 }; g.cyl(.42, .42, 4.6, 22, { rot: [1.57, 0, 0], ...W }); g.cyl(0, .42, 1.3, 22, { at: [0, 0, 2.95], rot: [1.57, 0, 0], ...R }); for (const z of [1.7, -1.2]) g.cyl(.435, .435, .22, 22, { at: [0, 0, z], rot: [1.57, 0, 0], ...R }); for (const a of [.785, 2.356]) g.box(2.3, .07, .9, { at: [0, 0, -1.9], rot: [0, 0, a], ...R }); g.cyl(.3, .38, .3, 18, { at: [0, 0, -2.4], rot: [1.57, 0, 0], color: 0x222222 }); this.misG = g.build(); } c.misM = new THREE.Mesh(this.misG, vmat()); c.misM.position.y = -.28; c.misM.castShadow = true; c.body.add(c.misM); } c.misM.visible = true; },
  loose(c, hit) { // the missile goes on without you, or blows up under you if you land with it
    c.mis = 0; if (c.misM) c.misM.visible = false; if (hit) { const at = c.G.position.clone(); this.blast(at, c.s, c.d, c, 80, 11); if (c.misW === 'fireworks') this.fireworks(at.clone()); return; } c.loosing = 1; skillBase.fire.call(this, c, WEAPONS.find(w => w.id === (c.misW || 'missile')), false); c.loosing = 0; c.vh = Math.max(c.vh, 5);
  },
  reelIn(c, dt) { // the cable pulls the TV helicopter over and you up to it
    const H = this.hs; if (c.reel > 1.59) { const g = lapGap(H.s, c.s); if (g < 60 || g > 420) { H.s = c.s + 300; H.d = -80; H.h = 70; } } /* it always comes from ahead, where you can see it */ c.reel -= dt; if (c.wreck || !c.air) { c.reel = 0; return; } c.vh = Math.max(c.vh, 3); H.s += lapGap(c.s + 9, H.s) * Math.min(1, dt * 3.6) + c.v * dt; H.d = damp(H.d, c.d, 3.4, dt); H.h = damp(H.h, c.h + 9, 3.4, dt); /* you see it come */ H.lane = c.d; const a = c.wpos.clone(); a.y += c.h + 1.4; const b = TRK.pos(H.s, H.d, 0, new THREE.Vector3()); b.y += H.h - 3; this.fx.rope(a, b, .04, 1 + this.players.indexOf(c));
    if (c.reel > 0) return; c.reel = 0; this.freeP(c); c.air = 0; c.wing = c.mis = c.fl = 0; c.heli = { t: 0 }; this.shake = .5; UI.msg('Hooked! Next stop: the leader', 1); this.award('stunt', 'Helicopter landing', 4000); this.secret('skyhook');
  },
  gravity(c) { return c.mis > 0 ? .5 : skillBase.gravity.call(this, c); },

  // ---- gliding ----
  riding(c, dt, inp) { // the blimp carries a hang glider: hold S to take it
    const R = c.ride; skillBase.riding.call(this, c, dt, inp); if (c.ride !== R) return; if (R.t > 1.6 && !R.hint && !Save.secrets.hang) { R.hint = 1; UI.msg(`There is a hang glider up here. Hold ${this.slowKey()} to take it`); }
    if (!inp.hold) { R.free = 1; R.grab = 0; } else if (R.free) { R.grab = (R.grab || 0) + dt; if (R.grab > .3) { const h = c.h; this.freeP(c); c.h = h; c.vh = 7; c.wing = 10; c.dived = 0; c.drop = 1; c.stomps = 0; c.airB = 1; Snd.noise(400, 1600, 1, .6, 'bandpass'); UI.msg(`Off you go! Press ${this.slowKey()} again to dive-bomb`, 1); this.secret('hang'); } }
  },
  gliding(c, dt) {
    const on = c.air && c.wing > 0 && !c.dive; c.glT = on ? (c.glT || 0) + dt : 0; if (!on) return;
    let hot = null; for (const o of this.cars) if (o !== c && o.wreck > 0 && !o.sunk && !o.warm && Math.abs(this.gap(o, c)) < 15 && Math.abs(o.d - c.d) < 7) hot = o; const tw = this.T.wind && this.tw?.s && Math.abs(lapGap(c.s, this.tw.s)) < 12 && Math.abs(c.d - this.tw.d) < 9 && this.tw;
    if ((hot || tw) && !(c.warmT > this.time) && c.h < 70) { if (hot) hot.warm = 1; c.warmT = this.time + 1.2; c.vh = Math.max(c.vh, 13); c.wing = Math.min(10, c.wing + 2.5); for (let i = 0; i < 26; i++) this.fx.p(1, c.wpos.clone().setY(c.wpos.y + Math.random() * c.h), { x: c.vel.x * .85 + (Math.random() - .5) * 5, y: 14 + Math.random() * 12, z: c.vel.z * .85 + (Math.random() - .5) * 5 }, .9, .9, .3, [3.4, 1.3, .3], .7); Snd.noise(250, 900, .9, .6, 'bandpass'); this.award('stunt', 'Hot air', 800); this.secret('thermal'); } // rising heat from a wreck lifts the wings
    if (ROAD && c.over > 0 && openEdge(c.s, Math.sign(c.d))) { c.vh = damp(c.vh, 5, 4, dt); c.wing = Math.max(c.wing, .8); c.ridgeT = (c.ridgeT || 0) + dt; if (c.ridgeT > 1.5) { c.ridgeT = -1e3; this.secret('ridge'); } } // wind blowing up the cliff
  },
  limits(c, lim) { // in the air you can leave the road where the cliff is open. Past the end of it you drift back over the road
    const L = skillBase.limits.call(this, c, lim); if (!c.me || !RD.open) return L; const q = Math.sign(c.d); if (!c.air || Math.abs(c.d) <= lim) { c.over = 0; return L; } c.over = openEdge(c.s, q) ? Math.min(18, Math.abs(c.d) - lim) : Math.max(0, (c.over || 0) - .25); if (c.over && !openEdge(c.s, q)) { c.psi = 0; if (c.wing > 0) c.vh = Math.max(c.vh, 1.5); else if (c.over > .6 && c.h < 2 + c.over * .5) c.vh = Math.max(c.vh, 0); /* the wind off the rock holds you up until you are back over the road */ } if (q > 0) L[1] = lim + c.over; else L[0] = -lim - c.over; return L;
  },

  // Geese: glide for a moment, high enough, and a flock may take you for one of its own. Keep your place in the V and they hold you up
  flock() {
    if (this.geese) return this.geese; const b = new Geo(), F = { color: 0x8a7a66, rough: .9 }, N = { color: 0x1a1a1c, rough: .7 }; b.add(new THREE.SphereGeometry(1, 16, 10), { scale: [.3, .28, .72], ...F }); b.add(new THREE.SphereGeometry(1, 10, 8), { at: [0, -.05, -.62], scale: [.18, .15, .4], color: 0xf2efe8 }); b.cyl(.07, .13, .85, 10, { at: [0, .08, .98], rot: [1.45, 0, 0], ...N }); b.add(new THREE.SphereGeometry(.13, 10, 8), { at: [0, .15, 1.42], ...N }); b.cyl(0, .06, .24, 8, { at: [0, .13, 1.62], rot: [1.57, 0, 0], color: 0x2a2420 }); b.box(.2, .1, .1, { at: [0, .09, 1.38], color: 0xf4f2ec }); const body = b.build();
    const wing = s => { const g = new Geo(); g.quad([0, 0, .34], [s * 1.05, .1, .26], [s * 1.05, .1, -.3], [0, 0, -.36], F); g.quad([s * 1.05, .1, .26], [s * 1.95, 0, -.22], [s * 1.9, 0, -.4], [s * 1.05, .1, -.3], { color: 0x3a322a, rough: .9 }); return g.build(); }, W = [wing(1), wing(-1)];
    return this.geese = Array.from({ length: 7 }, (_, i) => { const G = new THREE.Group(), w = W.map(g => new THREE.Mesh(g, this.stuntM)); G.add(new THREE.Mesh(body, this.stuntM), ...w); G.visible = false; this.scene.add(G); const n = Math.ceil(i / 2), q = i % 2 ? 1 : -1; return { G, w, x: i ? q * (n * 1.9 + .3) : 0, z: 21 - n * 3, p: i * .7 }; });
  },
  visitor(P) { // who turns up while you fly: the geese, the TV helicopter or, mostly, nobody. Never both, and rarer once you know their secrets
    const up = P.air && !(P.from?.crest && !(P.wing > 0)), open = up && P.wing > 0; if (!up) P.guest = ''; else if ((!P.wasUp || (open && !P.wasOpen && !P.guest)) && !(this.guestT > this.time)) { const u = Math.random(), k = Save.secrets.goose ? .35 : .6, q = Save.secrets.copter ? .12 : .4; P.guest = open && u < k ? 'geese' : u > 1 - q ? 'taxi' : ''; if (P.guest) this.guestT = this.time + 25; } P.wasUp = up; P.wasOpen = open;
  },
  gooseStep(dt) {
    let F = this.vee; if (!F) { const c = this.players.find(p => p.glT > 1.2 && p.h > 11 && p.guest === 'geese' && !p.wreck); if (!c) return; c.guest = ''; F = this.vee = { c, t: 0, near: 0, far: 0, d0: 0, d: c.d, h: 34, up: 0 }; this.flock(); this.as(c, () => UI.msg('Geese! Stay in the V', 1)); Snd.tone(420, 300, .16, .25, 'sawtooth'); setTimeout(() => Snd.tone(440, 310, .18, .25, 'sawtooth'), 260); }
    const c = F.c, on = c.glT > 0 && !c.wreck; F.t += dt; if (!F.go && (!on || F.far > 2.2 || F.t > 15)) F.go = .01; if (F.go) F.go += dt; if (F.go > 6) { this.vee = null; for (const g of this.geese) g.G.visible = false; return; }
    if (!F.go) { const m = clamp(F.t - 1.5, 0, 1); F.d0 = damp(F.d0, Math.sin(F.t * .85) * 4.2 * m, 3, dt); F.d = clamp(damp(F.d, c.d * .15, .5, dt), 2 - TRK.W / 2, TRK.W / 2 - 2); F.h = damp(F.h, 0, 1.6, dt); const x = Math.abs(F.d + F.d0 - c.d); if (F.t > 1.5) { if (x < 2.7) { F.near += dt; F.far = 0; c.wing = Math.max(c.wing, 1.4); c.vh = damp(c.vh, c.h < 26 ? 2 : 0, 3, dt); if (F.near > 5 && !F.done) { F.done = 1; this.as(c, () => { this.award('stunt', 'Flew with the geese', 3000); this.secret('goose'); }); } } else F.far += dt; } F.s = c.s; F.y = c.h; F.v = c.v; } else { F.s += (F.v + 8) * dt; F.y += 14 * dt; }
    for (const g of this.geese) { const a = Math.sin(this.time * 7 + g.p); g.G.visible = F.t > .05; TRK.basis(F.s + g.z, F.d, this.M); g.G.quaternion.setFromRotationMatrix(this.M); g.G.rotateY(Math.PI); TRK.pos(F.s + g.z, F.d + F.d0 + g.x * 1.15, F.y + F.h + 1 + a * .12, g.G.position); g.w[0].rotation.z = a * .55; g.w[1].rotation.z = -a * .55; }
  },

  // ---- up on the wall: nitro, and steer into the fence ----
  terrain(c, dt) {
    if (c.me && RD_WILD && c.air) this.falling(c, dt); skillBase.terrain.call(this, c, dt); if (!c.me) return; if (RD_WILD && !c.air) this.crest(c); const W = c.wall; if (W && (c.air || c.wreck || c.onr)) { c.wall = null; return; } const q = wallSide(c.s), lim = TRK.W / 2 - c.wid / 2 + .42, st = c.steer;
    if (!W) { if (q && c.nOn && c.nitro > .15 && c.v > WALL_V && st * q > .4 && c.d * q > lim - .25 && !c.air && !c.onr && !(c.wallT > this.time)) { c.wall = { q, t: 0, up: 0 }; c.drift = 0; Snd.noise(500, 1600, .8, .5, 'bandpass'); } return; }
    if (!c.nOn && !(st * W.q < -.2)) W.off = 1; const on = !W.off && q === W.q && c.nOn && st * W.q > -.2 && c.v > WALL_V - 8; W.up = damp(W.up, on ? 1 : 0, on ? 4.5 : 3.5, dt); c.h = W.up * 2.7; c.vh = 0; if (on) { W.t += dt; c.nitro = Math.min(1, c.nitro + dt / (6.4 * c.st.nitro)); if (W.t > 2.5 && !W.done) { W.done = 1; this.secret('wall'); } this.shake = Math.max(this.shake, .16); if (Math.random() < .7) this.fx.sparks(TRK.pos(c.s - 1.4, c.d + W.q * .8, c.h, this.v[0]), c.vel, 2, 5); if (Math.random() < .12) Snd.play('scrape'); }
    if (st * W.q < -.45 && W.up > .3) { c.wall = null; c.wallT = this.time + 1; c.air = 1; c.airT = 0; c.tr = 0; c.from = { wall: 1, jump: 1 }; /* forgiving: steering away also starts a roll */ c.vh = 10; c.psi = -W.q * .1; Snd.play('nitro'); this.award('stunt', 'Wall jump', 1200); return; }
    if (!on && W.up < .06) { c.wall = null; c.wallT = this.time + .6; c.h = 0; if (W.t > .8) this.award('stunt', `Wall ride ${W.t.toFixed(1)}s`, W.t * 500); }
  },
  bounds(c) { if (!c.wall) return skillBase.bounds.call(this, c); const W = c.wall, lim = TRK.W / 2 - c.wid / 2 + .42; c.psi = 0; c.d = W.q * lim; },

  // ---- burnouts: brake and nitro together while (nearly) standing still ----
  burnout(P, inp, on, dt) {
    const ok = on && !P.air && !P.lift && !P.wreck && P.v < (P.burn > 0 ? 14 : 9) && P.v > -3 && this.state === 'race'; if (ok) {
      P.burn = (P.burn || 0) + dt; P.rev = false; P.revT = 0; if (P.nOn) P.nitro = Math.min(1, P.nitro + dt / (4.6 * P.st.nitro)); P.nOn = false; Object.assign(inp, { nitro: false, thr: 0, brk: 1, drift: false }); P.spinV = damp(P.spinV || 0, inp.steer * 6.4, 4, dt); P.yawA = (P.yawA || 0) + P.spinV * dt; inp.steer *= .1; if (Math.abs(P.yawA) > TAU * 3 && !P.nuts) { P.nuts = 1; this.award('stunt', 'Three donuts', 1500); this.secret('donut'); }
      if (Math.random() < .8) this.fx.smoke(P.wpos, { x: (Math.random() - .5) * 7, y: 1.2, z: (Math.random() - .5) * 7 }, 1.5, .5, .4, 1.5); if (Math.random() < .3) Snd.play('scrape'); this.shake = Math.max(this.shake, .15); return;
    }
    if (P.burn > .7 && !P.air) { P.kick = Math.min(1.8, P.burn); P.v = Math.max(P.v, 16 + Math.min(2.5, P.burn) * 10); Snd.play('nitro'); this.fx.sparks(P.wpos, P.vel, 20, 8); } P.burn = P.spinV = P.nuts = 0; P.yawA = damp((P.yawA || 0) - Math.round((P.yawA || 0) / TAU) * TAU, 0, 9, dt);
  },

  // ---- the pass: fast enough, and the road drops away from under you ----
  fall(s, v) { return -GRAV - v * v * (TRK.slope(s + 5) - TRK.slope(s - 5)) / 10; }, // how hard you are pressed onto the road (minus) or lifted off it (plus)
  falling(c, dt) {
    // the ground keeps falling away while you fly, and the drop itself makes you faster
    if (!(c.wing > 0) && !(c.mis > 0) && !c.meteor) { c.vh += (this.fall(c.s, c.v) + GRAV) * dt; c.v += Math.max(0, -TRK.slope(c.s)) * 20 * dt; if (c.rkt > 0 && c.v < 206) c.v += (c.nOn ? 34 : 24) * dt; else if (c.v < c.st.top) c.v += 4.5 * dt; }
    if (c.v >= EAGLE_V && c.airT > .3 && !c.wreck && !(c.wing > 0) && !(c.mis > 0) && !(c.eagleT > this.time)) this.eagle(c);
  },
  crest(c) {
    if (c.onr || c.lift || c.wreck || c.v < 48 || c.drift || c.s > TRK.LEN - 150 || c.s < 60 || this.inLane(c) || Math.abs(TRK.k(c.s + c.v * .3)) > 1 / 250 || this.fall(c.s, c.v) < 1) return;
    let t = 0, h = 0, vh = 0, s = c.s; while (t < 4) { vh += this.fall(s, c.v) * .04; h += vh * .04; s += c.v * .04; t += .04; if (h <= 0) break; } if (t < .5) return; // not worth leaving the ground for
    if (c.v < 100) for (let x = -20; x < c.v * 1.2; x += 10) if (Math.abs(TRK.k(s + x)) > 1 / 150) return; // no blind jumps into a tight corner, unless you are on a rocket
    c.air = 1; c.airT = 0; c.tr = c.fl = c.fs = 0; c.vh = 0; c.from = { crest: 1 }; c.crestS = c.s; Snd.noise(500, 1300, .5, .35, 'bandpass');
  },
  touchdown(c, off, T, r) { // a tidy landing gives you a push, a crooked one costs speed
    if (!r?.crest || c.wreck || c.air || T < .9) return; const far = Math.round(c.s - c.crestS); if (off < .35 && Math.abs(c.steer) < .3) { c.kick = Math.max(c.kick || 0, Math.min(1.8, .3 + T * .5)); c.nitro = Math.min(1, c.nitro + .12 * T); this.award('stunt', 'Clean landing', 250 * T); if (T > 1.5) { c.soft = (c.soft || 0) + 1; if (c.soft === 5) this.secret('feather'); } } else if (off > .35) c.v *= .93;
    if (far > 200 && far > (Save.hopFar || 0) && !this.play) { Save.hopFar = far; this.award('stunt', `Your longest jump: ${far} m`, far * 4); }
  },
  eagle(c) { // off the mountain: straight across the valley to a lower part of the road
    const L = []; for (let x = 600; x <= 1900; x += 20) { const s = c.s + x; if (s > TRK.LEN - 500 || inPitZone(s) || inPitZone(s + 100) || TRK.crests.some(q => q > s - 40 && q < s + 170) || [0, 50, 100, 150].some(q => Math.abs(TRK.k(s + q)) > 1 / 210)) continue; const D = TRK.pos(s, 0).distanceTo(c.wpos); if (D > 330 && (!this.eagleAim || this.eagleAim(c, s))) L.push([D, s]); }
    let r, p; for (const [D, s] of L.sort((a, b) => b[0] - a[0])) { const q = { s: c.s, len: 0, d: c.d, hgt: c.h, leap: { s, d: 0, need: 0, arc: 40 + D * .05, id: 'eagle', name: 'Off the mountain', pay: 15000 } }; for (let n = 0; n < 7 && !r; n++) { const w = leapPath(q); let low = 1e9; for (let k = .1; k < .95; k += .03) { const e = w.at(k); low = Math.min(low, e.y - TRK.ground(e.x, e.z)); } if (low > 16) { r = q; p = w; } else q.leap.arc += Math.max(12, 20 - low); } if (r) break; } // the longest flight that clears every ridge
    if (!r) { c.eagleT = this.time + .5; return; }
    c.lift = { r, p, miss: false, base: 0, k: 0, tr: c.tr, v: Math.min(c.v, 215), at: p.at(0), dir: new THREE.Vector3(), eagle: 1, v0: c.v }; c.eagleT = this.time + 12; c.air = 0; c.from = null; c.h = 3; c.vh = 0; c.drift = 0; c.psi = 0; this.shake = 1; this.flash = .25; Snd.play('nitro'); Snd.noise(200, 1800, 2.6, 1); this.big('OFF THE MOUNTAIN!');
  },
  sonic(P, dt) { const was = P.boomT || 0; skillBase.sonic.call(this, P, dt); if (!RD_WILD || was > 0 || P.boomT !== 15) return; const L = this.cars.filter(o => !o.me && !o.civ && !o.wreck && !o.haul && this.gap(o, P) > 0 && this.gap(o, P) < 420).slice(0, 3); L.forEach((o, i) => this.slides.push({ t: .8 + i * .5, o, by: P })); Snd.noise(120, 40, 3.4, 1.2); this.secret('echo'); this.archNear(P, 420); },

  // ---- what a drift throws up depends on the ground, and cars get dirty ----
  ground(c) { // what are the tyres on?
    if (this.icy() && c.d < -50) return 'ice'; const T = this.T, dirt = TRACK === 'dirt' || (TRACK === 'oval' && c.d < -18 && DIRT.on(c.s, c.d, 9)); const side = ROAD && Math.abs(c.d) > TRK.W / 2 + .5 && besideC(c); if (!T.snow && (side ? !this.onRoad(c.s, c.d) : !ROAD && !dirt && c.d < -18 && !this.onRoad(c.s, c.d))) return 'grass'; return T.snow ? 'snow' : dirt || side ? T.wet ? 'mud' : 'dirt' : T.wet ? 'water' : TRACK === 'pass' ? 'stones' : 'road';
  },
  driftSpray(c) { // the boost builds up behind you: blue after a moment, then orange. On tarmac it shows as sparks, anywhere else as flames from the exhaust
    const G = this.ground(c), p = this.sp2 = this.sp2 || new THREE.Vector3(), out = -Math.sign(c.slide || 1), w = Math.abs(c.slide || 0), rnd = q => (Math.random() - .5) * q, hot = c.driftT > 2, at = (e, h) => TRK.pos(c.s - c.len * .38, c.d + e * c.wid * .42 - (c.slide || 0) * 1.6, h, p);
    if (c.driftT > .8) { if (G === 'road') this.grind(c, hot ? 0 : 1, out); else this.exhaust(c, hot ? 0 : 1, hot ? 1.25 : 1); }
    if (G === 'road' || w < .15) return; const S = { mud: [.055, .034, .018], dirt: [.34, .24, .14], grass: !ROAD && Math.random() < .4 ? [.075, .1, .03] : [.13, .088, .05], stones: [.36, .33, .29], snow: [.93, .95, 1], ice: [.8, .93, 1], water: [.66, .74, .8] }[G], q = this.sp3 = this.sp3 || new THREE.Vector3(); TRK.pos(c.s - c.len * .38, c.d + out * 5, .2, q).sub(at(out, .2)).normalize();
    for (let i = 0; i < (G === 'mud' || G === 'grass' ? 4 : 2); i++) { const v = 4 + Math.random() * 9 * (.5 + w), chunk = G === 'mud' || G === 'grass' || G === 'ice' || i; this.fx.p(0, p, { x: c.vel.x * .5 + q.x * v + rnd(4), y: 2.5 + Math.random() * (G === 'mud' ? 7 : 5), z: c.vel.z * .5 + q.z * v + rnd(4) }, .9, chunk ? (.14 + Math.random() * .24) * (G === 'grass' ? .4 : 1) : .6, chunk ? G === 'grass' ? .05 : .12 : 3, S, chunk ? 1 : .5, chunk ? 17 : 6, .4); }
  },
  grind(c, blue, out) { // the floor of the car scrapes the tarmac: a fan of sparks from both back corners, thicker on the outside of the slide
    const H = this.fx.hot, p = this.sp4 = this.sp4 || new THREE.Vector3(), q = this.sp5 = this.sp5 || new THREE.Vector3(), n = c.driftT > 2 ? 14 : 9, up = this.sp6 = (this.sp6 || new THREE.Vector3()).setFromMatrixColumn(TRK.basis(c.s, c.d, this.M), 1); TRK.pos(c.s, c.d + 1, 0, q).sub(TRK.pos(c.s, c.d, 0, p)).normalize();
    for (const e of [-1, 1]) { c.G.localToWorld(p.set(e * c.S.L * .17, .06, -c.S.L * .4)); const m = e === -out ? n : n * .5; for (let i = 0; i < m; i++) { const f = .7 + Math.random() * .29, sd = out * Math.random() * 6 + (Math.random() - .5) * 3, u = .6 + 5.2 * Math.random() * Math.random(), b = Math.random() / 60; H.add(p.x - c.vel.x * b, p.y + .04, p.z - c.vel.z * b, c.vel.x * f + q.x * sd + up.x * u, c.vel.y * f + q.y * sd + up.y * u, c.vel.z * f + q.z * sd + up.z * u, .16 + Math.random() * Math.random() * .75, .0028 + Math.random() * Math.random() * .012, blue, .8 + Math.random() * .5); } }
    this.fx.shine(p, blue, c.onr?.top ? 3 : 11);
  },
  exhaust(c, blue, k) { // two short, sharp flames
    const H = this.fx.hot, p = this.sp4 = this.sp4 || new THREE.Vector3(), b = this.sp5 = (this.sp5 || new THREE.Vector3()).set(0, 0, -1).transformDirection(c.body.matrixWorld); for (const e of [-.34, .34]) for (let i = 0; i < 5; i++) { c.body.localToWorld(p.set(e + (Math.random() - .5) * .05, .33 + (Math.random() - .5) * .04, -c.S.L / 2 - .02)); const v = (6 + Math.random() * 13) * k, r = () => (Math.random() - .5) * 1.4; H.add(p.x, p.y, p.z, c.vel.x + b.x * v + r(), c.vel.y + b.y * v + r(), c.vel.z + b.z * v + r(), .03 + Math.random() * .05, -(.03 + Math.random() * .035) * k, blue, .55); } this.fx.shine(p, blue, 6);
  },
  dirty(c, dt) { // mud sticks until you pull in, cross the lake or drive through the rain for a while
    const u = c.mat.userData.u?.uMud; if (!u || !dt) return; const G = c.air || c.wreck || c.lift ? '' : this.ground(c), k = c.v / 60 * dt, was = c.mud || 0; let m = was; if (G === 'mud') m = Math.min(1, m + k * (c.drift ? .16 : .022)); else if (G === 'dirt') m = m > .42 ? m : Math.min(.42, m + k * (c.drift ? .05 : .01)); else if (G === 'water') m = Math.max(0, m - dt * .03); if (c.skims || (c.d < -50 && !c.air && this.onLake(c))) m = 0; if (c.inPit) m = Math.max(0, m - dt * .5);
    c.mud = m; u.value.w = m; if (G === 'mud') c.mudT0 = 1; if (m !== was && G) c.mudT0 && this.T.wet ? u.value.set(.15, .1, .06, m) : u.value.set(.42, .31, .2, m);
  },

  // ---- drawing, and once per step ----
  place(c, dt) {
    skillBase.place.call(this, c, dt); this.dirty(c, dt); const g = c.G; if (c.fl) { g.translateY(.7); g.rotateX(-c.fl); g.translateY(-.7); } if (c.wall) g.rotateZ(-c.wall.q * c.wall.up * 1.12); if (c.yawA || c.fs) g.rotateY(-(c.yawA || 0) - (c.fs || 0));
  },
  view(dt) { for (const c of this.players) if (c.mount) { c.aimT = (c.aimT || 0) - dt; const a = c.aimT > 0 ? c.aim : 0, y = c.mount.rotation.y; c.mount.rotation.y = y + (((-a - y + Math.PI * 3) % TAU + TAU) % TAU - Math.PI) * Math.min(1, dt * 18); } skillBase.view.call(this, dt); const P = this.P, H = this.fx.hot; H.m.uniforms.cam.value.copy(P.vel); H.m.uniforms.px.value = this.ph; H.m.uniforms.asp.value = this.camera.aspect; P.wallC = damp(P.wallC || 0, P.wall ? P.wall.q * P.wall.up : 0, 5, dt); if (!P.out && Math.abs(P.wallC) > .01 && this.cam !== 1 && !this.peek()) { this.camera.translateX(-P.wallC * 3.2); this.camera.translateY(Math.abs(P.wallC) * .5); this.camera.rotateY(-P.wallC * .2); this.camera.rotateZ(P.wallC * .13); } },
  wreck(c, by, kind) { c.mis = c.reel = c.fl = c.fs = c.burn = c.yawA = 0; c.wall = null; if (c.misM) c.misM.visible = false; skillBase.wreck.call(this, c, by, kind); },
  resetCombos(old) { skillBase.resetCombos.call(this, old); this.vee = null; this.guestT = 0; for (const g of this.geese || []) g.G.visible = false; },
  extraStep(dt) {
    const F = []; for (const P of this.players) if (!P.lift && !P.space && !P.heli) { const m = TRK.basis(P.s, P.d, this.M).elements; F.push({ x: P.wpos.x, y: P.wpos.y + (P.onr ? P.h : 0), z: P.wpos.z, nx: m[4], ny: m[5], nz: m[6] }); } this.fx.hot.floor = F; /* the road that sparks bounce on */ skillBase.extraStep.call(this, dt); if (this.state !== 'race') { for (const P of this.players) if (P.mis > 0) { P.mis = 0; P.misM.visible = false; } /* over the finish line: down you come */ return; } for (const c of this.cars) if (!c.wreck) c.warm = 0;
    this.each(P => {
      if (P.wreck) return; if (!P.air && !P.lift) P.fl = P.fs = 0; this.onWall(P, dt); this.rod(P); if (P.v * 2.237 > (Save.mph || 0)) Save.mph = Math.floor(P.v * 2.237); this.sliding(P, dt); this.wetHome(P, dt); if (P.reel > 0) this.reelIn(P, dt); this.gliding(P, dt); this.visitor(P); if (!(P.mis > 0)) return; if (!P.air && !P.lift?.sim) { P.mis = 0; P.misM.visible = false; return; }
      P.mis -= dt; const p = P.body.localToWorld(new THREE.Vector3(0, -.28, -2.7)); for (let i = 0; i < 2; i++) this.fx.p(1, p, { x: P.vel.x * .6, y: 0, z: P.vel.z * .6 }, .28, 1.5, .3, i ? [4, 1.8, .4] : [5, 3.4, 1.4], .9); if (Math.random() < .6) this.fx.smoke(p, { x: 0, y: 0, z: 0 }, .9, .55, .4, 1.4); if (P.mis <= 0) this.loose(P);
    }); this.gooseStep(dt);
  },
});
