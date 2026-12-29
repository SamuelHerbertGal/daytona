// Walls are solid. The driving code treats a car as a strip as wide as the car, that always points along the road. But a car turned
// sideways is much wider than that, so its nose or tail would stick through the wall. Here every car keeps clear of the wall you see
// with its real outline, at any angle: it is moved over by as much as sticks out. Loaded last.
const wallBase = {}; for (const k of ['bounds', 'place', 'view']) wallBase[k] = Game[k];
const FACE = { oval: [.48, .48], eight: [.4, .4], highway: [.12, .28], city: [.1, .1], dirt: [.18, .18], pass: [.6, .4] }[TRACK], BACK = { oval: 1.1, eight: 1.05, highway: .75, city: .7, dirt: 1.35, pass: 1.4 }[TRACK]; // how far beyond the edge of the road the wall really stands, on the left and on the right, and where its back is
const inZone = (s, q) => ROAD && (q > 0 && (inPitZone(s) || inSpur(s)) || !!trailIn(s, q)); // no fence right beside the road here
const HULLS = {}, KERB = /flyover|carpark|scaffold/, SIDES = { garage: .08, rope: 0, garden: .15 } /* detours with their sides closer in than the others */, FOOT = (r, h) => r.look === 'dune' ? 2.4 : /sand|snow/.test(r.look) ? 1.4 : /earth|heave|bank|mud|scree/.test(r.look) ? 1.1 : r.look === 'ledge' ? Math.min(2.4, .35 + Math.max(0, h - .7) * .55) : .05; // jumps with a low wall along both edges, and how far a jump spreads out at the foot where it is h high: loose snow and earth, and layers of rock
const fit = (x, lo, hi) => lo > hi ? (lo + hi) / 2 : clamp(x, lo, hi);
const UNDER = TRACK === 'city' && WAYS.find(W => W.id === 'under');

Object.assign(Game, {
  tightBy(c, r) { // between this jump and the wall there is no room for a car: there it drives up the jump with two wheels beside it
    const q = Math.sign(r.d), hw = TRK.W / 2, gap = hw - Math.abs(r.d) - r.w / 2; return (c.d - r.d) * q > 0 && Math.abs(c.d) < hw + .5 && gap > 0 && gap < 2 && !r.roof && !r.top && !r.perch && !r.haul && !r.trail && !(TRACK === 'oval' && q < 0) && !(ROAD && (inZone(TRK.wrap(c.s), q) || openEdge(c.s, q)));
  },
  hull(c) { // the outline of a car seen from above, up to the height of a wall: [sideways, forward]
    const id = c.kind || c.id || c.name; if (HULLS[id]) return HULLS[id]; const P = [], m = new THREE.Matrix4(), v = new THREE.Vector3(), up = (o, M) => { for (const k of o.children) { if (!k.visible || k === c.mark || k === c.mount || k.material === _blob || k.material?.transparent) continue; k.updateMatrix(); const N = k === c.body || k === c.chassis ? M.clone() : M.clone().multiply(k.matrix), A = k.isMesh && k.geometry.attributes.position; if (A) for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(N); if (v.y < 1.15) P.push([v.x, v.z]); } up(k, N); } };
    up(c.G, m); P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = L => { const H = []; for (const p of L) { while (H.length > 1 && (H.at(-1)[0] - H.at(-2)[0]) * (p[1] - H.at(-2)[1]) - (H.at(-1)[1] - H.at(-2)[1]) * (p[0] - H.at(-2)[0]) <= 1e-4) H.pop(); H.push(p); } return H; }, H = [...half(P), ...half(P.reverse())]; /* models face +z, with +x on their left */ return HULLS[id] = H.map(p => [-p[0], p[1]]);
  },
  reach(c, q, m = 0) { // how far the car sticks out to the side q, and how far ahead of its middle that corner is. m = how much the wall itself slants
    const a = (c.psi || 0) + (c.slide || 0) + (c.wreck > 0 ? -(c.wr || 0) * .6 : (c.nose || 0) + (c.yawA || 0)), k = this.onWay ? 0 : TRK.k(c.s), z = c.big || 1, C = Math.cos(a), S = Math.sin(a), R = this.reachR = this.reachR || [0, 0]; R[0] = 0; R[1] = 0;
    for (const p of this.hull(c)) { const f = (p[1] * C - p[0] * S) * z, x = ((p[1] * S + p[0] * C) * z + k * f * f / 2 - m * f) * q; if (x > R[0]) { R[0] = x; R[1] = f; } } if (c.wreck > 0) R[0] = Math.max(R[0], (c.top || 1.2) * z); return R;
  },
  hold(c, a, b) { // a and b: how far the middle of the car may go to each side. Remembers where the walls stand that belong to that
    const hw = TRK.W / 2, e = c.wid / 2 - .42, face = q => GALLERY && c.s > GALLERY.a - 10 && c.s < GALLERY.b + 5 ? .22 : FACE[q] /* the pillars of the snow gallery stand closer to the road */, set = (k, v, X) => { const w = c.walls = c.walls || { L: -1e9, R: 1e9, l: .3, r: .3, mL: 0, mR: 0, xL: 0, xR: 0, s: 0 }, n = k === 'L' ? 'l' : 'r', go = c.s - w.s, m = (X - w['x' + k]) / go; w[n] = damp(w[n], v, 8, 1 / 60); w[k] = X + (k === 'L' ? -w.l : w.r); if (go > .1) { w['m' + k] = go < 9 && Math.abs(m) < 1 ? m : 0; w['x' + k] = X; } };
    if (TRACK === 'oval') { if (Math.abs(c.d - PIT.wall) < 4 && PIT.door(c.s) && !(PIT.door(c.s - 3) && PIT.door(c.s + Math.max(5, c.v * .15)))) { const gap = PIT.door(c.s + Math.max(5, c.v * .15)) ? 0 : this.pitGap(c.s); if (c.me && gap > 0) c.easeT = Math.max(c.easeT || 0, .05); if (this.goesRight(c, PIT.wall, gap)) a = PIT.wall + 1.4; else b = PIT.wall - 1.3; } /* the ends of the pit wall, beside an opening */ if (b === PIT.wall - 1.3) set('R', 1.1, b); else set('R', FACE[1], b + e); if (a === PIT.wall + 1.4) set('L', 1.1, a); c.walls.s = c.s; return; } // the banks of the infield are no walls
    if (ROAD && c.d > -14 && inPitZone(c.s)) { const D = inDoor(c.s), z = pitS(TRK.wrap(c.s)), [p, q] = LANE.cut, far = Math.max(9, c.v * .2), end = D ? z > D[1] - far || z < D[0] + 4 : z < p && z > p - far || z > q && z < q + 4, w = D ? 1.65 : .8, mid = D ? (hw + laneC(c.s) - LANE.w / 2) / 2 : hw + w / 2; if (end) { const gap = D ? (z > D[1] - far ? D[1] - z : 0) : z < p ? p - z : 0; if (c.me && gap > 0) c.easeT = Math.max(c.easeT || 0, .05); /* you slide past it */ if (!this.goesRight(c, mid, gap)) b = Math.min(b, hw - e); else a = Math.max(a, hw + w + e); } } // the ends of the wall between the road and the pit lane, some with a stack of tyres
    if (b < 90) { const X = b + e; set('R', Math.abs(X - hw) < .05 ? face(1) : X > hw ? .36 : .12, X); } if (a > -90) { const X = a - e; set('L', Math.abs(X + hw) < .05 ? face(0) : X < -hw ? .36 : .12, X); } if (c.walls && c.s - c.walls.s > .1 || c.walls && c.s < c.walls.s) c.walls.s = c.s;
  },
  bounds(c) {
    if (c.walls) { c.walls.L = -1e9; c.walls.R = 1e9; } const psi = c.psi, d = c.d, least = c.air || c.flewIn ? .04 : .1, fly = c.me && !c.wreck && (c.air || c.backIn); wallBase.bounds.call(this, c); const m = c.d - d, far = Math.abs(m); c.backIn = 0; c.flewIn = c.air; /* still counts in the step in which it lands */
    if (far > .3 && c.sw * m > 0) c.sw -= Math.sign(m) * Math.min(Math.abs(c.sw), far); // the car is already drawn that far over
    if (fly && far > .4) { c.d = d + Math.sign(m) * Math.max(.4, far * .15); c.backIn = 1; } // flew out over a turn-off and did not make it: you glide back to the road, not in one jump
    c.inward = c.me && far > .3 && Math.abs(c.d) > TRK.W / 2 - c.wid / 2 + .5; // still on its way back, also over the pavement
    if (c.swingPsi == null && Math.abs(c.psi - psi) > least) c.swingPsi = psi; // a wall hit in mid-air, or while landing, turns the car round at one stroke. A car on the ground already lines up with the wall just before
  },
  swung(c, dt, f) { // draws the car, or the view, at the angle it is still swinging away from after such a hit
    if (c.swingPsi == null) return f(); if (c.wreck > 0 || c.way || c.lift || c.ride || c.roof || c.space || c.heli || c.wall || Math.abs(c.swingPsi - c.psi) < .004) { c.swingPsi = null; return f(); }
    if (dt) c.swingPsi = damp(c.swingPsi, c.psi, 15, dt); const psi = c.psi; c.psi = c.swingPsi; try { f(); } finally { c.psi = psi; }
  },
  beside(c) { // the side of a jump is as solid as a wall. How far to move the car over for the jumps near it: a car that will pass beside one is led past it in good time, and one that drives up between two low walls is led in between them
    if (c.way || c.wreck || c.lift || c.ride || c.roof || c.space || c.heli || c.wall || c.homing || c.sunk || c.onr?.perch || c.across || (c.h > 1.3 && !KERB.test(c.onr?.look)) || Math.abs(c.d) > 60) return 0; let lo = 0, hi = 0;
    for (const r of this.ramps || RAMPS) {
      if (r.roof || r.top || r.perch || r.haul || r.w > 13 || Math.abs(c.d - r.d) > r.w / 2 + 8) continue; const g = lapGap(c.s, r.s), lead = Math.max(5, c.v * .22), n = -c.len / 2 - .5, kerb = KERB.test(r.look); if (g < n - lead || g > r.len + (r.flat || 0) + (r.back || 0) + (r.look === 'ledge' ? 3 + c.len / 2 : 0) /* its lowest layers stick out beyond the end */) continue;
      const d = c.d + (g < 0 ? Math.sin(c.psi || 0) * -g : 0) /* where it will be when it gets there */, x = d - r.d, on = g < 0 ? Math.abs(x) <= r.w / 2 + .5 || this.tightBy(c, r) : r === c.onr; let t = 0;
      if (on) { if (kerb) { const o = r.w / 2 - .1; t = fit(0, this.reach(c, -1)[0] - o - x, o - this.reach(c, 1)[0] - x) * smooth(n - lead, n, g); } } // the nose is between them before the wheels are
      else { const q = x > 0 ? 1 : -1; let f = 0; while (f < r.len && rampH(r, f, c.d) < .75) f += .5; /* from here on it is as high as a bumper */ const y = rampH(r, Math.max(g, f), c.d), k = smooth(-lead, f, g) * smooth(.2, .7, y - c.h); if (k > 0) t = q * Math.max(0, r.w / 2 + FOOT(r, y) + this.reach(c, -q)[0] - x * q) * k; }
      lo = Math.min(lo, t); hi = Math.max(hi, t);
    }
    return clamp(lo + hi, -3.2, 3.2);
  },
  overlap(c) { // how far to move the car over, so that nothing of it is inside a wall
    if (c.lift || c.ride || c.roof || c.space || c.heli || c.wall || c.homing || c.sunk || c.onr?.perch || (c.h > 1.3 && !c.way && !KERB.test(c.onr?.look)) || c.across) return c.sj || 0; const w = c.way, d = w ? w.x : c.d; let L = -1e9, R = 1e9, mL = 0, mR = 0;
    if (w) { const W = w.W, i = clamp(Math.round(w.u), 0, W.n), e = W.wide(w.u) + (SIDES[W.id] ?? .42), solid = q => { const k = W.edge(w.u, q); return W.E[i] !== -q && (k === 'wall' || k === 'lip' && !(w.over > .3)); }; if (solid(1)) R = e; if (solid(-1)) L = -e; // over a low edge you can go if you lean on it
      const q = Math.sign(c.d), o = Math.abs(c.d) - TRK.W / 2 - BACK, s = TRK.wrap(c.s); if (o > -1.6 && o < 4 && Math.abs(c.h) < 1 && !inZone(s, q) && !TRK.openings.some(p => p.q === q && s > p.a - 1 && s < p.b + 1)) { const m = Math.tan(clamp(turnBy(W.head(w.u) - TRK.head(c.s)), -1, 1)); if (q > 0 && d - o > L) { L = d - o; mL = m; } if (q < 0 && d + o < R) { R = d + o; mR = m; } } } // the fence along the road, seen from the other side
    else if (c.wreck > 0) { const hw = TRK.W / 2; if (Math.abs(d) < hw + .5) { R = hw + FACE[1]; if (TRK.both || ROAD) L = -hw - FACE[0]; } } else if (c.walls && c.h < 1.3) ({ L, R, mL, mR } = c.walls);
    if (UNDER && !w && d < 0 && Math.abs(d) < TRK.W / 2 + 1 && c.h < 1.3) { // the wall of the city underpass stands a little way into the road at both ends
      for (const k of [-1.5, 0, 2.2]) { const s = TRK.wrap(c.s + k); if (s < UNDER.s0 || s > UNDER.s1) continue; const p = TRK.pos(c.s + k, -TRK.W / 2, 0, this.wv = this.wv || new THREE.Vector3()), f = UNDER.find(p.x, p.z), e = Math.abs(f.x) - UNDER.wide(f.u) - .85; if (UNDER.E[Math.round(f.u)] === 0 && e < 0) L = Math.max(L, -TRK.W / 2 - e); }
    }
    if (c.me && !w && !c.wreck && Math.abs(d) > 13) for (const W of WAYS) { // the open cutting in front of a tunnel, seen from the ground beside it
      if (!W.guard || Math.hypot(c.wpos.x - W.mid.x, c.wpos.z - W.mid.z) > W.mid.r + 12) continue; const f = W.find(TRK.pos(c.s, d, 0, this.wv = this.wv || new THREE.Vector3()).x, this.wv.z); if (f.u < W.in || f.u > W.r0 + 1) continue; const e = Math.abs(f.x) - W.wide(f.u) - .85, m = Math.tan(clamp(turnBy(TRK.head(c.s) - W.head(f.u)), -1, 1));
      if (e < 0 || e > 5) continue; if (f.x > 0) { if (d - e > L) { L = d - e; mL = m; } } else if (d + e < R) { R = d + e; mR = m; }
    }
    const far = 5 * (c.big || 1), sj = c.sj || 0; if (d + sj + far < R && d + sj - far > L && c.len < 9) return sj; const a = this.reach(c, 1)[0], b = this.reach(c, -1)[0];
    return clamp(fit(sj, L + .04 - d + (mL ? this.reach(c, -1, mL)[0] : b), R - .04 - d - (mR ? this.reach(c, 1, mR)[0] : a)), -3.2, 3.2); // no room for both? Then the wall counts, not the jump
  },
  place(c, dt) { this.swung(c, dt, () => this.placeAt(c, dt)); const w = (c.wreck > 0 || c.civ && !c.air) && !c.way && !c.pad && c.floorR; if (w && Math.abs(c.h - rampH(w, Math.max(0, lapGap(c.s, w.s)), c.d)) < .3) { c.blob.visible = true; this.lay(c, w); } /* a wreck that lies on a jump, or a tractor driving over it */ else if (c.onr && !c.air && !c.way && !c.lift && c.blob.visible) this.lay(c, c.onr); },
  lay(c, r) { // on a jump or a roof the soft shadow lies flat on what is under the car, also at the foot and over the top, where the car itself does not lie flat
    const T = this.lays = this.lays || Array.from({ length: 8 }, () => new THREE.Vector3()), [F, B, R, L, M, X, Y, Z] = T, d = c.d + (c.sk || 0), x = lapGap(c.s, r.s), end = r.len + (r.flat || 0) + (r.back || 0), a = c.S.L * .5, w = 1.1;
    const at = (p, u, v) => { TRK.pos(c.s + u, d + v, 0, p); p.y = r.Y != null ? r.Y + (r.up || 0) * clamp((x + u) / r.flat, 0, 1) : p.y + (c.wy || 0) + this.groundY(c.s + u, d + v) + (x + u < 0 && r.len > 1 ? 0 : rampH(r, Math.max(0, x + u), clamp(d + v, r.d - r.w / 2, r.d + r.w / 2))); return p; };
    at(M, 0, 0); at(B, -a, 0); if (x + a > end) F.copy(M).multiplyScalar(2).sub(B); /* the end of it: straight on, not down over the edge */ else at(F, a, 0); at(R, 0, w); at(L, 0, -w);
    const up = Math.max(0, M.y - (F.y + B.y) / 2), G = c.G; X.subVectors(R, L); Y.subVectors(F, B); Z.crossVectors(X, Y).normalize(); if (Z.y < 0) Z.negate();
    (this.layQ = this.layQ || new THREE.Quaternion()).copy(G.quaternion).invert(); M.set(G.position.x, (F.y + B.y) / 2 + up, G.position.z); Z.applyQuaternion(this.layQ); /* from here on as the car sees it */ M.sub(G.position).applyQuaternion(this.layQ).divideScalar(G.scale.x || 1);
    c.blob.position.copy(M).addScaledVector(Z, .03); X.set(0, 0, -1).applyAxisAngle(Y.set(0, 1, 0), c.chassis.rotation.y); X.addScaledVector(Z, -X.dot(Z)).normalize(); Y.crossVectors(X, Z); c.blob.quaternion.setFromRotationMatrix((this.layM = this.layM || new THREE.Matrix4()).makeBasis(Y, X, Z));
  },
  placeAt(c, dt) {
    const j = this.beside(c), j0 = c.sj || 0, dj = c.way ? 0 : clamp(c.d - (c.djX ?? c.d), -1.5, 1.5), give = Math.max(.2, dt * 12); c.djX = c.d; /* never at one stroke, except as fast as the car itself slides at the jump */
    c.sj = !dt ? j : Math.abs(j) < Math.abs(j0) && j * j0 >= 0 ? j0 + clamp(damp(j0, j, 10, dt) - j0, -give, give) : j0 + clamp(j - j0, -give - Math.max(0, dj), give + Math.max(0, -dj)); if (Math.abs(c.sj) < .002) c.sj = 0;
    const t = this.overlap(c) - c.sj, was = c.sw || 0, w = c.way, x0 = w ? w.x : c.d, step = c.inward && !w ? 6 * dt /* the glide back to the road does the work */ : c.easeT > 0 || w && w.u > w.W.in - 2 && w.u < w.W.in + 4 + c.v * .5 ? 8 * dt /* where road and side trip part or meet, a wall can turn up beside the car all at once */ : Math.max(20, c.v) * dt + clamp((c.skX - x0) * Math.sign(t) || 0, 0, 1.5) /* as fast as the car slides at the wall */; c.skX = x0; c.sw = t && t * was >= 0 && Math.abs(t) >= Math.abs(was) ? dt ? was + clamp(t - was, -step, step) : t : was + clamp(damp(was, t, 10, dt) - was, ...(c.easeT > 0 ? [-step, step] : [-9, 9])); if (Math.abs(c.sw) < .002) c.sw = 0; if (dt) c.easeT = Math.max(0, (c.easeT || 0) - dt); if (c.easeY) { if (dt) c.easeY = damp(c.easeY, 0, 9, dt); if (Math.abs(c.easeY) < .004 || w || c.air || c.lift || c.wreck > 0) c.easeY = 0; } if (c.ease) { if (dt) c.ease -= clamp(c.ease - damp(c.ease, 0, 9, dt), -9 * dt, 9 * dt); if (Math.abs(c.ease) < .004 || c.lift || c.wreck > 0) c.ease = 0; } c.sk = c.sj + c.sw + (c.ease || 0); /* the jumps, what the walls add to that, and what is left of a move to the side: see slideOver */ if (!c.sk && !c.easeY || c.lift || c.space || c.heli) return wallBase.place.call(this, c, dt);
    const o = w || c, k = w ? 'x' : 'd', x = o[k], y = c.easeY || 0; o[k] = x + c.sk; c.h += y; try { wallBase.place.call(this, c, dt); } finally { o[k] = x; c.h -= y; }
  },
  camOver(c, C) { // how far to move the camera over: along with the car that is led past a jump, and out of the jump itself as long as the camera is still beside it
    if (c.way || c.lift || c.ride || c.roof || c.space || c.heli || c.wall || c.homing || c.sunk || c.pad || c.across || c.onr?.perch) { c.jumpBy = null; return 0; }
    const a = this.v[3], h = TRK.head(c.s); TRK.pos(c.s, 0, 0, a); const back = (C.x - a.x) * Math.cos(h) - (C.z - a.z) * Math.sin(h), s = c.s + back; TRK.pos(s, 0, 0, a); const h1 = TRK.head(s), x = (C.x - a.x) * Math.sin(h1) + (C.z - a.z) * Math.cos(h1), me = c.d + (c.sk || 0), j = c.sj || 0; let t = clamp(c.sk || 0, Math.min(0, j), Math.max(0, j)) /* as far as the car really went: a wall can be in the way */;
    for (const r of this.ramps || RAMPS) {
      if (r.roof || r.top || r.perch || r.haul) continue; const g = lapGap(c.s, r.s), e = lapGap(s, r.s), end = r.len + (r.flat || 0) + (r.back || 0) + (r.look === 'ledge' ? 3 : 0) + 1.5, b = c.jumpBy; if (Math.max(g, e) < -3 || Math.min(g, e) > end) { if (b?.r === r) c.jumpBy = null; continue; }
      if (g > -3 && g < end) { const q = Math.sign(me - r.d) || 1; if (r === c.onr || Math.abs(me - r.d) < r.w / 2 - .3) { if (b?.r === r) c.jumpBy = null; } else if (Math.abs(me - r.d) < r.w / 2 + 9) c.jumpBy = { r, q }; } // on which side of it the car went by. After the jump the camera is still beside it
      if (c.jumpBy?.r !== r) continue; const q = c.jumpBy.q, y = Math.max(rampH(r, clamp(g, 0, r.len), me), rampH(r, clamp(e, 0, r.len), me)) - Math.max(0, c.h), k = smooth(.5, 1.3, y), out = r.w / 2 + FOOT(r, y + Math.max(0, c.h)) + .9, lim = Math.max(Math.abs(me), TRK.W / 2 - .5) /* not into the wall on the other side */, to = clamp(r.d + q * out, -lim, lim); t += q * Math.max(0, (to - x - t) * q) * k;
    }
    return clamp(t, -6, 6);
  },
  view(dt) {
    const P = this.P, C = this.camera.position, psi = P.psi, seen = P.swingPsi ?? psi; P.camTurn = Math.abs(P.camTurn || 0) < .002 || P.way || P.lift ? 0 : clamp(damp(P.camTurn, 0, 9, dt), -.4, .4); P.psi = seen + P.camTurn; const o = P.way || P, k = P.way ? 'x' : 'd', x = o[k], y = P.easeY || 0; o[k] = x + (P.ease || 0); P.h += y; try { wallBase.view.call(this, dt); } finally { P.psi = psi; o[k] = x; P.h -= y; } if (P.out || this.orbit || this.cam === 1 && !this.peek()) { P.camJ = 0; return; } const t = this.camOver(P, C); P.camJ = dt > 0 ? damp(P.camJ || 0, t, 11, dt) : P.camJ || 0; if (Math.abs(P.camJ) < .002) { P.camJ = 0; return; }
    const h = TRK.head(P.s); C.x += Math.sin(h) * P.camJ; C.z += Math.cos(h) * P.camJ;
  },
});
