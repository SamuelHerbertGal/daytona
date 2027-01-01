// The fans' campsite inside the speedway: motorhomes, the things people leave outside them, campers who cheer you on and get out of the
// way, and a camp fire that nobody can get going. The way in is the camp road (places.js). Nobody is ever hurt and nothing here stops you:
// what lies on the road flies apart, the motorhomes stand behind the fence.

// one motorhome: its long side runs along z, the cab at the +z or -z end. r decides the colours and what is put up beside it
const VAN_BODY = [0xf4f3ee, 0xe9e1cd, 0xdfe5ea, 0xf0efe8], VAN_STRIPE = [0x9a2c24, 0x23467a, 0x2f6a4a, 0xb8862a, 0x5a4a6a];
function campVan(g, x, z, r) {
  const body = VAN_BODY[r * 13 % 4 | 0], c = VAN_STRIPE[r * 97 % 5 | 0], e = r * 7 % 1 < .5 ? -1 : 1, G = -.62 /* the grass */, glass = { color: 0x232c36, rough: .08, metal: .5 };
  const box = (w, h, l, X, Y, Z, o) => g.box(w, h, l, { at: [x + X, G + Y, z + Z * e], ...o }), round = (w, h, l, rad, X, Y, Z, o) => g.rbox(w, h, l, rad, { at: [x + X, G + Y, z + Z * e], ...o });
  box(2.9, .02, 8.5, 0, .02, -.15, { color: 0x1d2a14, rough: 1 }); // the shade under it
  round(2.7, 2.35, 6.6, .22, 0, 1.75, -1, { color: body, rough: .4 }); // the living part
  round(2.7, .95, 1.9, .3, 0, 2.5, 2.7, { color: body, rough: .4 }); // the bed over the cab
  round(2.45, 1.5, 2.1, .3, 0, 1.3, 3, { color: body, rough: .35 }); // cab
  box(2.25, .62, .06, 0, 1.62, 4.06, glass); for (const s of [-1, 1]) box(.05, .55, .95, s * 1.23, 1.62, 3.2, glass); // windscreen and cab windows
  box(2.2, .16, .14, 0, .68, 4.08, { color: 0x3a3d42, rough: .6 }); for (const s of [-1, 1]) box(.3, .18, .06, s * .78, .98, 4.08, { color: 0xfff2c0, rough: .2, glow: .15 });
  for (const s of [-1, 1]) { for (const Z of [2.9, -2.6]) { g.cyl(.46, .46, .3, 14, { at: [x + s * 1.18, G + .46, z + Z * e], rot: [0, 0, Math.PI / 2], color: 0x17181a, rough: .9 }); g.cyl(.2, .2, .32, 10, { at: [x + s * 1.19, G + .46, z + Z * e], rot: [0, 0, Math.PI / 2], color: 0xb8bcc2, metal: .8, rough: .3 }); } box(.05, .22, 6.5, s * 1.35, 1.05, -1, { color: c, rough: .4 }); box(.05, .09, 6.5, s * 1.35, 1.32, -1, { color: c, rough: .4 }); for (const Z of [-3, -.6]) box(.05, .6, 1.1, s * 1.35, 2.05, Z, glass); }
  box(.06, 1.85, .75, 1.36, 1.5, .85, { color: 0xc9c6bd, rough: .5 }); box(.08, .4, .4, 1.36, 2.05, .85, glass); box(.5, .16, .8, 1.6, .42, .85, { color: 0x55585e, rough: .6 }); // door and step
  box(.9, .22, 1.1, -.3, 3.04, -1.4, { color: 0xcfd2d6, rough: .5 }); box(1.6, .06, 1.4, .1, 2.96, -3, { color: 0x2b3038, rough: .3, metal: .4 }); // roof cooler, solar panel
  for (const s of [-.28, .28]) box(.05, 2.3, .05, s, 1.75, -4.34, { color: 0xb8bcc2, metal: .8, rough: .3 }); for (let i = 0; i < 6; i++) box(.56, .04, .05, 0, .8 + i * .38, -4.34, { color: 0xb8bcc2, metal: .8, rough: .3 }); // ladder
  if (r * 11 % 1 > .42) { // the awning is out, striped, on two thin poles
    for (let i = 0; i < 8; i++) g.box(2.1, .05, .55, { at: [x + 2.35, G + 2.42, z + (i * .55 - 3) * e], rot: [0, 0, -.16], color: i % 2 ? c : 0xeee8d8, rough: .9 });
    for (const Z of [-3.2, 1.1]) g.cyl(.035, .035, 2.25, 5, { at: [x + 3.35, G + 1.12, z + Z * e], color: 0xb8bcc2, metal: .8, rough: .3 });
  } else box(.22, .22, 4.6, 1.45, 2.72, -1.2, { color: c, rough: .8 }); // rolled up
  if (r * 31 % 1 > .68) { g.cyl(.04, .05, 6.4, 6, { at: [x - 1.7, G + 3.2, z - 3.6 * e], color: 0xdddddd, metal: .6, rough: .4 }); for (let i = 0; i < 5; i++) g.box(.3, .9 - i * .06, .03 + .001 * i, { at: [x - 1.53 + i * .3, G + 5.9 + Math.sin(i * 1.5) * .07, z - 3.6 * e + Math.sin(i * 1.9) * .1], color: [0xd8231c, 0x0f4aa8, 0xffc81f, 0xf4f3ee][(r * 53 | 0) % 4], rough: .9 }); } // a flag
}

if (TRACK === 'oval') {
  const campBase = {}; for (const k of ['buildStunts', 'wayStep', 'extraStep', 'raceReady']) campBase[k] = Game[k];
  const CAMP_W = () => WAYS.find(W => W.id === 'camp'), _cv = new THREE.Vector3(), _cp = new THREE.Vector3();
  const FIRE = { u: 372, x: 9.4 };
  const make = f => { const k = new Geo(); f(k); return k.build(); };

  Object.assign(Game, {
    buildStunts() { campBase.buildStunts.call(this); const W = CAMP_W(); if (W) this.buildCamp(W); },
    buildCamp(W) {
      const q = rng(71), g = new Geo(), walled = u => W.edge(u, -1)[0] === 'w' && W.edge(u, 1)[0] === 'w';
      // motorhomes close along the road, where the infield is fenced off anyway
      for (let u = 196, k = 0; u < 530; u += 21, k++) for (const side of [k % 2 ? 1 : -1, k % 2 ? -1 : 1]) {
        const p = W.pos(u, side * (W.wide(u) + 6.2 + q() * 2.5), 0, _cv), x = p.x, z = p.z, fp = W.pos(FIRE.u, FIRE.x, 0, _cp);
        if (Math.hypot(x - fp.x, z - fp.z) < 13 || [-4.4, 0, 4.4].some(e => nearWays(x, z + e, 3.2)) || TRK.solids.some(s => Math.abs(s.x - x) < s.w + 2.6 && Math.abs(s.z - z) < s.l + 5)) continue;
        campVan(g, x, z, q()); TRK.solids.push({ x, z, c: 1, s: 0, w: 1.55, l: 4.4, top: 2.8 });
      }
      // what people have put out on the road's edges: weave past it, or send it flying
      const cloth = [0x9a2c24, 0x23467a, 0x2f6a4a, 0xd98a1e], steel = { color: 0xb8bcc2, metal: .8, rough: .3 };
      const chair = c => make(b => { b.box(.52, .06, .5, { at: [0, .45, 0], color: c, rough: .9 }); b.box(.52, .55, .06, { at: [0, .75, -.27], rot: [-.15, 0, 0], color: c, rough: .9 }); for (const x of [-.24, .24]) { for (const z of [-.22, .22]) b.cyl(.022, .022, .45, 5, { at: [x, .22, z], ...steel }); b.box(.05, .04, .45, { at: [x, .64, 0], ...steel }); } });
      const table = make(b => { b.box(1.1, .06, .75, { at: [0, .72, 0], color: 0xe8e4da, rough: .7 }); for (const x of [-.48, .48]) for (const z of [-.3, .3]) b.cyl(.025, .025, .72, 5, { at: [x, .36, z], ...steel }); for (const [x, z, c] of [[-.3, .1, 0xd8231c], [.05, -.15, 0xffc81f], [.32, .12, 0x2f6a4a]]) b.cyl(.06, .05, .16, 8, { at: [x, .83, z], color: c, rough: .4 }); });
      const cooler = c => make(b => { b.rbox(.75, .42, .45, .05, { at: [0, .21, 0], color: c, rough: .5 }); b.rbox(.78, .12, .48, .04, { at: [0, .48, 0], color: 0xf0efe8, rough: .5 }); b.box(.3, .04, .06, { at: [0, .57, 0], color: 0x33363c, rough: .6 }); });
      const tent = c => make(b => { b.add(new THREE.ConeGeometry(1.15, 1.25, 4, 1), { at: [0, .62, 0], rot: [0, Math.PI / 4, 0], color: c, rough: 1 }); b.add(new THREE.ConeGeometry(.42, .8, 3, 1), { at: [0, .4, .68], color: 0x22252a, rough: 1 }); b.box(.04, .22, .04, { at: [0, 1.34, 0], ...steel }); });
      const grill = make(b => { b.add(new THREE.SphereGeometry(.36, 14, 8, 0, TAU, Math.PI / 2, Math.PI / 2), { at: [0, .85, 0], color: 0x1c1d20, rough: .4, metal: .5 }); b.cyl(.37, .37, .03, 14, { at: [0, .86, 0], ...steel }); for (let i = 0; i < 3; i++) b.cyl(.025, .025, .6, 5, { at: [Math.cos(i * 2.1) * .2, .28, Math.sin(i * 2.1) * .2], color: 0x2a2c30, rough: .5 }); for (let i = 0; i < 4; i++) b.cyl(.04, .04, .28, 6, { at: [-.18 + i * .12, .9, 0], rot: [Math.PI / 2, 0, 0], color: 0x9a4a2a, rough: .8 }); });
      const put = (u, x, name, dust, parts, o = {}) => Build.smash(W, { u, x, l: .7, w: 1, h: 1.2, name, pay: 50, dust, ...o }, parts);
      let n = 0; for (const [u, side] of [[210, -1], [246, 1], [282, -1], [320, 1], [356, -1], [414, 1], [452, -1], [490, 1]]) {
        const x = side * (W.wide(u) - 1.45), c = cloth[n % 4], white = [.85, .84, .8];
        if (n % 3 === 0) put(u, x, 'Picnic is over', white, [[table, 0, 0, 0, null, .05], [chair(c), -1.2, side * .15, 0, [0, 0, 0], .1], [chair(c), 1.2, -side * .1, 0, [0, Math.PI, 0], .1]], { l: 1.5 });
        else if (n % 3 === 1) put(u, x, 'Tent down', [.5, .45, .35], [[tent(c), 0, side * .1, 0, null, .2]], { l: 1.1, w: 1.15, h: 1.35 });
        else put(u, x, 'Cooler!', [.8, .88, .95], [[cooler(c), -.3, 0, 0, [0, .3, 0], .05], [chair(cloth[(n + 1) % 4]), .8, side * .2, 0, [0, 2.4, 0], .1], [grill, -1.4, side * .25, 0, null, .3]], { l: 1.6 });
        n++;
      }
      // the camp fire: a ring of stones, logs, and benches round it. It is cold
      { const P = (dx, dz, y) => { const p = W.pos(FIRE.u, FIRE.x, 0, _cv); return [p.x + dx, -.62 + y, p.z + dz]; };
        for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; Build.rock(g, new THREE.Vector3(...P(Math.cos(a) * 1.05, Math.sin(a) * 1.05, .1)), .24, 0x77736c, q, .7); }
        for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.cyl(.09, .11, 1.3, 6, { at: P(Math.cos(a) * .3, Math.sin(a) * .3, .45), rot: [Math.sin(a) * .8, 0, -Math.cos(a) * .8], color: 0x5a3e28, rough: 1 }); }
        g.cyl(.75, .8, .04, 14, { at: P(0, 0, .03), color: 0x2a2623, rough: 1 });
        for (const a of [.4, 2.5, 4.6]) g.cyl(.24, .24, 2, 8, { at: P(Math.cos(a) * 2.7, Math.sin(a) * 2.7, .24), rot: [Math.PI / 2, 0, -a], color: 0x6a4e34, rough: 1 });
        this.fire3 = { at: new THREE.Vector3(...P(0, 0, .35)), lit: 0 }; }
      Build.show(g, vmat()); this.buildCampers(W, q);
    },
    buildCampers(W, q) {
      const shirts = [0xd8231c, 0x0f4aa8, 0xffc81f, 0x2f8a4a, 0xf1f1ee, 0xff6a13], skin = [0xe8b690, 0xc68a62, 0x8a5a3c, 0xf0c8a4], mat = vmat();
      this.campers = [];
      const add = (u, x) => {
        const shirt = shirts[q() * 6 | 0], face = skin[q() * 4 | 0], legs = [0x2a3a5a, 0x3a3a3a, 0x7a6a4a][q() * 3 | 0], o = new THREE.Group();
        const body = new THREE.Mesh(make(b => { for (const s of [-.12, .12]) b.cyl(.09, .08, .82, 7, { at: [s, .41, 0], color: legs, rough: 1 }); b.cyl(.23, .18, .66, 9, { at: [0, 1.14, 0], color: shirt, rough: .9 }); b.add(new THREE.SphereGeometry(.17, 10, 8), { at: [0, 1.66, 0], color: face, rough: .8 }); if (q() < .6) { b.cyl(.175, .175, .09, 10, { at: [0, 1.79, 0], color: shirts[q() * 6 | 0], rough: .8 }); b.box(.2, .03, .16, { at: [0, 1.76, .19], color: 0x222226, rough: .8 }); } }), mat);
        const arm = make(b => { b.cyl(.065, .055, .62, 6, { at: [0, -.3, 0], color: shirt, rough: .9 }); b.add(new THREE.SphereGeometry(.07, 7, 5), { at: [0, -.64, 0], color: face, rough: .8 }); });
        const arms = [-1, 1].map(s => { const a = new THREE.Mesh(arm, mat); a.position.set(s * .27, 1.4, 0); a.rotation.z = s * .12; o.add(a); return a; });
        o.add(body); body.castShadow = true;
        const p = W.pos(u, x, 0, _cv), road = W.pos(u, 0, 0, _cp); o.position.set(p.x, -.62, p.z); o.rotation.y = Math.atan2(road.x - p.x, road.z - p.z); this.scene.add(o);
        this.campers.push({ o, arms, x: p.x, z: p.z, ph: q() * TAU, ax: 0, az: 0, up: 0 });
      };
      for (let u = 200, k = 0; u < 530; u += 13, k++) { const side = k % 2 ? 1 : -1; add(u + q() * 4, side * (W.wide(u) + 1.3 + q())); if (k % 4 === 1) add(u + 1.4 + q(), side * (W.wide(u) + 1.5 + q())); }
      for (const a of [-1.15, 0, 1.15]) add(FIRE.u + Math.sin(a) * 2.5, FIRE.x + Math.cos(a) * 2.5); // behind the cold fire, so you see it from the road
    },
    raceReady(old) { campBase.raceReady.call(this, old); if (this.fire3) this.fire3.lit = 0; },
    wayStep(c, dt) { // the camp road is no side path, so what stands on it is looked after here
      const w = c.way, W = w.W; if (W.id === 'camp') for (const q of W.smash || []) if (!q.hit && Math.abs(w.u - q.u) < c.len / 2 + q.l && Math.abs(w.x - q.x) < c.wid / 2 * (c.big || 1) + q.w * .75) this.smashIt(c, q);
      return campBase.wayStep.call(this, c, dt);
    },
    extraStep(dt) {
      campBase.extraStep.call(this, dt); const L = this.campers; if (!L) return; const F = this.fire3, t = this.time;
      const cars = this.cars.filter(c => Math.hypot(c.wpos.x - F.at.x, c.wpos.z - F.at.z) < 260);
      if (!cars.length) return; // nobody anywhere near
      for (const m of L) {
        let near = 1e9, by = null; for (const c of cars) { const d = Math.hypot(c.wpos.x - m.o.position.x, c.wpos.z - m.o.position.z); if (d < near && (c.wpos.y < 6)) { near = d; by = c; } }
        if (by && near < 4.5 && !by.wreck) { const dx = m.o.position.x - by.wpos.x, dz = m.o.position.z - by.wpos.z, vx = by.vel.x, vz = by.vel.z, side = Math.sign(vx * dz - vz * dx) || 1, v = Math.hypot(vx, vz) || 1; m.ax -= vz / v * side * 22 * dt; m.az += vx / v * side * 22 * dt; m.up = Math.max(m.up, .6); } // out of the way
        else { const k = Math.exp(-.8 * dt); m.ax *= k; m.az *= k; } // and back again when it has gone
        const off = Math.hypot(m.ax, m.az); if (off > 3.5) { m.ax *= 3.5 / off; m.az *= 3.5 / off; }
        const glad = near < 45 || F.lit ? 1 : 0; m.up = Math.max(0, m.up - dt * 1.5);
        m.o.position.set(m.x + m.ax, -.62 + (glad ? Math.abs(Math.sin(t * 6 + m.ph)) * .22 : 0) + m.up * .5, m.z + m.az);
        m.arms.forEach((a, i) => { const s = i ? 1 : -1, to = glad ? s * (2.6 + Math.sin(t * 9 + m.ph + i) * .35) : s * .12; a.rotation.z = damp(a.rotation.z, to, 10, dt); });
      }
      if (!F.lit) for (const P of this.players) if (P.rkt > 0 && Math.hypot(P.wpos.x - F.at.x, P.wpos.z - F.at.z) < 15) { F.lit = 1; Snd.noise(900, 200, .8, .6); this.as(P, () => this.secret('campfire')); }
      if (F.lit) for (let i = 0; i < 2; i++) { this.fx.p(1, _cv.set(F.at.x + (Math.random() - .5) * .8, F.at.y + Math.random() * .3, F.at.z + (Math.random() - .5) * .8), { x: 0, y: 2.2 + Math.random() * 1.5, z: 0 }, .45, .8, .15, Math.random() < .5 ? [3.6, 1.5, .25] : [4, 2.6, .6], .85); if (Math.random() < .05) this.fx.smoke(_cv, { x: .3, y: 2.5, z: .2 }, 2.4, .5, .25, 2.2); }
    },
  });
}
