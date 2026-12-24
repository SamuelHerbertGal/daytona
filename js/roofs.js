// If you come down on something solid, you are on it, and you can drive on it: rooftops in the city, the snow gallery on the pass, a freight train beside the highway, the stands of the figure-8.
// Also more scenery that answers to weapons. Loaded last, on every track.
const roofBase = {}; for (const k of ['terrain', 'bounds', 'onRoad', 'raceReady', 'extraStep', 'intenseStep', 'buildStunts', 'fire', 'heliStep', 'grabbing', 'fly', 'updShots', 'place', 'view']) roofBase[k] = Game[k];
const sceneRock = Game.rockfall; // from scenery.js
const PADS = TRK.pads = TRK.pads || [], TRAIN = TRACK === 'highway' ? { a: 11400, b: 14600, d: 21, L: 15, n: 14, h: 3.5 } : null; // every surface up there. s, flat = from and how long; d, w = where and how wide; hgt = how high above the road
const pad = (s, len, d, w, hgt, o = {}) => { const p = { s, len: .001, flat: len, d, w, hgt, roof: 1, perch: 1, ...o }; PADS.push(p); return p; };
const GALLERY = TRACK === 'pass' ? { a: 2082, b: 2226, h: 7.4 } : null; if (GALLERY) pad(GALLERY.a, GALLERY.b - GALLERY.a, 0, TRK.W + .6, GALLERY.h, { over: 1 });
const trainPad = TRAIN && pad(-1e6, TRAIN.n * TRAIN.L, TRAIN.d, 3.4, TRAIN.h, { v: 0, train: 1 });

Object.assign(Game, {
  padAt(s, d, m = 0) { return PADS.find(p => { const x = lapGap(s, p.s); return x >= -m && x <= p.flat + m && Math.abs(d - p.d) < p.w / 2 + .5; }); },
  flown(c) { return c.flock || c.mis > 0 || (this.vee && this.vee.c === c && !this.vee.go); }, // carried by geese or a missile: they know where they are going
  padBeside(c) { // a roof next to you, or just ahead, on the side you are on or steering to
    const q = Math.abs(c.steer) > .3 ? Math.sign(c.steer) : Math.sign(c.d), go = c.v * .5; if (this.flown(c)) return; return PADS.find(p => { const x = lapGap(c.s, p.s); return !p.over && Math.sign(p.d) === q && x > -go && x < p.flat; });
  },
  onRoad(s, d) { return this.P?.onr?.perch && !this.P.air ? true : roofBase.onRoad.call(this, s, d); },
  terrain(c, dt) {
    if (!c.me || !PADS.length || c.wreck || !(c.onr?.perch || (c.h > 2 && this.padAt(c.s, c.d, 3)))) return roofBase.terrain.call(this, c, dt);
    const keep = this.ramps, was = c.air, p = this.padAt(c.s, c.d); if (p?.over && c.air && c.h < p.hgt - 1.2 && c.h > p.hgt - 2.4 && c.vh > 0) c.vh = 0; /* under it there is a ceiling */ if (c.onr?.perch || (p && c.h > p.hgt - 1.2) || (c.air && c.h > 4)) this.ramps = PADS; try { roofBase.terrain.call(this, c, dt); } finally { this.ramps = keep; }
    if (was && !c.air && p && c.h > p.hgt - .5) { c.onr = p; c.exit = null; c.breeze = 0; c.psi *= .5; if (!(c.perchT > this.time)) { this.shake = .4; Snd.play('crash', .4); c.perched = c.s; this.as(c, () => { this.award('stunt', p.train ? 'Landed on the train' : p.over ? 'On top of the gallery' : p.stand ? 'Landed on the stands' : 'Rooftop landing', p.train ? 2500 : 1500); this.secret(p.train ? 'hobo' : p.over ? 'gallery' : p.stand ? 'seats' : 'parkour'); }); } c.perchT = this.time + 6; }
  },
  bounds(c) { // down between the shops and the street? The car comes back over the pavement, it does not jump there
    if (c.me && c.roof && !c.air && !c.wreck) return; /* on the grandstand it has its own edges */ const d0 = c.d; this.edge2(c); const j = c.d - d0; if (c.me && TRACK !== 'oval' && !c.wreck && !c.lift && !c.heli && !c.air && Math.abs(j) > .6) { c.d = d0 + Math.sign(j) * .5; c.inv = Math.max(c.inv || 0, .1); }
  },
  edge2(c) {
    if ((c.updraft || (TRACK === 'oval' && c.grab?.k === 'roof')) && c.me && c.air && !c.wreck && !c.homing) { const y = c.h + TRK.pos(c.s, c.d, 0, this.gv = this.gv || new THREE.Vector3()).y; c.d = Math.min(c.d, lerp(TRK.W / 2 + 5, ROOF.d + 4, smooth(ROOF.y - 16, ROOF.y + 1, y))); c.breeze = 0; return; } // up the front of the grandstand first, then over the edge
    if (!c.me || c.wreck || !PADS.length || c.lift || c.space || c.heli || c.meteor || c.homing) return roofBase.bounds.call(this, c); const dt = 1 / 60;
    if (!c.air && c.onr?.perch) { const p = c.onr, q = Math.sign(p.d) || 1; c.exit = null; for (const e of p.over ? [1, -1] : [q]) { const lim = p.d * e + p.w / 2 - (p.train ? .95 : 1.5); if (c.d * e > lim) { c.d = e * damp(c.d * e, lim, 12, dt); if (c.psi * e > 0) c.psi = damp(c.psi, 0, 14, dt); } } return; } // a kerb at the back. Towards the road there is nothing: drive off whenever you like
    if (c.air) {
      const p = this.padBeside(c); if (p) { const q = Math.sign(p.d), x = c.d * q, out = p.d * q + p.w / 2 - 1.6, g = this.gravity(c), top = c.h + (c.vh > 0 ? c.vh * c.vh / 2 / g : 0) + (c.wing > 0 && !c.dive ? 3 : 0); if (x > TRK.W / 2 - 3 && top > p.hgt + .3 && (c.steer * q > .25 || x > TRK.W / 2 + 3) && c.steer * q > -.3) { c.breeze = 0; c.over = 0; if (x > out) c.d = q * damp(x, out, 9, dt); return; } }
    } return roofBase.bounds.call(this, c);
  },
  fly(c, dt, inp, ...r) {
    roofBase.fly.call(this, c, dt, inp, ...r); if (!c.me || c.wreck || !c.air) return; const st = inp.hold || inp.roll ? 0 : c.steer; if (c.roofy) { c.roofy = 0; if (!c.grab) c.noCut = 0; }
    if (Math.abs(st) > .3 && PADS.length && c.h > 2) { const p = this.padBeside(c), q = p && Math.sign(p.d); if (p && st * q > 0 && c.d * q < p.d * q && c.h + (c.vh > 0 ? c.vh * c.vh / 40 : 0) > p.hgt - .5) { c.d += st * 9 * dt; if (!c.noCut && this.padAt(c.s + c.v * 1.2, p.d, 4)) c.noCut = c.roofy = 1; /* the roofs end here? Then the corner is yours to cut */ } } // room to get across to a roof
    if (TRACK === 'oval') { // the wind goes up the front of the grandstand, and takes along whatever is flying: a glider, or a car that is high and fast enough
      const y = c.h + TRK.pos(c.s, c.d, 0, this.gv = this.gv || new THREE.Vector3()).y, w = c.wing > 0 && !c.dive, at = c.s + c.v * 2; if (st > .3 && c.d > TRK.W / 2 - 4 && foldS(c.s) < 540 && foldS(at) < 500 && !c.homing && !c.tent && !c.lift && (w || c.updraft || (c.v > 76 && y > 7.5))) { if (!c.updraft) { c.updraft = 1; c.noCut = 1; Snd.noise(400, 1500, 1.6, .3, 'bandpass'); UI.msg('Up on the wind!'); } if (y < ROOF.y + 2) c.vh = damp(c.vh, 18, 4, dt); else if (c.vh > 3) c.vh = damp(c.vh, 3, 5, dt); if (w) c.wing = Math.max(c.wing, .8); if (Math.random() < .6) this.fx.p(0, TRK.pos(c.s + 6 + Math.random() * 14, c.d + 2 + Math.random() * 6, c.h - 4, this.v[0]), { x: c.vel.x * .7, y: 22, z: c.vel.z * .7 }, .7, .1, .07, [.62, .62, .6], .8); } else if (c.updraft && y < ROOF.y - 1) { c.updraft = 0; c.homing = 1; } else if (y > ROOF.y && c.d > ROOF.d - 9) c.updraft = 0; if (w && y > ROOF.y + 1 && c.d > ROOF.d - 12 && st > -.3 && foldS(c.s) < 520 && !c.homing) c.vh = damp(c.vh, -5, 4, dt); // over the roof the wind lets go of you
    }
  },
  grabbing(c) { // the hook, with the wheel turned towards a roof
    if (c.air && !c.lift && c.h > 1 && !c.grab && !(c.reel > 0) && !c.wreck && Math.abs(c.steer) > .3 && this.state === 'race') {
      const q = Math.sign(c.steer), oval = TRACK === 'oval' && q > 0 && foldS(c.s) < 540 && foldS(c.s + c.v * 2.4) < 500, p = oval ? null : PADS.find(p => { const x = lapGap(c.s + c.v * .9, p.s); return !p.over && Math.sign(p.d) === q && x > 0 && x < p.flat; });
      if (p || oval) { const y = oval ? ROOF.y + 6 - TRK.pos(c.s, c.d, 0, this.gv = this.gv || new THREE.Vector3()).y : p.hgt + 1.6; c.wing = c.dive = 0; c.onr = null; c.noCut = 1; c.vh = Math.sqrt(2 * GRAV * Math.max(1, y - c.h)); c.grab = { k: 'roof', t: 0, T: c.vh / GRAV + .5, h: y, to: oval ? ROOF.d - 6 : p.d * q > 25 ? q * (p.d * q - p.w / 2 + 5) : p.d, q: { s: c.s + c.v * (c.vh / GRAV + .3) } }; Snd.tone(300, 1500, .4, .25, 'sawtooth'); UI.msg(oval ? 'Hooked the grandstand!' : 'Hooked the roof!'); return true; }
    } return roofBase.grabbing.call(this, c);
  },
  heliStep(c, dt, inp) { // S above a roof: that is where you get off
    const S = c.heli, a = S.down; roofBase.heliStep.call(this, c, dt, inp); if (c.heli && !a && S.down && inp.hold) { let b = 26, B = null; for (let s = Math.max(S.s0 + 20, c.s - 600, Math.floor(c.s / TRK.LAP) * TRK.LAP + 5); s < c.s + 700; s += 6) { if (s > S.end && !S.over) break; const p = TRK.pos(s, 0, 0, this.gv), h = TRK.head(s), x = S.x - p.x, z = S.z - p.z, al = Math.abs(x * Math.cos(h) - z * Math.sin(h)), d = x * Math.sin(h) + z * Math.cos(h); if (al > 6) continue; const o = TRACK === 'oval' && Math.abs(d - ROOF.d) < 16 && foldS(s) < 480 ? { d: ROOF.d, w: 14, y: ROOF.y - p.y } : PADS.find(q => { const g = lapGap(s, q.s); return !q.train && g > 0 && g < q.flat && Math.abs(d - q.d) < q.w / 2 + 6 && this.padAt(s + 16, q.d) && this.padAt(s + 46, q.d); }); if (o && al < b) { b = al; B = { s: s + 4, d: clamp(d, o.d - o.w / 2 + 3, o.d + o.w / 2 - 3), y: o.y ?? o.hgt }; } } if (B) { c.s = Math.min(c.s, B.s); S.to = B.s; S.roof = B; } }
    if (c.heli && S.roof && S.down) { const e = smooth(.1, 1, S.k), h = TRK.head(S.to); S.x += Math.sin(h) * S.roof.d * e; S.z += Math.cos(h) * S.roof.d * e; S.y += (S.roof.y - 13) * e; }
    if (!c.heli && S.roof) { c.d = S.roof.d; c.h = S.roof.y + 4; c.vh = 0; c.steer = 0; c.psi = 0; c.v = Math.min(c.v, 46); }
  },

  // ---- getting on and off: the car turns, and the camera follows, smoothly ----
  rideOf(c) { return c.space ? 'space' : c.heli ? 'heli' : c.lift ? 'lift' : c.ride ? 'ride' : 'road'; },
  place(c, dt) {
    const G = c.G, V = c.turn = c.turn || { m: 'road', t: 9, q0: new THREE.Quaternion(), was: new THREE.Quaternion(), h0: new THREE.Vector3() }, H = this.heliM, hx = c.me && H ? (this.hp0 = this.hp0 || new THREE.Vector3()).copy(H.position) : null; roofBase.place.call(this, c, dt); if (!c.me) return;
    const m = this.rideOf(c); if (m !== V.m) { if (m !== 'ride' && V.m !== 'ride') { V.t = 0; V.q0.copy(V.was); if (m === 'heli' && hx) { V.h0.subVectors(hx, G.position); if (V.h0.length() > 60) V.h0.set(0, 9, 0); } } V.m = m; }
    if (V.t < .8 && !c.wreck) { V.t += dt; const e = smooth(0, .8, V.t); (this.q9 = this.q9 || new THREE.Quaternion()).copy(G.quaternion); G.quaternion.slerpQuaternions(V.q0, this.q9, e); if (m === 'heli' && H) { const s = c.heli, b = Math.sin(e * Math.PI) * 7, a = s.hd ?? TRK.head(c.s); H.position.copy(G.position).addScaledVector(V.h0, 1 - e); H.position.x += Math.sin(a) * b; H.position.z += Math.cos(a) * b; } } /* it swings round beside you and in under the car */ V.was.copy(G.quaternion);
  },
  view(dt) {
    roofBase.view.call(this, dt); const P = this.P, C = this.camera, g = P.G.position, m = this.rideOf(P), V = P.eye = P.eye || { m, t: 9, p: new THREE.Vector3(), q: new THREE.Quaternion(), p0: new THREE.Vector3(), q0: new THREE.Quaternion() };
    if (m !== V.m) { if (V.p.length() < 60) { V.t = 0; V.p0.copy(V.p); V.q0.copy(V.q); } V.m = m; }
    if (V.t < 1.1 && !P.out && !P.wreck) { V.t += dt; const e = smooth(0, 1.1, V.t), a = this.v[0].copy(C.position).sub(g); C.position.lerpVectors(V.p0, a, e).add(g); (this.q8 = this.q8 || new THREE.Quaternion()).copy(C.quaternion); C.quaternion.slerpQuaternions(V.q0, this.q8, e); }
    V.p.copy(C.position).sub(g); V.q.copy(C.quaternion);
  },

  // ---- the freight train ----
  trainStep(dt) {
    const T = TRAIN, p = trainPad; if (!T) return; const P = this.players.filter(q => !q.out && q.s > T.a - 150 && q.s < T.b).sort((a, b) => b.s - a.s)[0], on = this.players.some(q => q.onr === p);
    if (!p.v) { if (P && !p.done && P.s < T.b - 1500) { p.s = Math.max(T.a, P.s + 90); p.v = 45; Snd.tone(311, 311, 1.1, .2, 'sawtooth'); Snd.tone(392, 392, 1.1, .16, 'sawtooth'); } } else { const want = P && !on ? clamp(P.v + ((P.s - p.s) - p.flat * .25) * .16, 24, 78) : on ? p.v : 55; p.v = damp(p.v, want, .9, dt); p.s += p.v * dt; if (p.s + p.flat > T.b || !P) { if (p.s + p.flat > T.b + 250 || !P) { p.done = 1; p.v = 0; p.s = -1e6; } } }
    const M = this.wagons; if (M) M.forEach((m, i) => { const s = p.s + (i + .5) * T.L; m.visible = p.v > 0 && s > T.a - 40 && s < T.b + 60; if (!m.visible) return; TRK.pos(s, T.d, 0, m.position); m.quaternion.setFromRotationMatrix(TRK.basis(s, T.d, this.M)); });
    if (p.v && this.players.some(q => Math.abs(q.s - p.s - p.flat / 2) < 300)) { const e = TRK.pos(p.s + p.flat - 9, T.d, 4.6, this.v[0]); if (Math.random() < .4) this.fx.smoke(e, { x: 0, y: 5, z: 0 }, 1.6, .25, .4, 1.8); }
  },
  buildStunts() {
    roofBase.buildStunts.call(this); const S = this.scene, V = new THREE.Vector3(), show = (g, m) => { const k = new THREE.Mesh(g.build(), m || this.stuntM); k.castShadow = k.receiveShadow = true; S.add(k); return k; };
    if (GALLERY) { // a concrete roof that keeps avalanches off the road, with the snow still lying on it
      const g = new Geo(), hw = TRK.W / 2 + .9, H = GALLERY.h, at = (s, d, y) => { const p = TRK.pos(s, d, y, V); return [p.x, p.y, p.z]; }, C = { color: 0x9a968e, rough: .9 }, D = { color: 0xa09c95, rough: .95 }, N = 6; for (let s = GALLERY.a; s < GALLERY.b - .1; s += N) { const e = Math.min(GALLERY.b, s + N); for (let i = 0; i < 6; i++) { const a = lerp(-hw, hw, i / 6), b = lerp(-hw, hw, (i + 1) / 6), t = i === 0 || i === 5; g.quad(at(s, b, H - .02), at(e, b, H - .02), at(e, a, H - .02), at(s, a, H - .02), { color: t ? 0xe9eef4 : (s / N & 1) ? 0xaca89f : 0xb1ada5, rough: .95 }); } g.quad(at(s, -hw, H - .8), at(e, -hw, H - .8), at(e, hw, H - .8), at(s, hw, H - .8), D); for (const q of [1, -1]) { const w = [at(s, q * hw, H - .8), at(s, q * hw, H + .35), at(e, q * hw, H + .35), at(e, q * hw, H - .8)]; g.quad(...(q > 0 ? w : w.reverse()), C); const n = [at(s, q * (hw - .35), H), at(s, q * (hw - .35), H + .35), at(e, q * (hw - .35), H + .35), at(e, q * (hw - .35), H)]; g.quad(...(q > 0 ? n.reverse() : n), C); const k = [at(s, q * hw, H + .35), at(s, q * (hw - .35), H + .35), at(e, q * (hw - .35), H + .35), at(e, q * hw, H + .35)]; g.quad(...(q > 0 ? k : k.reverse()), { color: 0xeef2f6, rough: .9 }); } if (Math.round((s - GALLERY.a) / N) % 2 === 0 || e === GALLERY.b) { const p = TRK.pos(s + .5, 0, H - 1.05, V); g.box(.6, .5, hw * 2 - 1, { m: new THREE.Matrix4().makeRotationY(TRK.head(s)).setPosition(p.x, p.y, p.z), ...C }); } if (Math.round((s - GALLERY.a) / N) % 2 === 0 || e === GALLERY.b) for (const q of [1, -1]) { const p = TRK.pos(s + .5, q * (hw - .3), H / 2 - .7, V); g.box(1, H + .8, .7, { m: new THREE.Matrix4().makeRotationY(TRK.head(s)).setPosition(p.x, p.y, p.z), ...C }); } }
      for (const s of [GALLERY.a, GALLERY.b]) { const w = [at(s, -hw, H - .8), at(s, hw, H - .8), at(s, hw, H + .05), at(s, -hw, H + .05)]; g.quad(...w, C); g.quad(...w.reverse(), C); } show(g);
    }
    if (TRAIN) {
      const T = TRAIN, g = new Geo(), at = (s, d, y) => { const p = TRK.pos(s, d, y, V); return [p.x, p.y, p.z]; }; for (let s = T.a - 60; s < T.b + 80; s += 12) { const e = s + 12, q = (a, ya, b, yb, k) => g.quad(at(s, b, yb), at(e, b, yb), at(e, a, ya), at(s, a, ya), k), B = { color: 0x6a5a4c, rough: 1 }; q(T.d - 2.3, .12, T.d + 2.3, .12, B); q(T.d - 4.4, -2, T.d - 2.3, .12, B); q(T.d + 2.3, .12, T.d + 4.6, -2.2, B); for (const x of [-.75, .75]) { q(T.d + x - .06, .3, T.d + x + .06, .3, { color: 0xa9adb2, metal: .9, rough: .3 }); g.quad(at(s, T.d + x - .06, .1), at(e, T.d + x - .06, .1), at(e, T.d + x - .06, .3), at(s, T.d + x - .06, .3), { color: 0x5a4438, rough: .8 }); } for (let i = 0; i < 4; i++) { const p = TRK.pos(s + i * 3, T.d, .15, V); g.box(.5, .12, 2.5, { m: new THREE.Matrix4().makeRotationY(TRK.head(s + i * 3)).setPosition(p.x, p.y, p.z), color: 0x3c3028, rough: 1 }); } } show(g);
      const cols = [0x8a3a22, 0x2a4a6a, 0x5a6a3a, 0x9a7a2a, 0x6a6e74], under = g => { for (const x of [-5, 5]) { g.box(2.6, .5, 1.6, { at: [x, .75, 0], color: 0x1c1d20, rough: .8 }); for (const a of [-.8, .8]) for (const z of [-.75, .75]) g.cyl(.42, .42, .14, 16, { at: [x + a, .72, z], rot: [1.571, 0, 0], color: 0x3a3c40, metal: .7, rough: .4 }); } g.box(14.6, .25, 2.6, { at: [0, 1.1, 0], color: 0x26282c, rough: .7 }); g.box(.8, .2, .3, { at: [7.4, 1, 0], color: 0x1c1d20 }); };
      this.wagons = Array.from({ length: T.n }, (_, i) => { const g = new Geo(); under(g); if (i === T.n - 1) { const Y = { color: 0xd8761a, rough: .4, metal: .2 }; g.box(13.6, 2.1, 2.8, { at: [-.4, 2.3, 0], ...Y }); g.box(1.2, 1.5, 2.8, { at: [6.6, 2, 0], ...Y }); g.box(.1, .6, 2.3, { at: [6.45, 2.95, 0], color: 0x101820, rough: .1, metal: .5 }); g.box(14, .16, 3.2, { at: [-.2, 3.42, 0], color: 0x3a3c40, rough: .8 }); for (const z of [-.8, .8]) g.box(.12, .3, .4, { at: [7.25, 1.8, z], color: 0xfff2cc, glow: 3 }); } else { const c = cols[i * 7 % 5]; g.box(14, 2.1, 2.9, { at: [0, 2.3, 0], color: c, rough: .75, metal: .2 }); for (let x = -6.6; x <= 6.6; x += 1.1) for (const z of [-1.5, 1.5]) g.box(.14, 2.1, .1, { at: [x, 2.3, z], color: c, rough: .8 }); g.box(15, .16, 3.3, { at: [0, 3.42, 0], color: i % 2 ? 0x7a7e84 : 0x6e7278, rough: .8, metal: .3 }); } const m = show(g); m.visible = false; return m; });
    }
    if (TRACK === 'city') { const p = PADS.filter(p => p.s > 1500 && p.s < 1560 && p.d < 0)[0] || PADS.find(p => p.s > 1300 && p.d < 0); const k = this.picks.find(q => q.k === 'gift') || this.picks[0]; if (p) { const g = new Geo(); g.rbox(1.1, 1.1, 1.1, .12, { color: 0x8a2be2, rough: .25, glow: .8 }); for (const a of [0, 1.571]) g.box(1.16, .2, 1.16, { rot: [a, 0, 0], color: 0xffd21f, glow: 1.2 }); const m = new THREE.Mesh(g.build(), k.m.material); S.add(m); this.picks.push({ k: 'gift', m, s: p.s + 10, d: p.d + 4, h: p.hgt, t: 0 }); } } // somebody left a crate up there
  },
  raceReady(old) { roofBase.raceReady.call(this, old); if (TRK.stands && !PADS.length) for (const t of TRK.stands) pad(t.s, t.len, t.d, 17, 21.2, { stand: 1 }); if (trainPad) { trainPad.v = trainPad.done = 0; trainPad.s = -1e6; } for (const m of this.wagons || []) m.visible = false; for (const c of this.players) c.perchT = c.updraft = 0; this.corn = []; this.show = []; for (const l of this.live || []) if (l.m) this.scene.remove(l.m); for (const q of this.siloL || []) q.done = 0; this.live = []; this.camOff = 0; this.lampT = 0; },

  // ---- more scenery to shoot at ----
  silos() { return this.siloL = this.siloL || (TRACK === 'dirt' ? [{ s: 1921, d: 40, h: 12 }] : TRACK === 'highway' ? [[5450, 70], [6200, -95], [7900, 72], [8750, 90], [9300, -90], [10100, 80]].map(([s, d]) => ({ s: s - 17, d, h: 12 })) : []); },
  moreScenic(c, w, back, put) {
    const gun = ['pistol', 'mg', 'blaster'].includes(w.id); if (back) return;
    if (gun && TRACK === 'highway' && !this.camOff) put('snapShot', null, RD.camera, 5, 130); if (gun && TRACK === 'city' && !this.dim && !(this.lampT > 0)) for (const q of SWINGS) put('redLight', q, q.s, 6, 90);
    if (this.T.wet && !c.air && (w.id === 'tesla' || w.id === 'frost')) for (const q of PATCHES) if (!this.live.some(l => l.q === q)) put(w.id === 'tesla' ? 'livePuddle' : 'icePuddle', q, q.s, 8, 75);
  },
  snapShot(c, q, m) { // it takes one last picture. With the flash stuck on
    const p = TRK.pos(RD.camera, TRK.W / 2 + 2, 4.5, new THREE.Vector3()); this.camOff = 1; this.fx.tracer(m, p, 0xffc880, c.vel); Snd.play('mg'); this.fx.sparks(p, { x: 0, y: 0, z: 0 }, 34, 10, 1); this.fx.p(1, p, { x: 0, y: 0, z: 0 }, .35, 9, 16, [5, 5, 5], 1); this.flash = .7; let n = 0; for (const o of this.cars) if (!o.me && !o.civ && !o.wreck && Math.abs(lapGap(o.s, RD.camera)) < 170) { o.blind = Math.max(o.blind || 0, 1.8); n++; } this.award('stunt', 'Shot the speed camera', 600 + n * 300); this.secret('paparazzi');
  },
  redLight(c, q, m) { // hit the box on the pole, and it goes red. Most people stop
    const p = TRK.pos(q.s, (Math.random() - .5) * 9, 6.1, new THREE.Vector3()); this.fx.tracer(m, p, 0xffc880, c.vel); Snd.play('mg'); this.fx.sparks(p, { x: 0, y: 0, z: 0 }, 16, 8); this.lampT = 5; this.lampI = q.i; const L = this.lights?.[q.i]; if (L) L.t = Math.max(L.t, 7); let n = 0; for (const o of this.cars) if (!o.me && !o.civ && !o.cop && !o.wreck) { const g = lapGap(q.s, o.s); if (g > 5 && g < 170) { o.blind = Math.max(o.blind || 0, 1.1); n++; } } this.award('stunt', 'Red light', 300 + n * 250); if (n) this.secret('redlight');
  },
  livePuddle(c, q, m) { const p = TRK.pos(q.s, q.d, .2, new THREE.Vector3()); this.bolt(m, p); Snd.noise(5000, 900, .5, .5, 'bandpass'); this.live.push({ q, t: 5, by: c, hit: new Set() }); },
  icePuddle(c, q, m) { const p = TRK.pos(q.s, q.d, .2, new THREE.Vector3()); this.fx.frost(m, p, c.vel); Snd.tone(1900, 700, .22, .16, 'sine'); const g = new THREE.CircleGeometry(1, 30); g.rotateX(-Math.PI / 2); const k = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xa8dcf4, emissive: 0x1b5674, roughness: .08, transparent: true, opacity: .85, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); k.scale.set(q.l * 1.05, 1, q.w * 1.2); TRK.pos(q.s, q.d, .1, k.position); k.rotation.y = TRK.head(q.s); this.scene.add(k); this.live.push({ q, t: 18, ice: 1, m: k, by: c, hit: new Set() }); },
  liveStep(dt) {
    for (const l of this.live) { const q = l.q; l.t -= dt; if (!l.ice && Math.random() < .5) { const a = Math.random() * TAU, p = TRK.pos(q.s, q.d, .15, this.v[0]).clone(), e = TRK.pos(q.s + Math.cos(a) * q.l, q.d + Math.sin(a) * q.w, .2, this.v[1]).clone(); this.fx.arc(p, e, { w: .03, life: .12, jag: .2, fork: 2 }); }
      for (const o of this.cars) if (!o.me && !o.civ && !o.wreck && !o.haul && !o.air && !l.hit.has(o) && Math.abs(lapGap(o.s, q.s)) < q.l + 2 && Math.abs(o.d - q.d) < q.w + 1.6) { l.hit.add(o); if (l.ice) { o.iced = 1.3; o.icedW = Math.random() < .5 ? -1 : 1; } else { this.fx.sparks(o.wpos, o.vel, 20, 9, 1); this.hurt(o, 60, l.by, 0, 'zap'); } this.as(l.by, () => { this.award('stunt', l.ice ? 'Black ice' : 'Live wire', 500); this.secret(l.ice ? 'blackice' : 'livewire'); }); }
      if (l.t <= 0 && l.m) this.scene.remove(l.m); } this.live = this.live.filter(l => l.t > 0);
  },
  popcorn(c, q) { // explosives and a silo full of corn
    const p = TRK.pos(q.s, q.d, 14, new THREE.Vector3()), w = TRK.pos(q.s, 0, 0, new THREE.Vector3()).sub(p).setY(0).normalize(), far = Math.abs(q.d); this.corn.push({ s: q.s, t: 11, p, w, far, by: c, hit: new Set() }); q.done = 1; this.fx.boom(p, { x: 0, y: 0, z: 0 }, 1.3); Snd.play('boom', .7); this.award('stunt', 'Popcorn!', 1500); this.secret('popcorn');
  },
  cornStep(dt) {
    for (const k of this.corn) { k.t -= dt; const a = k.t > 8; if (a) for (let i = 0; i < 12; i++) { const u = .1 + Math.random() * 1.1; this.fx.p(0, k.p, { x: k.w.x * k.far * u * .55 + (Math.random() - .5) * 18, y: 13 + Math.random() * 13, z: k.w.z * k.far * u * .55 + (Math.random() - .5) * 18 }, 3.2, .75, .75, [1, .93, .7], 1, 14, .12); } if (a && Math.random() < .5) Snd.noise(3000, 900, .05, .16);
      if (k.t < 9.5) { if (this.players.some(P => Math.abs(lapGap(P.s, k.s)) < 260) && k.t > 1) for (let i = 0; i < 7; i++) this.fx.p(0, TRK.pos(k.s + (Math.random() - .5) * 60, (Math.random() - .5) * TRK.W, 7 + Math.random() * 6, this.v[0]), { x: 0, y: -3, z: 0 }, 1.8, .42, .42, [1, .93, .7], 1, 14, .12); for (const o of this.cars) if (!o.me && !o.civ && !o.wreck && !k.hit.has(o) && Math.abs(lapGap(o.s, k.s)) < 24) { k.hit.add(o); o.blind = Math.max(o.blind || 0, 1.5); } } } this.corn = this.corn.filter(k => k.t > 0);
  },
  fire(c, w, back) { // with nobody in your sights, a rocket looks for something else to do
    const rk = w.id === 'missile' || w.id === 'fireworks', free = c.me && !back && (rk || w.id === 'grenade') && !this.target(c, false, w.range) && !this.propAhead(c, false, w.range), n = this.shots.length; if (!free || c.mis > 0) return roofBase.fire.call(this, c, w, back);
    const q = this.silos().find(q => !q.done && lapGap(q.s, c.s) > 25 && lapGap(q.s, c.s) < (rk ? 190 : 90)); if (q && !(c.air && w.id === 'missile')) { const k = this.quakeT; this.quakeT = 1e9; roofBase.fire.call(this, c, w, back); this.quakeT = k; if (this.shots.length > n) this.shots[this.shots.length - 1].crag = { s: q.s, d: q.d, h: q.h, silo: q }; return; }
    roofBase.fire.call(this, c, w, back); const s = this.shots.length > n && this.shots[this.shots.length - 1]; if (s && w.id === 'fireworks' && !s.crag) { s.crag = { s: c.s + c.v * 1.3 + 125, d: clamp(c.d, -10, 10), h: 44, show: 1 }; s.v = c.v + 125 / 1.3; s.m.rotation.x = 1; }
  },
  rockfall(c, k) { if (k.silo) return this.popcorn(c, k.silo); if (k.show) return this.display(c, k); return sceneRock.call(this, c, k); },
  display(c, k) { // a proper show, high over the road
    for (let i = 0; i < 7; i++) this.show.push({ t: i * .34, by: c, s: k.s, x: 115 + (i % 3) * 22, d: (i % 2 ? 1 : -1) * (6 + i * 4), h: i * 5 % 13 - 13 }); const near = Math.min(...(TRACK === 'oval' || TRACK === 'eight' || !TRK.long ? [atLine(k.s)] : [Math.abs(k.s), Math.abs(k.s - TRK.LEN)])) < 320; this.award('stunt', near ? 'Crowd goes wild' : 'Fireworks show', near ? 1500 : this.T === TIMES.night ? 900 : 400); if (near) { c.nitro = 1; Snd.noise(900, 1600, 2.6, .5, 'bandpass'); this.secret('crowd'); }
  },
  extraStep(dt) {
    roofBase.extraStep.call(this, dt); if (this.state !== 'race' || !this.live) return; this.liveStep(dt); this.cornStep(dt); this.trainStep(dt); for (const q of this.show) { q.t -= dt; if (q.t <= 0) { q.gone = 1; const p = TRK.pos(Math.max(q.s, q.by.s + q.by.v * .6 + q.x), q.d, q.h, new THREE.Vector3()); /* always in front of you, where you can see it */ this.fireworks(p); Snd.play('boom', .5); } } this.show = this.show.filter(q => !q.gone);
    this.each(P => { if (P.onr?.perch && !P.air && !P.wreck) { P.roofM = (P.roofM || 0) + Math.max(0, P.v - (P.onr.v || 0)) * dt; if (P.roofM > 45) { P.roofM = 0; this.award('stunt', P.onr.train ? 'Train surfing' : 'Roof run', 300, false); } } });
  },
  intenseStep(dt) { roofBase.intenseStep.call(this, dt); if (this.lampT > 0 && !this.dim) { this.lampT -= dt; const L = this.lights?.[this.lampI], M = ROADSIDE.signals?.[this.lampI]; if (L) L.red = 1; if (M) { M[0].color.setRGB(5, .25, .15); M[1].color.setRGB(.02, .1, .04); } } },
});
