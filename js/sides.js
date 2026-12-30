// Side paths: long strips beside the road that you drive on like on the road, with bumps, jumps and things to smash. A side path is a Way (see ways.js) with side: 1.
// It touches the road in several places, and there you simply drive on and off. W.bump(u, x) = the shape of its surface on top of the line it follows, and the car
// really leaves the ground where that falls away faster than it can. W.smash = light things that fly apart. The plan for every track is in the notes of the project.
const sideBase = {}; for (const k of ['wayStep', 'wreckRoll', 'extraStep', 'raceReady', 'onTo', 'view']) sideBase[k] = Game[k];
const HOP_G = 24, hump = (u, a, b) => u <= a || u >= b ? 0 : .5 - .5 * Math.cos((u - a) / (b - a) * TAU), // a round bump from a to b
  kicker = (u, a, len, back = 3) => u <= a || u >= a + len + back ? 0 : u < a + len ? ((u - a) / len) ** 1.35 : 1 - smooth(0, back, u - a - len); // rises to its lip and falls away behind it

Object.assign(Game, {
  onTo(c, W, u, x, from) { sideBase.onTo.call(this, c, W, u, x, from); if (W.side && c.way) this.sideHop(c, 0); },
  wayStep(c, dt) { if (c.way.W.side) this.sideHop(c, dt); return sideBase.wayStep.call(this, c, dt); },
  wreckRoll(c, dt) { if (c.way?.W.side) this.sideHop(c, dt); return sideBase.wreckRoll.call(this, c, dt); },
  view(dt) { // the camera rides along evenly over the bumps, and does not drop off the end of a jump behind the car
    const P = this.P, w = P.way, W = w?.W; if (!W?.side || !W.bump || P.out) return sideBase.view.call(this, dt); const b = W.bump, to = b(w.u, w.x) + (w.up || 0); w.eyeY = w.eyeY == null ? to : damp(w.eyeY, to, 9, dt); W.bump = () => w.eyeY - (w.up || 0); try { sideBase.view.call(this, dt); } finally { W.bump = b; }
  },
  sideHop(c, dt) { // the car follows the surface, leans with it, and flies where it falls away
    const w = c.way, W = w.W, y = W.pos(w.u, w.x, 0, this.sv1 = this.sv1 || new THREE.Vector3()).y, at = (u, x) => W.pos(clamp(u, 0, W.n), x, 0, this.sv2 = this.sv2 || new THREE.Vector3()).y, pitch = Math.atan((at(w.u + 1.5, w.x) - at(w.u - 1.5, w.x)) / 3), roll = (at(w.u, w.x + .85) - at(w.u, w.x - .85)) / 1.7;
    if (!dt || w.gy == null) { w.gy = y; w.up = w.vy = 0; w.pitch = pitch; w.roll = roll; return; }
    if (w.up > 0) { w.vy -= HOP_G * dt; w.ay += w.vy * dt; w.upT += dt; w.up = w.ay - y; c.nitro = Math.min(1, c.nitro + dt * .15); /* a good jump is worth something */ if (w.up <= 0) { const hit = (y - w.gy) / dt - w.vy; w.up = 0; w.vy = 0; if (hit > 4 && w.upT > .15) { this.shake = Math.max(this.shake, Math.min(.5, hit * .03)); if (c.me) Snd.play('crash', Math.min(.5, hit * .03)); for (let i = 0; i < 6; i++) this.fx.smoke(this.sv1, { x: c.vel.x * .4 + (Math.random() - .5) * 7, y: .5, z: c.vel.z * .4 + (Math.random() - .5) * 7 }, .9, .4, .3); } } }
    else { const to = w.gy + w.vy * dt - HOP_G * dt * dt / 2; if (w.vy > 1 && to > y + .01) { w.up = to - y; w.ay = to; w.vy -= HOP_G * dt; w.upT = 0; } else w.vy = clamp((y - w.gy) / dt, -20, 8.5); /* never so high that it lands beyond the path */ }
    const fly = w.up > .05, r = (fly ? 2.2 : 6) * dt; w.pitch += clamp((fly ? Math.atan2(w.vy, Math.max(c.v, 12)) * .8 : pitch) - w.pitch, -r, r); w.roll += clamp((fly ? 0 : roll) - w.roll, -r, r); w.gy = y;
    for (const q of W.smash || []) if (!q.hit && Math.abs(w.u - q.u) < c.len / 2 + q.l + c.v * dt && Math.abs(w.x - q.x) < c.wid / 2 + q.w && (w.up || 0) < q.h) this.smashIt(c, q);
  },
  smashIt(c, q) { // it flies apart ahead of the car, which hardly notices
    q.hit = 1; const n = q.parts.length; q.parts.forEach((p, i) => { const e = (p.x - c.way.x) * .9 + (Math.random() - .5) * 4; p.v = [Math.abs(c.v) * (.45 + Math.random() * .5) + 1, e + Math.sign(e) * 2, 2.5 + Math.random() * 4 + Math.min(4, Math.abs(c.v) * .05)]; p.r = [Math.random() * 8 - 4, Math.random() * 8 - 4, Math.random() * 8 - 4]; });
    this.flyers = this.flyers || new Set(); this.flyers.add(q); this.jolt(c, .1); if (c.me) { Snd.play('knock', .9); this.as(c, () => this.award('stunt', q.name, q.pay)); }
    for (let i = 0; i < 26; i++) { const p = q.W.pos(q.u, q.x + (Math.random() - .5) * q.w * 2, .3 + Math.random() * q.h); this.fx.p(0, p, { x: c.vel.x * (.3 + Math.random() * .4) + (Math.random() - .5) * 8, y: 1 + Math.random() * 5, z: c.vel.z * (.3 + Math.random() * .4) + (Math.random() - .5) * 8 }, .9 + Math.random() * .5, .14, .3, q.dust, .9, 9); }
  },
  drawPart(q, p) { const m = p.m; q.W.pos(p.u, p.x, p.y, m.position); m.rotation.set(p.a[0], p.a[1] + q.W.head(clamp(p.u, 0, q.W.n)), p.a[2]); m.updateMatrix(); },
  extraStep(dt) {
    sideBase.extraStep.call(this, dt); if (!this.flyers) return;
    for (const q of this.flyers) { let go = 0; for (const p of q.parts) { if (!p.v) continue; p.v[2] -= 18 * dt; p.u += p.v[0] * dt; p.x += p.v[1] * dt; p.y += p.v[2] * dt; for (let i = 0; i < 3; i++) p.a[i] += p.r[i] * dt; if (p.y < p.rest) { p.y = p.rest; const k = Math.exp(-5 * dt); p.v[0] *= k; p.v[1] *= k; p.v[2] = p.v[2] < -2 ? -p.v[2] * .3 : 0; p.r = p.r.map(r => r * k); p.a[0] = damp(p.a[0], Math.round(p.a[0] / Math.PI) * Math.PI, 8, dt); p.a[2] = damp(p.a[2], Math.round(p.a[2] / Math.PI) * Math.PI, 8, dt); if (Math.hypot(p.v[0], p.v[1]) < .4) { p.v = null; } } if (p.v) go = 1; this.drawPart(q, p); } if (!go) this.flyers.delete(q); }
  },
  raceReady(old) { sideBase.raceReady.call(this, old); this.flyers = null; for (const W of WAYS) for (const q of W.smash || []) { q.hit = 0; for (const p of q.parts) { p.v = null; [p.u, p.x, p.y] = p.at; p.a = p.a0.slice(); this.drawPart(q, p); } } },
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
    Build.fieldGate(W, g, U(842)); Build.bales(W, U(898), -3.2); Build.bales(W, U(906), 3); Build.coins(W, [[130, 5], [144, 5.3], [158, 5]]); Build.nose(W, g, q, 'hay'); Build.show(g);
    W.step = (c, dt, G, w) => { const wet = !w.up && w.u > jump + 17 && w.u < jump + 26, mud = !w.up && w.u > tab && w.u < tab + 28 && w.x < -1; if (mud) { c.v -= c.v * .12 * dt; c.mud = Math.min(1, (c.mud || 0) + dt * .5); } if ((wet || mud) && c.v > 8) for (let i = 0; i < 3; i++) G.fx.p(0, W.pos(w.u - 1, w.x + (i - 1) * .9, .2, G.v[0]), { x: c.vel.x * .35 + (Math.random() - .5) * 8, y: 2 + Math.random() * 5 * Math.min(1, c.v / 50), z: c.vel.z * .35 + (Math.random() - .5) * 8 }, .7, .3, 1.5, mud ? [.2, .13, .07] : [.72, .8, .82], .6, 14); };
  });
}
