// Weather you can feel, and flights through space that come down where you steer them. Loaded last, on every track.
const skyBase = {}; for (const k of ['drifting', 'gravity', 'weatherStep', 'setWeather', 'launch', 'spaceStep', 'place', 'view', 'raceReady']) skyBase[k] = Game[k];

// Puddles in the rain, patches of ice in the snow: always in the same places, never on a ramp or at an exit. x = how far along, y = how far across
const skyPit = s => (typeof inPitZone === 'function' && inPitZone(s)) || (TRACK === 'pass' && s > 1990 && s < 2240); // no landing in the pits, or under the snow gallery
const PATCHES = (() => {
  const L = [], hw = TRK.W / 2; let n = 0; for (let s = 150; s < TRK.LEN - 60; s += 170 + (n * 97) % 120) {
    n++; const l = 6 + (n * 37) % 5, w = 1.7 + (n * 13) % 4 * .22, d = ((n * 61) % 100 / 100 - .5) * 2 * (hw - 3.2);
    if (skyPit(s) || RAMPS.some(r => { const g = lapGap(r.s, s); return g > -r.len - 45 && g < 45; }) || EXITS.some(e => s > e.a - 60 && s < e.a + 170)) continue; L.push({ s, d, l, w });
  } return L;
})();
const onPatch = c => { const s = TRK.wrap(c.s); for (const q of PATCHES) { const x = (s - q.s) / q.l; if (x > -1 && x < 1) { const y = (Math.abs(c.d - q.d) - c.wid * .35) / q.w; return y < 0 || x * x + y * y < 1; } } return false; };

Object.assign(Game, {
  slip(c) { const T = this.T; return c.me && !c.air && (T.wet && c.id !== 'tide' /* rain is home to the Tidebreaker */ || T.snow) ? Math.min(1, (T.snow ? .7 : .42) + (c.patch > 0 ? .45 : 0)) : 0; }, // 0 = dry road, 1 = sheet ice
  drifting(c, dt, inp, off) { // a slippery road is the best road for drifting: the boost builds up faster
    skyBase.drifting.call(this, c, dt, inp, off); if (c.drift && !off) c.driftT += dt * this.slip(c) * .7;
  },
  gravity(c) { const g = skyBase.gravity.call(this, c); return c.me && this.gust > .3 && g === GRAV ? g * (1 - .2 * this.gust) : g; }, // jumps carry further on the wind

  // ---- rain, snow and sand on the road ----
  setWeather(T) {
    skyBase.setWeather.call(this, T); if (!this.patchM) {
      const p = [], col = [], ix = [], V = new THREE.Vector3(), N = 22; let n = 0;
      for (const q of PATCHES) { const at = (x, y, a) => { TRK.pos(q.s + x, q.d + y, .07, V); p.push(V.x, V.y, V.z); col.push(1, 1, 1, a); }; at(0, 0, 1); for (const [r, a] of [[.72, 1], [1.04, 0]]) for (let i = 0; i < N; i++) { const t = i / N * TAU, k = r * (1 + .16 * Math.sin(t * 3 + q.s) + .09 * Math.sin(t * 5 + q.s * 2)); at(Math.cos(t) * q.l * k, Math.sin(t) * q.w * k, a); } for (let i = 0; i < N; i++) { const a = n + 1 + i, b = n + 1 + (i + 1) % N; ix.push(n, b, a, a, b, a + N, b, b + N, a + N); } n += 1 + N * 2; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(ix); g.computeVertexNormals();
      this.patchM = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); this.patchM.renderOrder = 1; this.patchM.frustumCulled = false; this.patchM.receiveShadow = true; this.scene.add(this.patchM);
    }
    const m = this.patchM.material; this.patchM.visible = !!(T.wet || T.snow); if (T.snow) { m.color.set(0x7fc4e8); m.emissive.set(0x1d5f86); m.roughness = .1; m.metalness = .1; m.opacity = .8; } else { m.color.set(0x333c45); m.emissive.set(0x414b55); m.roughness = .02; m.metalness = .4; m.opacity = .85; } // still water shows the sky, ice is blue
  },
  weatherStep(dt) {
    skyBase.weatherStep.call(this, dt); const T = this.T, kind = T.wet ? 1 : T.snow ? 2 : T.wind || TRACK === 'dirt' ? 3 : 0; if (this.state !== 'race') return;
    for (const c of this.cars) {
      if (c.air || c.wreck || c.lift || c.space || c.ride || c.roof || c.skims || c.heli || c.h > .5) { c.patch = 0; continue; } c.patch = Math.max(0, (c.patch || 0) - dt); const v = Math.abs(c.v), near = this.players.some(p => Math.abs(this.gap(c, p)) < 130);
      if (kind === 1 || kind === 2) if (v > 8 && onPatch(c)) { const first = !(c.patch > 0); c.patch = .4; if (first && near) { if (kind === 1) for (let i = 0; i < 16; i++) { const q = i % 2 ? 1 : -1; this.fx.p(0, c.G.localToWorld(new THREE.Vector3(q * c.wid * .45, .2, c.len * .25)), { x: c.vel.x * .5 + (Math.random() - .5) * 9, y: 2.5 + Math.random() * 5, z: c.vel.z * .5 + (Math.random() - .5) * 9 }, .8, .5, 2.4, [.6, .68, .76], .4, 9); } if (c.me) this.as(c, () => { if (kind === 1) Snd.noise(1800, 500, .45, .35, 'bandpass'); else Snd.noise(5200, 2600, .35, .16, 'highpass'); }); } }
      if (!kind || v < 18 || !near || Math.abs(c.d) > TRK.W / 2 + 40 || Math.random() > v / 80) continue; // what the back wheels throw up behind every car
      const q = Math.random() < .5 ? 1 : -1, p = c.G.localToWorld(this.spv = (this.spv || new THREE.Vector3()).set(q * c.wid * .38, .25, -c.len * .46)), [tone, a, life, grow, up] = [0, [[.62, .67, .73], .3, .75, 3.4, 2.4], [[.93, .95, .99], .42, .7, 2.6, 1.8], [TRACK === 'dirt' ? [.4, .3, .19] : [.72, .56, .37], T.wind ? .22 : .16, .9, 3.2, 1.3]][kind];
      this.fx.p(0, p, { x: c.vel.x * .62 + (Math.random() - .5) * 3, y: up * (.5 + Math.random() * .7), z: c.vel.z * .62 + (Math.random() - .5) * 3 }, life, .45, grow, tone, a);
    }
  },
  raceReady(old) { skyBase.raceReady?.call(this, old); for (const c of this.cars) { c.patch = 0; c.space = null; } if (this.spot) this.spot.visible = false; },

  // ---- space: you leave the road, fly straight over the map, and come down on the piece of road you steered to ----
  launch(P) {
    skyBase.launch.call(this, P); const S = P.space, h = TRK.head(P.s) - P.psi, p = TRK.pos(P.s, P.d, 0, new THREE.Vector3()); let end = (Math.floor(P.s / TRK.LAP) + 1) * TRK.LAP - 60; if (TRK.long && end > TRK.LEN - 150) end = TRK.LEN - 150;
    Object.assign(S, { x: p.x, z: p.z, y: p.y, hd: h, s0: P.s, far: 0, end, over: end - P.s < 1700, to: P.s }); // too close to a finish line to land before it? Then you cross it high above the road, like everybody else, with nothing skipped
    P.d = 0; UI.msg('Steer to choose where you land: look for the ring on the road. S and a direction: sharp turn. S alone: come down');
  },
  landing(S) { // the piece of road you are heading for
    const last = TRK.long && S.s0 < TRK.LEN - 400 ? TRK.LEN - 150 : 1e9, lo = Math.min(S.over ? last : S.end, S.s0 + S.far * 1.2), hi = S.over ? TRK.long ? last : Math.min(last, S.s0 + S.far * 1.5 + 60) : ROAD ? S.end : Math.min(S.end, S.s0 + S.far * 2.2 + 150) /* on a road that zigzags, a later piece can lie right below you: any of them will do. The two ovals only have the other side of the lap, so there you have to fly the distance */, V = this.gv = this.gv || new THREE.Vector3(), reach = 320, x = S.x + Math.cos(S.hd) * reach, z = S.z - Math.sin(S.hd) * reach; let best = lo, m = 1e9;
    for (let s = lo; s <= Math.min(hi, S.s0 + 3600); s += 15) { if (skyPit(s) || [0, 40, 80].some(q => Math.abs(TRK.k(s + q)) > 1 / 60)) continue; TRK.pos(s, 0, 0, V); const D = Math.hypot(V.x - x, V.z - z) - Math.min(50, (s - lo) * .025); /* about equally near? Then the one further along */ if (D < m) { m = D; best = s; } } return best;
  },
  spaceStep(c, dt, inp) {
    const S = c.space; if (S.hd == null) return skyBase.spaceStep.call(this, c, dt, inp); S.t += dt; c.v = damp(c.v, 165, 1.4, dt); c.steer = damp(c.steer, inp.steer, 9, dt); c.nitro = 1; c.psi = c.ax = c.yaw = c.slip = c.slide = 0; c.d = 0;
    if (!S.down) {
      const G = TRK.pos(S.to, 0, 0, this.gv = this.gv || new THREE.Vector3()), gx = G.x - S.x, gz = G.z - S.z, away = Math.hypot(gx, gz), off = Math.atan2(-gz, gx) - S.hd, turn = Math.atan2(Math.sin(off), Math.cos(off)); /* never far from the track: the nose drifts back towards it */ S.hd += clamp(turn, -1, 1) * dt * Math.max((1 - Math.abs(c.steer)) * .55 * smooth(60, 380, away), 1.5 * smooth(260, 520, away));
      S.bank = damp(S.bank || 0, inp.hold && Math.abs(inp.steer) > .4 ? 1 : 0, 5, dt); S.off = inp.hold && Math.abs(inp.steer) < .2 && !(S.bank > .5) ? (S.off || 0) + dt : 0; S.hd -= c.steer * (.62 + 1.1 * S.bank) * dt; /* S and a direction turns hard, S alone comes down */ S.x += Math.cos(S.hd) * c.v * dt; S.z -= Math.sin(S.hd) * c.v * dt; S.far += c.v * dt; c.h = lerp(S.h0, 520, smooth(0, 3.6, S.t)); c.vh = S.t < 3.2 ? c.v * 1.2 : 0; S.to = this.landing(S); c.s = Math.max(c.s, Math.min(S.to, c.s + 420 * dt));
      if (this.T.wet && !S.zap && c.h > 170) { S.zap = 1; this.flash = 1; Snd.noise(700, 40, 2.4, 1); const p = c.wpos.clone(); p.y += c.h; this.bolt(p.clone().add(new THREE.Vector3(40, 60, 30)), p); this.bolt(p, p.clone().add(new THREE.Vector3(-50, -90, 20))); this.shake = 1; this.charge(c, 'Lightning, on the way through the storm clouds!'); }
      const up = (c.h - (S.ph ?? c.h)) / Math.max(dt, .001); S.ph = c.h; if (S.t < 3.6) { c.G.updateMatrixWorld(); for (let i = 0; i < 9; i++) { const u = (i + Math.random()) / 9 - 1.1, p = c.G.localToWorld(new THREE.Vector3((Math.random() - .5) * .7, .6, -c.S.L / 2 - Math.random() * .4)); p.x += c.vel.x * dt * u; p.y += up * dt * u; p.z += c.vel.z * dt * u; this.fx.p(1, p, { x: c.vel.x * .86, y: up * .86 - 3, z: c.vel.z * .86 }, .3 + Math.random() * .12, 1.5, .25, i % 2 ? [4, 1.6, .3] : [1.2, 2.4, 6], .8); } } // one unbroken flame
      if (S.t > 3 && S.t - S.cash > .5) { S.cash = S.t; this.award('cash', 'Stardust', 1000, false); const p = c.wpos.clone(); p.y += c.h + 1; this.fx.sparks(p, c.vel, 14, 12); }
      if (S.t > 8.5 || (S.t > 3.6 && S.off > .12)) { S.down = 1; S.k = 0; /* where the ring is */ S.fx = S.x; S.fz = S.z; S.fh = c.h; this.big('RE-ENTRY!'); Snd.noise(200, 1800, 2.6, 1); }
    } else { // a long curve down to the road, and then the last bit as a meteor
      const V = this.gv = this.gv || new THREE.Vector3(), D = Math.hypot(TRK.pos(S.to, 0, 0, V).x - S.fx, V.z - S.fz), T = clamp(D / 330, 1, 2.4); S.k = Math.min(1, S.k + dt / T); const e = smooth(0, 1, S.k), a = Math.max(c.s, S.to - 110 * T * (1 - S.k)); TRK.pos(a, 0, 0, V); const x = S.x, z = S.z; S.x = lerp(S.fx, V.x, e); S.z = lerp(S.fz, V.z, e); c.h = lerp(S.fh, 230, e); c.vh = -90; if (Math.hypot(S.x - x, S.z - z) > .2) { const h = Math.atan2(-(S.z - z), S.x - x); S.hd += clamp(Math.atan2(Math.sin(h - S.hd), Math.cos(h - S.hd)) * Math.min(1, dt * 5), -2.4 * dt, 2.4 * dt); }
      if (S.k >= 1) { c.s = Math.max(c.s, S.to); c.h += S.y - TRK.pos(c.s, 0, 0, V).y; c.space = null; c.air = 1; c.airT = 0; c.vh = -60; c.meteor = 3; c.homing = 1; c.v = 110; c.noCut = 1; c.hands = 1; }
    }
  },
  place(c, dt) {
    const S = c.space; if (!S || S.hd == null) return skyBase.place.call(this, c, dt); const was = (this.sw = this.sw || new THREE.Vector3()).copy(c.wpos); skyBase.place.call(this, c, dt); const y = S.y = damp(S.y, Math.max(TRK.pos(c.s, 0, 0, this.gv = this.gv || new THREE.Vector3()).y, S.t > 2.5 && !(S.k > .55) ? TRK.ground?.(S.x, S.z) + 110 - c.h || -1e9 : -1e9), S.k > .55 ? 5 : 2.2, dt), G = c.G; c.wpos.set(S.x, y, S.z); G.position.set(S.x, y + c.h, S.z);
    S.nose = damp(S.nose || 0, clamp(c.vh / Math.max(60, c.v), -1.1, 1.1) * 8, 3.5, dt); G.up.set(0, 1, 0); G.lookAt(S.x + Math.cos(S.hd) * 10, y + c.h + S.nose, S.z - Math.sin(S.hd) * 10); G.rotateZ(c.steer * .5); if (dt > 0) { c.vel.copy(c.wpos).sub(was).divideScalar(dt); if (c.vel.length() > 400) c.vel.set(0, 0, 0); }
    this.marker(S.to, dt);
  },
  marker(s, dt) { // the ring on the road you are about to come down on
    if (!this.spot) { this.spot = new THREE.Mesh(new THREE.RingGeometry(12.6, 13.8, 72), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.5, 1.45), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false })); this.spot.rotation.x = -Math.PI / 2; this.spot.renderOrder = 8; this.scene.add(this.spot); } const q = this.spotV = this.spotV || new THREE.Vector3(); TRK.pos(s, 0, 3, q); const c = this.players.find(c => c.space || c.heli) || this.P, S = c.space || c.heli, o = S ? .8 * smooth(130, 240, Math.hypot(q.x - S.x, q.z - S.z)) * smooth(1, 2, S.t) : 0; /* only far ahead of you: never at the start, never under the car */ this.spot.material.opacity = o; this.spot.visible = o > .01; this.spot.scale.setScalar(1 + c.h / 380); if (o < .02 || this.spot.position.distanceTo(q) > 900) this.spot.position.copy(q); else this.spot.position.lerp(q, 1 - Math.exp(-8 * (dt || 1)));
  },
  view(dt) { // in space the camera flies with the car and looks down, so you can see the whole track
    skyBase.view.call(this, dt); if (this.spot && !this.cars.some(c => c.space)) this.spot.visible = false; const S = this.P.space; if (!S || S.hd == null || this.P.out) return; const C = this.camera, g = this.P.G.position, k = 1 /* gliding in and out of this view: see roofs.js */, e = this.peek() ? -1 : 1, x = Math.cos(S.hd) * e, z = -Math.sin(S.hd) * e, a = this.v[0].set(g.x - x * 11, g.y + 8.5, g.z - z * 11), b = this.v[1].set(g.x + x * 14, g.y - 5.5, g.z + z * 14);
    C.position.lerp(a, k); const q = C.quaternion.clone(); C.up.set(0, 1, 0); C.lookAt(b); C.quaternion.slerpQuaternions(q, C.quaternion.clone(), k);
  },
});
