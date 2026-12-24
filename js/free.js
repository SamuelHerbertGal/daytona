// Freedom on the open roads. Leave the road in the air, through a side street, through a fence or over an edge, and you go where you point the car:
// over the valley, across a field, along a rooftop. Come down on any part of the road and you carry on from there. Loaded last, and only on those roads.
const freeBase = {}; for (const k of ['fly', 'bounds', 'tumble', 'eagle', 'liftStep', 'heliStep', 'view', 'place', 'land', 'useSpecial', 'raceReady', 'extraStep', 'fire', 'reelIn']) freeBase[k] = Game[k];
const turnOf = a => a - Math.round(a / TAU) * TAU, SOLID = new Map();
const mapSolids = () => { SOLID.done = 1; for (const b of TRK.solids || []) { const r = Math.hypot(b.w, b.l); for (let i = Math.floor((b.x - r) / 50); i <= Math.floor((b.x + r) / 50); i++) for (let j = Math.floor((b.z - r) / 50); j <= Math.floor((b.z + r) / 50); j++) { const k = i * 4096 + j; let L = SOLID.get(k); if (!L) SOLID.set(k, L = []); L.push(b); } } }; // the buildings are put up after this file loads
const inBox = (b, x, z, m = 0) => { const p = x - b.x, q = z - b.z, u = p * b.c - q * b.s, v = p * b.s + q * b.c; return Math.abs(u) < b.w + m && Math.abs(v) < b.l + m ? [u, v] : null; };
const solidAt = (x, z) => { let t = null; if (!SOLID.done && TRK.solids?.length) mapSolids(); for (const b of SOLID.get(Math.floor(x / 50) * 4096 + Math.floor(z / 50)) || []) if ((!t || b.top > t.top) && inBox(b, x, z)) t = b; return t; };
const NEAR = []; for (let s = 0; s < TRK.LEN; s += 8) { const p = TRK.pos(s, 0), h = TRK.head(s); NEAR.push([p.x, p.y, p.z, Math.cos(h), Math.sin(h), s]); }

Object.assign(Game, {
  // ---- where am I? ----
  nearRoad(p) { // the closest bit of road: s, d, and how high above it
    let b = null, m = 1e18; for (const q of NEAR) { const x = p.x - q[0], y = p.y - q[1], z = p.z - q[2], e = x * x + z * z + y * y * .4; if (e < m) { m = e; b = q; } }
    const x = p.x - b[0], z = p.z - b[2], s = b[5] + x * b[3] - z * b[4], h = TRK.head(s), o = TRK.pos(s, 0, 0, this.fv0 = this.fv0 || new THREE.Vector3()), d = (p.x - o.x) * Math.sin(h) + (p.z - o.z) * Math.cos(h); return { s, d, h: p.y - TRK.pos(s, d, 0, this.fv0).y };
  },
  slopeAt(s) { return TRK.slope ? TRK.slope(s) : 0; },

  // ---- leaving the road ----
  goFree(c, o = {}) {
    if (c.lift || c.wreck || c.out || this.state !== 'race') return; const h = TRK.head(c.s) - c.psi, at = TRK.pos(c.s, c.d, 0, new THREE.Vector3()); at.y += Math.max(0, c.h);
    c.lift = { free: 1, at, dir: new THREE.Vector3(Math.cos(h), 0, -Math.sin(h)), h, camH: h, v: Math.max(c.v, 4), v0: c.v, vy: (c.air ? c.vh : 0) + this.slopeAt(c.s) * c.v, tr: c.air ? c.tr : 0, up: c.air ? 1 : 0, airT: c.air ? c.airT : 0, t: 0, off: 0, stuck: 0, mix: 0, s0: c.s, from: c.from, bank: 0, hi: c.air ? c.peak || 0 : 0, rolling: c.air && Math.abs(c.tr) > 1.2 ? 1 : 0, ...o };
    c.air = 0; c.h = 3; c.vh = 0; c.drift = 0; c.onr = null; c.from = null; c.skims = 0; c.wall = null; c.over = 0; if (!Save.wild && !this.play) { Save.wild = 1; UI.msg('Off the road! Go where you like, then steer back', 1); }
  },
  tumble(c) { this.goFree(c); }, // over an open edge
  worth(c, side) { // only leave the road where there is something to reach
    if (TRK.trails?.some(t => t.q === side && c.s > t.a - 60 && c.s < t.b - 40)) return true; if (TRACK === 'city') return c.h > 5 || inStreet(c.s, 9); if (!RD.wild || !this.drops(c.s)) return false;
    const p = TRK.pos(c.s, side * (TRK.W / 2 + 26), 0, this.fv3 = this.fv3 || new THREE.Vector3()); return TRK.ground(p.x, p.z) < p.y - 7;
  },
  drops(s) { // is there anything to come down on over this edge?
    if (!TRK.drop) { TRK.drop = []; for (const a of NEAR) { let y = Math.abs(a[5] - 3000) < 130; for (const b of NEAR) { const n = b[5] - a[5]; if (n > 160 && n < 1500 && a[1] - b[1] > 12 && Math.hypot(a[0] - b[0], a[2] - b[2]) < 200) { y = true; break; } } TRK.drop.push(y); } } return !!TRK.drop[Math.min(NEAR.length - 1, Math.max(0, Math.round(s / 8)))];
  },
  bounds(c) {
    if (c.me && !c.lift && !c.wreck && !c.wall && !c.out && !this.auto && this.state === 'race') {
      const lim = TRK.W / 2 - c.wid / 2 + .42, e = TRK.W / 2 - lim, inn = RD.wrong ? RD.wrong[0] + e : -lim, q = c.d > lim ? 1 : c.d < inn ? -1 : 0, side = Math.sign(c.d), push = c.psi * side;
      if (c.air && c.h > 1.1 && q && c.steer * side > .35 && this.worth(c, side)) return this.goFree(c);
      if (!c.air && !c.onr && inStreet(c.s, c.v < 32 ? 8 : 6) && (Math.abs(c.d) > lim - .3 && push > .1 || Math.abs(c.d) > lim - 2.5 && push > .3)) return this.goFree(c); // into a side street
      if (!c.air && !c.onr && RD.wild && this.worth(c, side) && c.nOn && c.steer * side > .5 && c.v * Math.sin(push) > RD.fence && !inPitZone(c.s) && !inSpur(c.s)) { const p = TRK.pos(c.s, c.d + side, .8); this.fx.sparks(p, c.vel, 24, 10); for (let i = 0; i < 16; i++) this.fx.p(0, p, { x: c.vel.x * .7 + (Math.random() - .5) * 14, y: 3 + Math.random() * 7, z: c.vel.z * .7 + (Math.random() - .5) * 14 }, 1.2, .35, .3, RD.dust ? [.42, .3, .18] : [.6, .62, .64], 1, 16); Snd.play('crash', .9); this.shake = .8; c.v *= .9; this.award('stunt', RD.wild ? 'Over the edge' : 'Through the fence', 500, false); this.goFree(c); c.lift.vy += 4; c.lift.up = 1; return; }
    }
    return freeBase.bounds.call(this, c);
  },
  fly(c, dt, inp) { // high up, the car holds its own heading instead of bending round with the road
    const p = c.psi; freeBase.fly.call(this, c, dt, inp); if (!c.me || c.homing || c.meteor || c.mis > 0 || this.auto) return; const k = smooth(2.5, 7, c.h) * (Math.abs(c.steer) > .3 ? 1 : c.d * c.psi > 0 ? 0 : .3); /* only if you steer: left alone, a jump follows the road */ c.psi = clamp(lerp(c.psi, p + (TRK.k(c.s) * c.v + c.steer * .5 - p * .2) * dt, k), -1.3, 1.3);
  },
  eagle(c) { // faster than 350 mph the mountain cannot hold you: over the valley, and you choose where to come down
    this.goFree(c, { eagle: 1 }); if (!c.lift) return; c.lift.vy += 30; c.lift.v = Math.min(c.v, 215); c.eagleT = this.time + 12; this.shake = 1; this.flash = .25; Snd.play('nitro'); Snd.noise(200, 1800, 2.6, 1); this.big('OFF THE MOUNTAIN!'); this.secret('eagle', 1);
  },
  heliStep(c, dt, inp) { // the air taxi: you are the pilot
    const S = c.heli; c.heli = null; this.heliT = 1e9; c.air = 1; c.vh = 0; c.psi = 0; this.goFree(c, { heli: 14, hold: 0 }); if (!c.lift) { c.heli = S; return freeBase.heliStep.call(this, c, dt, inp); } UI.msg(`You have the controls! Hold ${this.slowKey()} to let go`, 1);
  },

  fire(c, w, back) { // the grapple hook reaches the helicopter from out here too
    const L = c.lift; if (c.me && L?.free && L.up && !L.heli && w.id === 'hook' && !c.wreck && !c.reel && !this.players.some(p => p.heli || p.lift?.heli) && this.time > (this.heliT || 0)) { const t = this.target(c, false, w.range); if (!t || t.civ) { c.reel = 1.1; Snd.tone(300, 1500, .4, .25, 'sawtooth'); UI.msg('Got the helicopter!', 1); return; } }
    return freeBase.fire.call(this, c, w, back);
  },
  reelIn(c, dt) {
    const L = c.lift; if (!L?.free) return freeBase.reelIn.call(this, c, dt); if (c.wreck || !L.up) { c.reel = 0; return; } c.reel -= dt; L.vy = Math.max(L.vy, 3); const a = L.at.clone(); a.y += 1.4; L.pull = L.pull || new THREE.Vector3(14, 26, 0); L.pull.multiplyScalar(Math.exp(-1.6 * dt)); const b = L.at.clone().addScaledVector(L.dir, 9 + L.pull.x); b.y += 5 + L.pull.y; L.cop = b; /* it swoops in from ahead and above */ this.fx.beam(a, b, 0xd8dce0, .06, .04);
    if (c.reel > 0) return; c.reel = 0; c.wing = c.mis = c.fl = 0; L.tr = 0; L.heli = 14; L.hold = 0; this.heliT = 1e9; this.shake = .5; UI.msg(`Hooked! Now you fly it. Hold ${this.slowKey()} to let go`, 1); this.award('stunt', 'Helicopter landing', 4000); this.secret('skyhook');
  },

  // ---- never lost: the road ahead always pulls a little, and more the further out you are ----
  guide(c, L, dt, st) {
    const N = L.near; if (!N) return; const V = this.fv2 = this.fv2 || new THREE.Vector3(), out = Math.abs(N.d) - TRK.W / 2, street = TRACK === 'city' && inStreet(N.s, 10); let T = null, wide = RD.wild ? 75 : 34;
    if (L.eagle) TRK.pos(Math.min(TRK.LEN - 300, L.s0 + 1100), 0, 0, T = V);
    else if (RD.wild && L.up) { const lo = this.below(L); if (lo) T = V.copy(lo); }
    if (!T) TRK.pos(N.s + clamp(25 + L.v * .8, 30, 90), 0, 0, T = V); const e = turnOf(L.h - Math.atan2(-(T.z - L.at.z), T.x - L.at.x)), far = smooth(8, wide, out), away = st * e < 0; /* steering away from the race? */
    if (street && out > 0) return; const k = (Math.abs(st) > .3 && away ? .15 + 2.4 * far * far : .5 + 1.5 * far) * (L.heli ? .6 : 1); L.h -= clamp(e, -1.2, 1.2) * k * dt; if (away) L.h += st * far * (L.up ? .55 : 1.4) * dt * .8;
  },
  below(L) { // a lower stretch of the pass that this flight can reach
    if (L.t < (L.lowT || 0)) return L.low; L.lowT = L.t + .25; let b = null, m = 1e9; const fx = Math.cos(L.h), fz = -Math.sin(L.h); for (const q of NEAR) { const n = q[5] - L.s0; if (n < 160 || n > 1500) continue; const x = q[0] - L.at.x, y = L.at.y - q[1], z = q[2] - L.at.z, D = Math.hypot(x, z); if (y < 4 || D > 210 || D > y * 6 + 60 || x * fx + z * fz < D * .2) continue; const w = D + Math.abs(x * fz - z * fx) * .6; if (w < m) { m = w; b = q; } } return L.low = b ? new THREE.Vector3(b[0], b[1], b[2]) : null;
  },

  // ---- one step of going where you like ----
  liftStep(c, dt, inp) {
    const L = c.lift; if (!L.free) return freeBase.liftStep.call(this, c, dt, inp); inp = inp ? { ...inp, brk: inp.brk || inp.hold } : { steer: 0 }; const at = L.at, x0 = at.x, y0 = at.y, z0 = at.z; L.t += dt; L.mix = Math.min(1, L.mix + dt * 2.6); c.steer = damp(c.steer, inp.steer || 0, 8, dt); c.ax = c.yaw = c.slip = c.psi = 0; c.h = 3; c.vh = 0;
    const st = c.steer, wing = c.wing > 0; if (L.heli) this.pilot(c, L, dt, inp); else if (L.up) this.soar(c, L, dt, inp, wing); else this.roam(c, L, dt, inp);
    this.guide(c, L, dt, st); const fx = Math.cos(L.h), fz = -Math.sin(L.h); at.x += fx * L.v * dt; at.z += fz * L.v * dt; if (L.up) at.y += L.vy * dt;
    // buildings: solid from the side, a place to land from above
    let b = solidAt(at.x, at.z); if (b && at.y < b.top - 1.3) { const o = inBox(b, x0, z0, 60) || [0, 0], alongX = Math.abs(o[0]) - b.w < Math.abs(o[1]) - b.l; /* which face */ const hb = Math.atan2(b.s, b.c), a = turnOf(L.h - hb), sq = Math.abs(alongX ? Math.sin(a) : Math.cos(a)), hit = sq * Math.abs(L.v), nose = !L.up && sq > .7; if (!nose) L.h = hb + (alongX ? -a : Math.PI - a); /* glance off, or stop with your nose against it */ at.x = x0; at.z = z0; if (solidAt(at.x, at.z) === b) { const w = b.w + 1.4 - Math.abs(o[0]), l = b.l + 1.4 - Math.abs(o[1]), u = w < l ? Math.sign(o[0] || 1) * w : 0, v = w < l ? 0 : Math.sign(o[1] || 1) * l; at.x += u * b.c + v * b.s; at.z += -u * b.s + v * b.c; } L.v *= nose ? -.3 : hit > 6 ? .5 : .9; if (hit > 6) { this.fx.sparks(at.clone().setY(at.y + .6), c.vel, 20, 9); Snd.play('crash', Math.min(1, hit / 25)); this.shake = Math.min(1, hit * .03); if (!(L.sore > L.t)) { L.sore = L.t + 1; this.bang(c, Math.min(18, (hit - 5) * .45)); } if (c.wreck) return; } b = null; }
    const G = TRK.ground(at.x, at.z), lost = !(G > -1e4), gy = b ? Math.max(b.top, G) : G; if (lost || (RD.river && G < -3 && at.y < -2.6)) { if (!lost) { this.fx.sparks(at, c.vel, 6, 5); for (let i = 0; i < 40; i++) this.fx.p(0, at, { x: (Math.random() - .5) * 14, y: 4 + Math.random() * 11, z: (Math.random() - .5) * 14 }, 1, .8, 3.4, [.78, .88, .95], .7, 15, .5); Snd.noise(3200, 400, .7, .8); this.bang(c, 15); } return this.goHome(c, lost ? 'That is as far as the world goes' : 'Splash! Back to the road'); }
    const ah = 2.2, g1 = TRK.ground(at.x + fx * ah, at.z + fz * ah), gs = b ? 0 : clamp((g1 - G) / ah, -2, 2);
    if (L.up) { if (at.y <= gy) { const imp = (gs * L.v - L.vy) / Math.hypot(1, gs); at.y = gy; if (L.heli) { at.y += .5; L.vy = 20; L.v *= .92; } else this.thud(c, L, imp, gs, b); if (c.wreck || c.lift !== L) return; } else if (!L.heli) { L.airT += dt; L.hi = Math.max(L.hi, at.y - gy); } }
    else { const vy = (y0 - (L.y1 ?? y0)) / dt, fall = y0 + (L.vy - 20 * dt) * dt; if (gy < fall - .12 && Math.abs(L.v) > 9) { L.up = 1; L.airT = 0; L.tr = 0; at.y = fall; L.vy -= 20 * dt; } else { at.y = gy; L.vy = clamp((gy - y0) / dt, -60, 28); } }
    // how the car sits: nose along its path in the air, flat on the slope on the ground
    const pitch = L.up ? clamp(L.vy / Math.max(L.v, 25), -.7, .7) * .8 : gs; L.nose = damp(L.nose ?? pitch, pitch, L.up ? 4 : 12, dt); L.dir.set(fx, L.nose, fz).normalize(); const side = L.up || b ? 0 : (TRK.ground(at.x - fz * 1.2, at.z + fx * 1.2) - TRK.ground(at.x + fz * 1.2, at.z - fx * 1.2)) / 2.4; L.bank = damp(L.bank, clamp(side, -.8, .8), 8, dt); c.slide = L.up ? damp(c.slide || 0, 0, 5, dt) : damp(c.slide || 0, st * smooth(12, 30, L.v) * .4, 5, dt); c.v = Math.abs(L.v);
    this.sights(c, L, b); if (c.lift !== L) return; const N = this.nearRoad(at), hw = TRK.W / 2, lim = hw - c.wid / 2; if (Math.abs(N.s - c.s) < 200) { c.s = TRK.long ? N.s : c.s + lapGap(N.s, c.s); c.d = clamp(N.d, -hw, hw); } L.near = N; const street = TRACK === 'city' && (inStreet(N.s, 14) || !!b); L.dd = Math.abs(N.d) - (L.wasD ?? Math.abs(N.d)); L.wasD = Math.abs(N.d);
    const on = Math.abs(N.d) < lim - .2 && N.s > 0 && N.s < TRK.LEN + (TRK.long ? 400 : 9); if (on && L.t > .35 && !L.heli) { if (L.up ? N.h < 2 + Math.max(0, -L.vy) * .06 && N.h > -4 && L.vy < 6 + this.slopeAt(N.s) * L.v : Math.abs(N.h) < 5 && (L.dd < 0 || Math.abs(N.d) < lim - 1.6)) return this.rejoin(c, L, N); }
    if (!L.up) { L.off += dt; L.stuck = Math.abs(L.v) < 3 ? L.stuck + dt : 0; if (L.stuck > 1.2 || (L.off > (TRACK === 'city' && !b ? 3 : 5) && !(street && !b))) return this.goHome(c); }
    /* nothing out here, or too far down to climb back: straight back into the race */ const busy = street || L.eagle || L.heli || c.wing > 0 || (L.up && RD.wild && this.below(L)); L.lost = !street && !L.eagle && (Math.abs(N.d) - hw > (RD.wild ? 110 : 60) || (N.h < -22 && !(L.up && this.below(L)))) || (!busy && L.t > 4.5) ? (L.lost || 0) + dt : 0; if (L.lost > (RD.wild ? 1 : .4)) this.goHome(c);
  },
  soar(c, L, dt, inp, wing) {
    const st = c.steer; c.dive = wing && !!inp.brk && !c.airB; if (c.dive) c.dived = 1; const deep = L.near ? L.at.y - TRK.ground(L.at.x, L.at.z) : 0; L.h -= st * (wing ? 1.05 : .55) * dt; L.vy -= this.gravity(c) * (L.eagle && !c.meteor ? .55 : 1) * dt;
    if (wing && !c.dive) { L.vy = Math.max(L.vy, deep > 28 ? 1.2 : -3); L.v = Math.max(L.v, Math.min(92, L.v + 14 * dt)); if (deep > 28) { L.ridge = (L.ridge || 0) + dt; c.wing = Math.max(c.wing, L.ridge < 5 ? .8 : 0); if (L.ridge > 1.5 && !L.ridged && RD.wild) { L.ridged = 1; this.secret('ridge'); } } } // wind blowing up the cliff carries you a little longer
    else if (c.rkt > 0 && L.v < 206) L.v += (c.nOn ? 34 : 24) * dt; else L.v += (inp.nitro ? 5 : -1.5) * dt; L.v = Math.max(8, L.v);
    const turn = Math.abs(inp.steer) > .5; if (!inp.brk) L.held = 0; if (!turn) L.rolling = 0; /* out here steering steers; add the brake to roll */ this.tumbling(c, dt, inp.flip && !turn && !L.held && !wing && !c.meteor); if (wing) L.tr = damp(L.tr, st * .55, 5, dt); else if (turn && (L.rolling || (inp.brk && !L.held))) { L.rolling = 1; L.tr += inp.steer * 6.9 * dt; } else L.tr = damp(L.tr, Math.round(L.tr / TAU) * TAU + st * .45, 5.5, dt); if (L.eagle || c.meteor) for (let i = 0; i < 3; i++) this.fx.p(1, { x: L.at.x + (Math.random() - .5) * 3, y: L.at.y + .6 + Math.random(), z: L.at.z + (Math.random() - .5) * 3 }, { x: c.vel.x * .85, y: c.vel.y * .85, z: c.vel.z * .85 }, .4, 2, .5, i % 2 ? [4, 1.4, .2] : [4, 2.6, .5], .8);
  },
  roam(c, L, dt, inp) { // driving on grass, rock or a roof: slower, looser, but anywhere
    const street = TRACK === 'city', top = c.rkt > 0 ? 95 : (street ? 50 : 56) + (inp.nitro ? 20 : 0); if (inp.brk && L.v < 1) L.v = Math.max(-8, L.v - 9 * dt); else L.v += ((inp.thr && !inp.brk ? c.rkt > 0 ? 34 : inp.nitro ? 22 : 13 : 0) - (inp.brk ? 24 : 0)) * dt; if (!inp.thr && !inp.brk && L.v > 0) L.v = Math.max(0, L.v - 5 * dt); if (L.v > top) L.v = damp(L.v, top, street ? .8 : 1.1, dt);
    if (L.v < 0 && !inp.brk) L.v = damp(L.v, 0, 4, dt); const gs = L.nose || 0; L.v -= 17 * gs / Math.hypot(1, gs) * dt; L.h -= c.steer * (street ? 1.7 : 1.45) * clamp(L.v / 12, -.6, 1) * (L.v > 30 ? 30 / L.v : 1) * dt; c.fl = 0; L.tr = damp(turnOf(L.tr), 0, 9, dt); this.shake = Math.max(this.shake, street ? 0 : Math.min(.3, L.v * .005)); c.spin += L.v * dt * 2;
    if (!street && Math.abs(L.v) > 7 && Math.random() < .8) { const p = L.at.clone().addScaledVector(L.dir, -1.8), t = this.T.snow ? [.86, .9, .95] : RD.wild ? [.4, .36, .3] : [.36, .29, .17]; this.fx.p(0, p, { x: c.vel.x * .3 + (Math.random() - .5) * 4, y: 1.5 + Math.random() * 2, z: c.vel.z * .3 + (Math.random() - .5) * 4 }, 1, .7, 3.4, t, .36); if (Math.random() < .5) this.fx.p(0, p, { x: c.vel.x * .6 + (Math.random() - .5) * 7, y: 3 + Math.random() * 5, z: c.vel.z * .6 + (Math.random() - .5) * 7 }, .8, .13, .1, t.map(v => v * .5), 1, 18); }
  },
  pilot(c, L, dt, inp) {
    const gy = Math.max(TRK.ground(L.at.x, L.at.z), TRK.ground(L.at.x + L.dir.x * 90, L.at.z + L.dir.z * 90), solidAt(L.at.x, L.at.z)?.top ?? -1e4, solidAt(L.at.x + L.dir.x * 60, L.at.z + L.dir.z * 60)?.top ?? -1e4); L.heli -= dt; L.h -= c.steer * .95 * dt; L.v = damp(L.v, inp.brk ? 24 : inp.nitro ? 100 : 68, inp.brk ? 2.4 : 1.2, dt); L.vy = clamp((gy + (TRACK === 'city' ? 13 : 24) - L.at.y) * 1.2, -14, 34); L.tr = damp(L.tr, c.steer * .3, 4, dt); L.up = 1; L.hold = inp.brk ? L.hold + dt : 0;
    if (L.heli <= 0 || (L.hold > .7 && L.t > 1)) { L.heli = 0; L.tr = 0; L.vy = 2; L.airT = 0; L.held = 1; c.airB = 1; UI.msg('Bombs away!', 1); Snd.play('nitro'); }
  },
  bang(c, d) { const L = c.lift; c.lift = null; const i = c.inv; this.hurt(c, d, null, 1); if (!c.wreck) c.lift = L; else { const N = this.nearRoad(L.at); c.s = TRK.long ? clamp(N.s, 5, TRK.LEN) : c.s + lapGap(N.s, c.s); c.d = clamp(N.d, -7, 7); c.h = 0; c.psi = c.tr = 0; this.camPos = null; } },
  thud(c, L, imp, gs, b) { // coming down somewhere that is not the road
    const off = Math.max(Math.abs(turnOf(L.tr)), Math.abs(turnOf(c.fl || 0))), rolls = Math.abs(Math.round(L.tr / TAU)), n = Math.round((c.fl || 0) / TAU); L.up = 0; L.vy = gs * L.v; L.v *= clamp(1 - (imp - 6) * .012, .45, .97); c.fl = 0; this.shake = Math.min(1, .2 + imp * .025); Snd.play('crash', clamp(imp / 30, .25, 1)); for (let i = 0; i < 16; i++) this.fx.smoke(L.at, { x: c.vel.x * .4 + (Math.random() - .5) * 10, y: 1, z: c.vel.z * .4 + (Math.random() - .5) * 10 }, 1.3, .5, .35); if (b) this.fx.sparks(L.at, c.vel, 16, 8);
    if (c.meteor) { this.slam(c, c.meteor); c.meteor = 0; } else { if (c.wing > 0 && c.dived) { this.diveBomb(c); } else if (off > 1.1) { UI.msg('Bad landing!'); L.v *= .7; this.bang(c, 18); } else if (imp > 26 && !(L.sore > L.t)) { L.sore = L.t + 1.5; this.bang(c, Math.min(26, (imp - 26) * .7)); } if (c.wreck) return; } c.wing = c.dived = 0; if (c.charged > 0) this.discharge(c);
    if (off <= 1.1) { if (L.hi > 30.5) this.feat('high'); if (L.from?.tw && TRACK === 'dirt') this.feat('twist'); if (L.airT > .9) this.award('stunt', b ? 'Rooftop landing' : 'Wild landing', (b ? 1500 : 400) + Math.min(5, L.airT) * 300); if (rolls) this.award('stunt', rolls > 1 ? `${rolls} barrel rolls` : 'Barrel roll', 800 * rolls * rolls); if (rolls >= 3) this.feat('roll'); this.flipped(n, rolls); this.spun(rolls); }
    if (L.eagle) { L.eagle = 0; this.award('stunt', 'Off the mountain', 5000); c.rkt = 0; return this.goHome(c); }
    if (b && off <= 1.1) { const R = c.roofSet = c.roofSet || new Set(); if (!R.has(b)) { R.add(b); if (b.barn) this.secret('cat'); if (b.temple) this.temple(c); if (TRACK === 'city' && R.size === 3) this.secret('hopper'); } }
    L.tr = 0; L.airT = 0; L.hi = 0; L.from = null;
  },
  temple(c) { for (const [f, t] of [[196, 0], [294, 300], [392, 600]]) setTimeout(() => Snd.tone(f, f * .99, 2.6, .28, 'sine'), t); c.hp = c.hpMax; c.nitro = 1; this.giveSpecial(); this.secret('temple'); },
  sights(c, L, b) { // places worth finding
    const C = TRK.crop; if (C && !L.crop && !L.up && Math.hypot(L.at.x - C[0], L.at.z - C[1]) < 24) { L.crop = 1; if (!c.cropped) { c.cropped = 1; this.flash = .5; for (let i = 0; i < 12; i++) setTimeout(() => Snd.tone(300 + (i * 5 % 7) * 90, 300 + (i * 3 % 7) * 90, .16, .16, 'sine'), i * 110); this.giveSpecial(); this.secret('crop'); } }
    const N = L.near; if (TRACK === 'city' && N && !L.up && !b && inStreet(N.s, 9) && Math.abs(N.d) > TRK.W / 2 + 128) { const k = Math.round(N.s / 40) + (N.d > 0 ? 'r' : 'l'), S = c.alleys = c.alleys || new Set(); if (!S.has(k)) { S.add(k); this.award('cash', 'Hidden cash', 1500); if (S.size === 1) this.giveSpecial(); this.secret('alley'); } }
  },

  // ---- back on the road ----
  rejoin(c, L, N) {
    c.lift = null; const s1 = TRK.long ? N.s : L.s0 + lapGap(N.s, L.s0), cut = s1 - L.s0, hop = !L.up && !inStreet(N.s, 9); c.s = TRK.long ? N.s : c.s + lapGap(N.s, c.s); c.d = N.d; const psi = turnOf(TRK.head(c.s) - L.h); c.v = Math.max(3, L.v); if (L.v < 0) c.v = 3;
    c.air = L.up || hop ? 1 : 0; c.h = c.air ? Math.max(N.h, hop ? .7 : .05) : 0; c.vh = hop ? 3.5 : L.up ? L.vy - this.slopeAt(c.s) * c.v : 0; c.airT = L.up ? L.airT : 0; c.tr = L.up ? L.tr : 0; c.peak = L.hi; c.from = L.up ? L.from?.tw ? L.from : L.from?.lap ? null : { free: 1 } : { free: 1, jump: 1 }; c.psi = psi; this.square(c); this.camFrom(c, L); this.cd = null; if (L.wasOff || L.off > 8) this.secret('scenic');
    if (L.eagle) { this.award('stunt', 'Off the mountain', c.eagled ? 4000 : 15000); c.eagled = 1; this.slam(c, 2); c.rkt = 0; c.v = Math.min(c.v, 88); c.inv = 1.8; }
    const straight = L.at.distanceTo(TRK.pos(L.s0, 0, 0, this.fv0)); if (cut > 250 && cut > straight * 1.35) { this.award('stunt', `Shortcut: ${Math.round(cut)} m`, Math.min(6000, cut * 5)); if (RD.wild) this.secret('goat'); }
  },
  square(c) { if (Math.abs(c.psi) < .45) return; const p = c.psi; c.psi = Math.sign(p) * .3; c.yawA = (c.yawA || 0) + p - c.psi; c.v *= Math.max(.5, Math.cos(Math.min(1.5, Math.abs(p)))); }, // land crooked and the car swings round to face along the road
  land(c) { freeBase.land.call(this, c); if (c.me && !c.wreck && !c.air) this.square(c); },
  goHome(c, why) { const L = c.lift; if (!L || c.wreck) return; const N = this.nearRoad(L.at); c.lift = null; const s1 = TRK.long ? N.s : L.s0 + lapGap(N.s, L.s0), keep = L.s0 + Math.min(L.t, 9) * clamp(L.v0 || 0, 30, 95) * .92; /* leaving the road never costs you your place */ c.s = Math.max(s1, keep); if (TRK.long) c.s = clamp(c.s, 5, TRK.LEN - 5); c.d = 0; c.psi = c.tr = c.fl = c.h = c.vh = c.air = c.wing = c.meteor = c.slide = 0; c.v = clamp(Math.max(L.v, L.v0 || 0) * .92, 34, 85); c.inv = 2; this.flash = .5; this.camPos = null; this.cd = null; if (why) UI.msg(why); },

  // ---- specials, camera, map ----
  useSpecial() { // specials work off the road too
    const P = this.P, L = P?.lift; if (!L?.free) return freeBase.useSpecial.call(this); if (!P.sp) return; const y = Math.max(TRK.ground(L.at.x, L.at.z), solidAt(L.at.x, L.at.z)?.top ?? -1e5); P.lift = null; P.air = L.up; P.h = Math.max(0, L.at.y - y); P.vh = 0; P.v = L.v; try { freeBase.useSpecial.call(this); } finally { if (P.space || P.ride || P.heli || P.wreck || P.lift) { /* that took you somewhere else */ } else { L.vy += P.vh; L.v = P.v; if (P.air) { if (!L.up) L.vy = Math.max(L.vy, P.vh); L.up = 1; } if (L.heli && P.wing > 0) L.heli = 0; P.lift = L; P.air = 0; P.h = 3; P.vh = 0; } }
  },
  camFrom(c) { c.camB = { t: 1, p: null }; },
  place(c, dt) { freeBase.place.call(this, c, dt); const L = c.lift; if (L?.free) { if (L.bank) c.G.rotateZ(L.bank); if (c.slide) c.G.rotateY(-c.slide); } if (c.me && c.camB) c.camB.t = Math.max(0, c.camB.t - dt * 1.7); },
  view(dt) {
    freeBase.view.call(this, dt); const P = this.P, L = P.lift, C = this.camera; if (P.out || this.orbit) return; const V = this.fv1 = this.fv1 || [new THREE.Vector3(), new THREE.Vector3(), new THREE.Quaternion()], back = this.keys.back || this.touch.back ? -1 : 1;
    if (L?.free) {
      L.camH += turnOf(L.h - L.camH) * (1 - Math.exp(-(L.up ? 4 : 5) * dt)); const x = Math.cos(L.camH), z = -Math.sin(L.camH), D = (7.6 + Math.min(4, L.v * .03)) * back, a = V[0].set(L.at.x - x * D, L.at.y + 2.9 - clamp(L.nose || 0, -.6, .4) * 4.5, L.at.z - z * D), g = Math.max(TRK.ground(a.x, a.z), solidAt(a.x, a.z)?.top > L.at.y + 2 ? -1e5 : solidAt(a.x, a.z)?.top ?? -1e5); a.y = Math.max(a.y, g + 1.3); if (solidAt(a.x, a.z)?.top > a.y) for (let f = .9; f > .2; f -= .1) { const X = L.at.x - x * D * f, Z = L.at.z - z * D * f; if (!(solidAt(X, Z)?.top > a.y) || f < .35) { a.x = X; a.z = Z; a.y += (1 - f) * 2.5; break; } } /* never inside a building */ const b = V[1].set(L.at.x + x * 8 * back, L.at.y + 1 + clamp(L.nose || 0, -.7, .5) * 7, L.at.z + z * 8 * back), k = smooth(0, 1, L.mix); V[2].copy(C.quaternion); C.position.lerp(a, k); const sh = this.shake * this.shake * .4; C.position.x += (Math.random() - .5) * sh; C.position.y += (Math.random() - .5) * sh; C.up.set(0, 1, 0); C.lookAt(b); C.quaternion.slerpQuaternions(V[2], C.quaternion.clone(), k);
      P.camB = null; P.camL = { p: C.position.clone().sub(P.wpos), q: C.quaternion.clone() };
    } else if (P.camB && P.camL) { const B = P.camB, k = smooth(0, 1, B.t); if (B.t <= 0) P.camB = P.camL = null; else { V[0].copy(P.camL.p).add(P.wpos); V[0].y += Math.max(0, P.h) ; C.position.lerp(V[0], k); C.quaternion.slerp(P.camL.q, k); } }
  },
  raceReady(old) { freeBase.raceReady.call(this, old); for (const c of this.players) { c.roofSet = c.alleys = null; c.cropped = c.eagled = 0; c.camB = c.camL = null; } },
  extraStep(dt) {
    freeBase.extraStep.call(this, dt); const Q = this.players.find(p => p.reel > 0 && p.lift?.cop); if (Q && this.heliM) { this.heliM.position.copy(Q.lift.cop); this.heliM.rotation.set(.1, Q.lift.h - Math.PI / 2 + Math.PI, 0); } const P = this.players.find(p => p.lift?.heli); if (P && this.heliM) { const L = P.lift, m = this.heliM; m.position.copy(L.at); m.position.y -= .1; m.rotation.set(0, L.h - Math.PI / 2 + Math.PI, 0); m.rotateX(.08); m.rotateZ(L.tr * .5); for (const r of this.rotors) r.rotation.y += dt * 38; }
  },
});
