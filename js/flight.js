// Free flight in the mountains: off a big jump the car flies where you point it and comes down wherever that is. Hands off, it drops back
// on the road it left. Turn it out over the valley, and straighten up in time, and you miss the bends. On a slope it slides down to the
// next road below. Nothing here picks a landing place for you.
const FREE = TRACK === 'pass', flyBase = {}; for (const k of ['leap', 'cutting', 'eagle', 'liftStep', 'view']) flyBase[k] = Game[k];

Object.assign(Game, {
  leap(c, r) {
    if (!FREE || !c.me) return flyBase.leap.call(this, c, r); const v = Math.max(c.v, 32), g = 16, fall = -TRK.slope(c.s) * v;
    this.release(c, { r, v, g, vy: clamp(95 / v * g - fall, 2, 13) }); /* a fast car flies flatter: with your hands off you are down again before the bend */ this.shake = .5; Snd.play('nitro'); Snd.noise(300, 1500, 1.6, .6, 'bandpass');
  },
  cutting(c, dt) { // from an ordinary hop: steering out over the drop starts the same kind of flight
    if (!FREE) return flyBase.cutting.call(this, c, dt); if (c.airT >= .1) c.hands = 1; /* being in line with a later road is not enough */ if (!flyBase.cutting.call(this, c, dt)) return false; const L = c.lift; if (!L?.cut) return true;
    const p = L.p, T = p.D / 1.055 * 1.16 / L.v, y0 = p.at(0).y, y1 = p.at(1).y - y0, up = (4 * (p.at(.5).y - y0) - y1) / T, g = 2 * (up * T - y1) / T / T; this.release(c, { v: L.v, g, vy: up, at: p.at(0), tr: L.tr }); return true;
  },
  eagle(c) { if (FREE && !(Math.abs(c.steer) > .5 && !c.airS)) return; return flyBase.eagle.call(this, c); }, // off the mountain only if you steer for it
  eagleAim(c, s) { // only road that lies where the car points, on the side you steer to
    if (!FREE) return true; const p = TRK.pos(s, 0, 0, this.flyV2 = this.flyV2 || new THREE.Vector3()), off = turnBy(TRK.head(c.s) - c.psi - Math.atan2(-(p.z - c.wpos.z), p.x - c.wpos.x)) * Math.sign(c.steer); return off > .02 && off < .4;
  },
  release(c, o) {
    const at = o.at || TRK.pos(c.s, c.d + (c.sk || 0), c.h, new THREE.Vector3()), a = TRK.head(c.s) - c.psi, R = []; for (let s = c.s - 30, V = new THREE.Vector3(); s < Math.min(c.s + 2600, TRK.LEN + 200); s += 6) { TRK.pos(s, 0, 0, V); R.push([V.x, V.z, V.y, s]); }
    c.lift = { sim: 1, own: 1, r: { s: c.s, d: c.d, leap: o.r?.leap || { s: c.s, name: '', pay: 0 } }, jump: o.r, R, s0: c.s, a, a0: a, v: o.v, v0: o.v, vy: o.vy, g: o.g, at, dir: new THREE.Vector3(Math.cos(a), .1, -Math.sin(a)), k: 0, t: 0, tr: o.tr || 0, down: 0, look: 0 };
    c.air = 0; c.from = null; c.onr = null; c.exit = null; c.h = Math.max(c.h, 1); c.vh = 0; c.breeze = c.drift = c.over = 0; c.wing = 0;
  },
  flyUnder(L, x, z, y = 1e9, from = L.s0) { // the piece of road nearest to this point, no higher than y. d = metres right of its middle
    let b = null, m = 1e9; for (const r of L.R) { if (r[3] < from || r[2] > y) continue; const q = (r[0] - x) ** 2 + (r[1] - z) ** 2; if (q < m) { m = q; b = r; } } if (!b) return null;
    let s = b[3]; const V = this.flyV1 = this.flyV1 || new THREE.Vector3(); for (let i = 0; i < 2; i++) { const h = TRK.head(s); TRK.pos(s, 0, 0, V); s += clamp((x - V.x) * Math.cos(h) - (z - V.z) * Math.sin(h), -5, 5); } const h = TRK.head(s); TRK.pos(s, 0, 0, V); const d = (x - V.x) * Math.sin(h) + (z - V.z) * Math.cos(h);
    return { s, d, y: Math.abs(d) < 14 ? TRK.pos(s, d, 0, V).y : V.y, far: Math.hypot(x - V.x, z - V.z) };
  },
  flyFloor(L, x, z, y) { // what is under the car: road, a roof or the mountain
    const q = this.flyUnder(L, x, z), on = !!q && Math.abs(q.d) < TRK.W / 2 + .6; let f = on ? q.y : TRK.ground(x, z), wall = null; if (!on) for (const b of TRK.solids) { const X = x - b.x, Z = z - b.z; if (Math.abs(X) > 60 || Math.abs(Z) > 60 || Math.abs(X * b.c - Z * b.s) > b.w + 1 || Math.abs(X * b.s + Z * b.c) > b.l + 1) continue; if (y > b.top - 1.5) f = Math.max(f, b.top); else wall = b; }
    let way = null; if (!on) for (const W of WAYS) { if (Math.hypot(x - W.mid.x, z - W.mid.z) > W.mid.r + 20) continue; const w = W.find(x, z); if (w.u < 3 || w.u > W.n - 5 || Math.abs(w.x) > W.wide(w.u) + .5) continue; const h = W.pos(w.u, w.x, 0, this.flyV3 = this.flyV3 || new THREE.Vector3()).y; if (y > h - 2.5) { way = { W, u: w.u, x: w.x }; f = h; wall = null; } } // a side trip in the way: you can land in it
    return { f, on, q, wall, way };
  },
  foresee(L) { // where it comes down if you hold this course
    let x = L.at.x, y = L.at.y, z = L.at.z, vy = L.vy; for (let t = 0; t < 8; t += .06) { x += Math.cos(L.a) * L.v * .06; z -= Math.sin(L.a) * L.v * .06; vy -= L.g * .06; y += vy * .06; const F = this.flyFloor(L, x, z, y); if (y <= F.f) return { s: F.q?.s, d: F.q?.d, on: F.on, t }; } return null;
  },
  liftStep(c, dt, inp) {
    const L = c.lift; if (L.sim) return this.freeStep(c, dt, inp); flyBase.liftStep.call(this, c, dt, inp); if (L.backTo == null) return;
    if (!c.lift) { c.s = L.backTo; return; } const f = TRK.ground(L.at.x, L.at.z) + .6; if (L.at.y < f) { L.at.y = f; L.vy = Math.abs(L.vy) * .35; L.go.multiplyScalar(.75); this.dust(c, L, 6); } // it tumbles down the slope, not through it
  },
  freeStep(c, dt, inp) {
    const L = c.lift, st = inp?.steer || 0, rolling = inp?.roll || inp?.hold && Math.abs(st) > .3; L.t += dt; c.steer = damp(c.steer, st, 8, dt); c.psi = c.ax = c.yaw = c.slip = 0; if (inp?.nitro) L.v = Math.min(L.v0 * 1.3, L.v + 24 * dt); else if (!L.down) c.nitro = Math.min(1, c.nitro + dt * .1);
    if (!L.down) { // in the air
      if (inp?.roll) L.tr += st * 5.4 * dt; else L.tr = damp(L.tr, Math.round(L.tr / TAU) * TAU + c.steer * .45, 5, dt); this.tumbling(c, dt, inp?.flip);
      if (!rolling) L.a = clamp(L.a - c.steer * .62 * dt, L.a0 - 1.5, L.a0 + 1.5); if (c.wing > 0) c.wing -= dt; L.vy -= (c.wing > 0 ? L.g * .4 : L.g) * dt;
    }
    const x = L.at.x, y = L.at.y, z = L.at.z; L.at.x += Math.cos(L.a) * L.v * dt; L.at.z -= Math.sin(L.a) * L.v * dt; if (L.down) L.vy -= 24 * dt; L.at.y += L.vy * dt; let F = this.flyFloor(L, L.at.x, L.at.z, L.at.y);
    if (F.wall) { L.at.x = x; L.at.z = z; L.v = Math.max(9, L.v * .5); L.down = L.down || 1e-3; this.shake = .8; Snd.play('crash', .7); this.fx.sparks(L.at, c.vel, 20, 8); L.a += (this.homeTurn(c, L) > 0 ? 1 : -1) * .5; F = this.flyFloor(L, x, z, L.at.y); }
    const up = (10 + L.v * .9) * dt + .3; if (F.f - L.at.y > up + (L.down ? 0 : 1)) { // too steep to run up: it is held back, loses speed and turns aside
      let gx = TRK.ground(x + 3, z) - TRK.ground(x - 3, z), gz = TRK.ground(x, z + 3) - TRK.ground(x, z - 3); const m = Math.hypot(gx, gz) || 1, X = L.at.x - x, Z = L.at.z - z; gx /= m; gz /= m; const into = Math.max(0, X * gx + Z * gz), back = into + 5 * dt;
      if (!L.down) this.shake = .8; const step = Math.hypot(X, Z) || 1; L.v = Math.max(Math.min(L.v, 20), L.v * (1 - into / step * 3 * dt)); if (!L.hop) L.a += (Math.sin(L.a) * gx + Math.cos(L.a) * gz > 0 ? -1 : 1) * into / step * 5 * dt;
      L.at.x -= gx * back; L.at.z -= gz * back; F = this.flyFloor(L, L.at.x, L.at.z, L.at.y); if (F.f - L.at.y > up + 1) { L.at.x = x - gx * 5 * dt; L.at.z = z - gz * 5 * dt; F = this.flyFloor(L, L.at.x, L.at.z, L.at.y); }
    }
    if (L.down > .1 && !F.on && !F.way && !L.hop && F.q && F.q.far < 36 && L.v < 40 && F.q.y < L.at.y + 3) this.overRim(L, F.q);
    if (L.down && L.at.y > F.f + 1.5) { L.down = 0; L.a0 = L.a; L.v0 = Math.max(L.v, 30); L.to = null; L.g = 24; L.vy = Math.min(L.vy, 0); L.met = 1; } // the ground drops away under it: flying again, and yours to steer
    const hit = L.at.y <= F.f; if (hit) {
      if (!L.down) { L.down = 1e-3; this.shake = clamp(-L.vy / 40, .3, 1); Snd.play('crash', .6); L.hop = 0; if (F.on) this.fx.sparks(L.at, c.vel, 22, 9); L.bad = L.bad || Math.max(offTurn(L.tr), offTurn(c.fl || 0)) > 1.1; L.rolls = Math.round(L.tr / TAU); L.flips = Math.round((c.fl || 0) / TAU); this.dust(c, L, 14); }
      L.at.y += L.down > .05 ? Math.min(F.f - L.at.y, (10 + L.v * .9) * dt) : F.f - L.at.y; L.vy = clamp((L.at.y - y) / dt, -L.v, 3); /* it follows the slope */ if (L.at.y > y && !F.on && !F.way) L.v = Math.max(Math.min(L.v, 22), L.v - 14 * (L.at.y - y) / Math.max(L.v, 22)); /* uphill costs speed */
    }
    if (L.down) { // on the ground: it slides, comes round, and follows the slope down to a road
      L.down += dt; L.tr = damp(L.tr, Math.round(L.tr / TAU) * TAU, 7, dt); c.fl = damp(c.fl || 0, Math.round((c.fl || 0) / TAU) * TAU, 7, dt); const to = L.to = this.flyHome(L); if (!to || to.far > (L.met ? 400 : 150)) return this.lost(c, L, F.q);
      const e = F.way ? turnBy(F.way.W.head(F.way.u) + clamp(F.way.x * .04, -.3, .3) - L.a) : this.homeTurn(c, L), w = clamp(70 / Math.max(L.v, 12), 1.1, 3.4); L.a += clamp(e, -w * dt, w * dt); const slow = Math.abs(e) * (F.on ? 1.5 : .9) + (F.on ? 0 : .25); L.v = Math.max(L.v - L.v * slow * dt, Math.min(L.v, 24)); if (hit) this.dust(c, L, F.on && Math.abs(e) < .3 ? 0 : 1);
      if (F.way && hit) { const { W, u, x } = F.way, over = Math.abs(x) - W.wide(u) + c.wid / 2, h = W.head(u); if (Math.abs(turnBy(h - L.a)) < .5) { const a = L.a; c.s = F.q?.s ?? c.s; c.lift = null; c.fl = c.tr = 0; c.v = L.v; c.inv = Math.max(c.inv, 1); this.onTo(c, W, u, x, a); c.way.flew = 1; return; } if (over > 0) { const n = Math.sign(x) * Math.min(over, 30 * dt); L.at.x -= Math.sin(h) * n; L.at.z -= Math.cos(h) * n; } }
      if (F.on) { const lim = TRK.W / 2 - c.wid / 2, h = TRK.head(F.q.s), rel = turnBy(h - L.a), out = Math.abs(F.q.d) - lim; if (out > 0 && hit && L.v * Math.sin(rel) * Math.sign(F.q.d) > 0) { const n = Math.sign(F.q.d) * out; L.at.x -= Math.sin(h) * n; L.at.z -= Math.cos(h) * n; if (!L.rail) { L.rail = 1; L.v *= .8; this.shake = .7; Snd.play('crash', .6); this.fx.sparks(L.at, c.vel, 20, 8); } } if (hit && Math.abs(rel) < .4) return this.settleDown(c, L, F.q, rel); }
      if (L.down > 6) return to.far < 9 ? this.settleDown(c, L, to, 0) : this.lost(c, L, F.q);
    }
    if (!L.down && L.vy < 0 && (L.lowT = (L.lowT || 0) - dt) < 0) { L.lowT = .1; const b = this.flyUnder(L, L.at.x, L.at.z, L.at.y + 4); if (!b || b.far > (L.met ? 400 : 240)) return this.lost(c, L, F.q); } // no road left that it could still reach
    const near = F.q ? F.q.s : c.s; c.s += clamp(near - c.s, 0, 420 * dt); c.d = 0; c.h = Math.max(1, L.at.y - TRK.pos(c.s, 0, 0, this.flyV1).y); c.v = L.v; const ny = hit ? 0 : clamp(L.vy / L.v, -1, .6), nx = Math.cos(L.a), nz = -Math.sin(L.a); L.look = damp(L.look, ny, 6, dt); L.dir.set(nx, L.look, nz).normalize();
    if (!L.down && (L.nextT = (L.nextT || 0) - dt) < 0) { L.nextT = .15; const p = L.land = this.foresee(L); if (p?.on && p.s > L.s0 + 260 && Math.abs(p.s - (L.room || 0)) > 60) { L.room = p.s; this.makeRoom(c, p.s, p.t); } }
  },
  view(dt) { // over the edge: the camera stays behind and watches you go down
    flyBase.view.call(this, dt); const L = this.P.lift; if (L?.sim && !this.P.out) { const C = this.camera, up = TRK.ground(C.position.x, C.position.z) + 1.4 - C.position.y; L.rise = Math.max(up, damp(L.rise || 0, Math.max(0, up), 5, dt), 0); if (L.rise > .01) { const far = Math.max(4, C.position.distanceTo(L.at)); C.position.y += L.rise; C.rotateX(-Math.atan(L.rise / far)); } } // never inside the mountain
    if (!L?.eye || this.P.out) return; const C = this.camera; L.eye.y = Math.max(L.eye.y, TRK.ground(L.eye.x, L.eye.z) + 3); C.position.copy(L.eye); C.up.set(0, 1, 0); C.lookAt(L.at);
  },
  overRim(L, q) { // the rock along the edge of the road has a gully behind it: the car bounces over it and drops on to the road
    const V = TRK.pos(q.s + 8, 0, 0, this.flyV2 = this.flyV2 || new THREE.Vector3()), a = Math.atan2(-(V.z - L.at.z), V.x - L.at.x); let top = q.y; for (let i = 1; i < 9; i++) top = Math.max(top, TRK.ground(L.at.x + Math.cos(a) * i * 2, L.at.z - Math.sin(a) * i * 2)); const h = top - L.at.y; if (h < 1.5 || h > 13) return;
    L.hop = 1; L.down = 0; L.met = 1; L.g = 24; L.vy = Math.sqrt(48 * (h + 1.2)); L.a = L.a0 = a; L.v = L.v0 = Math.max(L.v, 18); L.to = null; this.shake = .6; Snd.play('crash', .5);
  },
  flyHome(L) { // the road it slides to: the one beside it, or else one well below. Never up the mountain
    const a = this.flyUnder(L, L.at.x, L.at.z, L.at.y + 4); if (!a || a.far < 30 || a.y < L.at.y - a.far * .15) return a; return this.flyUnder(L, L.at.x, L.at.z, L.at.y - 12) || a;
  },
  homeTurn(c, L) { // how far it has to come round to run on to the road below and along it
    const t = L.to || this.flyHome(L); if (!t) return 0; const V = this.flyV2 = this.flyV2 || new THREE.Vector3(), on = Math.abs(t.d) < TRK.W / 2; if (on) return turnBy(TRK.head(t.s) + clamp(t.d * .03, -.25, .25) - L.a); TRK.pos(t.s + clamp(t.far * .5, 6, 40), 0, 0, V); return turnBy(Math.atan2(-(V.z - L.at.z), V.x - L.at.x) - L.a);
  },
  dust(c, L, n) { const T = this.T; for (let i = 0; i < n; i++) this.fx.smoke(L.at, { x: c.vel.x * .4 + (Math.random() - .5) * 9, y: 1, z: c.vel.z * .4 + (Math.random() - .5) * 9 }, 1.2, T.snow ? .8 : .5, .35); },
  lost(c, L, q) { // flown past the last road there is: over the edge, and back to the road between the bends. A bad aim is no way to skip them
    const go = new THREE.Vector3(Math.cos(L.a) * L.v * .6, 0, -Math.sin(L.a) * L.v * .6); c.s = Math.max(L.s0, q?.s ?? c.s); c.h = 3; c.fl = 0; c.lift = { eye: L.at.clone().addScaledVector(L.dir, -12).add(new THREE.Vector3(0, 7, 0)), backTo: L.jump ? L.jump.leap.lose.s : L.s0, fall: Math.sign(q?.d || 1), at: L.at, go, vy: 4, tr: L.tr, dir: go.clone().normalize() }; this.chainT = 0; UI.msg('Over the edge!', 1); Snd.noise(900, 120, 1.6, .7);
  },
  settleDown(c, L, q, rel) { // wheels on the road, and off you go
    const lim = TRK.W / 2 - c.wid / 2 + .42, gain = q.s - L.s0 - Math.hypot(L.at.x - L.R[5][0], L.at.z - L.R[5][1]), J = L.jump?.leap, all = J && q.s > J.s - 330; c.lift = null; c.fl = 0; c.tr = 0; c.h = c.vh = 0; c.air = 0; c.s = q.s; c.d = clamp(slopeD(q.s, q.d), -lim, lim); this.slideOver(c, slopeD(q.s, q.d) - c.d); c.psi = clamp(rel, -.45, .45); c.noCut = 1; c.inv = Math.max(c.inv, 1); c.v = Math.min(L.v, Math.max(30, this.cornerV(c, 14)));
    if (L.bad) { UI.msg('Bad landing!'); c.v *= .78; this.hurt(c, 24, null, 1); return; }
    if (all) { const n = this.leaps = (this.leaps || 0) + 1, again = this.leapt.has(J), known = Save.leapt = Save.leapt || {}, id = TRACK + J.name; this.leapt.add(J); if (this.leapt.size > 1) this.feat('blimp'); this.award('stunt', J.name, J.pay * (again ? .25 : known[id] ? .4 : 1)); known[id] = 1; if (n === 1) this.giveSpecial(); if (J.id) { if (FEATS.some(f => f.id === J.id)) this.feat(J.id); else this.secret(J.id, 1); } }
    else if (gain > 150) this.award('stunt', 'Cut the corner', Math.min(2000, Math.round(gain * 5 / 50) * 50));
    if (L.rolls) this.award('stunt', Math.abs(L.rolls) > 1 ? `${Math.abs(L.rolls)} barrel rolls` : 'Barrel roll', 800 * trick(Math.abs(L.rolls))); this.flipped(Math.abs(L.flips), Math.abs(L.rolls)); this.spun(L.rolls); if (c.charged > 0) this.discharge(c);
  },
});
