// Things beside the road that answer back: weapons on scenery, everything the grapple hook can grab, geese and a helicopter that know short cuts. Loaded last, on every track.
const sceneBase = {}; for (const k of ['fire', 'behind', 'target', 'updShots', 'blastProps', 'broken', 'intenseStep', 'extraStep', 'raceReady', 'fly', 'reelIn', 'gooseStep', 'place', 'view', 'frame', 'liftStep', 'secret']) sceneBase[k] = Game[k];
const SWINGS = TRACK === 'city' ? RD.streets.map((s, i) => ({ s: s - 9, h: 6.8, i, light: 1 })) : TRACK === 'pass' ? [1160, 4950, 7390].map(s => ({ s, h: 12 })) : []; // traffic lights, and the stone arches of the pass: strong enough to swing from
const SMOKE_ON = 14, DIM_ON = 9, MILL_REST = 25;
const landOK = s => !skyPit(s) && ![0, 40, 80].some(q => Math.abs(TRK.k(s + q)) > 1 / 60);

Object.assign(Game, {
  mills() { return typeof ROADSIDE === 'object' && ROADSIDE.mills || []; },
  raceReady(old) {
    sceneBase.raceReady?.call(this, old); for (const q of [...(this.vanes || []), ...(this.stones || [])]) this.scene.remove(q.m); this.vanes = []; this.stones = []; this.quakeT = 0; for (const f of this.burns || []) this.scene.remove(f.m); this.burns = []; if (!this.archL && typeof ROADSIDE === 'object' && ROADSIDE.arches) this.archBuild(); for (const q of this.archL || []) { q.k = q.t = 0; q.by = null; q.hit.clear(); } for (const r of this.rinks || []) this.scene.remove(r.m); this.rinks = [];
    if (this.dim) { this.dim = null; this.lampsBack(); } for (const q of this.mills()) { q.w = .9; q.t = 0; q.k = ''; q.off = 0; q.blades.forEach(b => b.visible = true); } for (const c of this.cars) { c.grab = null; c.beam = null; c.flock = 0; } this.wild = null; this.wildT = 14 + Math.random() * 20; for (const g of this.wildM || []) g.G.visible = false; if (this.ufoM) this.ufoM.visible = false;
  },
  lampsBack() { this.world.vm.userData.glow.value = this.T.lamps; this.world.boards.emissiveIntensity = this.T.lamps * .55; },

  // ---- aiming at scenery: only when it is nearer than the car you would hit ----
  scenic(c, w, back) {
    if (!c.me || c.wreck) return null; const L = [], put = (k, q, s, lo, hi) => { const g = lapGap(s, c.s) * (back ? -1 : 1); if (g > lo && g < hi) L.push({ k, q, g }); };
    if (w.id === 'tesla' && !back) { for (const q of this.mills()) if (!q.k) put('mill', q, q.s, 4, 115); if (!this.dim) for (const q of SWINGS) if (q.light) put('light', q, q.s, 5, 90); }
    if (['pistol', 'mg', 'blaster'].includes(w.id) && !back && !this.target(c, false, w.range)) for (const q of this.archL || []) if (!q.k) put('archShot', q, q.s, 6, Math.min(w.range, 130));
    if (w.id === 'frost') for (const j of this.jets || []) if (!j.ice) put('jet', j, j.s, 2, 100);
    this.moreScenic?.(c, w, back, put); const b = L.sort((a, b) => a.g - b.g)[0]; if (!b) return null; const t = this.target(c, back, w.range), p = this.propAhead(c, back, w.range); return (t && !t.civ && Math.abs(this.gap(t, c)) < b.g) || (p && p.g < b.g) ? null : b;
  },
  behind(c, w) { return sceneBase.behind.call(this, c, w) && !this.scenic(c, w, false); },
  fire(c, w, back) {
    if (!c.me) return sceneBase.fire.call(this, c, w, back);
    if (w.id === 'hook' && !back && this.grabbing(c)) { c.fired = this.time; return; }
    const S = this.scenic(c, w, back); if (S) { c.fired = this.time; c.firedBack = back; const m = this.muzzle(c); if (S.k === 'mill') this.surge(c, S.q, m); else if (S.k === 'light') this.blackout(c, S.q, m); else if (S.k === 'jet') this.rink(c, S.q, m); else this[S.k](c, S.q, m); return; }
    const rk = ['missile', 'fireworks'].includes(w.id), A = !back && !(c.air && rk) && (rk || w.id === 'grenade') && !this.target(c, false, w.range) && !this.propAhead(c, false, w.range) ? (this.archL || []).find(q => !q.k && lapGap(q.s, c.s) > 25 && lapGap(q.s, c.s) < (rk ? 190 : 90)) : null;
    if (A) { const n = this.shots.length; sceneBase.fire.call(this, c, w, back); if (this.shots.length > n) this.shots[this.shots.length - 1].crag = { s: A.s, d: 0, h: 13, arch: A }; return; }
    const cliff = TRACK === 'pass' && !back && !c.air && ['missile', 'fireworks'].includes(w.id) && !(this.quakeT > this.time) && !this.target(c, false, w.range) && !this.propAhead(c, false, w.range) ? this.crag(c) : null, n = this.shots.length; sceneBase.fire.call(this, c, w, back);
    if (cliff && this.shots.length > n) { const s = this.shots[this.shots.length - 1]; s.crag = cliff; this.quakeT = this.time + 6; }
  },

  // ---- wind turbines on the highway ----
  hubOf(q) { return q.rotor.position; },
  surge(c, q, m) { // too much electricity: it jumps on to whoever is near
    const hub = this.hubOf(q), k = this.T.wet ? 1.5 : 1; this.bolt(m, hub); this.bolt(m, hub); Snd.noise(5000, 700, .5, .6, 'bandpass'); Snd.tone(90, 900, .9, .4, 'sawtooth'); q.k = 'surge'; q.t = 0; q.by = c; this.flash = Math.max(this.flash || 0, .35); this.fx.sparks(hub, { x: 0, y: 0, z: 0 }, 40, 16, 1);
    const L = this.cars.filter(o => !o.me && !o.civ && !o.wreck && !o.haul && Math.abs(lapGap(o.s, q.s)) < 170).sort((a, b) => Math.abs(lapGap(a.s, q.s)) - Math.abs(lapGap(b.s, q.s))).slice(0, 3); for (const o of L) { this.bolt(hub, o.wpos.clone().setY(o.wpos.y + 1)); this.fx.sparks(o.wpos, o.vel, 14, 9, 1); this.hurt(o, 55 * k, c, 0, 'zap'); } this.award('stunt', 'Power surge', 600 + L.length * 400); if (L.length) this.secret('surge2');
  },
  millStep(dt) {
    for (const q of this.mills()) {
      q.t += dt; if (!q.k && !q.off) for (const f of this.fields) if (f.k === 'twister' && f.by?.me && Math.abs(lapGap(f.s, q.s)) < 45) { q.k = 'gale'; q.t = 0; q.by = f.by; Snd.noise(200, 1500, 2, .5, 'bandpass'); break; }
      const want = q.k === 'gale' ? 15 : q.k === 'surge' ? (q.t < 1.6 ? 11 : 0) : q.off ? .35 : .9; q.w = damp(q.w, want, q.k ? 1.6 : .7, dt); q.rotor.rotation.z += q.w * dt; const hub = this.hubOf(q);
      if (q.off) q.rotor.rotation.x = Math.sin(this.time * 1.3) * .02; if (q.k === 'surge') { if (q.t < 2 && Math.random() < .5) { const a = q.rotor.rotation.z + (Math.random() * 3 | 0) * TAU / 3, u = this.v[0].set(-Math.sin(a) * 24, Math.cos(a) * 24, 0).applyAxisAngle(this.v[1].set(0, 1, 0), q.rotor.rotation.y).add(hub); this.fx.arc(hub, u.clone(), { w: .09, life: .16, jag: .14, fork: 3 }); } else if (q.t < 6 && Math.random() < .4) this.fx.smoke(hub, { x: 3, y: 1, z: 0 }, 2.4, .3, .4, 2.4); if (q.t > MILL_REST) q.k = ''; }
      if (q.k === 'gale' && q.t > 1.5) { // a blade lets go
        q.k = ''; q.off = 1; q.blades[0].visible = false; this.fx.sparks(hub, { x: 0, y: 0, z: 0 }, 30, 14); Snd.play('crash', .8); const m = new THREE.Mesh(q.blade, this.world.vm); m.castShadow = true; this.scene.add(m); this.vanes.push({ m, s: q.s, d: q.d, h: 57, vh: 7, v: 40, by: q.by, t: 0, a: 0, hit: 0, L: new Set() });
      }
    }
    for (const q of this.vanes) { // end over end down the road, over the heads of everybody but your rivals
      q.t += dt; const T = this.cars.filter(o => !o.me && !o.civ && !o.wreck && !o.haul && !o.lift && !q.L.has(o) && lapGap(o.s, q.s) > -4 && lapGap(o.s, q.s) < 1000).sort((a, b) => lapGap(a.s, q.s) - lapGap(b.s, q.s))[0], end = q.hit > 2 || q.t > 13; q.v = damp(q.v, end ? 25 : T ? T.v + clamp(lapGap(T.s, q.s) * .6, 16, 110) : 95, 2.4, dt); q.s += q.v * dt; if (!end) q.d = damp(q.d, T ? T.d : 0, 1.8, dt); else q.d += 16 * dt; q.a += (2 + q.v * .05) * dt;
      const under = this.cars.some(o => (o.me || o.civ) && Math.abs(lapGap(o.s, q.s)) < (o.me ? 34 : 14) && Math.abs(o.d - q.d) < 6), low = (under ? 20 : 0) + 12.8 * Math.abs(Math.cos(q.a)) + .5; q.vh -= 20 * dt; q.h += q.vh * dt; if (q.h < low) { q.h = under ? damp(q.h, low, 9, dt) : low; if (q.vh < -3) { Snd.noise(300, 90, .3, .5); this.shake = Math.max(this.shake, .3 * this.near({ s: q.s, d: q.d, wpos: q.m.position })); } q.vh = Math.max(q.vh, 0); }
      const p = TRK.pos(q.s, q.d, q.h, q.m.position); q.m.quaternion.setFromRotationMatrix(TRK.basis(q.s, q.d, this.M)); q.m.rotateX(q.a); q.m.translateY(-13.5); if (!under && Math.abs(Math.cos(q.a)) > .9 && q.h < 15) this.fx.sparks(TRK.pos(q.s, q.d, .2, this.v[0]), { x: 0, y: 0, z: 0 }, 5, 9);
      if (!end) for (const o of this.cars) if (!o.me && !o.civ && !o.wreck && !o.haul && !q.L.has(o) && q.h < 16 && Math.abs(lapGap(o.s, q.s)) < 6 && Math.abs(o.d - q.d) < 3.4) { q.L.add(o); q.hit++; this.hurt(o, 160, q.by, 0, 'twist'); this.as(q.by, () => this.secret('mill')); }
      if (q.t > 15 || (end && Math.abs(q.d) > 45)) { q.dead = 1; this.scene.remove(q.m); for (let i = 0; i < 5; i++) this.fx.smoke(p, { x: 0, y: 2, z: 0 }, 2, .6, .4, 1.6); }
    } this.vanes = this.vanes.filter(q => !q.dead);
  },

  // ---- city: the lights go out ----
  blackout(c, q, m) {
    const p = TRK.pos(q.s, 0, 6.2, new THREE.Vector3()); this.bolt(m, p); this.bolt(m, p); this.fx.sparks(p, { x: 0, y: 0, z: 0 }, 36, 12, 1); Snd.noise(5000, 500, .6, .7, 'bandpass'); Snd.tone(240, 38, 1.5, .5, 'sawtooth'); this.dim = { t: 0, by: c }; UI.msg('Blackout!');
    for (const x of this.lights || []) x.t = Math.max(x.t, DIM_ON + 1); let n = 0; for (const o of this.cars) if (!o.me && !o.civ && !o.wreck && !o.haul) { const g = this.gap(o, c); if (g > -60 && g < 480) { o.blind = Math.max(o.blind || 0, 2.2); if (g > 0) n++; } } this.award('stunt', 'Blackout', 500 + Math.min(4, n) * 300); this.secret('blackout');
  },
  dimStep(dt) {
    const D = this.dim; if (!D) return; D.t += dt; if (D.t > DIM_ON) { this.dim = null; this.lampsBack(); return; } const on = (D.t < .7 && Math.sin(D.t * 60) > .2) || (D.t > DIM_ON - 1 && Math.sin(D.t * 47) > .1) ? 1 : 0;
    this.world.vm.userData.glow.value = this.T.lamps * (on ? 1 : .03); this.world.boards.emissiveIntensity = this.T.lamps * .55 * on; if (!on) for (const M of ROADSIDE.signals || []) for (const m of M) m.color.setRGB(.03, .03, .03);
    if (D.t < 1.2 && Math.random() < .3) for (const q of SWINGS) this.fx.sparks(TRK.pos(q.s, (Math.random() - .5) * 11, 6, this.v[0]), { x: 0, y: 0, z: 0 }, 4, 6);
  },

  // ---- city: the burst hydrant turns to ice ----
  rink(c, j, m) {
    const e = TRK.pos(j.s, j.d, 3, new THREE.Vector3()); this.fx.frost(m, e, c.vel); Snd.tone(1900, 700, .22, .16, 'sine'); Snd.noise(6000, 1500, 1, .4, 'highpass'); j.ice = 1; const G = new THREE.Group(), M = this.iceM = this.iceM || new THREE.MeshStandardMaterial({ color: 0xa9dcf2, emissive: 0x16465e, roughness: .08, metalness: .1, transparent: true, opacity: .82 }), g = new Geo(); // a frozen fountain
    const P = [], ix = [], V = new THREE.Vector3(), N = 40, hw = TRK.W / 2; for (let i = 0; i <= N; i++) { const a = i / N * TAU, k = i === N ? 0 : 1; if (i === N) TRK.pos(j.s - 2, 1, .08, V); else TRK.pos(j.s - 2 + Math.cos(a) * 16 * (1 + .12 * Math.sin(a * 5 + 1)), clamp(1 + Math.sin(a) * 9.5 * (1 + .1 * Math.sin(a * 4)), -hw + .2, hw - .2), .08, V); P.push(V.x, V.y, V.z); if (k) ix.push(N, (i + 1) % N, i); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); sg.setIndex(ix); sg.computeVertexNormals(); const sheet = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: 0x86bcd4, emissive: 0x0c2a3a, roughness: .06, metalness: .1, transparent: true, opacity: .75, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); sheet.renderOrder = 1; sheet.frustumCulled = false; G.add(sheet);
    const f = new THREE.Group(); TRK.pos(j.s, j.d, 0, f.position); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = i ? .25 + (i % 4) * .22 : 0, h = i ? 1.2 + (i * 7 % 5) * .55 : 5; const q = new THREE.Mesh(new THREE.ConeGeometry(i ? .28 : .5, h, 7), M); q.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r); q.rotation.set(Math.sin(a) * .22, a, -Math.cos(a) * .22); q.castShadow = true; f.add(q); } G.add(f); this.scene.add(G);
    this.rinks.push({ m: G, f, j, s: j.s, d: j.d, t: 40, by: c, hit: new Set() }); for (let i = 0; i < 14; i++) this.fx.p(0, e, { x: (Math.random() - .5) * 9, y: Math.random() * 5, z: (Math.random() - .5) * 9 }, .9, .6, 2.4, [.92, .96, 1], .7, 8); this.award('stunt', 'Flash freeze', 600);
  },
  rinkStep(dt) {
    for (const r of this.rinks) {
      r.t -= dt; if (r.t <= 0) { this.scene.remove(r.m); r.j.ice = 0; continue; } if (r.t < 4) r.m.children[0].material.opacity = .75 * r.t / 4;
      for (const c of this.cars) { if (c.wreck || c.h > 1 || c.lift || c.haul || c.across) continue; const g = lapGap(c.s, r.s);
        if (r.f.visible && Math.abs(g) < 3 && Math.abs(c.d - r.d) < c.wid / 2 + 1) { r.f.visible = false; const p = r.f.position; for (let i = 0; i < 40; i++) this.fx.p(1, this.v[0].copy(p).setY(p.y + Math.random() * 4), { x: c.vel.x * .4 + (Math.random() - .5) * 14, y: Math.random() * 9, z: c.vel.z * .4 + (Math.random() - .5) * 14 }, 1.1, .35, .1, [1, 2.4, 3.2], .9, 13, .4); Snd.noise(6000, 2000, .4, .5 * this.near(c), 'highpass'); }
        if (Math.abs(g + 2) > 15) continue; c.patch = .4; if (c.me || c.civ || r.hit.has(c)) continue; r.hit.add(c); c.iced = 1.3; c.icedW = Math.random() < .5 ? -1 : 1; this.as(r.by, () => { this.award('stunt', 'Slipped on your ice', 400); this.secret('rink'); }); }
    } this.rinks = this.rinks.filter(r => r.t > 0); for (const c of this.cars) if (c.iced > 0) { c.iced -= dt; if (c.wreck || c.air) { c.iced = 0; c.slide = 0; continue; } c.v = Math.max(26, c.v - 22 * dt); c.slide = c.icedW * Math.sin(Math.min(1, c.iced / 1.3) * Math.PI) * .9; if (c.iced <= 0) c.slide = 0; }
  },

  // ---- dirt road: burning hay ----
  blastProps(s, d, r, dmg, c) { this.booming = 1; try { sceneBase.blastProps.call(this, s, d, r, dmg, c); } finally { this.booming = 0; } },
  broken(q, c) {
    sceneBase.broken?.call(this, q, c); if (q.k !== 'hay' || !this.booming) return; const m = q.m.clone(); m.material = this.charM = this.charM || new THREE.MeshStandardMaterial({ color: 0x17120d, roughness: 1 }); m.visible = true; m.scale.set(1.1, .55, 1.1); m.position.y -= .4; this.scene.add(m); this.burns.push({ m, s: q.s, d: q.d, t: 0, by: c, hit: new Set() }); Snd.noise(900, 200, 2.5, .4, 'bandpass');
  },
  burnStep(dt) {
    for (const f of this.burns) {
      f.t += dt; const k = smooth(0, 1.4, f.t) * smooth(SMOKE_ON, SMOKE_ON - 3, f.t), soon = this.players.some(p => { const g = lapGap(f.s, p.s); return g > -9 && g < 95; }); if (f.t > SMOKE_ON) continue; if (this.players.some(p => Math.abs(lapGap(p.s, f.s)) < 420)) { // it stays thin until you are through
        const p = TRK.pos(f.s, f.d, .5, this.v[0]); if (Math.random() < .8 * k + .1) this.fx.p(1, { x: p.x + (Math.random() - .5) * 2, y: p.y + Math.random(), z: p.z + (Math.random() - .5) * 2 }, { x: 0, y: 4 + Math.random() * 3, z: 0 }, .6, 1.7, .5, [4, 1.9, .4], .9); if (soon) { if (Math.random() < .3) this.fx.p(0, p, { x: 0, y: 6, z: 0 }, 1.8, 1, 4.5, [.2, .19, .18], .5 * k); }
        else for (let i = 0; i < 3; i++) { const q = TRK.pos(f.s + (Math.random() - .5) * 26, lerp(f.d, -f.d, Math.random()), .8 + Math.random() * 2, this.v[1]), g = .16 + Math.random() * .12; this.fx.p(0, q, { x: (Math.random() - .5) * 3, y: 1 + Math.random() * 1.4, z: (Math.random() - .5) * 3 }, 2.4, 3, 8, [g, g * .97, g * .92], .75 * k); } }
      if (f.t > 1.2 && !soon) for (const o of this.cars) if (!o.me && !o.civ && !o.wreck && !o.air && !o.haul && !f.hit.has(o) && Math.abs(lapGap(o.s, f.s)) < 14) { f.hit.add(o); o.blind = Math.max(o.blind || 0, 1.5); const g = this.gap(f.by, o); if (g > 0 && g < 320) this.as(f.by, () => { this.award('stunt', 'Lost in your smoke', 400); this.secret('smoke'); }); }
    }
  },
  target(c, back, range) { const t = sceneBase.target.call(this, c, back, range); if (t?.me && !c.me && this.burns) for (const f of this.burns) if (f.t > 1.2 && f.t < SMOKE_ON - 1 && lapGap(f.s, c.s) > -8 && lapGap(t.s, f.s) > -8) return null; return t; }, // nobody can aim through that

  // ---- the pass: shoot the rock face and it comes down ----
  crag(c) { // the nearest bit of steep rock ahead, on the side the nose points to if there is any
    const V = this.gv = this.gv || new THREE.Vector3(), tall = (s, q) => { TRK.pos(s, q * (TRK.W / 2 + 6), 0, V); return TRK.ground(V.x, V.z) - V.y; }, w = Math.abs(c.psi) > .05 ? Math.sign(c.psi) : 0; for (let x = 100; x < 260; x += 8) for (const q of w ? [w, -w] : [1, -1]) if (c.s + x < TRK.LEN - 60 && tall(c.s + x, q) > 5 && tall(c.s + x + 6, q) > 4) return { s: c.s + x, q, h: 6.5 }; return null;
  },
  updShots(dt) {
    for (const s of this.shots) if (s.crag) { const k = s.crag, g = k.s - s.s; k.y = k.y ?? s.h; k.y = damp(k.y, k.h, 3, dt); s.h = k.y; s.d = damp(s.d, k.d ?? k.q * (TRK.W / 2 + 1.6), g < 60 ? 6 : 2.5, dt); if (s.vh) s.vh = 0; s.life = Math.max(s.life, .2); if (g < Math.abs(s.v) * dt + 1) { s.life = 0; k.go = 1; } }
    const L = this.shots.filter(s => s.crag?.go); sceneBase.updShots.call(this, dt); for (const s of L) this.rockfall(s.c, s.crag);
  },
  rock(p, v, r, floor, far) { if (!this.stoneG) { const e = new THREE.IcosahedronGeometry(1, 1), a = e.attributes.position; for (let i = 0; i < a.count; i++) { const q = 1 + .2 * Math.sin(a.getX(i) * 5 + a.getZ(i) * 3); a.setXYZ(i, a.getX(i) * q, a.getY(i) * q * .8, a.getZ(i) * q); } e.computeVertexNormals(); this.stoneG = e; this.stoneMt = new THREE.MeshStandardMaterial({ color: 0x7d7268, roughness: .95, flatShading: true }); } const m = new THREE.Mesh(this.stoneG, this.stoneMt); m.castShadow = true; m.scale.setScalar(r); m.position.copy(p); this.scene.add(m); const q = { m, v, r, floor, t: far || 5, a: Math.random() * 3 }; this.stones.push(q); return q; },
  rockfall(c, k) {
    if (k.arch) { this.fx.boom(TRK.pos(k.s, 0, 13, new THREE.Vector3()), { x: 0, y: 0, z: 0 }, 1); Snd.play('boom', .7); this.archLoose(k.arch, c); return; }
    const V = new THREE.Vector3(); for (let i = 0; i < 9; i++) { const s = k.s + (Math.random() - .5) * 16, w = TRK.head(s), y = TRK.pos(s, k.q * (TRK.W / 2 + .4), 0, V).y, u = 1.5 + Math.random() * 1.5; V.y += 6 + Math.random() * 5; this.rock(V, new THREE.Vector3(-Math.sin(w) * k.q * u * .3, Math.random() * 3, -Math.cos(w) * k.q * u * .3), .4 + Math.random() * .8, y); } for (let i = 0; i < 6; i++) this.fx.smoke(V, { x: (Math.random() - .5) * 8, y: 2, z: (Math.random() - .5) * 8 }, 3, .45, .55, 2.2); Snd.noise(140, 40, 2.6, 1);
    const L = this.cars.filter(o => !o.me && !o.civ && !o.wreck && !o.haul && !o.lift && this.gap(o, c) > 0 && lapGap(o.s, k.s) < 420).sort((a, b) => this.gap(a, c) - this.gap(b, c)).slice(0, 2); L.forEach((o, i) => this.slides.push({ t: .9 + i * .4, o, by: c })); this.as(c, () => { this.award('stunt', 'Rockfall', 500); if (L.length) this.secret('quarry'); });
  },
  stoneStep(dt) {
    for (const q of this.slides || []) if (!q.st && q.t < .7 && q.t > 0) { q.st = this.rock(q.o.wpos.clone().setY(q.o.wpos.y + 16), new THREE.Vector3(), 1.5, 0); q.st.on = q; } // you see it coming down on them
    for (const q of this.stones) { q.t -= dt; const m = q.m; if (q.on) { const k = clamp(q.on.t / .7, 0, 1); m.position.copy(q.on.o.wpos); m.position.y += 1 + 15 * k; if (q.on.done || q.on.t <= 0) { q.t = 0; for (let i = 0; i < 12; i++) this.fx.p(0, m.position, { x: q.on.o.vel.x * .6 + (Math.random() - .5) * 14, y: Math.random() * 9, z: q.on.o.vel.z * .6 + (Math.random() - .5) * 14 }, 1.2, .36, .3, [.36, .32, .29], 1, 13); } } else { q.v.y -= 20 * dt; m.position.addScaledVector(q.v, dt); if (m.position.y < q.floor + q.r * .5) { m.position.y = q.floor + q.r * .5; if (q.v.y < -4) this.fx.smoke(m.position, { x: 0, y: 1, z: 0 }, .8, .5, .3, .9); q.v.y *= -.25; q.v.x *= .7; q.v.z *= .7; q.a *= .7; } if (q.t < 1) m.position.y -= (1 - q.t) * q.r * 1.6 * dt * 3; } m.rotation.x += q.a * dt * 3; m.rotation.z += q.a * dt * 2; if (q.t <= 0) this.scene.remove(m); } this.stones = this.stones.filter(q => q.t > 0);
  },

  // ---- the pass: stacks of stones on top of the rock arches. Shake them, and they come down on whoever is behind you ----
  archBuild() {
    this.archL = []; const ray = new THREE.Raycaster(), V = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0), T = [0xcabfae, 0xb3a898, 0xdad0c0]; let z = 7; const q = () => (z = (z * 16807) % 2147483647) / 2147483647;
    for (const A of ROADSIDE.arches) {
      const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(A.tri, 3)); const m = new THREE.Mesh(e, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), g = new Geo(), list = [], r = { s: A.s, d: 0, len: 0, w: 0 }, top = (s, d) => { TRK.pos(s, d, 40, V); ray.set(V, down); const h = ray.intersectObject(m)[0]; return h ? 40 - h.distance : null; };
      const lay = (s, d, a, h, flat, red) => { const f = new THREE.IcosahedronGeometry(a, 1), P = f.attributes.position, z = q() * 9; for (let k = 0; k < P.count; k++) { const x = P.getX(k) / a, w = P.getZ(k) / a, j = 1 + .16 * Math.sin(x * 4 + z) * Math.cos(w * 3 + z); P.setXYZ(k, P.getX(k) * j, P.getY(k) * flat, P.getZ(k) * j * (.8 + .2 * Math.sin(z))); } f.computeVertexNormals(); f.rotateY(q() * 6.3); f.rotateZ((q() - .5) * .16); TRK.pos(s, d, h, V); const i = g.p.length / 3; g.add(f, { at: [V.x, V.y, V.z], color: red ? [0x7a4032, 0x844a38, 0x6e382e][q() * 3 | 0] : T[q() * 3 | 0], rough: 1 }); list.push({ i, n: g.p.length / 3 - i, s, d, h, a, rest: a * flat, r, c: [V.x, V.y, V.z] }); };
      for (const [x, k, n] of [[-5.6, 1, 3], [-2.1, 1.35, 5], [1.7, .95, 3], [5.2, 1.2, 4]]) { const d = x + (q() - .5) * 1.2, s = A.s - .4 + (q() - .5) * 1.2; let y = top(s, d); if (y == null) continue; y -= .25; for (let i = 0; i < n; i++) { const a = k * (.98 - i * .16), F = .5 + q() * .12; lay(s + (q() - .5) * .22 * k, d + (q() - .5) * .22 * k, a, y + a * F, F, i % 2); y += a * F * 1.72; } } // stacks of flat stones, like travellers leave on a pass, every other one painted red so that you see them against the pale mountain
      e.dispose(); const o = new THREE.Mesh(g.build(), this.world.vm); o.castShadow = o.receiveShadow = true; this.scene.add(o); this.addLoose(o.geometry, list); const K = { s: A.s, L: list, k: 0, t: 0, by: null, hit: new Set() }; for (const l of list) l.arch = K; this.archL.push(K);
    }
  },
  archShot(c, q, m) { const l = q.L[Math.random() * q.L.length | 0], p = new THREE.Vector3(...l.c); this.fx.tracer(m, p, 0xffc880, c.vel); Snd.play('mg'); this.fx.sparks(p, { x: 0, y: 0, z: 0 }, 12, 7); this.archLoose(q, c); },
  archLoose(q, c) { if (q.k) return; q.k = 1; q.t = 0; q.by = c; Snd.noise(160, 50, 1.4, .7); for (const l of q.L) for (let i = 0; i < 2; i++) this.fx.smoke(this.v[0].set(...l.c), { x: 0, y: -1, z: 0 }, 1.4, .5, .4, 1.4); },
  archNear(c, far) { for (const q of this.archL || []) { const g = lapGap(q.s, c.s); if (g > -120 && g < far) this.archLoose(q, c); } }, // a loud noise does it too
  archStep(dt) {
    for (const q of this.archL || []) {
      if (!q.k) { if (Math.random() < dt * 5 && this.players.some(p => { const g = lapGap(q.s, p.s); return g > 0 && g < 170; })) { const l = q.L[Math.random() * q.L.length | 0], p = this.v[0].set(...l.c); this.fx.p(0, p, { x: (Math.random() - .5) * 2, y: 0, z: (Math.random() - .5) * 2 }, 1.3, .2, .16, [.42, .38, .33], 1, 16); this.fx.smoke(p, { x: 0, y: -2, z: 0 }, .5, .55, .3, .9); } continue; } // you can see that they are loose
      if (q.k > 1) continue; q.t += dt; const wait = q.t < .15 || (q.t < 4 && this.players.some(p => { const g = lapGap(q.s, p.s), v = Math.max(0, p.v); return g > 1.2 * v + 12 && g < 2 * v + 25; })); // never on a player's roof: they land right behind the car
      for (const l of q.L) { l.hit = 1; if (wait) { l.d = l.d0 + (Math.random() - .5) * .08; l.h = l.h0 + Math.random() * .06; this.drawLoose(l); } else { l.on = 1; l.w = 2 + Math.random() * 3; l.v = [-12 - Math.random() * 3.5, l.d0 * .1 + (Math.random() - .5) * 3, .8 + Math.random() * 1.2]; /* over the front edge, not down through the arch */ } }
      if (wait) continue; q.k = 2; Snd.noise(130, 40, 2.2, 1); this.as(q.by, () => this.award('stunt', 'Loose stones', 300));
    }
  },
  archHits(l, c) { // a stone and a car. Yours only feels a knock: see knock in js/loose.js
    const q = l.arch; if (c.me && !q.k) this.archLoose(q, c); if (!q.k || !q.by || c.me || c.civ || c.haul || q.hit.has(c)) return; q.hit.add(c); this.fx.sparks(c.wpos, c.vel, 12, 8); this.fx.smoke(c.wpos, { x: c.vel.x * .4, y: 2, z: c.vel.z * .4 }, 2, .45, .5, 1.2); Snd.play('crash', .7 * this.near(c)); c.iced = .9; c.icedW = Math.random() < .5 ? -1 : 1; this.hurt(c, 50, q.by, 0, 'rock'); this.as(q.by, () => this.award('stunt', 'Rockfall', 500));
  },

  // ---- the grapple hook in the air: it takes hold of whatever is up there. On the ground it takes cars ----
  grabbing(c) { // true if there was something to hold on to
    if (c.reel > 0 || c.grab || c.wreck || c.heli || c.space || c.ride || c.roof || c.meteor || this.state !== 'race') return !!(c.reel > 0 || c.grab); const L = c.lift; if (L ? !L.at || L.fall || L.eagle : !c.air || c.h < 1) return false; const G = [], put = (k, q, g, lo, hi) => { if (g > lo && g < hi) G.push({ k, q, g }); };
    if (!L) {
      for (const q of SWINGS) put('swing', q, lapGap(q.s, c.s), 10, 150); for (const q of this.mills()) if (!q.k) put('swing', q, lapGap(q.s, c.s), 12, 150); for (const b of this.balls || []) if (this.hopTo({ __proto__: c, wing: 0 }, b)) put('ball', b, lapGap(b.s, c.s), 14, 190);
      if (TRACK === 'oval' && this.world.blimp && !this.rider) { const up = Math.sqrt(2 * GRAV * Math.max(4, DECK + 2 - c.h)), at = TRK.wrap(c.s) + c.v * (up / GRAV + .4); const q = Math.abs(c.d - BLIMP.d) < 60 && this.hopTo({ __proto__: c, wing: 0 }, BLIMP); if (q || (at > 2130 && at < 2480)) G.push({ k: 'blimp', up: q ? q.up : up, still: q ? 1 : 0, g: 200 }); }
      if (this.wild) { const d = this.wild.p.distanceTo(c.wpos), h = TRK.head(c.s), g = (this.wild.p.x - c.wpos.x) * Math.cos(h) - (this.wild.p.z - c.wpos.z) * Math.sin(h); if (g > 0 && d < 330) G.push({ k: 'geese', g: 210 }); }
    }
    const b = G.sort((a, b) => a.g - b.g)[0], T = c.h > 2.5 || L ? null : this.target(c, false, 150); if (!b && T && !T.civ) return false; Snd.tone(300, 1500, .4, .25, 'sawtooth');
    if (!b) { if (this.players.some(p => p.heli || p.reel > 0) || this.time < (this.heliT || 0)) { const m = this.muzzle(c); this.fx.rope(m, m.clone().addScaledVector(c.vel, .5).setY(m.y + 22), .2, 3 + this.players.indexOf(c), c.vel); UI.msg(this.time < (this.heliT || 0) ? `The helicopter is back in ${Math.ceil(this.heliT - this.time)} seconds` : 'The helicopter is busy'); return true; } c.reel = L ? 1.4 : 1.6; c.reelO = null; c.mis = 0; if (c.misM) c.misM.visible = false; UI.msg('Got the helicopter!', 1); return true; }
    c.wing = 0; c.dive = 0; c.onr = null; c.noCut = 1; c.grab = { ...b, t: 0, T: 2.6 }; const Q = c.grab;
    if (b.k === 'ball') { const q = this.hopTo(c, b.q); Q.T = q.T; c.vh = q.up; c.hopI = b.q.i; c.from = null; c.balls = 0; UI.msg('Hooked the balloon!'); }
    if (b.k === 'blimp') { c.from = { lake: 1 }; c.vh = b.up; this.catchAt = c.s + c.v * this.predict(c, DECK); this.catchD = c.d; this.catchT = 5; if (b.still) { c.aimB = 1; this.catchAt = BLIMP.s; this.catchD = BLIMP.d; } Q.T = b.up / GRAV + .6; UI.msg('Hooked the blimp!', 1); }
    if (b.k === 'geese') { c.vh = Math.max(c.vh, 15); c.wing = 6; c.dived = 0; c.guest = 'geese'; c.glT = 1; Q.T = 1; this.wild.t = 0; UI.msg('Hooked the geese!', 1); }
    return true;
  },
  fly(c, dt, inp, ...r) {
    const Q = c.grab; if (!Q || !c.me) return sceneBase.fly.call(this, c, dt, inp, ...r); Q.t += dt;
    if (Q.k === 'swing') { // down, under and up again, like a rope swing
      const g = lapGap(Q.q.s, c.s), low = Q.q.rotor ? 24 : Math.max(1.8, Q.q.h - 5); if (g < -1 || Q.t > Q.T || (Q.q.rotor && Q.t > 1.3)) { c.grab = null; c.noCut = 0; c.vh = Math.max(c.vh, Q.q.rotor ? 15 : 17); c.v = Math.max(c.v, Math.min(c.v + 13, 125)); c.from = null; Snd.noise(400, 1600, .7, .5, 'bandpass'); this.award('stunt', Q.q.rotor ? 'Turbine sling' : TRACK === 'pass' ? 'Rock arch swing' : 'Traffic light swing', 1500); this.secret('swing'); this.archNear(c, 30); }
      else c.vh = Math.max(c.h < 1.6 ? 1 : -30, damp(c.vh, clamp((low - c.h) * (Q.q.rotor ? 2 : 3), -13, 19), Q.q.rotor ? 5 : 7, dt));
    } else if (Q.k === 'ball') { c.d = damp(c.d, Q.q.d, 3.2, dt); if (c.hopI !== Q.q.i || Q.t > Q.T + .5) c.grab = null; } else if (Q.k === 'blimp' && c.aimB) { c.d = damp(c.d, BLIMP.d, 3.2, dt); if (Q.t > Q.T + 1.5) c.grab = null; } else if (Q.k === 'roof') { c.d = damp(c.d, Q.to, 2.6, dt); if (Q.t > Q.T) c.grab = null; } else if (Q.t > Q.T) c.grab = null;
    return sceneBase.fly.call(this, c, dt, inp, ...r);
  },
  grabRope(c) { // the cable
    const Q = c.grab; if (!Q) return; if (!c.air || c.wreck || c.lift || c.ride) { c.grab = null; return; } const a = this.muzzle(c), p = Q.k === 'swing' ? Q.q.rotor ? this.v[2].set(0, -24, 0).add(this.hubOf(Q.q)) : TRK.pos(Q.q.s, 0, Q.q.h, this.v[2]) : Q.k === 'ball' ? this.v[2].copy(Q.q.m.position).setY(Q.q.m.position.y - 4) : Q.k === 'roof' ? TRK.pos(Q.q.s, Q.to, Q.h, this.v[2]) : Q.k === 'blimp' ? this.v[2].copy(this.world.blimp.position) : this.vee ? this.v[2].copy(this.geese[0].G.position) : this.wild ? this.v[2].copy(this.wild.p) : null; if (p) this.fx.rope(a, p.clone(), .035, 3 + this.players.indexOf(c), c.vel);
  },
  reelIn(c, dt) { // from a big jump too
    const L = c.lift; if (!L) return sceneBase.reelIn.call(this, c, dt); c.reel -= dt; if (!L.at || L.fall || c.wreck) { c.reel = 0; return; } const b = this.v[2].copy(L.at); b.y += 7; if (!c.reelO) { c.reelO = this.heliM.position.clone().sub(b); if (c.reelO.length() > 340 || c.reelO.dot(L.dir) < 0) c.reelO.copy(L.dir).setLength(280).add(this.v[3].set(0, 60, 0)); } c.reelO.multiplyScalar(Math.exp(-3.6 * dt)); b.add(c.reelO); b.y -= 1; this.fx.rope(L.at.clone().setY(L.at.y + 1.4), b.clone(), .04, 1 + this.players.indexOf(c)); if (c.reel > 0) return;
    c.reel = 0; const v = L.v; c.lift = null; c.air = 0; c.wing = c.fl = c.fs = c.tr = 0; c.heli = { t: 0, x: L.at.x, z: L.at.z, y: L.at.y, hd: Math.atan2(-L.dir.z, L.dir.x) }; c.v = v; this.shake = .5; this.award('stunt', 'Helicopter landing', 4000); this.secret('skyhook');
  },

  // ---- the helicopter flies you over the country, not along the road. It heads for the leader, unless you steer ----
  heliStep(c, dt, inp) {
    const S = c.heli, H = this.hs, V = this.gv = this.gv || new THREE.Vector3(); if (S.s0 == null) { const p = TRK.pos(c.s, c.d, 0, V); if (S.hd == null) { S.x = p.x; S.z = p.z; S.y = p.y + c.h; S.hd = TRK.head(c.s) - c.psi; } let end = (Math.floor(c.s / TRK.LAP) + 1) * TRK.LAP - 60; if (TRK.long && end > TRK.LEN - 150) end = TRK.LEN - 150; Object.assign(S, { s0: c.s, far: 0, end, over: end - c.s < 1700, to: c.s, y0: S.y }); if (!(Save.told.fly > 1)) { Save.told.fly = (Save.told.fly || 0) + 1; UI.msg(`Steer to choose where you get off. ${this.slowKey()} and a direction: sharp turn. ${this.slowKey()} alone: get off`); } }
    S.t += dt; c.steer = damp(c.steer, inp.steer, 8, dt); c.psi = c.ax = c.yaw = c.slip = c.slide = c.vh = 0; c.air = 0; c.d = 0; c.nitro = Math.min(1, c.nitro + dt * .1); if (Math.abs(inp.steer) > .4) S.own = 1; const L = this.cars.filter(o => o !== c && !o.npc && !o.wreck).sort((a, b) => b.prog - a.prog)[0], go = L && L.prog > c.prog;
    S.off = inp.hold && Math.abs(inp.steer) < .2 && !(S.bank > .5) ? (S.off || 0) + dt : 0; /* S alone, for a moment */
    if (!S.down) {
      c.v = damp(c.v, inp.nitro ? 175 : 135, 1.6, dt); const lo = Math.min(S.over ? 1e9 : S.end, S.s0 + S.far * 1.2), hi = Math.max(lo, S.over ? S.s0 + S.far * 1.5 + 60 : Math.min(S.end, S.s0 + S.far * 2.2 + 150)); if (!S.own && go) { let s = clamp(L.s + L.v * 1.2, lo, hi); for (let x = 0; x < 200 && !landOK(s); x += 20) s = s + 20 < hi ? s + 20 : s; S.to = landOK(s) ? s : this.landing(S); } else S.to = this.landing(S);
      if (TRK.long && S.s0 < TRK.LEN - 400) S.to = Math.min(S.to, TRK.LEN - 150); TRK.pos(S.to, 0, 0, V); const gx = V.x - S.x, gz = V.z - S.z, away = Math.hypot(gx, gz), off = Math.atan2(-gz, gx) - S.hd, turn = Math.atan2(Math.sin(off), Math.cos(off)); S.hd += clamp(turn, -1, 1) * dt * (S.own ? Math.max((1 - Math.abs(c.steer)) * .55 * smooth(60, 380, away), 1.5 * smooth(260, 520, away)) : 1.7); S.bank = damp(S.bank || 0, inp.hold && Math.abs(inp.steer) > .4 ? 1 : 0, 5, dt); S.hd -= c.steer * (.8 + 1.5 * S.bank) * dt; c.v = damp(c.v, lerp(c.v, 95, S.bank), 2.4, dt); /* S and a direction: a hard banked turn */ S.x += Math.cos(S.hd) * c.v * dt; S.z -= Math.sin(S.hd) * c.v * dt; S.far += c.v * dt; c.s = Math.max(c.s, Math.min(S.to, c.s + 420 * dt));
      let top = Math.max(V.y, TRK.pos(c.s, 0, 0, V).y) + 26; const cx = Math.cos(S.hd), cz = -Math.sin(S.hd); for (const x of [0, 40, 90, 150]) top = Math.max(top, (TRK.ground?.(S.x + cx * x, S.z + cz * x) ?? -1e4) + 22); for (const b of TRK.solids || []) { const x = b.x - S.x, z = b.z - S.z, f = x * cx + z * cz; if (f > -45 && f < 190 && Math.abs(x * cz - z * cx) < 45) top = Math.max(top, b.top + 9); } S.y = damp(S.y, top, 2.6, dt);
      if ((!S.own && S.t > 1.8 && S.far > 150 && away < c.v * 1.1) || S.t > 7.5 || (S.t > 1.2 && S.off > .12)) { S.down = 1; S.k = 0; S.fx = S.x; S.fz = S.z; S.fy = S.y; S.to = Math.max(S.to, c.s); this.makeRoom?.(c, S.to, 2.5); }
    } else {
      const D = Math.hypot(TRK.pos(S.to, 0, 0, V).x - S.fx, V.z - S.fz), T = clamp(D / 130, .8, 2.2); S.k = Math.min(1, S.k + dt / T); const e = smooth(0, 1, S.k), a = Math.max(c.s, S.to - 45 * T * (1 - S.k)); TRK.pos(a, 0, 0, V); const x = S.x, z = S.z; S.x = lerp(S.fx, V.x, e); S.z = lerp(S.fz, V.z, e); S.y = lerp(S.fy, V.y + 20, smooth(.35, 1, S.k)); if (Math.hypot(S.x - x, S.z - z) > .15) { const h = lerp(0, 1, smooth(.6, 1, S.k)) ? TRK.head(a) : Math.atan2(-(S.z - z), S.x - x); S.hd += clamp(Math.atan2(Math.sin(h - S.hd), Math.cos(h - S.hd)) * Math.min(1, dt * 5), -2.4 * dt, 2.4 * dt); }
      if (S.k >= 1) { c.s = Math.max(c.s, S.to); c.heli = null; this.heliT = this.time + 45; c.air = 1; c.airT = 0; c.h = 20; c.vh = 2; c.homing = 0; c.noCut = 1; c.hands = 1; c.from = null; c.v = L ? clamp(L.v + 4, 60, 85) : 75; H.s = c.s; H.d = 0; H.h = 19.6; UI.msg(go && Math.abs(this.gap(L, c)) < 160 ? 'Land on the leader!' : 'Thanks for riding!', 1); Snd.play('nitro'); return; }
    }
    c.h = Math.max(1, S.y - TRK.pos(c.s, 0, 0, V).y); H.s = c.s; H.d = 0; H.h = c.h; if (S.t - (S.c || 0) > 1) { S.c = S.t; this.award('cash', 'Live on TV', 500, false); }
  },
  place(c, dt) {
    const S = c.heli, was = S?.s0 != null && (this.hw = this.hw || new THREE.Vector3()).copy(c.wpos); sceneBase.place.call(this, c, dt); const m = this.heliM; if (c.lift?.at && c.reel > 0) { m.position.copy(c.lift.at); m.position.y += 7; if (c.reelO) m.position.add(c.reelO); } if (!was) return;
    const G = c.G; c.wpos.set(S.x, S.y - c.h, S.z); G.position.set(S.x, S.y, S.z); G.up.set(0, 1, 0); G.lookAt(S.x + Math.cos(S.hd) * 10, S.y, S.z - Math.sin(S.hd) * 10); G.rotateZ(c.steer * (.3 + .5 * (S.bank || 0))); if (dt > 0) { const w = this.hv = this.hv || new THREE.Vector3(); c.vel.set(S.x - (S.px ?? S.x), 0, S.z - (S.pz ?? S.z)).divideScalar(dt); if (c.vel.length() > 300) c.vel.set(0, 0, 0); S.px = S.x; S.pz = S.z; } m.position.copy(G.position); m.quaternion.copy(G.quaternion); m.rotateX(.08); this.marker(S.to, dt);
  },
  view(dt) {
    sceneBase.view.call(this, dt); const S = this.P.heli; if (this.spot && this.players.some(p => p.heli?.s0 != null)) this.spot.visible = this.spot.material.opacity > .01; if (S?.s0 == null || this.P.out) return; const C = this.camera, g = this.P.G.position, k = 1, e = this.peek() ? -1 : 1, x = Math.cos(S.hd) * e, z = -Math.sin(S.hd) * e; C.position.lerp(this.v[0].set(g.x - x * 15, g.y + 8, g.z - z * 15), k); const q = C.quaternion.clone(); C.up.set(0, 1, 0); C.lookAt(this.v[1].set(g.x + x * 22, g.y - 7, g.z + z * 22)); C.quaternion.slerpQuaternions(q, C.quaternion.clone(), k);
  },

  // ---- geese ----
  gooseStep(dt) {
    const F = this.vee, c = F?.c; for (const p of this.players) p.flock = 0; if (!F || F.go) { if (F) F.along = 0; return sceneBase.gooseStep.call(this, dt); } const L = c.lift;
    if (L?.cut && !c.wreck) { // you took the short cut they showed you: they come along
      F.along = 1; F.t += dt; const X = L.dir.x, Z = L.dir.z, n = Math.hypot(X, Z) || 1, x = X / n, z = Z / n; for (const g of this.geese) { const a = Math.sin(this.time * 7 + g.p), G = g.G; G.visible = true; G.position.set(L.at.x + x * g.z - z * g.x * 1.15, L.at.y + 1 + a * .12, L.at.z + z * g.z + x * g.x * 1.15); G.up.set(0, 1, 0); G.lookAt(G.position.x + x, G.position.y + L.dir.y * .6, G.position.z + z); g.w[0].rotation.z = a * .55; g.w[1].rotation.z = -a * .55; } return;
    }
    if (F.along) { F.along = 0; F.go = .01; F.s = c.s; F.d = 0; F.d0 = c.d; F.y = 5; F.h = 0; F.v = c.v; }
    if (!F.go && ROAD && F.near > .8) { c.flock = 1; F.look = (F.look || 0) - dt; if (F.look <= 0) { F.look = .25; const B = this.shortcut(c); F.lean = B ? Math.sign(B.side) || -Math.sign(TRK.k(c.s + 60)) : 0; if (F.lean && !F.said) { F.said = 1; this.as(c, () => UI.msg('The geese know a short cut. Follow them into the bend')); } } }
    sceneBase.gooseStep.call(this, dt); if (this.vee === F && !F.go) F.d0 = damp(F.d0, (F.lean || 0) * 4.5, F.lean ? 4 : 0, dt);
  },
  wildStep(dt) { // now and then a flock crosses the sky ahead, on its own business
    const W = this.wild, P = this.players[0], T = this.T; if (!W) { this.wildT -= dt; if (this.wildT > 0 || this.vee || P.lift || P.space || P.heli || P.out || T.wet || T.wind || T === TIMES.night || T === TIMES.fog) return; this.wildT = 45 + Math.random() * 45; if (!this.wildM) { const g = this.geese; this.geese = null; this.wildM = this.flock(); this.geese = g; } const q = Math.random() < .5 ? 1 : -1, s = P.s + 280, h = TRK.head(s), p = TRK.pos(s, -q * 55, 0, new THREE.Vector3()); p.y = Math.max(p.y, TRK.ground?.(p.x, p.z) ?? -1e4) + (TRACK === 'city' ? 44 : 19); const a = h - q * .5; this.wild = { p, a, v: 48, t: 13 }; return; }
    W.t -= dt; const x = Math.cos(W.a), z = -Math.sin(W.a); W.p.x += x * W.v * dt; W.p.z += z * W.v * dt; if (TRK.ground) W.p.y = Math.max(W.p.y, TRK.ground(W.p.x + x * 30, W.p.z + z * 30) + 14); for (const g of this.wildM) { const a = Math.sin(this.time * 6 + g.p), G = g.G; G.visible = W.t > 0; G.scale.setScalar(1.7); G.position.set(W.p.x + x * g.z - z * g.x * 1.5, W.p.y + a * .15, W.p.z + z * g.z + x * g.x * 1.5); G.up.set(0, 1, 0); G.lookAt(G.position.x + x, G.position.y, G.position.z + z); g.w[0].rotation.z = a * .55; g.w[1].rotation.z = -a * .55; } if (W.t <= 0) this.wild = null;
  },
  liftStep(c, dt, inp) { const cut = c.lift.cut; sceneBase.liftStep.call(this, c, dt, inp); if (cut && !c.lift && c.mis > 0 && !c.air) { c.mis = 0; if (c.misM) c.misM.visible = false; } }, // a missile can take you round a corner as well

  // ---- old secrets that now do something ----
  secret(id, quiet) { const r = sceneBase.secret.call(this, id, quiet), P = this.P; if (this.state === 'race' && P) { if (id === 'cheese' || id === 'summit') this.print = { p: this.players.indexOf(P), t: 2, cap: id === 'cheese' ? `${Math.round(P.v * 2.237)} MPH` : 'THE SUMMIT' }; if (id === 'crop' && !P.beam) { P.beam = { t: 0, d: P.d, v: Math.max(P.v, 50) }; Snd.tone(120, 700, 2, .3, 'sine'); } } return r; },
  beamStep(c, dt) { // somebody up there made that circle, and gives you a lift back to the road
    const B = c.beam; if (!B) return; if (c.wreck) { c.beam = null; if (this.ufoM) this.ufoM.visible = false; return; } B.t += dt;
    if (!this.ufoM) { const g = new Geo(), M = { metal: .85, rough: .25 }; g.add(new THREE.SphereGeometry(1, 40, 18), { scale: [7, 1.1, 7], color: 0xaab4be, ...M }); g.add(new THREE.SphereGeometry(2.6, 28, 14), { at: [0, .7, 0], scale: [1, .75, 1], color: 0x60ffb0, glow: .7 }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.add(new THREE.SphereGeometry(.3, 10, 8), { at: [Math.cos(a) * 5.8, -.45, Math.sin(a) * 5.8], color: i % 2 ? 0x50ffb0 : 0xfff0a0, glow: 3 }); } this.ufoM = new THREE.Group(); this.ufoB = new THREE.Mesh(g.build(), this.stuntM); const ray = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 3.1, 1, 40, 1, true).translate(0, -.5, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(.25, 1.1, .7), transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); this.ufoR = ray; this.ufoM.add(this.ufoB, ray); this.scene.add(this.ufoM); }
    const on = B.t < 2.1, u = smooth(.5, 2.1, B.t); if (on) { c.air = 1; c.airT = Math.max(c.airT || 0, .3); c.vh = 0; c.h = 13 * u; c.d = lerp(B.d, 2, smooth(.5, 2.1, B.t)); c.psi = damp(c.psi, 0, 6, dt); c.v = damp(c.v, B.v + 12 * u, 2, dt); c.noCut = 1; c.from = null; } else if (!B.go) { B.go = 1; c.vh = 6; c.noCut = 0; Snd.tone(700, 2400, .5, .25, 'sine'); }
    const m = this.ufoM, y = on ? c.h + 7.5 + 70 * (1 - smooth(0, .55, B.t)) : 20 + (B.t - 2.1) * (B.t - 2.1) * 60; m.visible = true; TRK.pos(c.s, c.d, y, m.position); m.scale.setScalar(.6); this.ufoB.rotation.y += dt * 2; this.ufoR.visible = on && B.t > .45; this.ufoR.scale.y = y / .6; if (B.t > 4) { m.visible = false; c.beam = null; }
  },
  frame(dt, now) {
    sceneBase.frame.call(this, dt, now); const F = this.print; if (!F || !dt || F.t-- > 0) return; this.print = null; const src = this.r.domElement, n = this.views, w = src.width, h = src.height / n, c = document.createElement('canvas'), x = c.getContext('2d'), cw = Math.min(w, h * 1.4); c.width = 420; c.height = 356; x.fillStyle = '#f7f5ee'; x.fillRect(0, 0, 420, 356); x.drawImage(src, (w - cw) / 2, F.p * h, cw, h, 14, 14, 392, 280); x.fillStyle = '#1c1c1c'; x.font = 'italic 800 34px "Saira Condensed",Arial'; x.textAlign = 'center'; x.fillText(F.cap, 210, 336); // a print of what you just did
    c.className = 'photo'; c.style.cssText = `position:absolute;right:4%;top:${(F.p + .3) * 100 / n}%;width:min(210px,24vw);transform:rotate(4deg);box-shadow:0 8px 26px #0009;pointer-events:none;z-index:6;transition:opacity .5s`; document.body.append(c); setTimeout(() => c.style.opacity = 0, 3000); setTimeout(() => c.remove(), 3600);
  },

  // ---- once per step ----
  intenseStep(dt) { sceneBase.intenseStep.call(this, dt); if (this.state === 'race') { this.dimStep(dt); this.rinkStep(dt); } },
  extraStep(dt) { sceneBase.extraStep.call(this, dt); if (this.state !== 'race' || !this.vanes) return; this.millStep(dt); this.burnStep(dt); this.stoneStep(dt); this.archStep(dt); this.wildStep(dt); this.each(P => { this.grabRope(P); this.beamStep(P, dt); }); },
});
