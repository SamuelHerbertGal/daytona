// Little detours: a rooftop, a tunnel, a rope bridge, a gully. Each one is a strip of ground with a path of its own, that leaves the road somewhere and comes back further on.
// You only get there if you steer for it, or come down on it from the air. While you are on one, the same driving code runs along its path instead of along the road,
// so everything feels the same there. Whatever happens, every edge leads back to the race. Loaded last. What stands where: see places.js
const WAYS = TRK.ways = [], WAY_AIR = 20; // the pull of gravity on the way back to the road
TRK.openings = []; // where the fence beside the road is open: { q, a, b }
TRK.holes = []; // where the ground is dug away: { x, z, h, l, w }, and y if only what lies below that height goes
const dugOut = v => TRK.holes.map(h => `{vec2 q=${v}.xz-vec2(${h.x.toFixed(2)},${h.z.toFixed(2)});if(abs(q.x*${Math.cos(h.h).toFixed(5)}-q.y*${Math.sin(h.h).toFixed(5)})<${h.l.toFixed(2)}&&abs(q.x*${Math.sin(h.h).toFixed(5)}+q.y*${Math.cos(h.h).toFixed(5)})<${h.w.toFixed(2)}${h.y != null ? `&&${v}.y<${h.y.toFixed(2)}` : ''})discard;}`).join(''); // for the ground materials
const turnBy = a => Math.atan2(Math.sin(a), Math.cos(a)), roadPt = (s, d, h = 0) => { const p = TRK.pos(s, d, 0, new THREE.Vector3()); p.y += h; return p; };
function nearRoad(p, s, n = 5) { // which piece of road is beside this point? Starts looking at s
  const V = nearRoad.v = nearRoad.v || new THREE.Vector3(); const T = TRK.real || TRK; /* the real road, also while a way stands in for it */ let d = 0; for (let i = 0; i < n; i++) { T.pos(s, 0, 0, V); const h = T.head(s), x = p.x - V.x, z = p.z - V.z; d = x * Math.sin(h) + z * Math.cos(h); const e = (x * Math.cos(h) - z * Math.sin(h)) / Math.max(.25, 1 + T.k(s) * d); if (i < n - 1) s += clamp(e, -30, 30); } return { s, d };
}
class Way {
  // pts = points it runs through (Vector3). w = half its width (number, or a function of u from 0 to L). s0, s1 = roughly where on the road it starts and ends
  // end: 'road' = it runs back on to the road, 'jump' = you fly off its end. edge(u, q) = what is at the side: 'wall', 'lip' (lean on it to go over) or 'open'
  constructor(o) {
    Object.assign(this, { w: 4, end: 'road', edge: () => 'wall', land: 1, soft: 5, ceil: 0, name: '', pay: 0, s0: o.pts.s0, s1: o.pts.s1 }, o); const C = new THREE.CatmullRomCurve3(o.pts, false, 'centripetal'), P = C.getSpacedPoints(Math.round(C.getLength() * 1.5)); let X = [], Y = [], Z = [], l = 0, last = P[0], e = 0; X.push(last.x); Y.push(last.y); Z.push(last.z);
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], D = Math.hypot(b.x - a.x, b.z - a.z); l += D; while (e + 1 <= l) { e += 1; const t = 1 - (l - e) / D; X.push(lerp(a.x, b.x, t)); Y.push(lerp(a.y, b.y, t)); Z.push(lerp(a.z, b.z, t)); } }
    const blur = (A, w) => A.map((_, i) => { const r = Math.min(w, i, A.length - 1 - i); let q = 0; for (let j = -r; j <= r; j++) q += A[i + j]; return q / (2 * r + 1); }); X = blur(blur(X, 6), 6); Z = blur(blur(Z, 6), 6); Y = blur(blur(Y, this.soft), this.soft); if (o.rise) Y = Y.map((y, i) => y + o.rise(i, Y.length - 1));
    const n = this.n = this.L = X.length - 1; Object.assign(this, { X, Y, Z }); const at = (A, i) => A[clamp(i, 0, n)]; this.H = X.map((_, i) => Math.atan2(-(at(Z, i + 2) - at(Z, i - 2)), at(X, i + 2) - at(X, i - 2))); for (let i = 1; i <= n; i++) this.H[i] = this.H[i - 1] + turnBy(this.H[i] - this.H[i - 1]);
    this.K = blur(this.H.map((_, i) => (at(this.H, i + 3) - at(this.H, i - 3)) / Math.max(1, Math.min(n, i + 3) - Math.max(0, i - 3))), 3); this.G = Y.map((_, i) => (at(Y, i + 2) - at(Y, i - 2)) / Math.max(1, Math.min(n, i + 2) - Math.max(0, i - 2)));
    // which bit of road each metre belongs to. Close to the road that is the bit beside it; where the way cuts across, it runs evenly from one to the other
    const S = this.S = new Array(n + 1), D = this.D = new Array(n + 1).fill(null), walk = (from, to, st, s) => { let i = from; for (; i !== to + st; i += st) { const q = nearRoad({ x: X[i], z: Z[i] }, s, i === from ? 30 : 5); if (Math.abs(q.d) > (this.far || 45) || Math.abs(TRK.k(q.s) * q.d) > .75 || (i !== from && ((q.s - s) * st < -.2 || Math.abs(q.s - s) > 6))) break; S[i] = i === from ? q.s : st > 0 ? Math.max(s, q.s) : Math.min(s, q.s); D[i] = q.d; s = q.s; } return i; };
    const a = walk(0, n, 1, this.s0); if (a <= n) { const b = walk(n, a, -1, this.s1); if (S[0] == null) S[0] = this.s0; if (S[n] == null) S[n] = this.s1; const i0 = Math.max(0, a - 1), i1 = Math.min(n, b + 1); for (let i = i0 + 1; i < i1; i++) S[i] = lerp(S[i0], S[i1], (i - i0) / (i1 - i0)); }
    this.s0 = S[0]; this.s1 = S[n]; this.level(); let x = 0, z = 0, r = 0; for (let i = 0; i <= n; i++) { x += X[i] / (n + 1); z += Z[i] / (n + 1); } for (let i = 0; i <= n; i++) r = Math.max(r, Math.hypot(X[i] - x, Z[i] - z)); this.mid = { x, z, r }; this.join();
  }
  level() { // while it still lies partly on the road it is as high as the road, also over a dip or a rise: no car sinks into the ground there
    if (this.hug || this.rim) return; const hw = TRK.W / 2, n = this.n, Y = this.Y, was = Y.slice(), V = new THREE.Vector3(), run = (i, st) => { let k = 1; for (; i >= 0 && i <= n && this.D[i] != null && k > 0; i += st) { const d = this.D[i]; k = Math.min(k, smooth(-.5, 1.6, hw - Math.abs(d) + this.wide(i))); Y[i] = lerp(was[i], TRK.pos(this.S[i], clamp(d, -hw, hw), 0, V).y, k); } };
    if (this.enter !== false) run(0, 1); if (this.end === 'road') run(n, -1); for (let j = 0; j < 2; j++) { const o = Y.slice(); for (let i = 1; i < n; i++) if (was[i] !== Y[i] || was[i - 1] !== o[i - 1] || was[i + 1] !== o[i + 1]) { const r = Math.min(3, i, n - i); let q = 0; for (let m = -r; m <= r; m++) q += o[i + m]; Y[i] = q / (2 * r + 1); } } this.G = Y.map((_, i) => (Y[Math.min(n, i + 2)] - Y[Math.max(0, i - 2)]) / (Math.min(n, i + 2) - Math.max(0, i - 2)));
  }
  join() { // where it touches the road: there the fence is open and you can drive on and off
    const hw = TRK.W / 2, E = this.E = [], n = this.n; for (let i = 0; i <= n; i++) { const d = this.D[i], w = this.wide(i); E[i] = 0; if (d == null || Math.abs(this.Y[i] - TRK.pos(this.S[i], clamp(d, -hw - 1, hw + 1)).y) > .8) continue; const q = Math.sign(d); if (Math.abs(d) - w < (this.rim ? this.rim(this.S[i]) : hw) + .5) E[i] = q; }
    let i = 0; while (i <= n && E[i]) i++; this.in = this.enter === false ? 0 : i; i = n; while (i >= 0 && E[i]) i--; this.out = this.end === 'road' ? i + 1 : n + 1; if (this.enter !== false && this.in) this.gate(0, this.in - 1, 1); if (this.end === 'road' && this.out <= n) this.gate(this.out, n);
  }
  gate(a, b, go) {
    const hw = TRK.W / 2, q = this.E[a] || this.E[b]; let i = a, j = b; while (i < b && Math.abs(this.D[i]) + this.wide(i) < hw - .4) i++; while (j > a && Math.abs(this.D[j]) + this.wide(j) < hw - .4) j--; const g = { q, a: this.S[i], b: this.S[j] }; if (this.rim && go) { let r = a; while (r < b && Math.abs(this.D[r]) + this.wide(r) < this.rim(this.S[r]) + .3) r++; g.a = this.S[r]; g.lane = 1; g.from = this.S[i]; } TRK.openings.push(g); if (!go) return; this.door = g;
    if (typeof EXITS === 'object') EXITS.push({ q, a: g.a - 40, b: g.b - 6, end: g.b + 4, w: this.wide(b), way: 1, apart: this.apart, f: s => { let u = 0; while (u < this.n && this.S[u] < s) u++; return this.D[u] ?? q * hw; } });
  }
  get(A, u) { if (u <= 0) return A[0]; if (u >= this.n) return A[this.n]; const i = u | 0; return lerp(A[i], A[i + 1], u - i); }
  lean(u) { return this.tilt ? this.tilt(clamp(u, 0, this.n), this.n) : 0; } // how much higher the right side is than the left, per metre
  wide(u) { return typeof this.w === 'function' ? this.w(u, this.n) : this.w; }
  head(u) { return this.get(this.H, u); }
  pos(u, x, up = 0, o = new THREE.Vector3()) { this.flat(u, x, up, o); if (this.hug && u < this.hug) { const q = nearRoad(o, this.get(this.S, u), 3), hw = TRK.W / 2; if (Math.abs(q.d) < hw + 2) o.y = lerp((TRK.real || TRK).pos(q.s, q.d, 0, this.hv = this.hv || new THREE.Vector3()).y, o.y - up, smooth(hw - .5, hw + 2, Math.abs(q.d)) * smooth(this.hug * .3, this.hug * .8, u)) + up; } return o; } // hug = up to where it lies on a banked road, and follows its slope
  flat(u, x, up, o) { const h = this.head(u), e = u < 0 ? u : u > this.n ? u - this.n : 0; return o.set(this.get(this.X, u) + Math.sin(h) * x + Math.cos(h) * e, this.get(this.Y, u) + this.get(this.G, u) * e + x * this.lean(u) + up, this.get(this.Z, u) + Math.cos(h) * x - Math.sin(h) * e); }
  basis(u, x, m = new THREE.Matrix4()) { const h = this.head(u), p = Math.atan(this.get(this.G, u)), t = this.hug && u < this.hug ? (this.pos(u, x + .8, 0, this.b1 = this.b1 || new THREE.Vector3()).y - this.pos(u, x - .8, 0, this.b2 = this.b2 || new THREE.Vector3()).y) / 1.6 : this.lean(u), r = new THREE.Vector3(Math.sin(h), t, Math.cos(h)).normalize(), f = new THREE.Vector3(Math.cos(h) * Math.cos(p), Math.sin(p), -Math.sin(h) * Math.cos(p)); return m.makeBasis(r, new THREE.Vector3().crossVectors(r, f), f.negate()); }
  find(x, z, u0) { // how far along, and how far to the side
    let u = u0; if (u == null) { let m = 1e12; for (let i = 0; i <= this.n; i += 4) { const e = (x - this.X[i]) ** 2 + (z - this.Z[i]) ** 2; if (e < m) { m = e; u = i; } } } let d = 0; for (let i = 0; i < 4; i++) { const h = this.head(u), a = x - this.get(this.X, u), b = z - this.get(this.Z, u), v = clamp(u, 0, this.n), e = u - v, f = a * Math.cos(h) - b * Math.sin(h) - e; d = a * Math.sin(h) + b * Math.cos(h); u += clamp(f, -20, 20); } return { u, x: d };
  }
}
// a rock of size r beside the road, d from its middle: moved and made smaller so that it stands between the road and a detour, not on the detour. Size 0: no room
const besideWays = (s, q, d, r) => { for (const W of WAYS) { if (W.enter === false && W.end !== 'road') continue; const p = TRK.pos(s, q * d, 0, new THREE.Vector3()); if (Math.hypot(p.x - W.mid.x, p.z - W.mid.z) > W.mid.r + 12) continue; const f = W.find(p.x, p.z), i = Math.round(f.u); if (i < W.in - 2 || i > W.out + 2 || Math.abs(p.y - W.get(W.Y, f.u)) > 3) continue; const gap = Math.abs(f.x) - W.wide(f.u) - .5; if (gap > r * 1.2) continue; const end = d + gap, lo = TRK.W / 2 + .3; r = Math.max(0, Math.min(r, (end - lo) / 2.4)); d = Math.min(d, end - r * 1.2); } return [d, r]; };
const wayBase = {}; for (const k of ['drive', 'terrain', 'pit', 'hitBars', 'bounds', 'onRoad', 'roadAim', 'turnOff', 'groundY', 'place', 'view', 'mover', 'liftStep', 'wreck', 'raceReady', 'fly', 'nitroHelps', 'buildStunts', 'extraStep', 'settle', 'cutting', 'useSpecial', 'leap']) wayBase[k] = Game[k];
const swapTrack = (W, fn) => { const T = TRK, k = [T.k, T.slope, T.bank, T.pos, T.basis, T.head, T.wrap], real = T.real; T.real = real || { k: T.k, pos: T.pos, head: T.head }; T.k = u => W.get(W.K, u); T.slope = u => W.get(W.G, u); T.bank = u => Math.atan(W.lean(u)); T.pos = (u, x, up, o) => W.pos(u, x, up, o); T.basis = (u, x, m) => W.basis(u, x, m); T.head = u => W.head(u); T.wrap = u => u; Game.onWay = W; try { return fn(); } finally { [T.k, T.slope, T.bank, T.pos, T.basis, T.head, T.wrap] = k; T.real = real; Game.onWay = null; } };

Object.assign(Game, {
  // ---- driving along a way: the same code, with the way in place of the road ----
  along(c, fn) { const w = c.way, s = c.s, d = c.d, h = c.h; c.s = w.u; c.d = w.x; c.h = 0; try { return swapTrack(w.W, fn); } finally { w.u = c.s; w.x = c.d; c.s = s; c.d = d; c.h = h; } },
  drive(c, dt, inp) { if (!c.way) return wayBase.drive.call(this, c, dt, inp); c.exit = null; this.along(c, () => wayBase.drive.call(this, c, dt, inp)); },
  onRoad(s, d) { return this.onWay ? true : wayBase.onRoad.call(this, s, d); },
  roadAim(c) { return this.onWay ? clamp(-c.d * .004, -.03, .03) : wayBase.roadAim.call(this, c); },
  turnOff(c, dt) {
    if (this.onWay) return null; const q = Math.abs(c.steer) > .3 ? Math.sign(c.steer) : 0, off = Math.abs(c.d) > TRK.W / 2 + .5; c.outT = off && q ? (c.outT || 0) + dt : 0; if (!off) c.laneOk = 0; else if (!q) c.laneOk = 1; // already in the pit lane, and steering again
    if (q && ROAD && !(c.exit && c.exit.way)) { const s = TRK.wrap(c.s), E = EXITS.find(e => e.way && e.apart && (e.apart === 'again' ? c.laneOk : (c.laneOk || c.outT > .12)) && e.q === q && s > e.a && s < e.b && c.d * q > TRK.W / 2 && (e.f(s) - c.d) * q > -e.w); if (E) c.exit = E; }
    return wayBase.turnOff.call(this, c, dt);
  },
  groundY(s, d) { return this.onWay ? 0 : wayBase.groundY.call(this, s, d); },
  pit(c, dt) { if (!c.way) wayBase.pit.call(this, c, dt); },
  hitBars(c, dt) { if (!c.way) wayBase.hitBars.call(this, c, dt); },
  bounds(c) { if (c.way) return; if (c.me && !c.air && !(c.inv > 0) && Math.abs(c.steer) > .3 && WAYS.some(W => W.door && W.door.q === Math.sign(c.steer) && c.d * W.door.q > 0 && lapGap(c.s, W.door.a) > -30 && lapGap(c.s, W.door.b) < 14)) { c.inv = .01; wayBase.bounds.call(this, c); if (c.inv === .01) c.inv = 0; return; } /* turning off a moment too early or too late only brushes the fence */ if (c.me && c.air && !c.wreck && (this.aside(c) || this.nearWay(c))) return; return wayBase.bounds.call(this, c); },
  terrain(c, dt) {
    if (c.way) return c.air || c.wreck ? this.offWay(c) : this.wayStep(c, dt); if (!c.me || !WAYS.length || c.wreck) return wayBase.terrain.call(this, c, dt); if (!c.air && !c.onr && !c.exitWay && this.turnIn(c)) return; if ((c.air && this.flyIn(c)) || this.offEdge(c)) return; if (!c.air && c.h < 1) this.guard(c, dt); const y0 = c.air ? c.h : 0; wayBase.terrain.call(this, c, dt); if (y0 && !c.lift && !c.wreck) this.touchWay(c, y0);
  },
  guard(c, dt) { // open ground beside a cutting: its wall is something you can lean on
    for (const W of WAYS) { if (!W.guard || Math.abs(c.d) < W.rim(c.s) || Math.hypot(c.wpos.x - W.mid.x, c.wpos.z - W.mid.z) > W.mid.r + 12) continue; const p = TRK.pos(c.s, c.d, 0, this.wv = this.wv || new THREE.Vector3()), f = W.find(p.x, p.z), e = W.wide(f.u) + .9 + c.wid / 2; if (f.u < W.in || f.u > W.r0 + 1 || Math.abs(f.x) > e) continue; const q = Math.sign(f.x) || 1, h = turnBy(TRK.head(c.s) - c.psi - W.head(f.u)); c.d += q * Math.min(e - Math.abs(f.x), 30 * dt); if (-h * q < 0) c.psi = damp(c.psi, turnBy(TRK.head(c.s) - W.head(f.u)), 10, dt); if (c.v > 12 && Math.random() < .4) { this.fx.sparks(c.wpos.clone().setY(c.wpos.y + .5), c.vel, 3, 5); if (Math.random() < .25) Snd.play('scrape'); } }
  },
  doorBy(s, q) { return WAYS.some(W => W.door && W.door.q === q && lapGap(s, W.door.a) > -12 && lapGap(W.door.b, s) > 0); }, // no wall here to brush along
  offEdge(c) { // over an open edge with something in reach below, steering for it: you fall there and not to your death
    if (!c.me || c.lift || c.wreck || c.space || c.heli || c.homing || c.ride || c.haul || c.out || c.wing > 0 || this.auto || c.v < 70) return false; const s = TRK.wrap(c.s); for (const W of WAYS) { const e = W.brink; if (!e || s < e.a || s > e.b || c.steer * e.q < .3 || c.d * e.q < TRK.W / 2 + .2 || Math.abs(c.h) > 6) continue; this.leapTo(c, { W, u: e.u, x: 0 }); Snd.noise(300, 1500, 1.2, .4, 'bandpass'); return true; } return false;
  },
  flyIn(c) { // a fast car skips over the bumps before a turn-off. Low over the entrance and steering for it, it comes down a little further along the way
    if (!c.me || c.h > 5 || Math.abs(c.steer) < .3 || c.lift || c.wing > 0 || c.space || c.heli || c.meteor || c.homing || c.ride || c.grab || c.haul || c.out || c.wreck || this.auto) return false; const hw = TRK.W / 2, s = TRK.wrap(c.s);
    for (const W of WAYS) { const g = W.door; if (!g || W.rim || c.steer * g.q < .3 || c.d * g.q < hw - 1.5 || lapGap(s, g.a) < 0 || lapGap(g.b, s) < -10) continue; const p = TRK.pos(c.s, c.d, 0, this.wv = this.wv || new THREE.Vector3()), f = W.find(p.x, p.z), top = W.r0 ? W.r0 - 4 : W.n * .55, u = Math.min(f.u + clamp(c.v * .5, 22, 70), top); if (Math.abs(f.x) > W.wide(f.u) + 5 || u < f.u + 14) continue; this.leapTo(c, { W, u, x: 0 }); return true; } return false;
  },
  wants(c, W) { return c.steer * W.door.q > .3 && (W.apart === 'again' ? !!c.laneOk : (c.laneOk || c.outT > .12)); }, // beside a pit lane you have to mean it: steer for it again, or keep holding where the two part
  turnIn(c) { // off the road and on to a way: you drive there, nobody pulls you in
    if (c.wall || c.homing || c.haul || c.v < 1 || this.auto || c.out) return; const hw = TRK.W / 2, s = TRK.wrap(c.s); for (const W of WAYS) { const g = W.door; if (!g || lapGap(s, g.a) < 0 || lapGap(g.b, s) < 0 || c.d * g.q < (W.rim ? W.rim(s) - (W.apart === 'again' ? 4.8 : W.apart ? 3 : 1.6) : hw - 1.5) || !(W.apart ? this.wants(c, W) : c.steer * g.q > .15 || c.psi * g.q > .04)) continue; const p = TRK.pos(c.s, c.d, 0, this.wv = this.wv || new THREE.Vector3()), f = W.find(p.x, p.z); if (Math.abs(f.x) > W.wide(f.u) + (W.apart === 'again' ? 2 : .4) || f.u > W.in) continue; this.onTo(c, W, f.u, f.x); return true; }
  },
  onTo(c, W, u, x, from) { // from = the heading you arrive with, if that is not along the road
    const a = from ?? TRK.head(c.s) - c.psi, p = TRK.pos(c.s, c.d, 0, this.wv = this.wv || new THREE.Vector3()), base = TRK.long ? 0 : Math.round((c.s - W.get(W.S, u)) / TRK.LEN) * TRK.LEN; if (this.cd != null && this.P === c) this.cd += x - c.d; c.way = { W, u, x, base, off: c.h, t: 0, over: 0 }; c.psi = clamp(turnBy(W.head(u) - a), -.6, .6); c.air = 0; c.vh = 0; c.exit = null; c.onr = null; c.breeze = 0; c.over = 0; c.updraft = 0; c.wall = null; this.follow(c);
    if (!c.wayOnce) c.wayOnce = new Set(); if (W.start) W.start(c, this);
  },
  follow(c) { const w = c.way, W = w.W, p = W.pos(w.u, w.x, 0, this.wv2 = this.wv2 || new THREE.Vector3()), s = w.base + W.get(W.S, w.u), h = TRK.head(s), o = TRK.pos(s, 0, 0, this.wv3 = this.wv3 || new THREE.Vector3()); c.s = s; c.d = (p.x - o.x) * Math.sin(h) + (p.z - o.z) * Math.cos(h); c.h = p.y - TRK.pos(s, c.d, 0, o).y; },
  wayStep(c, dt) {
    const w = c.way, W = w.W, hw = TRK.W / 2, lim = hw - c.wid / 2 + .42; w.t += dt; c.onr = null; c.vh = 0; c.glide = 0; if (w.u < 0 && c.v < 0) { w.u = 0; c.v = 0; }
    for (const q of [1, -1]) { // the two sides
      const e = W.wide(w.u) - c.wid / 2, x = w.x * q; if (x <= e) continue; const i = clamp(Math.round(w.u), 0, W.n); if (W.E[i] === -q) continue; /* this side is the road itself */ const k = W.edge(w.u, q); if (k === 'open') { if (x > e + 1.1) return this.overEdge(c, q); continue; } const off = c.steer * q > .3; if (k === 'lip') { w.over = off ? w.over + dt : 0; if (w.over > .3 && x > e + .9) return this.overEdge(c, q); if (w.over > .3) continue; }
      const hit = Math.max(0, c.v * Math.sin(c.psi) * q); w.x = q * (x - e > .5 ? damp(x, e, 14, dt) : e); if (c.psi * q > 0) c.psi = damp(c.psi, 0, 14, dt); c.v *= 1 - Math.min(.02, hit * .0009); if (c.v > 15 && Math.random() < .3 && W.scrape !== 0) { this.fx.sparks(W.pos(w.u, w.x + q * .9, .5, this.v[0]), c.vel, 3, 5); if (Math.random() < .25) Snd.play('scrape'); } // the sides only guide you: no crash, no damage
    }
    if (w.x * -1 > W.wide(w.u) + 3 || w.x > W.wide(w.u) + 3) w.x = clamp(w.x, -W.wide(w.u) - 3, W.wide(w.u) + 3); this.follow(c); if (W.step) W.step(c, dt, this, w); if (c.way !== w) return;
    const i = clamp(Math.round(w.u), 0, W.n), q = W.E[i]; if (q && W.rim && w.u < W.in && w.x * q < -W.wide(w.u) - .4) return this.backOn(c, W.rim(c.s) - 1); if (q && !(W.rim && w.u < W.in)) { const x = c.d * q, a = turnBy(TRK.head(c.s) - W.head(w.u) + c.psi) * q; if (w.u >= W.out - 1 ? x < lim + .1 && (a < .02 || w.u > W.n - 3 || x < lim - 1.5) : x < lim - .3 && (c.steer * q < -.2 || a < -.01 || x < lim - 2.5)) return this.backOn(c); }
    if (w.u >= W.n && W.end === 'off') { this.offWay(c); c.air = 1; c.airT = .3; c.h += .25; c.vh = 0; c.from = null; c.noCut = 1; c.inv = Math.max(c.inv, .4); this.wayDone(c, W); return; } if (w.u >= W.n && W.next) { const n = W.next(c, this); if (n) { this.wayDone(c, W); return this.leapTo(c, n); } } if (w.u >= W.n) return W.end === 'jump' ? this.flyHome(c, { vy: clamp(c.v * W.G[W.n] + (W.hop || 0), -12, 26), to: W.to }) : this.backOn(c); if (w.u <= 0 && c.v <= 0) return this.backOn(c);
  },
  backOn(c, rim) { const w = c.way, W = w.W, a = W.head(w.u) - c.psi, q = nearRoad(W.pos(w.u, w.x, 0, new THREE.Vector3()), c.s), lim = rim || TRK.W / 2 - c.wid / 2 + .42; c.way = null; if (this.cd != null && this.P === c) this.cd += q.d - w.x; c.s = q.s; c.d = clamp(q.d, -lim, lim); c.h = 0; c.psi = clamp(turnBy(TRK.head(c.s) - a), -.6, .6); c.inv = Math.max(c.inv, .4); c.air = 0; if (w.t > 1.2 && w.u > W.L * .6) this.wayDone(c, W); },
  offWay(c) { const w = c.way; if (!w) return; this.follow(c); const a = w.W.head(w.u) - c.psi; c.way = null; c.psi = clamp(turnBy(TRK.head(c.s) - a), -.5, .5); if (this.P === c) this.cd = null; c.noCut = 1; if (c.air && !c.wreck && !c.lift && (Math.abs(c.d) > TRK.W / 2 + 3 || c.h < -1)) { if (c.wing > 0) c.inv = Math.max(c.inv, 2.5); if (c.wing > 0 || c.mis > 0 || c.ride || c.space || c.heli || c.meteor) return; this.flyHome(c, { vy: c.vh, a }); } },
  overEdge(c, q) { this.flyHome(c, { vy: 3, side: q }); Snd.noise(300, 900, .5, .3, 'bandpass'); },
  wayDone(c, W) { if (!W.name || c.wayOnce.has(W)) { return; } c.wayOnce.add(W); const L = Save.ways = Save.ways || {}, id = TRACK + W.id, first = !L[id]; L[id] = 1; if (W.pay) this.award('stunt', W.name, W.pay * (first ? 2 : 1)); },

  // ---- through the air: back to the road, or from the road to somewhere ----
  flyHome(c, o = {}) { // the way a car falls: leaves with the speed and the heading it has, and comes down on the road further on
    const w = c.way, from = w ? w.W.pos(w.u, w.x, 0, new THREE.Vector3()) : TRK.pos(c.s, c.d, c.h, new THREE.Vector3()), a = o.a ?? (w ? w.W.head(w.u) - c.psi : TRK.head(c.s) - c.psi), v = Math.max(c.v, 24), V = new THREE.Vector3(), s0 = c.s, last = TRK.long ? TRK.LEN + 200 : 1e12, bad = s => (TRACK === 'pass' && s > 1990 && s < 2240) || RAMPS.some(r => { const g = lapGap(r.s, s); return !r.top && !r.roof && !r.trail && g > -r.len - 14 && g < 42; }); let best = null;
    const want = o.vy || 0; for (let s = s0 + 14; s < Math.min(last, s0 + 40 + v * 5.5); s += 4) { if (o.to && Math.abs(s - o.to - (w?.base || 0)) > 60) continue; TRK.pos(s, 0, 0, V); const d1 = clamp(c.d, -4, 4), D = Math.max(10, Math.hypot(V.x - from.x, V.z - from.z)), T = D * 1.16 / v, vy = clamp(want, -4, 30), G = 2 * (vy * T - (V.y - from.y)) / (T * T), ch = Math.atan2(-(V.z - from.z), V.x - from.x), turn = Math.abs(turnBy(a - ch)) + Math.abs(turnBy(TRK.head(s) - ch)); let cost = Math.abs(Math.log(Math.max(.02, G / WAY_AIR))) * 2 + turn * turn * 1.6 + (bad(s) ? 5 : 0) + Math.min(2, Math.abs(TRK.k(s + 20)) * v * v / 90) + (T < .5 ? (.5 - T) * 6 : 0) + (T > 3.4 ? (T - 3.4) : 0); if (G < 5) cost += 3; if (!best || cost < best.cost) best = { cost, s, D, T, d1, vy, G: Math.max(4, G) }; }
    const s1 = best ? best.s : s0 + 60, b = TRK.pos(s1, best?.d1 || 0, 0, new THREE.Vector3()), D = Math.max(10, Math.hypot(b.x - from.x, b.z - from.z)), T = D * 1.16 / v, G = clamp(2 * ((best?.vy ?? 3) * T - (b.y - from.y)) / (T * T), 4, 60), up = (b.y - from.y) / T + G * T / 2;
    c.way = null; this.sail(c, Object.assign(this.arc(from, a, b, TRK.head(s1), D, T, up, G), { s0, s1, d1: best?.d1 || 0 }), v); if (ROAD) this.makeRoom(c, s1, T); if (w && w.t > 1 && w.u > w.W.L * .55) c.lift.done = w.W; c.v = v; return best;
  },
  leapTo(c, to, from) { // from one detour over to the next
    const w = c.way, W = to.W, a = w ? w.W.head(w.u) - c.psi : TRK.head(c.s) - c.psi, A = from || (w ? w.W.pos(w.u, w.x, 0, new THREE.Vector3()) : TRK.pos(c.s, c.d, c.h, new THREE.Vector3())), b = W.pos(to.u, to.x || 0, 0, new THREE.Vector3()), v = Math.max(c.v, 32), D = Math.hypot(b.x - A.x, b.z - A.z), T = D * 1.06 / v, up = Math.min(14, 3 + T * 6), G = clamp(2 * (up - (b.y - A.y) / T) / T, 9, 60) /* never flung up higher than a ramp would */, base = TRK.long ? 0 : Math.floor(c.s / TRK.LEN) * TRK.LEN;
    c.way = null; this.sail(c, Object.assign(this.arc(A, a, b, W.head(to.u), D, T, (b.y - A.y) / T + G * T / 2, G), { s0: c.s, s1: base + W.get(W.S, to.u), d1: W.get(W.D, to.u) || 0 }), v, to); c.v = v;
  },
  aside(c) { // some ramps throw you far enough to reach something beside the road, if you steer for it
    const A = c.from?.aside; if (!A || c.lift || c.space || c.heli || c.ride || c.homing || this.auto || c.wing > 0) return false; c.asideT = c.steer * A.q > .3 ? (c.asideT || 0) + 1 / 60 : 0; if (c.asideT < .1 || c.v < 38 || c.h < -6) return false; c.asideT = 0; c.v = Math.max(c.v, 56); /* like every big jump: see leap() */ this.leapTo(c, { W: A.W, u: A.u, x: 0 }); Snd.noise(300, 1500, 1.2, .4, 'bandpass'); return true;
  },
  leap(c, r) { const n = r.short2?.(c); if (n) { this.leapTo(c, n, TRK.pos(c.s, c.d, Math.max(c.h, r.hgt), new THREE.Vector3())); return; } return wayBase.leap?.call(this, c, r); }, // a big jump that falls short, with something below to land on
  sail(c, p, v, to) { c.lift = { own: 1, r: { s: c.s, d: c.d, leap: { s: p.s1, name: '', pay: 0 } }, p, miss: false, base: 0, k: 0, tr: c.tr || 0, v, v0: v, t: 0, at: p.at(0), dir: p.at(.01).sub(p.at(0)).normalize(), to }; c.air = 0; c.from = null; c.vh = 0; c.h = Math.max(.5, c.h); c.breeze = c.over = c.drift = 0; c.onr = null; c.exit = null; c.wing = 0; }, // along a path through the air
  liftStep(c, dt, inp) {
    const L = c.lift; if (!L.own) return wayBase.liftStep.call(this, c, dt, inp); const p = L.p; L.t += dt; if (inp?.nitro) L.v = Math.min(L.v0 * 1.3, L.v + 24 * dt); L.k = Math.min(1, L.k + L.v * dt / (p.D * 1.1)); p.at(Math.min(1, L.k + .012), L.dir).sub(p.at(Math.max(0, L.k - .012), this.lv2 = this.lv2 || new THREE.Vector3())).normalize(); p.at(L.k, L.at); c.s = lerp(p.s0, p.s1, L.k); c.d = lerp(L.r.d, p.d1, L.k); c.v = L.v; c.steer = damp(c.steer, inp?.steer || 0, 8, dt); c.psi = c.ax = c.yaw = c.slip = 0; if (inp?.roll) L.tr += inp.steer * 5.4 * dt; else L.tr = damp(L.tr, Math.round(L.tr / TAU) * TAU + c.steer * .2, 5, dt);
    if (L.k < 1) return; const rolls = Math.abs(Math.round(L.tr / TAU)), hard = Math.min(30, Math.max(0, -L.dir.y * L.v)), W = L.done, to = L.to; c.lift = null; c.h = c.vh = 0; c.s = p.s1; c.d = p.d1; c.tr = 0; this.shake = Math.min(.8, .25 + hard * .02); Snd.play('crash', .3 + hard * .012); this.fx.sparks(L.at, c.vel, 14, 8); for (let i = 0; i < 9; i++) this.fx.smoke(L.at, { x: c.vel.x * .4 + (Math.random() - .5) * 8, y: 0, z: c.vel.z * .4 + (Math.random() - .5) * 8 }, 1.1, .45, .3); if (rolls) this.award('stunt', rolls > 1 ? `${rolls} barrel rolls` : 'Barrel roll', 800 * trick(rolls));
    if (to) { this.onTo(c, to.W, to.u, to.x || 0, Math.atan2(-L.dir.z, L.dir.x)); c.way.flew = 1; to.W.landed?.(c, this); return; } c.inv = Math.max(c.inv, 1); if (ROAD) c.v = Math.min(c.v, Math.max(30, this.cornerV(c, 14))); if (W) this.wayDone(c, W);
  },
  mover(c, dt, inp) { if (c.way) this.offWay(c); return wayBase.mover.call(this, c, dt, inp); },
  wreck(c, by, kind) { c.way = null; if (c.lift?.own) c.lift = null; return wayBase.wreck.call(this, c, by, kind); },
  raceReady(old) { wayBase.raceReady.call(this, old); for (const c of this.players) { c.way = null; c.wayOnce = new Set(); } for (const W of WAYS) W.ready?.(this); },

  useSpecial() { const P = this.P, w = P?.way; if (w && ['wings', 'space'].includes(P.sp) && w.W.roofAt && w.W.roofAt(w.u) < 20) { UI.msg('Not under a roof', 1); return; } wayBase.useSpecial.call(this); },
  extraStep(dt) { wayBase.extraStep.call(this, dt); for (const t of Build.flow || []) t.value = this.time; },

  // ---- coming down on one from the air ----
  touchWay(c, h0) {
    const p = TRK.pos(c.s, c.d, 0, this.wv = this.wv || new THREE.Vector3()), y = p.y + c.h, y0 = p.y + h0; for (const W of WAYS) { if (!W.land || Math.hypot(p.x - W.mid.x, p.z - W.mid.z) > W.mid.r + 12) continue; const f = W.find(p.x, p.z); if (f.u < 1 || f.u > W.n - 1 || Math.abs(f.x) > W.wide(f.u) + .4 || (W.E[Math.round(f.u)] && Math.abs(c.d) < TRK.W / 2 - .9) || (W.landFrom && f.u < W.landFrom)) continue; const Y = W.get(W.Y, f.u) + f.x * W.lean(f.u); if (y > Y || y0 < Y - 1.4 || c.vh > 0) continue;
      const a = TRK.head(c.s) - c.psi; c.h = Math.max(.01, c.h); if (!c.air) { c.air = 1; } this.land(c); if (c.wreck) return; c.wing = c.mis > 0 ? c.wing : 0; this.onTo(c, W, f.u, f.x, a); c.way.flew = 1; W.landed?.(c, this); return true; }
  },
  meets(c, W, f, y) { // where the flight you are in comes down on this way: { t, u, dx }, or nothing
    const g = this.gravity(c), v = c.v * Math.cos(c.psi), glide = c.wing > 0 && !c.dive; let vy = c.vh, h = y, was = 1e9; for (let t = 0; t < (glide ? 5 : 3.2); t += .08) { const u = f.u + v * t; if (u > W.n - 2) return null; if (u >= 1) { const Y = W.get(W.Y, u); if (h <= Y + .05 && vy < 0) return was > Y - 1.2 ? { t: Math.max(t, .05), u } : null; was = h; } vy -= g * .08; if (glide) vy = Math.max(vy, -2.5); h += vy * .08; } return null;
  },
  nearWay(c) { // flying towards one, and high enough? Then the wind lets you go there
    if (!WAYS.length || c.lift || c.heli || c.space || c.homing || c.meteor || c.haul || c.ride || c.grab || this.auto) return false; const p = TRK.pos(c.s, c.d, 0, this.wv = this.wv || new THREE.Vector3()), y = p.y + c.h; c.aimW = null;
    for (const W of WAYS) {
      if (!W.land || Math.hypot(p.x - W.mid.x, p.z - W.mid.z) > W.mid.r + c.v * 1.5 + 20) continue; const f = W.find(p.x, p.z); if (f.u > W.n - 3) continue; const m = this.meets(c, W, f, y); if (!m || (W.landFrom && m.u < W.landFrom)) continue; const w = W.wide(m.u), h = W.head(clamp(f.u, 0, W.n)), a = TRK.head(c.s) - c.psi, x = W.find(p.x + Math.cos(a) * c.v * m.t, p.z - Math.sin(a) * c.v * m.t, m.u).x /* where you would come down if you did nothing */, i = clamp(Math.round(m.u), 0, W.n), hw = TRK.W / 2;
      if (W.E[i] && Math.abs(W.D[i]) + w < hw + 1) continue; const out = Math.abs(x) - w + 1, to = -Math.sign(x), on = c.steer * to, q = Math.sign(W.D[i] || 0), over = c.d * q > hw - 1; if (out > 0 && (on < .25 || out > m.t * 26 + 2)) continue; if (out <= 0 && !over && !(c.steer * q > .25)) continue; if (over && c.steer * q < -.5) continue; // you decide: steer for it, or steer back
      c.breeze = 0; c.noCut = 1; c.over = 0; c.aimW = W; if (out > 0) { const k = Math.min(out / m.t, 22) / 60, r = turnBy(TRK.head(c.s) - h); c.d += to * k * Math.cos(r); } else if (Math.abs(f.x) < w) c.psi = damp(c.psi, clamp(turnBy(TRK.head(c.s) - h), -.4, .4), 3, 1 / 60); return true;
    } return false;
  },

  // ---- drawing ----
  place(c, dt) {
    const w = c.way; if (!w) { const L = c.lift; if (!L?.own || ROAD) return wayBase.place.call(this, c, dt); const was = (this.lw = this.lw || new THREE.Vector3()).copy(c.wpos); wayBase.place.call(this, c, dt); const G = c.G; G.position.copy(L.at); G.up.set(0, 1, 0); G.lookAt(this.v[3].copy(L.at).add(L.dir)); G.translateY(.7); G.rotateZ(L.tr); G.translateY(-.7); if (dt > 0) { c.vel.copy(L.at).sub(was).divideScalar(dt); if (c.vel.length() > 200) c.vel.set(0, 0, 0); } c.wpos.copy(L.at); return; }
    c.wpos.y += w.off; this.along(c, () => wayBase.place.call(this, c, dt)); w.off = c.h; c.wpos.y -= w.off; // everybody else measures from the road
  },
  view(dt) {
    const P = this.P, w = P.way; if (w && !P.out) { const y = P.wpos.y; P.wpos.y += w.off; this.along(P, () => wayBase.view.call(this, dt)); P.wpos.y = y; if (w.W.ceil && this.cam !== 1) { const C = this.camera.position, f = w.W.find(C.x, C.z, w.u), m = w.W.get(w.W.Y, clamp(f.u, 0, w.W.n)) + (w.W.roofAt ? w.W.roofAt(f.u) : w.W.ceil) - .45; if (C.y > m) C.y = m; } return; }
    wayBase.view.call(this, dt); const L = P.lift; if (!L?.own || ROAD || P.out) return; const C = this.camera, m = this.peek() ? -1 : 1, a = this.v[0].copy(L.at).addScaledVector(L.dir, -9.5 * m), b = this.v[1].copy(L.at).addScaledVector(L.dir, 9 * m); a.y += 3.4; b.y += .4; C.position.copy(a); C.up.set(0, 1, 0); C.lookAt(b);
  },
});
