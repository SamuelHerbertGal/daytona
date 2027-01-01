// What stands along the city's back streets: lamps, trees, parked cars and rubbish skips. None of it is a wall: drive into something and it
// is knocked over or shoved away, costs you a little speed, and stays where it ends up until the next race. cityGround (roads.js) says where
// the streets run. Things: x, z where it stands, h its heading, v its speed (x, up, z), w its spin, tip how far it has toppled.
if (TRACK === 'city') {
  const kerbBase = {}; for (const k of ['buildStunts', 'raceReady', 'extraStep']) kerbBase[k] = Game[k];
  const km = new THREE.Matrix4(), kq = new THREE.Quaternion(), kr = new THREE.Quaternion(), kp = new THREE.Vector3(), ko = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0);
  // l, w = half its length and width, tall, slow = what is left of your speed, fall = it topples over, toss = how high it flies
  const KERB = {
    lamp: { l: .25, w: .25, tall: 6, slow: .97, fall: 1, toss: 0, push: .25 },
    tree: { l: .55, w: .55, tall: 4, slow: .96, fall: 1, toss: 0, push: .2 },
    car: { l: 2.1, w: .9, tall: 1.5, slow: .93, fall: 0, toss: .04, push: .95 },
    skip: { l: 1.1, w: .7, tall: 1.4, slow: .96, fall: 0, toss: .09, push: 1.05 },
  };
  const PAINT = [0x8a1f1a, 0x1f3d6e, 0x2c5a3a, 0xd8d8d4, 0x1c1e22, 0x8c9094, 0xc8952a, 0x4a6e84];
  const shapes = {
    lamp: () => { const g = new Geo(), post = { color: 0x30343a, metal: .5, rough: .5 }; g.cyl(.09, .14, 5.8, 8, { at: [0, 2.9, 0], ...post }); g.cyl(.24, .3, .3, 10, { at: [0, .15, 0], ...post }); g.box(1.5, .1, .14, { at: [.7, 5.8, 0], ...post }); g.box(.7, .14, .34, { at: [1.35, 5.72, 0], color: 0xffe8bf, glow: 2.2 }); return [g.build()]; },
    tree: () => { const g = new Geo(); g.box(1.3, .25, 1.3, { at: [0, .12, 0], color: 0x8a8880, rough: .95 }); g.box(1.05, .06, 1.05, { at: [0, .27, 0], color: 0x2e2016, rough: 1 }); g.cyl(.11, .16, 2.2, 7, { at: [0, 1.35, 0], color: 0x4e3a28, rough: 1 }); [[0, 3.1, 0, 1.15, 0x3f6a2c], [.55, 2.7, .3, .75, 0x57813a], [-.5, 2.8, -.35, .8, 0x35602a], [.1, 3.85, -.1, .7, 0x4a7632]].forEach(([x, y, z, r, c]) => g.add(new THREE.IcosahedronGeometry(r, 1), { at: [x, y, z], color: c, rough: 1 })); return [g.build()]; },
    car: () => familyCar(),
    skip: () => { const g = new Geo(), C = { color: 0x2f6a4a, rough: .6, metal: .3 }, dark = { color: 0x1c1e20, rough: .8 }; g.box(2.1, .95, 1.3, { at: [0, .68, 0], ...C }); g.box(2.2, .1, 1.4, { at: [0, 1.18, 0], ...dark }); g.box(2.14, .12, 1.34, { at: [0, .3, 0], ...dark }); for (const x of [-.7, 0, .7]) g.box(.08, .8, 1.34, { at: [x, .68, 0], color: 0x24533a, rough: .6, metal: .3 }); for (const x of [-.85, .85]) for (const z of [-.5, .5]) g.cyl(.16, .16, .12, 10, { at: [x, .16, z], rot: [1.571, 0, 0], ...dark }); return [g.build()]; },
  };
  Object.assign(Game, {
    kerbPlan() { // where everything goes. A clear lane stays down the middle of every street
      const R = rng(6161), L = [], TRK_PTS = []; for (let s = 0; s < TRK.LEN; s += 25) TRK_PTS.push(TRK.pos(s, 0, 0, new THREE.Vector3()));
      const taken = (x, z, m) => TRK.solids.some(b => { const i = x - b.x, j = z - b.z; return Math.abs(i * b.c - j * b.s) < b.w + m && Math.abs(i * b.s + j * b.c) < b.l + m; });
      const crossed = (x, z) => CITY.cross.some(([[ax, az], [bx, bz]]) => { const u = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), 0, 1); return Math.hypot(x - ax - (bx - ax) * u, z - az - (bz - az) * u) < 13; });
      const put = (k, x, z, h, m) => { if (taken(x, z, m) || crossed(x, z) || nearWays(x, z, m + 2.5) || L.some(t => Math.abs(t.x0 - x) < 2.4 && Math.abs(t.z0 - z) < 2.4)) return; L.push({ k, x0: x, z0: z, h0: h, y: TRK.ground(x, z), tone: R() * PAINT.length | 0 }); };
      CITY.runs.forEach(run => { for (let i = 1; i < run.length - 1; i++) {
        const [x, z] = run[i], dx = run[i + 1][0] - run[i - 1][0], dz = run[i + 1][1] - run[i - 1][1], n = Math.hypot(dx, dz) || 1, h = Math.atan2(-dz, dx), at = (k, side, off, turn, m) => put(k, x - side * dz / n * off, z + side * dx / n * off, h + turn, m);
        const e = i % 8 === 1 ? 1 : i % 8 === 5 ? -1 : 0; if (e) at('lamp', e, 7.3, e * Math.PI / 2, .6); // its arm reaches over the street
        if (i % 8 === 3 || i % 8 === 7) at('tree', i % 8 === 3 ? -1 : 1, 7.9, 0, 1);
        if (i % 2 === 0) for (const side of [-1, 1]) if (R() < .18) at('car', side, 4.4, side > 0 ? 0 : Math.PI, 1.6);
        if (i % 16 === 11) at('skip', R() < .5 ? -1 : 1, 7.9, 0, 1.2);
      } });
      // cars left in the bays of the car parks: the bays are painted every 2.9 m, in rows 13 m apart (landMaterial)
      for (const [cx, cz] of CITY.parks) if (Math.min(...TRK_PTS.map(p => Math.hypot(p.x - cx, p.z - cz))) < 170) for (let z = Math.ceil((cz - 13 - .4) / 13) * 13 + 2.7; z < cz + 10.5; z += 13) for (let x = Math.ceil((cx - 13) / 2.9) * 2.9 + 1.45; x < cx + 13; x += 2.9) if (R() < .14 && !CITY.runs.some(run => run.some(q => Math.hypot(q[0] - x, q[1] - z) < 12))) put('car', x, z, R() < .5 ? Math.PI / 2 : -Math.PI / 2, 1.2);
      // and trees round the edges of the greens
      for (const [cx, cz, w, l] of CITY.greens) if (Math.min(...TRK_PTS.map(p => Math.hypot(p.x - cx, p.z - cz))) < 190) for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = cx + i * (w - 2.5), z = cz + j * (l - 2.5); if (R() < (w > 10 ? .55 : .2) && !CITY.runs.some(run => run.some(q => Math.hypot(q[0] - x, q[1] - z) < 12))) put('tree', x, z, R() * TAU, 1); }
      // at the quiet crossings a car or two stands waiting on the cross street for your green light
      for (const s of RD.streets) if (!RD.busy.includes(s)) for (const w of [-1, 1]) for (let k = 0; k < (R() < .5 ? 2 : 1); k++) { const p = TRK.pos(s - w * 3.3, -w * (TRK.W / 2 + 13.5 + k * 7), 0, new THREE.Vector3()); if (!taken(p.x, p.z, 1) && !nearWays(p.x, p.z, 3)) L.push({ k: 'car', x0: p.x, z0: p.z, h0: TRK.head(s) - w * Math.PI / 2, y: TRK.ground(p.x, p.z), tone: R() * PAINT.length | 0 }); }
      return L;
    },
    buildStunts() {
      kerbBase.buildStunts.call(this); const L = this.kerbL = this.kerbPlan(), cells = {}; for (const t of L) (cells[`${t.k} ${Math.floor(t.x0 / 200)} ${Math.floor(t.z0 / 200)}`] ||= []).push(t); // in blocks, so only what is in view is drawn
      const geo = {}, col = new THREE.Color(); for (const key in cells) { const list = cells[key], k = list[0].k, G = geo[k] ||= shapes[k](); const meshes = G.map((g, j) => { const m = new THREE.InstancedMesh(g, this.stuntM, list.length); m.castShadow = !j; m.receiveShadow = true; this.scene.add(m); return m; });
        list.forEach((t, i) => { t.m = meshes; t.i = i; this.kerbSet(t); if (k === 'car') { meshes[0].setColorAt(i, col.set(PAINT[t.tone])); meshes[1].setColorAt(i, col.set(0xffffff)); } }); for (const m of meshes) { m.computeBoundingSphere(); m.boundingSphere.radius += 40; } (this.kerbCells ||= []).push(meshes); }
    },
    kerbNear() { // far off they are too small to see, and hundreds of cars cost too much to draw: from 350 m nothing, from 150 m no wheels or glass
      for (const meshes of this.kerbCells) { const c = meshes[0].boundingSphere.center, d = Math.min(...this.players.map(p => { const at = p.lift?.at || p.wpos; return Math.hypot(at.x - c.x, at.z - c.z); })) - 140; meshes.forEach((m, j) => { m.visible = d < (j ? 150 : 350); }); }
    },
    kerbSet(t) { Object.assign(t, { x: t.x0, z: t.z0, y: TRK.ground(t.x0, t.z0), h: t.h0, up: 0, vx: 0, vy: 0, vz: 0, w: 0, tip: 0, vtip: 0, on: 0, hit: -9 }); this.kerbDraw(t); },
    kerbDraw(t) {
      kq.setFromAxisAngle(UP, t.h); if (t.tip) kq.premultiply(kr.setFromAxisAngle(ko.set(t.az, 0, -t.ax), t.tip)); // it falls the way it was hit
      km.compose(kp.set(t.x, t.y + t.up, t.z), kq, one); for (const m of t.m) { m.setMatrixAt(t.i, km); m.instanceMatrix.needsUpdate = true; }
    },
    raceReady(old) { kerbBase.raceReady.call(this, old); for (const t of this.kerbL || []) if (t.hit > -9 || t.x !== t.x0) this.kerbSet(t); },
    kerbHit(c) { // does this car, off the road, drive into something?
      if (c.wreck || c.way || c.space || c.heli || c.ride) return; const F = c.lift; if (F ? !F.sim : Math.abs(c.d) < TRK.W / 2 + 12) return;
      const p = F ? F.at : c.wpos, v = F ? F.v : c.v, a = F ? F.a : TRK.head(c.s) + (c.psi || 0), ca = Math.cos(a), sa = -Math.sin(a), big = c.big || 1, len = c.len / 2 * big, wid = c.wid / 2 * big, rise = F ? 0 : c.h || 0;
      for (const t of this.kerbL) {
        const dx = t.x - p.x, dz = t.z - p.z; if (Math.abs(dx) > 8 || Math.abs(dz) > 8) continue; const T = KERB[t.k], y = (F ? p.y : t.y + rise) - t.y; if (y > (t.tip ? .6 : T.tall) || y < -2 || this.time - t.hit < .35) continue;
        const f = dx * ca + dz * sa, e = dz * ca - dx * sa, o = t.h - a, co = Math.abs(Math.cos(o)), so = Math.abs(Math.sin(o)); if (Math.abs(f) > len + co * T.l + so * T.w || Math.abs(e) > wid + so * T.l + co * T.w) continue;
        if (Math.abs(v) < 1.5) continue; const side = Math.sign(e) || 1, first = t.hit < 0; t.hit = this.time; t.on = 1;
        const go = v * T.push + Math.sign(v) * 1.5, off = side * (2 + Math.abs(v) * .2); t.vx = ca * go - sa * off; t.vz = sa * go + ca * off; t.vy = Math.min(5, Math.abs(v) * T.toss); t.w = T.fall ? 0 : side * (1 + Math.random() * 2) * Math.min(1, Math.abs(v) / 20);
        if (T.fall && !t.tip) { const n = Math.hypot(t.vx, t.vz) || 1; t.ax = t.vx / n; t.az = t.vz / n; t.vtip = 1.5 + Math.abs(v) * .06; t.tip = .02; }
        const k = first ? T.slow : Math.max(T.slow, .98); if (F) F.v *= k; else c.v *= k; if (c.me) { this.shake = Math.max(this.shake, .3 * Math.min(1, Math.abs(v) / 30)); Snd.play(t.k === 'car' || t.k === 'skip' ? 'crash' : 'knock', Math.min(.6, .2 + Math.abs(v) / 90)); }
        const at = ko.set(t.x, t.y + .9, t.z); this.fx.sparks(at, { x: t.vx * .4, y: 2, z: t.vz * .4 }, t.k === 'tree' ? 4 : 12, 7); if (t.k === 'tree') for (let i = 0; i < 14; i++) this.fx.p(0, at.clone().setY(t.y + 3), { x: t.vx * .5 + (Math.random() - .5) * 9, y: 1 + Math.random() * 5, z: t.vz * .5 + (Math.random() - .5) * 9 }, 1.2, .3, .25, [.22, .4, .16], 1, 14);
      }
    },
    kerbMove(dt) {
      for (const t of this.kerbL) { if (!t.on) continue; const T = KERB[t.k];
        const nx = t.x + t.vx * dt, nz = t.z + t.vz * dt; if (TRK.solids.some(b => { const i = nx - b.x, j = nz - b.z; return b.top > t.y + 1 && Math.abs(i * b.c - j * b.s) < b.w + T.w && Math.abs(i * b.s + j * b.c) < b.l + T.w; })) { t.vx *= -.25; t.vz *= -.25; } else { t.x = nx; t.z = nz; } // not into a house
        t.h += t.w * dt; t.vy -= 20 * dt; t.up += t.vy * dt; if (t.up <= 0) { t.up = 0; t.vy = t.vy < -3 ? -t.vy * .25 : 0; }
        const v = Math.hypot(t.vx, t.vz), slow = Math.max(0, v - ((t.tip ? 20 : 12) + v * 1.2) * dt) / (v || 1); t.vx *= slow; t.vz *= slow; t.w *= 1 - Math.min(1, 2.5 * dt); t.y = TRK.ground(t.x, t.z);
        if (t.tip && t.tip < 1.5) { t.vtip += 6 * dt; t.tip = Math.min(1.5, t.tip + t.vtip * dt); }
        if (!v && !t.up && !t.vy && (!t.tip || t.tip >= 1.5)) t.on = 0; this.kerbDraw(t); }
    },
    extraStep(dt) { kerbBase.extraStep.call(this, dt); if (this.state !== 'race' || !this.kerbL) return; for (const c of this.cars) if (c.me || c.lift) this.kerbHit(c); this.kerbMove(dt); this.kerbNear(); },
  });
}
