// What ordinary traffic does when it blows up. A fuel tanker goes up in a huge ball of fire, a truck full of fireworks sets them all off, a double-decker loses
// its upper deck, the big wheels of a tractor roll on without it, and a painted truck in the Himalayas turns into clouds of coloured powder.
// All of it is for show and never costs you anything: what lies on the road jumps out of your way. The parts are marked with cut() in rig (roadplay.js).
{
  const burstBase = {}; for (const k of ['wreck', 'step', 'raceReady', 'civ']) burstBase[k] = Game[k];
  const LASTS = { tanker: 4.6, semi: 3.2, double: .1, tractor: .1, jingle: 1.3 }, POWDER = [[.95, .1, .32], [1, .62, .03], [.08, .7, .25], [.1, .38, .95], [.72, .12, .8]], SHELLS = [[4, .5, .9], [4, 2.7, .4], [.6, 4, .9], [.6, 1.8, 5], [3.4, .7, 4.4], [4, 3.6, 3]];
  const _bq = new THREE.Quaternion(), _bv = new THREE.Vector3(), _bw = new THREE.Vector3(), _bx = new THREE.Vector3(), _bp = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), rnd = q => (Math.random() - .5) * 2 * q, some = n => Math.floor(n + Math.random()); // some(.3) is 1 three times out of ten

  Object.assign(Game, {
    rigSplit(kind) { // the same vehicle as separate pieces, made the first time one is needed
      const G = this.rigGeo[kind]; if (G.split) return G.split; const all = G.index.array, P = G.attributes.position, L = [[0, '']]; for (const [n, i] of G.cuts) L.push([i, n]); L.push([all.length, '']);
      const make = ix => { const g = new THREE.BufferGeometry(); for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); g.setIndex(ix); return g; }, rest = [], bits = [];
      for (let i = 0; i + 1 < L.length; i++) { const ix = Array.from(all.slice(L[i][0], L[i + 1][0])); if (!ix.length) continue; if (!L[i][1]) { for (const k of ix) rest.push(k); continue; } const b = new THREE.Box3(); for (const k of ix) b.expandByPoint(_bv.fromBufferAttribute(P, k)); bits.push({ n: L[i][1], g: make(ix), c: b.getCenter(new THREE.Vector3()), size: b.getSize(new THREE.Vector3()) }); }
      return G.split = { rest: make(rest), bits };
    },
    rigBurst(c) {
      const T = this.rigSplit(c.kind), m = c.body.children[0], hot = c.kind === 'tanker', two = this.players.length > 1; if (!this.sootM) { this.sootM = makeVMat({ side: THREE.DoubleSide, color: 0x2c2724 }); this.sootM.userData.glow.value = 0; } // burnt black
      c.G.updateMatrixWorld(true); m.geometry = T.rest; if (hot) m.material = this.sootM; const h = TRK.head(c.s), out = Math.random() < .5 ? 1 : -1; let i = 0;
      for (const b of T.bits) {
        const M = new THREE.Mesh(b.g, hot ? this.sootM : this.stuntM), G = new THREE.Group(); M.position.copy(b.c).negate(); M.castShadow = true; G.add(M); G.position.copy(b.c).applyMatrix4(m.matrixWorld); m.getWorldQuaternion(G.quaternion); this.scene.add(G);
        const dx = G.position.x - c.wpos.x, dz = G.position.z - c.wpos.z, e = b.size, side = Math.sign(dx * Math.sin(h) + dz * Math.cos(h)) || 1, thin = e.x <= e.y + .01 && e.x <= e.z ? 0 : e.y <= e.z ? 1 : 2, f = { G, n: b.n, s: c.s + dx * Math.cos(h) - dz * Math.sin(h), d: c.d + dx * Math.sin(h) + dz * Math.cos(h), h: G.position.y - c.wpos.y, vs: c.v, thin, rest: e.getComponent(thin) / 2, r: Math.max(e.y, e.z) / 2, wide: Math.min(2.2, Math.max(e.x, Math.min(e.y, e.z)) / 2), ax: new THREE.Vector3(rnd(1), rnd(.4), rnd(1)).normalize(), w: 0, t: 0, hd: h, hit: -9 };
        if (b.n === 'tank') { f.vd = (i ? -out : out) * (8 + Math.random() * 4); f.vh = 15 + Math.random() * 5; f.vs += i ? -3 : 7; f.w = 3 + Math.random() * 2; } // one to each side
        else if (b.n === 'top') { f.vd = out * 5; f.vh = 14; f.vs -= 2; f.w = 1.9; f.ax.set(Math.sin(h), .25 * out, Math.cos(h)).normalize(); }
        else if (b.n === 'wheel') { f.roll = 1; f.vd = side * (.5 + Math.random()); f.vh = 4 + i * 2.5; f.vs += 11 + i * 5; }
        else if (b.n === 'roof') { f.vd = out * 9; f.vh = 17; f.w = 2.4; } else if (b.n === 'door') { f.vd = rnd(4); f.vh = 10; f.vs -= 9; f.w = 5; }
        else { const p = b.n === 'panel'; f.vd = side * (p ? 6 + Math.random() * 7 : 9); f.vh = p ? 6 + Math.random() * 9 : 7; f.vs += p ? rnd(7) : 0; f.w = p ? 5 + Math.random() * 6 : 1.6; }
        (this.flung = this.flung || []).push(f); i++;
      }
      while (this.flung?.length > 44) this.scene.remove(this.flung.shift().G);
      const near = this.near(c), B = { c, kind: c.kind, t: 0, end: LASTS[c.kind], k: (two ? .6 : 1) * ((this.booms || []).length > 1 ? .5 : 1), p: c.wpos.clone(), v: c.vel.clone().setY(0), near, rk: [], n: 0, s: c.s, d: c.d, fire: [] }; (this.booms = this.booms || []).push(B); const p = _bp.copy(B.p);
      if (hot) {
        const fx = this.fx, V = B.v; p.y += 2.5; c.jump = 4; fx.p(1, p, V, .1, 16, 26, [9, 7.6, 5.2], 1); fx.p(1, p, V, .3, 9, 17, [5, 2.4, .6], .8); for (const s of [7, 11]) { const r = fx.rings[fx.ri = (fx.ri + 1) % 5]; r.t = .45; r.s = s * .45; r.r.visible = true; r.r.position.copy(p); r.r.rotation.x = -Math.PI / 2; }
        for (let j = some(46 * B.k); j--;) { const a = Math.random() * TAU, q = 17 * Math.sqrt(Math.random()), u = rnd(5); fx.p(1, { x: p.x + Math.cos(h) * u, y: p.y + rnd(1), z: p.z - Math.sin(h) * u }, { x: V.x + Math.cos(a) * q, y: 3 + Math.random() * 15, z: V.z + Math.sin(a) * q }, .55 + Math.random() * .75, 2.6, 7 + Math.random() * 3, j % 3 ? [3.2, 1, .14] : [3.8, 1.9, .4], 1, -4, 1.5); }
        fx.sparks(p, V, 60, 30); fx.light.position.copy(p).setY(p.y + 5); fx.light.intensity = 1500; Snd.play('boom', near); Snd.noise(700, 32, 3.4, 1.1 * near); Snd.tone(62, 17, 2.4, .8 * near, 'sine'); for (const q of this.players) this.jolt(q, clamp(1.35 - q.wpos.distanceTo(c.wpos) / 170, 0, 1.1)); this.scorch(B);
      }
      if (c.kind === 'double') { c.ww = 0; c.wr = 0; c.jump = 2; Snd.play('crash', near); for (const q of [0, .22]) setTimeout(() => Snd.tone(1480, 1480, .5, .13 * near, 'sine'), 350 + q * 1000); } // it stays on its wheels, and somebody rings the bell
      if (c.kind === 'tractor') { c.ww *= .5; Snd.play('crash', near); }
      if (c.kind === 'semi') { c.ww = 0; c.jump = 3; } // stays upright too: the load goes up, not the truck
      if (c.kind === 'jingle') this.powder(B, some(26 * B.k), 11);
    },
    scorch(B) { // a black patch on the road, bent and banked like the road itself
      const P = [], al = [], ix = [], N = 28, K = 4, hw = TRK.W / 2 - .3, s = B.s + Math.sign(B.c.v) * 7; for (let j = 0; j <= K; j++) for (let i = 0; i < N; i++) { const a = i / N * TAU, r = j / K; TRK.pos(s + Math.cos(a) * r * 15 * (1 + .16 * Math.sin(a * 5 + s)), clamp(B.d + Math.sin(a) * r * 5.4 * (1 + .2 * Math.sin(a * 4 + s)), B.d < -hw ? -99 : -hw, hw), .045, _bv); P.push(_bv.x, _bv.y, _bv.z); al.push(1, 1, 1, [1, .95, .8, .45, 0][j]); if (j < K) { const n = (i + 1) % N, A = j * N; ix.push(A + i, A + n, A + N + i, A + n, A + N + n, A + N + i); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(al, 4)); g.setIndex(ix); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, color: 0x0b0a09, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.renderOrder = 1; this.scene.add(m); (this.burnt = this.burnt || []).push({ m, s, t: 0 });
    },
    powder(B, n, q) { const r = this.fx; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, e = q * Math.sqrt(Math.random()); r.p(0, { x: B.p.x + rnd(1.2), y: B.p.y + 1.5 + Math.random() * 2, z: B.p.z + rnd(1.2) }, { x: B.v.x * .8 + Math.cos(a) * e, y: 5 + Math.random() * 9, z: B.v.z * .8 + Math.sin(a) * e }, 1.7 + Math.random() * 1.6, 1.8, 6.5 + Math.random() * 3.5, POWDER[B.n++ % 5], .85, -.6, 1.3); } },
    burstStep(B, dt) {
      const fx = this.fx, t = B.t += dt, k = B.k, c = B.c, on = c.wreck > 0 && !c.gone; B.v.multiplyScalar(Math.exp(-.75 * dt)); if (on) B.p.copy(c.wpos); else B.p.addScaledVector(B.v, dt); const p = B.p;
      if (B.kind === 'tanker') { // a ball of fire that climbs on its own stem, black smoke after it, and burning fuel on the road
        const y = 3 + 25 * (1 - Math.exp(-1.35 * t)); if (t < .8) for (let i = some(120 * k * dt); i--;) { const a = Math.random() * TAU, q = 1 + 5 * t; fx.p(1, { x: p.x + Math.cos(a) * q, y: p.y + y + rnd(1.5), z: p.z + Math.sin(a) * q }, { x: B.v.x + Math.cos(a) * 8, y: 9 + rnd(3), z: B.v.z + Math.sin(a) * 8 }, .6 + Math.random() * .5, 3.4, 8 + Math.random() * 3, i % 2 ? [3, .9, .13] : [3.6, 1.6, .3], 1, -1, 1.4); }
        if (t < 1.1) for (let i = some(34 * k * dt); i--;) fx.p(1, { x: p.x + rnd(1), y: p.y + 2 + Math.random() * y * .7, z: p.z + rnd(1) }, { x: B.v.x, y: 11, z: B.v.z }, .5, 2.6, 4, [3, 1, .16], .95, -2, 1);
        if (t > .3 && t < 1.7) for (let i = some(30 * k * dt); i--;) { const a = Math.random() * TAU; fx.p(0, { x: p.x + Math.cos(a) * 4, y: p.y + y * (.75 + Math.random() * .3), z: p.z + Math.sin(a) * 4 }, { x: B.v.x + Math.cos(a) * 4, y: 6, z: B.v.z + Math.sin(a) * 4 }, 2.4 + Math.random() * 1.2, 5, 13 + Math.random() * 4, i % 3 ? [.024, .021, .02] : [.055, .048, .042], .66, -.6, .9); }
        if (!B.two && t > .5) { B.two = 1; const q = this.flung?.find(f => f.n === 'tank' && f.h > 5), e = q ? q.G.position : _bw.copy(p).setY(p.y + 12); fx.boom(e, B.v, .8); Snd.play('boom', B.near * .7); } // the last of the fuel goes off in the air
        if (t < 1.5 && t * 9 > B.fire.length && on) B.fire.push({ s: c.s + rnd(6), d: c.d + rnd(3.4), o: Math.random() }); const e = Math.min(1, (B.end - t) / 1.6); for (const f of B.fire) for (let i = some(13 * k * e * dt); i--;) { TRK.pos(f.s + rnd(1.2), f.d + rnd(1), .25, _bv); fx.p(1, _bv, { x: rnd(.6), y: 2.6 + Math.random() * 1.6, z: rnd(.6) }, .4 + Math.random() * .3, 1.5 * e + .5, .7, [3, 1.05, .17], .9, -2, 1); if (Math.random() < .16) fx.p(0, _bv, { x: 0, y: 4, z: 0 }, 1.5, .8, 3.2, [.03, .027, .025], .34, -1, .7); }
      }
      if (B.kind === 'semi') { // one rocket after another out of the open trailer, most of them up, a few low over the road
        if (t < 2.3) for (let i = some((t < .35 ? 14 : 5.2) * dt); i-- && B.n < 17;) { const a = Math.random() * TAU, low = B.n % 6 === 4, u = low ? 8 : 15 + Math.random() * 12, q = low ? 15 : 13 * Math.random(), go = Math.sign(c.v || 1) * (8 + Math.random() * 26), h = TRK.head(c.s); /* they fly on ahead, where you can see them */ B.rk.push({ p: new THREE.Vector3(p.x + rnd(.8), p.y + 2.6, p.z + rnd(.8)), v: new THREE.Vector3(B.v.x + Math.cos(a) * q + Math.cos(h) * go, u, B.v.z + Math.sin(a) * q - Math.sin(h) * go), t: low ? .5 : .5 + Math.random() * .45, c: SHELLS[B.n++ % 6] }); Snd.noise(1400, 5200, .4, .16 * B.near, 'bandpass'); }
        for (const r of B.rk) {
          r.t -= dt; r.v.y -= 14 * dt; r.p.addScaledVector(r.v, dt); if (r.t > 0) { fx.p(1, r.p, r.v, .1, 1.1, .6, [4, 2.8, 1], 1); if (Math.random() < 40 * dt) fx.p(0, r.p, { x: r.v.x * .1, y: 1, z: r.v.z * .1 }, .9, .5, 1.5, [.62, .6, .6], .34); continue; }
          fx.p(1, r.p, r.v, .09, 5, 9, r.c, 1); const m = Math.max(...r.c); for (let i = some(64 * k); i--;) { const a = Math.random() * TAU, u = Math.random() * 2 - 1, s = Math.sqrt(1 - u * u), q = i % 3 ? 15 + Math.random() * 3 : 6 + Math.random() * 5; fx.p(1, r.p, { x: B.v.x * .6 + s * Math.cos(a) * q, y: u * q + 2, z: B.v.z * .6 + s * Math.sin(a) * q }, 1.25, .95, .2, r.c, 1, 5, .9); }
          for (let i = some(8 * k); i--;) { const a = Math.random() * TAU; fx.p(0, r.p, { x: B.v.x * .6 + Math.cos(a) * 5, y: rnd(4) + 1, z: B.v.z * .6 + Math.sin(a) * 5 }, 1.3 + Math.random() * .6, 1.4, 4.6, r.c.map(q => .12 + .8 * q / m), .5, 0, 1.6); } Snd.play('boom', .34 * B.near); Snd.noise(7000, 2500, .5, .14 * B.near, 'highpass');
        }
        B.rk = B.rk.filter(r => r.t > 0);
      }
      if (B.kind === 'jingle') { if (t < .9) this.powder(B, some(20 * k * dt), 6); if (Math.random() < 16 * dt) { const f = 1700 + Math.random() * 1900; Snd.tone(f, f, .5, .06 * B.near, 'sine'); } } // all its little bells
    },
    flingStep(f, dt) { // a part that came off: flies, bounces, comes to rest flat. A wheel stays upright and rolls until it runs out of speed
      f.t += dt; if (f.still && f.t - f.hit > .5 && !this.cars.some(c => Math.abs(lapGap(f.s, c.s)) < 12)) return; const hw = TRK.W / 2, home = Math.abs(f.d) < hw + .4;
      for (const c of this.cars) { // nobody is stopped by it: it jumps aside
        if (c.civ || c.wreck || c.way || c.lift || c.ride || c.space || c.heli || c.roof || f.t < .4 || f.t - f.hit < .3) continue; const g = lapGap(f.s, c.s), z = c.big || 1; if (Math.abs(g) > c.len / 2 * z + f.wide || Math.abs(f.d - c.d) > c.wid / 2 * z + f.wide || f.h - f.rest > c.h + 1.3 * z || f.h + f.rest < c.h) continue;
        const v = Math.abs(c.v), q = Math.sign(f.d - c.d) || 1; f.hit = f.t; f.still = 0; f.roll = 0; f.vs = c.v * 1.08 + 3; f.vd = q * (5 + v * .1); f.vh = 5 + Math.min(6, v * .1); f.w = 4 + Math.random() * 4; if (c.me) { Snd.play('knock', .8); this.jolt(c, .12); }
      }
      f.vh -= 18 * dt; f.s += f.vs * dt; f.d += f.vd * dt; f.h += f.vh * dt; if (home && Math.abs(f.d) > hw && f.h < 1.1 && !(RD.open && openEdge(f.s, Math.sign(f.d)))) { f.d = Math.sign(f.d) * hw; f.vd *= -.4; }
      TRK.pos(f.s, f.d, 0, _bp); let y = 0; if (Math.abs(f.d) > hw + 1) y = TRK.ground ? Math.min(3, TRK.ground(_bp.x, _bp.z) - _bp.y) : 0; else { y = this.floorAt(f, .6); const up = (y - (f.y0 || 0)) / dt; if (y > 0 && f.h < y + (f.roll ? f.r : f.rest) + .05 && up > 0 && up < 25) f.vh = Math.max(f.vh, Math.min(9, up * .9)); } f.y0 = y; /* over a jump, like the cars */ const lie = y + (f.roll ? f.r : f.rest), down = f.h <= lie + .02; if (f.h < lie) { if (f.vh < -5 && this.near({ wpos: _bp }) > .3 && Math.random() < .6) { Snd.play('knock', .5 * this.near({ wpos: _bp })); this.fx.smoke(_bp, { x: 0, y: .5, z: 0 }, 1, .4, .3, .8); } f.h = lie; f.vh = f.vh < -2.2 ? -f.vh * (f.roll ? .5 : .3) : 0; }
      if (down) { const q = Math.exp(-(f.roll ? .28 : 1.9) * dt); f.vs *= q; f.vd *= q; f.w *= Math.exp(-3 * dt); }
      const G = f.G, h = TRK.head(f.s), fwd = _bv.set(Math.cos(h), 0, -Math.sin(h)); G.quaternion.premultiply(_bq.setFromAxisAngle(UP, Math.atan2(Math.sin(h - f.hd), Math.cos(h - f.hd)))); f.hd = h;
      if (f.roll) { G.quaternion.premultiply(_bq.setFromAxisAngle(_bw.crossVectors(UP, fwd), f.vs / f.r * dt)); if (Math.abs(f.vs) < 4) f.roll = 0; } else {
        if (f.w > .01) G.quaternion.premultiply(_bq.setFromAxisAngle(f.ax, f.w * dt)); if (down) { _bx.set(+(f.thin === 0), +(f.thin === 1), +(f.thin === 2)).applyQuaternion(G.quaternion); _bw.set(0, _bx.y < 0 ? -1 : 1, 0); _bq.setFromUnitVectors(_bx, _bw); G.quaternion.premultiply(new THREE.Quaternion().slerp(_bq, Math.min(1, dt * 7))); if (Math.hypot(f.vs, f.vd) < .4 && f.vh === 0 && Math.abs(_bx.y) > .999) f.still = 1; }
      }
      TRK.pos(f.s, f.d, f.h, G.position);
    },
    wreckRest(c) { // which way a wreck ends up facing: an oncoming one keeps its nose towards you, one still in its side street stays in there, one on the road swings round to lie along it
      if (!c.across) { if (c.opp) c.restPsi = Math.PI; return; }
      if (Math.abs(c.d) > TRK.W / 2 + 2) { c.restPsi = c.across * Math.PI / 2; c.stays = 1; }
    },
    offWall(c, dt) { // back into its street, or on to the road, but never through the wall beside it
      const hw = TRK.W / 2, a = Math.abs(c.d), t = c.stays ? Math.max(a, hw + c.len0 / 2 + .3) : Math.min(a, hw - c.wid0 / 2 - .2); if (t !== a) c.d = Math.sign(c.d) * damp(a, t, 3, dt);
    },
    skidAside(c, dt) { // a burning truck slides out of the way of whoever comes up behind it, so nobody drives through it
      const hw = TRK.W / 2, over = c.d < -14 && RD.wrong, lo = over ? RD.wrong[0] + 1.3 : 1.3 - hw, hi = over ? RD.wrong[1] - 1.3 : hw - 1.3; for (const o of this.cars) {
        if (o === c || o.civ || o.wreck || o.way || o.lift || o.ride || o.space || o.heli || o.roof || o.h > 2.5) continue; const z = o.big || 1, g = this.gap(c, o), near = (c.len + o.len * z) / 2, shy = (c.wid + o.wid * z) / 2 + .3, x = c.d - o.d; if (Math.abs(x) > shy || g < -near || g - near > Math.max(0, o.v - c.v) * 1.3) continue;
        const need = shy - Math.abs(x), room = q => q > 0 ? hi - c.d : c.d - lo; if (!c.yieldS) { c.yieldS = Math.sign(x) || (room(1) > room(-1) ? 1 : -1); if (room(c.yieldS) < need && room(-c.yieldS) > shy + Math.abs(x)) c.yieldS *= -1; } c.d = clamp(c.d + c.yieldS * (g < near ? 26 : 10) * dt, Math.min(lo, c.d), Math.max(hi, c.d));
      }
    },
    wreck(c, by, kind) { const was = c.wreck > 0, own = c.civ && !was && LASTS[c.kind], boom = this.fx.boom; if (own && c.kind !== 'tanker') { c.sooty = .16; this.fx.boom = (p, v) => { this.fx.boom = boom; boom.call(this.fx, p, v, .55); }; } /* less black smoke, or you do not see what happens */ try { burstBase.wreck.call(this, c, by, kind); } finally { this.fx.boom = boom; } if (own && c.wreck > 0) this.rigBurst(c); if (c.civ && !was && c.wreck > 0) this.wreckRest(c); },
    civ(kind, ...a) { const c = burstBase.civ.call(this, kind, ...a); if (LASTS[kind]) { const m = c.body.children[0]; m.geometry = this.rigGeo[kind]; m.material = this.stuntM; } return c; }, // one that blew up before is whole again
    burstsOff() { for (const f of this.flung || []) this.scene.remove(f.G); for (const q of this.burnt || []) { this.scene.remove(q.m); q.m.geometry.dispose(); q.m.material.dispose(); } this.booms = []; this.flung = []; this.burnt = []; },
    raceReady(old) { burstBase.raceReady.call(this, old); this.burstsOff(); },
    step(dt) {
      burstBase.step.call(this, dt); for (const c of this.cars) if (c.civ && c.wreck > 0) { if (c.across) this.offWall(c, dt); if (LASTS[c.kind] && !c.stays) this.skidAside(c, dt); } if (this.booms?.length) { for (const B of this.booms) this.burstStep(B, dt); this.booms = this.booms.filter(B => B.t < B.end || B.rk.length); }
      const seen = s => this.players.some(p => { const g = lapGap(s, p.s); return g > -60 && g < 420; }); // things stay where they fell until everybody is past
      if (this.flung?.length) { for (const f of this.flung) this.flingStep(f, dt); this.flung = this.flung.filter(f => seen(f.s) && f.h > -60 || (this.scene.remove(f.G), false)); }
      if (this.burnt?.length) this.burnt = this.burnt.filter(q => { q.t += dt; q.m.material.opacity = .8 * smooth(.1, .8, q.t); if (seen(q.s)) return true; this.scene.remove(q.m); q.m.geometry.dispose(); q.m.material.dispose(); return false; });
    },
  });
}
