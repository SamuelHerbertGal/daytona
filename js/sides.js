// Side paths: long strips beside the road that you drive on like on the road, with bumps, jumps and things to smash. A side path is a Way (see ways.js) with side: 1.
// It touches the road in several places, and there you simply drive on and off. W.bump(u, x) = the shape of its surface on top of the line it follows, and the car
// really leaves the ground where that falls away faster than it can. W.smash = light things that fly apart. The plan for every track is in the notes of the project.
const sideBase = {}; for (const k of ['wayStep', 'wreckRoll', 'extraStep', 'raceReady', 'onTo', 'view', 'backOn', 'propAhead', 'hitProp', 'blastProps', 'fire', 'updShots', 'useSpecial']) sideBase[k] = Game[k];
const HOP_G = 24, hump = (u, a, b) => u <= a || u >= b ? 0 : .5 - .5 * Math.cos((u - a) / (b - a) * TAU), // a round bump from a to b
  kicker = (u, a, len, back = 3) => u <= a || u >= a + len + back ? 0 : u < a + len ? ((u - a) / len) ** 1.35 : 1 - smooth(0, back, u - a - len); // rises to its lip and falls away behind it

Object.assign(Game, {
  onTo(c, W, u, x, from) { // coming down on it from the air: it keeps its height and falls the last bit
    const y = c.G.position.y; sideBase.onTo.call(this, c, W, u, x, from); const w = c.way; if (!W.side || !w) return; this.sideHop(c, 0); const up = y - w.gy - .15; if (up > .1 && up < 3) { w.up = up; w.ay = w.gy + up; w.vy = -9; w.upT = 0; } else if (up < -.5 && up > -3) w.up = up + .15; /* up on to it from lower ground */ if (w.up) this.follow(c);
  },
  backOn(c, rim) { // in the middle of a hop: it goes on over the road. Over the grass between the two: it slides all the way
    const w = c.way, W = w.W, up = W.side && !c.wreck ? w.up || 0 : 0, vy = w.vy, p = W.side && W.pos(w.u, w.x, 0, new THREE.Vector3()); sideBase.backOn.call(this, c, rim); if (!W.side || c.way) return;
    if (up > .2) { c.air = 1; c.airT = 0; c.tr = 0; c.from = null; c.h = up + clamp(p.y - TRK.pos(c.s, c.d, 0, this.sv1).y, -1, 1); c.vh = vy; c.easeY = 0; c.noCut = 1; } if (!c.wreck) { const q = nearRoad(p, c.s), far = slopeD(q.s, q.d) - c.d; if (Math.abs(far) > 4) c.ease = clamp(far, -6, 6); }
  },
  wayStep(c, dt) { if (c.way.W.side) this.sideHop(c, dt); return sideBase.wayStep.call(this, c, dt); },
  wreckRoll(c, dt) { if (c.way?.W.side) this.sideHop(c, dt); return sideBase.wreckRoll.call(this, c, dt); },
  view(dt) { // the camera rides along evenly over the bumps, and does not drop off the end of a jump behind the car
    const P = this.P, w = P.way, W = w?.W; if (!W?.side || !W.bump || P.out) return sideBase.view.call(this, dt); const b = W.bump, here = b(w.u, w.x) + (w.up || 0); let top = here; for (let k = 1; k < 10; k++) top = Math.max(top, b(w.u - k, w.x)); const to = here + clamp(top - here - .5, 0, 1.4) * .4; /* a slow car that rolls off the end of a jump: the camera looks over the edge at it */ w.eyeY = w.eyeY == null ? to : damp(w.eyeY, to, 9, dt); W.bump = () => w.eyeY - (w.up || 0); const roll = w.roll; w.roll = roll * .4; /* the car leans, the picture only a little */ try { sideBase.view.call(this, dt); } finally { W.bump = b; w.roll = roll; }
  },
  sideHop(c, dt) { // the car follows the surface, leans with it, and flies where it falls away
    const w = c.way, W = w.W, y = W.pos(w.u, w.x, 0, this.sv1 = this.sv1 || new THREE.Vector3()).y, at = (u, x) => W.pos(clamp(u, 0, W.n), x, 0, this.sv2 = this.sv2 || new THREE.Vector3()).y, pitch = Math.atan((at(w.u + 1.5, w.x) - at(w.u - 1.5, w.x)) / 3), roll = (at(w.u, w.x + .85) - at(w.u, w.x - .85)) / 1.7;
    if (!dt || w.gy == null) { w.gy = y; w.up = w.vy = 0; w.pitch = pitch; w.roll = roll; return; }
    if (w.up > 0) { w.vy -= HOP_G * dt; w.ay += w.vy * dt; w.upT += dt; w.up = w.ay - y; c.nitro = Math.min(1, c.nitro + dt * .15); /* a good jump is worth something */ if (w.up <= 0) { const hit = (y - w.gy) / dt - w.vy; w.up = 0; w.vy = 0; if (hit > 4 && w.upT > .15) { this.shake = Math.max(this.shake, Math.min(.5, hit * .03)); if (c.me) Snd.play('crash', Math.min(.5, hit * .03)); for (let i = 0; i < 6; i++) this.fx.smoke(this.sv1, { x: c.vel.x * .4 + (Math.random() - .5) * 7, y: .5, z: c.vel.z * .4 + (Math.random() - .5) * 7 }, .9, .4, .3); } } }
    else { if (w.up < 0) w.up = Math.min(0, w.up + 8 * dt); const to = w.gy + w.vy * dt - HOP_G * dt * dt / 2; if (w.vy > 1 && to > y + .01) { w.up = to - y; w.ay = to; w.vy -= HOP_G * dt; w.upT = 0; } else w.vy = clamp((y - w.gy) / dt, -20, 8.5); /* never so high that it lands beyond the path */ }
    const fly = w.up > .05, r = (fly ? 2.2 : 6) * dt; w.pitch += clamp((fly ? Math.atan2(w.vy, Math.max(c.v, 12)) * .8 : pitch) - w.pitch, -r, r); w.roll += clamp((fly ? 0 : roll) - w.roll, -r, r); w.gy = y;
    for (const q of W.smash || []) if (!q.hit && Math.abs(w.u - q.u) < c.len / 2 + q.l + c.v * dt && Math.abs(w.x - q.x) < c.wid / 2 + q.w && (w.up || 0) < q.h) this.smashIt(c, q);
  },
  smashIt(c, q, by) { // it flies apart ahead of the car, which hardly notices, or away from the shot: by = where that hit and how hard { x, v }
    q.hit = 1; const V = by ? by.v : Math.abs(c.v), X = by ? by.x : c.way.x, h = q.W.head(q.u), vel = by ? { x: Math.cos(h) * V, z: -Math.sin(h) * V } : c.vel; q.parts.forEach(p => { const e = (p.x - X) * .9 + (Math.random() - .5) * 4; p.v = [V * (.45 + Math.random() * .5) + (Math.sign(V) || 1), e + Math.sign(e) * 2, 2.5 + Math.random() * 4 + Math.min(4, Math.abs(V) * .05)]; p.r = [Math.random() * 8 - 4, Math.random() * 8 - 4, Math.random() * 8 - 4]; });
    this.flyers = this.flyers || new Set(); this.flyers.add(q); if (!by) this.jolt(c, .1); this.crowsUp(q.W, q.u, 60); if (c.me) { Snd.play('knock', .9); this.as(c, () => this.award('stunt', q.name, q.pay)); }
    for (let i = 0; i < 26; i++) { const p = q.W.pos(q.u, q.x + (Math.random() - .5) * q.w * 2, .3 + Math.random() * q.h); this.fx.p(0, p, { x: vel.x * (.3 + Math.random() * .4) + (Math.random() - .5) * 8, y: 1 + Math.random() * 5, z: vel.z * (.3 + Math.random() * .4) + (Math.random() - .5) * 8 }, .9 + Math.random() * .5, .14, .3, q.dust, .9, 9); }
  },
  // weapons: what stands on the path can be shot, and what is thrown or launched there flies along the path, not along the road beside it
  pathAim(c, back, range) { const w = c.way, k = back ? -1 : 1; let best = null, g0 = Math.min(range, this.T.sight || 1e9, 140); for (const q of w.W.smash || []) { const g = (q.u - w.u) * k; if (q.hit || g < 4 || g > g0 || Math.abs(q.x - w.x - c.psi * g * k) > q.w + .4 + g * .04) continue; g0 = g; best = q; } return best && { q: best, g: g0 }; },
  propAhead(c, back, range) { const a = c.way?.W.side ? this.pathAim(c, back, range) : null; if (!a) return sideBase.propAhead.call(this, c, back, range); const q = a.q, w = c.way; return { q: { smash: q, m: { position: q.W.pos(q.u, clamp(w.x, q.x - q.w * .7, q.x + q.w * .7), .1) }, s: c.s + q.u - w.u, d: c.d + q.x - w.x }, g: a.g }; },
  hitProp(p, w, c) { const q = p.smash; if (!q) return sideBase.hitProp.call(this, p, w, c); if (q.hit) return; q.need = (q.need ?? 1) - ({ pistol: .5, mg: .2, frost: .5 }[w.id] || 1); if (q.need > .01) { for (let i = 0; i < 6; i++) this.fx.p(0, p.m.position.clone().setY(p.m.position.y + .5), { x: (Math.random() - .5) * 6, y: 1 + Math.random() * 4, z: (Math.random() - .5) * 6 }, .7, .1, .25, q.dust, .9, 9); return; } this.smashIt(c, q, { x: c.way?.x ?? q.x, v: w.id === 'hook' ? -9 : 13 * (q.u < (c.way?.u ?? -1) ? -1 : 1) }); },
  sideBlast(p, r, c) { for (const W of WAYS) { if (!W.smash || Math.hypot(p.x - W.mid.x, p.z - W.mid.z) > W.mid.r + r + 5) continue; const f = W.find(p.x, p.z); for (const q of W.smash) if (!q.hit && Math.hypot(Math.max(0, Math.abs(q.u - f.u) - q.l), Math.max(0, Math.abs(q.x - f.x) - q.w)) < r) this.smashIt(c, q, { x: f.x, v: q.u < f.u - .5 ? -17 : 17 }); this.crowsUp(W, f.u, 90); } },
  blastProps(s, d, r, dmg, c) { sideBase.blastProps.call(this, s, d, r, dmg, c); if (c.me) this.sideBlast(TRK.pos(s, d, 0, new THREE.Vector3()), r, c); },
  useSpecial() { const P = this.P, id = P?.sp, w = P?.way; sideBase.useSpecial.call(this); if (id === 'shock' && P.sp !== id && w?.W.side) this.sideBlast(P.wpos, 45, P); },
  fire(c, w, back) {
    const n = this.shots.length, W = c.way, aim = c.me && W?.W.side ? this.propAhead(c, back, w.range) : null; sideBase.fire.call(this, c, w, back); if (!c.me || !W?.W.side) return; this.crowsUp(W.W, W.u, 110);
    for (const s of this.shots.slice(n)) if (s.c === c && !s.sky && !s.crag && (!s.t || s.t.way?.W === W.W)) s.strip = { W: W.W, base: W.base, u: W.u + (back ? -3 : 3), x: W.x, h: c.top + .25 + (W.up || 0), a: Math.tan(clamp(c.psi, -.5, .5)), q: s.t ? null : aim?.q.smash || null, vh: s.vh };
  },
  updShots(dt) {
    const L = this.shots.filter(s => s.strip); if (!L.length) return sideBase.updShots.call(this, dt); this.shots = this.shots.filter(s => !s.strip); sideBase.updShots.call(this, dt);
    for (const s of L) {
      const k = s.strip, W = k.W, id = s.w.id, rk = id === 'missile' || id === 'fireworks', ball = id === 'grenade', p = s.m.position, to = s.t && s.t.way?.W === W && !s.t.wreck ? s.t.way.x : k.q && !k.q.hit ? clamp(k.x, k.q.x - k.q.w * .7, k.q.x + k.q.w * .7) : null; s.life -= dt; if (rk) s.v += (s.back ? -30 : 30) * dt; k.u += s.v * dt; if (to != null && !ball) k.x += clamp(to - k.x, -26 * dt, 26 * dt); else k.x += k.a * Math.abs(s.v) * .5 * dt;
      if (ball) { k.vh -= 16 * dt; k.h = Math.max(.2, k.h + k.vh * dt); if (k.h <= .2) k.vh = Math.abs(k.vh) * .3; } else k.h = damp(k.h, .8, 3, dt); W.pos(k.u, k.x, k.h, p); const n = nearRoad(p, W.get(W.S, clamp(k.u, 0, W.n))); s.s = k.base + n.s; s.d = slopeD(n.s, n.d); s.h = p.y - TRK.pos(n.s, s.d, 0, this.sv1 = this.sv1 || new THREE.Vector3()).y;
      if (ball) s.m.rotateX(dt * 9); else { s.m.rotation.set(0, W.head(k.u) - Math.PI / 2 + (s.back ? Math.PI : 0), 0); if (rk) { this.fx.p(1, p, { x: 0, y: 0, z: 0 }, .12, .5, .32, [4.4, 2.2, .6], .95); if (Math.random() < .8) this.fx.smoke(p, { x: 0, y: .5, z: 0 }, .55, .5, .3, .9); } }
      const go = Math.abs(s.v) * dt * .6, o = !(ball && s.life > .7) && (W.smash || []).find(q => !q.hit && Math.abs(q.u - k.u) < q.l + go + .3 && Math.abs(q.x - k.x) < q.w + .3 && k.h < q.h + .4), car = this.cars.find(o => o !== s.c && !o.wreck && (o.way?.W === W ? Math.abs(o.way.u - k.u) < 2.6 + go && Math.abs(o.way.x - k.x) < 1.35 && k.h < (o.way.up || 0) + 2.4 : !o.way && !o.lift && Math.abs(lapGap(o.s, s.s)) < 2.6 + go && Math.abs(o.d - s.d) < 1.35 && Math.abs(s.h - o.h) < 2.4)), i = clamp(Math.round(k.u), 0, W.n), out = Math.abs(k.x) > W.wide(k.u) + .6;
      let end = s.life <= 0 || !!car || !!o; if (!end && (k.u < 1 || k.u > W.n - 1 || out && W.E[i] === -Math.sign(k.x))) { s.strip = null; if (ball) { s.vh = k.vh; s.dr = 0; } this.shots.push(s); continue; } /* off it, and on over the road */ if (out && !ball) end = true; if (!end) { this.shots.push(s); continue; }
      this.scene.remove(s.m); if (id !== 'blaster') { this.blast(p.clone(), s.s, s.d, s.c, s.w.dmg, id === 'missile' ? 8 : 11); if (id === 'fireworks') this.fireworks(p.clone()); continue; }
      if (car) { this.hurt(car, s.w.dmg, s.c); this.plasmaHop(car, s.w, s.c); } else if (o) this.smashIt(s.c, o, { x: k.x, v: s.back ? -14 : 14 }); this.fx.sparks(p, { x: 0, y: 0, z: 0 }, 10, 9, 1); this.fx.p(1, p, { x: 0, y: 0, z: 0 }, .12, 1.1, 1.8, [.7, 3, 5], .8);
    }
  },
  // crows: they peck about on a path until somebody comes, then they are off over the field
  crowsUp(W, u, far) { if (!W.crows) return; let n = 0; for (const b of W.crows) if (!b.go && Math.abs(b.u - u) < far) { b.go = .001 + Math.random() * .22; b.t = 0; n++; } if (n) { const near = this.players.some(p => p.way?.W === W || Math.hypot(p.wpos.x - W.mid.x, p.wpos.z - W.mid.z) < W.mid.r + 60); if (near) for (const [t, a] of [[0, 610], [230, 560], [520, 640]]) setTimeout(() => { if (this.state === 'race') Snd.tone(a, a * .72, .15, .13, 'sawtooth'); }, t); } },
  crowStep(W, dt) {
    let near = false; for (const p of this.players) { const x = Math.hypot(p.wpos.x - W.mid.x, p.wpos.z - W.mid.z) - W.mid.r; if (x < 220) near = true; if (p.way?.W === W && !p.wreck) { const v = Math.abs(p.v), g = (W.crows[0].u - p.way.u); if (g > -20 && g < Math.max(20, v * .95)) this.crowsUp(W, W.crows[0].u, 40); } }
    if (!near) { for (const b of W.crows) if (b.go || b.G.visible) this.crowSit(b); return; } // nobody about: they come back
    for (const b of W.crows) {
      b.t += dt; if (!b.go) { b.G.visible = true; const peck = Math.sin(this.time * 1.3 + b.p * 5) > .2 ? Math.max(0, Math.sin(this.time * 9 + b.p)) : 0; b.G.rotation.x = peck * .75; continue; } if (b.t < b.go || !b.G.visible) continue;
      const t = b.t - b.go, h = W.head(b.u), a = h + b.off, v = Math.min(13, 4 + t * 9), up = Math.min(7.5, 5 + t * 5) * (t > 2.2 ? .5 : 1), P = b.G.position; P.x += Math.cos(a) * v * dt; P.z -= Math.sin(a) * v * dt; P.y += up * dt; b.G.rotation.x = damp(b.G.rotation.x, -.35, 6, dt); b.G.rotation.y += turnBy(a + Math.PI / 2 - b.G.rotation.y) * Math.min(1, dt * 7); const f = Math.sin(t * 24 + b.p) * .95; b.w[0].scale.x = b.w[1].scale.x = damp(b.w[0].scale.x, 1, 16, dt); b.w[0].rotation.set(0, 0, f); b.w[1].rotation.set(0, 0, -f); if (t > 7) b.G.visible = false;
    }
  },
  crowSit(b) { b.go = b.t = 0; b.G.visible = false; b.W.pos(b.u, b.x, b.y, b.G.position); b.G.rotation.set(0, b.p * 2.4, 0, 'YXZ'); b.w[0].scale.x = b.w[1].scale.x = .16; b.w[0].rotation.set(.1, .25, -.5); b.w[1].rotation.set(.1, -.25, .5); },
  drawPart(q, p) { const m = p.m; q.W.pos(p.u, p.x, p.y, m.position); m.rotation.set(p.a[0], p.a[1] + q.W.head(clamp(p.u, 0, q.W.n)), p.a[2]); m.updateMatrix(); },
  extraStep(dt) {
    sideBase.extraStep.call(this, dt); for (const W of WAYS) if (W.crows) this.crowStep(W, dt); if (!this.flyers) return;
    for (const q of this.flyers) { let go = 0; for (const p of q.parts) { if (!p.v) continue; p.v[2] -= 18 * dt; p.u += p.v[0] * dt; p.x += p.v[1] * dt; p.y += p.v[2] * dt; for (let i = 0; i < 3; i++) p.a[i] += p.r[i] * dt; if (p.y < p.rest) { p.y = p.rest; const k = Math.exp(-5 * dt); p.v[0] *= k; p.v[1] *= k; p.v[2] = p.v[2] < -2 ? -p.v[2] * .3 : 0; p.r = p.r.map(r => r * k); p.a[0] = damp(p.a[0], Math.round(p.a[0] / Math.PI) * Math.PI, 8, dt); p.a[2] = damp(p.a[2], Math.round(p.a[2] / Math.PI) * Math.PI, 8, dt); if (Math.hypot(p.v[0], p.v[1]) < .4) { p.v = null; } } if (p.v) go = 1; this.drawPart(q, p); } if (!go) this.flyers.delete(q); }
  },
  raceReady(old) { sideBase.raceReady.call(this, old); this.flyers = null; for (const W of WAYS) { for (const b of W.crows || []) this.crowSit(b); for (const q of W.smash || []) { q.hit = 0; q.need = null; for (const p of q.parts) { p.v = null; [p.u, p.x, p.y] = p.at; p.a = p.a0.slice(); this.drawPart(q, p); } } } },
});

// ---- tools for building them ----
Object.assign(Build, {
  shift: (W, x) => Object.assign(Object.create(W), { pos: (u, d, up, o) => W.pos(u, d + x, up, o) }), // the same path, seen from x metres beside its middle
  smash(W, o, parts) { // o: where (u, x), half its size (l, w), its height h, name, pay, dust. parts: [geometry, along, across, up, [turned], how high it lies in the end]
    const q = { W, dust: [.6, .45, .2], ...o }; q.parts = parts.map(([g, u, x, y, a, rest]) => { const m = this.show(g); return { m, at: [q.u + u, q.x + x, y], a0: a || [0, 0, 0], a: [0, 0, 0], rest }; }); (W.smash = W.smash || []).push(q);
    for (const p of q.parts) { [p.u, p.x, p.y] = p.at; p.a = p.a0.slice(); Game.drawPart(q, p); } return q;
  },
  bales(W, u, x) { const b = this.baleG = this.baleG || (() => { const g = new Geo(); g.rbox(1.15, .8, 1.6, .06, { color: 0xd0a848, rough: .95 }); for (const z of [-.4, .4]) g.box(1.17, .82, .05, { at: [0, 0, z], color: 0x8a6a2a, rough: .9 }); return g.build(); })(); return this.smash(W, { u, x, l: .8, w: 2.4, h: 1.8, name: 'Hay!', pay: 100, dust: [.75, .58, .25] }, [[b, 0, -1.65, .4, null, .4], [b, .1, 0, .4, [0, .08, 0], .4], [b, 0, 1.65, .4, null, .4], [b, .05, -.8, 1.2, [0, -.06, 0], .4], [b, 0, .85, 1.2, null, .4]]); },
  fieldGate(W, g, u) { // a wooden gate right across the path, between two posts
    const e = W.wide(u) + .3, half = e / 2, wood = { color: 0x9a8a70, rough: .95 }, bar = this.barG = (() => { const k = new Geo(); k.box(.07, .16, half - .1, wood); return k.build(); })(), up = (() => { const k = new Geo(); k.box(.09, 1.25, .12, wood); return k.build(); })(), P = []; for (const s of [-1, 1]) { for (const y of [.35, .72, 1.1]) for (const h of [.25, .75]) P.push([bar, 0, s * h * e, y, null, .08]); for (const x of [.04, .5, .98]) P.push([up, .08, s * x * e, .72, null, .08]); }
    for (const s of [-1, 1]) this.box(g, W, u, s * (e + .15), .7, .28, 1.9, .28, { color: 0x5c4632, rough: .95 }); return this.smash(W, { u, x: 0, l: .2, w: e, h: 1.3, name: 'Gate crasher', pay: 200, dust: [.5, .42, .3] }, P);
  },
  crows(W, L) { // [where along, where across, how high they sit]
    const b = new Geo(), F = { color: 0x15151b, rough: .55 }; b.add(new THREE.SphereGeometry(1, 14, 10), { at: [0, .2, 0], scale: [.11, .115, .24], rot: [-.25, 0, 0], ...F }); b.add(new THREE.SphereGeometry(.085, 12, 9), { at: [0, .33, .22], ...F }); b.cyl(0, .035, .13, 8, { at: [0, .32, .34], rot: [1.65, 0, 0], color: 0x2c2c30, rough: .4 }); b.box(.13, .02, .24, { at: [0, .15, -.33], rot: [-.15, 0, 0], ...F }); for (const s of [-1, 1]) b.cyl(.01, .01, .14, 6, { at: [s * .045, .06, .02], color: 0x2a2624, rough: .8 }); const body = b.build();
    const wing = s => { const g = new Geo(); g.quad([0, 0, .15], [s * .38, .03, .13], [s * .38, .03, -.13], [0, 0, -.16], F); g.quad([s * .38, .03, .13], [s * .74, 0, -.06], [s * .7, 0, -.2], [s * .38, .03, -.13], F); return g.build(); }, K = [wing(1), wing(-1)], M = Game.stuntM || vmat();
    W.crows = L.map(([u, x, y = 0], i) => { const G = new THREE.Group(), w = K.map((g, j) => { const m = new THREE.Mesh(g, M); m.position.set(j ? -.08 : .08, .25, .02); return m; }), m = new THREE.Mesh(body, M); m.castShadow = true; G.add(m, ...w); Game.scene.add(G); const c = { W, u, x, y, G, w, p: i * 1.9 + .4, off: -.35 - (i * .37 % .8), go: 0, t: 0 }; Game.crowSit(c); return c; });
  },
  coins(W, L) { const k = Game.picks.find(p => p.k === 'cash')?.m; if (k) for (const [u, x] of L) { const m = k.clone(), p = W.pos(u, x), q = nearRoad(p, W.get(W.S, u)), d = slopeD(q.s, q.d); Game.scene.add(m); Game.picks.push({ k: 'cash', m, s: q.s, d, h: p.y - TRK.pos(q.s, d).y, t: 0 }); } },
});

if (TRACK === 'dirt') {
  // the shoulder: from the hump round the outside of the bend, past an opening half way, to just before the hay wagon
  const W = new Way({ id: 'shoulder', side: 1, shapes: 1, name: '', w: (u, L) => Math.min(flare(7.2, 8.5, 40, 40)(u, L), 6 + Math.min(u, L - u) * .12), soft: 9, carve: 15, deep: .5, tilt: (u) => .13 * smooth(80, 125, u) * smooth(235, 195, u), pts: path([[558, .6], [588, 9], [616, 18, -.7], [645, 24, -.6], [690, 26, .1], [735, 25, .2], [765, 20.5, -.3], [790, 14.6, -.1], [822, 14.4, -.1], [850, 22.5, -.8], [885, 24, -.6], [915, 18.5, -.5], [940, 8.5], [970, .6]]) });
  const U = s => { let u = 0; while (u < W.n && W.S[u] < s) u++; return u; }, jump = U(768) - 24, tab = U(858);
  W.bump = (u, x) => { let y = 0; for (let i = 0; i < 3; i++) y += (.42 + i * .13) * hump(u, U1 + i * 15, U1 + 15 + i * 15) * lerp(.35, 1, smooth(-5, 1, x)); y += 1.5 * kicker(u, jump, 13) * smooth(5.2, 3.4, x) - .95 * hump(u, jump + 16, jump + 27); y += 1.25 * smooth(tab, tab + 11, u) * smooth(tab + 27, tab + 19, u) * smooth(-1.2, .6, x) - .3 * hump(u, tab - 2, tab + 30) * smooth(.5, -1.5, x); return y; };
  const U1 = U(622);
  place(W, (W, g, q) => {
    Build.land(W, { R: 30, nx: 32, step: 1.5, rough: 1.2, bank: (u, x, e) => x > 0 ? 1.3 * smooth(0, 2.6, e) * smooth(9, 4.5, e) : 0 }); Build.track(W, 4, W.n - 4, 0x7a5836, { rut: 0x5c4026, N: 12 });
    Build.water(W, jump + 17.5, jump + 25.5, 9, W.pos(jump + 21.5, 0).y + .4); Build.water(Build.shift(W, -4), tab, tab + 28, 2.8, W.pos(tab + 14, -4).y + .12, 0x2c1d10);
    for (const [y, r, u] of [[1.32, .19, .1], [.95, .2, .35], [.55, .21, .55]]) { const a = W.pos(jump + 13 + u, -W.wide(jump) - .2), b = W.pos(jump + 13 + u, 3.9), h = W.pos(jump + 13, -2).y - W.bump(jump + 13, -2); a.y = h + y; b.y = h + y; Build.rod(g, a, b, r, { color: [0x8a6a44, 0x7a5c3a, 0x6a4e30][r * 100 - 19 | 0], rough: .95 }); } // logs hold up the end of the jump
    const e = u => W.wide(u); for (let u = 24; u < W.n - 26; u += 4.2) { const p = W.pos(u, e(u) + 2.9, 1.1); if (W.E[Math.round(u)] < 0) continue; Build.box(g, W, u, e(u) + 2.9, 1.45, .14, 1.1, .14, { color: 0x6a5236, rough: .95, roll: (q() - .5) * .16 }); if (q() < .86) Build.box(g, W, u + 2.1, e(u) + 2.9, 1.75, 4.25, .1, .05, { color: 0x8a7a5c, rough: .95, pitch: Math.atan(W.get(W.G, u)) }); } // an old fence on top of the bank
    for (let i = 0; i < 420; i++) { const u = 14 + q() * (W.n - 28), s = q() < .62 ? 1 : -1, x = s * (e(u) + .3 + q() * (s > 0 ? 3.4 : 2.4)), p = W.pos(u, x, s > 0 ? 1.2 * smooth(0, 2.6, Math.abs(x) - e(u) - .4) - .05 : -.05); if (Math.abs(nearRoad(p, W.get(W.S, u), 4).d) < TRK.W / 2 + 2.2) { q(); continue; } Build.grass(g, p, [0x5c7030, 0x7a8238, 0x8a7a3c][i % 3], .5 + q() * .7, q); }
    Build.fieldGate(W, g, U(842)); Build.bales(W, U(898), -3.2); Build.bales(W, U(906), 3); Build.crows(W, [[886, -1.5], [888, 1.8], [889.5, -3.4], [891, .4], [893, 3.1], [894.5, -1], [898, -3.9, 1.6], [898.1, -2.6, 1.6]].map(([s, x, y]) => [U(s), x, y])); Build.coins(W, [[130, 5], [144, 5.3], [158, 5]]); Build.nose(W, g, q, 'hay'); Build.show(g);
    W.step = (c, dt, G, w) => { const wet = !w.up && w.u > jump + 17 && w.u < jump + 26, mud = !w.up && w.u > tab && w.u < tab + 28 && w.x < -1; if (mud) { c.v -= c.v * .12 * dt; c.mud = Math.min(1, (c.mud || 0) + dt * .5); } if ((wet || mud) && c.v > 8) for (let i = 0; i < 3; i++) G.fx.p(0, W.pos(w.u - 1, w.x + (i - 1) * .9, .2, G.v[0]), { x: c.vel.x * .35 + (Math.random() - .5) * 8, y: 2 + Math.random() * 5 * Math.min(1, c.v / 50), z: c.vel.z * .35 + (Math.random() - .5) * 8 }, .7, .3, 1.5, mud ? [.2, .13, .07] : [.72, .8, .82], .6, 14); };
  });
}
