// Free flight in the mountains: off a big jump the car flies where you point it and comes down wherever that is. Hands off, it drops back
// on the road it left. Turn it out over the valley, and straighten up in time, and you miss the bends. On a slope it slides down to the
// next road below. Nothing here picks a landing place for you.
// The big jumps in the city, on the highway and on the dirt road work the same way: over the rooftops, the closed bridge, the river and the barn.
// You can come down on any roof and drive on it, and beside the road you drive back yourself. Hands off, the car heads for the road.
// Every big jump starts on a line along the road, worked out at take-off: hands off, you come down on the road. A tap moves you over within
// the road. Hold left or right and you leave that line: from there on you fly where you point the car.
const HILL = TRACK === 'pass', SOAR = { city: { T: 4.2, far: 330, H: 22, past: 440 }, dirt: { T: 3.7, far: 235, H: 21, past: 1990 }, highway: { T: 3.9, far: 400, H: 20, past: 0 }, eight: { T: 3.5, far: 300, H: 15, past: 0 }, oval: { T: 3.5, far: 300, H: 15, past: 0 } }[TRACK], FREE = HILL || !!SOAR, AWAY = !ROAD ? 650 : 400 /* further from the road than this, and you are put back */, flyBase = {}; for (const k of ['leap', 'cutting', 'eagle', 'liftStep', 'view', 'terrain', 'loose']) flyBase[k] = Game[k];
TRK.slope0 = s => TRK.slope ? TRK.slope(s) : 0; // the ovals have no hills
if (!ROAD) { // flat ground, and beside the bends the bank that the road lies on. In the speedway also the grass bank round the infield
  const P = []; for (let s = 0; s < TRK.LEN; s += 12) { const p = TRK.pos(s, 0, 0, new THREE.Vector3()); P.push([p.x, p.z, s]); } const V = new THREE.Vector3(), at = { x: 0, z: 0 };
  TRK.ground = (x, z) => { let b = P[0], m = 1e9; for (const p of P) { const q = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (q < m) { m = q; b = p; } } if (m > (TRACK === 'oval' ? 32400 : 3600)) return TRACK === 'oval' ? -.6 : -.12; at.x = x; at.z = z; const q = nearRoad(at, b[2], 3); const d = slopeD(q.s, q.d); return TRACK === 'oval' ? TRK.pos(q.s, d, 0, V).y + Game.groundY(q.s, d) - BANK.y(q.s, d) * smooth(BANK.lim(q.s) - 7, BANK.lim(q.s) - 18, d) /* the bank has a far side too */ : Math.max(-.12, TRK.pos(q.s, d, 0, V).y); };
}

Object.assign(Game, {
  leap(c, r) {
    if (!FREE || !c.me) return flyBase.leap.call(this, c, r); const v = Math.max(c.v, 32); if (SOAR) { const T = Math.min(SOAR.T, SOAR.far / v); /* always the same arc: how far depends on your speed, up to a point */ this.release(c, { r, v, g: 8 * SOAR.H / T / T, vy: 4 * SOAR.H / T }); this.shake = .5; Snd.play('nitro'); Snd.noise(300, 1500, 1.6, .6, 'bandpass'); return; } const g = 16, fall = -TRK.slope(c.s) * v;
    this.release(c, { r, v, g, vy: clamp(95 / v * g - fall, 2, 13) }); /* a fast car flies flatter: with your hands off you are down again before the bend */ this.shake = .5; Snd.play('nitro'); Snd.noise(300, 1500, 1.6, .6, 'bandpass');
  },
  cutting(c, dt) { // from an ordinary hop: steering out over the drop starts the same kind of flight
    if (c.airT >= .1) c.hands = 1; /* being in line with a later road is not enough, on any track */ if (c.flock) return flyBase.cutting.call(this, c, dt); /* geese do know the way */ if (c.mis > 0 || c.wing > 0) return false; if (!flyBase.cutting.call(this, c, dt)) return false; const L = c.lift; if (!L?.cut) return true;
    const p = L.p, T = p.D / 1.055 * 1.16 / L.v, y0 = p.at(0).y, y1 = p.at(1).y - y0, up = (4 * (p.at(.5).y - y0) - y1) / T, g = 2 * (up * T - y1) / T / T; this.release(c, { v: L.v, g, vy: up, at: p.at(0), tr: L.tr }); if (SOAR) c.lift.wide = 1; return true;
  },
  // ---- out over the side: on a missile, on wings, with the rocket engine or just high enough, on every track. Above the road you move over within it.
  // Keep the key held past the edge and you fly where you point the car. Let go, and it comes round to the road again ----
  terrain(c, dt) { if (c.me && c.air && this.flyWide(c, dt)) return; return flyBase.terrain.call(this, c, dt); },
  flyWide(c, dt) {
    const q = !c.airS && Math.abs(c.airIn || 0) > .45 ? Math.sign(c.airIn) : 0; c.wideT = q && q === c.wideQ ? (c.wideT || 0) + dt : 0; c.wideQ = q; if (c.wideT < .27 || !FREE || this.auto || this.state !== 'race' || c.v < 20) return false;
    if (c.lift || c.way || c.wreck || c.out || c.homing || c.skims || c.meteor || c.grab || c.reel > 0 || c.beam || c.tent || c.updraft || c.flock || c.dive || c.space || c.heli || c.ride || c.aimW || c.wall || this.catchAt || c.aimB || c.from?.lake || c.from?.tw && TRACK === 'oval' || c.hopI >= 0 || TRK.long && c.s > TRK.LEN - 400) return false;
    const lim = TRK.W / 2 - c.wid / 2 + .42, [a, b] = ROAD ? this.limits(c, lim) : [TRACK === 'oval' && !(c.mis > 0 || c.wing > 0) ? BANK.lim(c.s) : -lim, lim]; if (q > 0 ? c.d < b : c.d > a) return false; const carried = c.mis > 0 || c.wing > 0, g = this.gravity(c), high = c.h - this.wallTop(c, q); if (high < .3) return false;
    if (!carried && (c.vh + Math.sqrt(Math.max(0, c.vh * c.vh + 2 * g * high))) / g < .8) return false; /* nearly down: the hop ends on the road */ const p = this.padBeside(c); if (p && !carried && c.h + Math.max(0, c.vh) ** 2 / 2 / g > p.hgt + .3) return false; // a roof you are about to reach
    const mis = c.mis, wing = c.wing, psi = c.psi, side = c.steer * (mis > 0 ? 13 : wing > 0 ? 12 : 5), v = Math.hypot(c.v, side); c.psi += Math.atan2(side, c.v); const at = TRK.pos(c.s, c.d + (c.sk || 0), 0, new THREE.Vector3()); at.y += c.h + this.groundY(c.s, c.d); /* straight up, as the car is drawn */ this.release(c, { v, at, g: carried ? GRAV : g, vy: c.vh + TRK.slope0(c.s) * c.v, tr: c.tr }); c.psi = psi; const L = c.lift; L.wide = 1; L.lit = carried; c.mis = mis; c.wing = wing; c.d = 0; /* no longer beside the wall */ return true;
  },
  heldUp(c, L, dt, inp) { // what holds it up: the missile, the wings, or nothing
    if (c.mis > 0) { L.v = damp(L.v, inp?.nitro ? 155 : 122, 1.6, dt); L.vy = damp(L.vy, 1.2, 3, dt); L.v0 = Math.max(L.v0, L.v); return; }
    if (c.wing > 0) { c.dive = inp?.hold ? 1 : 0; if (c.dive) { c.dived = 1; L.vy -= 95 * dt; } else { L.vy = Math.max(L.vy - 4.5 * dt, -2.5); L.v = Math.max(L.v, Math.min(92, L.v + 14 * dt)); } return; }
    if (c.rkt > 0 && L.v < 206) { L.v = Math.min(206, L.v + 24 * dt); L.v0 = Math.max(L.v0, L.v); } L.vy -= L.g * dt;
  },
  roundHome(c, L, dt) { // hands off: it comes round to the road beside it, and over the road it is an ordinary flight again
    const q = this.flyUnder(L, L.at.x, L.at.z); if (!q || q.far > AWAY) return false; const lim = TRK.W / 2 - c.wid / 2, h = TRK.head(q.s), rel = turnBy(h - L.a), up = L.at.y - q.y, V = this.flyV2 = this.flyV2 || new THREE.Vector3(), idle = L.idle > .12;
    if (L.jump && L.left && q.s < L.left.s1 - 20) { /* the big jump itself is not over yet */ } else if (up > .3 && up < 60 && Math.abs(q.d) < lim && Math.abs(rel) < .3 && (idle || c.steer * q.d < 0) && L.t > .3) { this.backOver(c, L, q, rel); return true; }
    if (!idle && L.lit) { const e = clamp(turnBy(Math.atan2(-Math.cos(h) * -q.d, -Math.sin(h) * q.d) - L.a), -1, 1) * 1.7 * dt * smooth(HILL ? 90 : 140, HILL ? 230 : 330, q.far); L.a += e; L.a0 += e; } // never far from the track, like the helicopter: the nose drifts back towards it
    if (!idle || HILL && (Math.abs(up) > 45 || q.far > 160)) return false; TRK.pos(q.s + clamp(L.v * .9, 30, 110) + Math.abs(q.d) * .5, clamp(q.d, -lim + 2, lim - 2), 0, V); const e = turnBy(Math.atan2(-(V.z - L.at.z), V.x - L.at.x) - L.a); L.turn = damp(L.turn || 0, clamp(e * 2.5, -.95, .95), 6, dt); L.a += L.turn * dt; L.a0 = L.a; return false;
  },
  overLine(c, L) { // on a rocket past the end of a big jump: from there it is an ordinary flight along the road
    const q = L.line.m > L.line.D[L.line.n] && this.flyUnder(L, L.at.x, L.at.z); if (!q || L.at.y - q.y < .5 || Math.abs(q.d) > TRK.W / 2 - c.wid / 2) return false; const rel = turnBy(TRK.head(q.s) - L.a); if (Math.abs(rel) > .3) return false; this.backOver(c, L, q, rel); return true;
  },
  backOver(c, L, q, rel) {
    const gain = q.s - L.s0 - L.run, d = slopeD(q.s, q.d); c.lift = null; c.s = q.s; c.d = d; c.h = Math.max(.3, L.at.y - TRK.pos(q.s, d, 0, this.flyV1).y - this.groundY(q.s, d)); c.v = L.v; c.vh = L.vy - TRK.slope0(q.s) * L.v; c.psi = rel; c.tr = L.tr; c.air = 1; c.airT = Math.max(c.airT || 0, .6); c.from = null; c.onr = null; c.noCut = 1; c.hands = 1; c.breeze = c.over = 0; c.wideT = 0; c.s += L.v * L.dt; c.h = Math.max(.3, c.h + c.vh * L.dt); /* this frame counts too */ if (this.P === c) this.cd = null; /* the camera starts from where the car is */ if (L.jump && this.leapDone(c, L, q.s)); else if (gain > 150) this.award('stunt', 'Cut the corner', Math.min(2000, Math.round(gain * 5 / 50) * 50));
  },
  loose(c, hit) { flyBase.loose.call(this, c, hit); if (c.lift?.sim && !hit) { c.lift.vy = Math.max(c.lift.vy, 5); c.vh = 0; } },
  eagle(c) { if (HILL && !(Math.abs(c.steer) > .5 && !c.airS)) return; return flyBase.eagle.call(this, c); }, // off the mountain only if you steer for it
  eagleAim(c, s) { // only road that lies where the car points, on the side you steer to
    if (!HILL) return true; const p = TRK.pos(s, 0, 0, this.flyV2 = this.flyV2 || new THREE.Vector3()), off = turnBy(TRK.head(c.s) - c.psi - Math.atan2(-(p.z - c.wpos.z), p.x - c.wpos.x)) * Math.sign(c.steer); return off > .02 && off < .4;
  },
  release(c, o) {
    const at = o.at || TRK.pos(c.s, c.d + (c.sk || 0), c.h, new THREE.Vector3()), a = TRK.head(c.s) - c.psi, R = []; this.roadSeen(c, { R, s0: c.s });
    c.lift = { sim: 1, own: 1, r: { s: c.s, d: c.d, leap: o.r?.leap || { s: c.s, name: '', pay: 0 } }, jump: o.r, R, s0: c.s, a, a0: a, v: o.v, v0: o.v, vy: o.vy, g: o.g, at, dir: new THREE.Vector3(Math.cos(a), .1, -Math.sin(a)), k: 0, t: 0, tr: o.tr || 0, down: 0, look: 0 };
    c.air = 0; c.from = null; c.onr = null; c.exit = null; c.h = Math.max(c.h, 1); c.vh = 0; c.breeze = c.drift = c.over = 0; c.wing = 0; if (o.r) this.flyLine(c, c.lift);
  },
  roadSeen(c, L) { // the road it knows about, a good way ahead. On a rocket it gets there and needs more
    const R = L.R, V = new THREE.Vector3(), end = SOAR && !TRK.long ? Math.min(c.s + (ROAD ? 1000 : 1300), Math.ceil(L.s0 / TRK.LEN) * TRK.LEN + (ROAD ? 200 : 600)) : Math.min(c.s + 2600, TRK.LEN + 200); for (let s = R.length ? R[R.length - 1][3] + 6 : c.s - 150; s < end; s += 6) { TRK.pos(s, 0, 0, V); R.push([V.x, V.z, V.y, s]); }
  },
  // ---- the line along the road ----
  flyLine(c, L) { // at take-off: along the road, with the bends rounded off, down to where this jump carries you. You move over from the ramp into a lane on the way
    const v = L.v, lim = TRK.W / 2 - c.wid / 2 - 1.2, d0 = c.d + (c.sk || 0), dL = clamp(d0, -lim, lim), V = new THREE.Vector3(), Y = s => TRK.pos(s, dL, 0, V).y, m0 = Math.tan(clamp(c.psi, -.2, .2)); L.astray = 0; L.g1 = L.g; let T = .3; while (T < 6 && L.at.y + L.vy * T - L.g * T * T / 2 > Y(L.s0 + v * T)) T += .03; let X = v * T;
    { let best = 1e9, to = X; for (let x = X * (SOAR ? .75 : .62); x < X * (SOAR ? 1.12 : 1.01); x += 5) { const s = L.s0 + x; let k = 0; for (let q = -10; q < 50; q += 10) k = Math.max(k, Math.abs(TRK.k(s + q))); const e = k * 60 + Math.abs(x / X - 1) + (this.rampAt(s) ? 3 : 0); if (e < best) { best = e; to = x; } } X = to; } // down on a straight piece, clear of the next jump
    const n = Math.max(6, Math.round(X / 4)), raw = []; for (let i = 0; i <= n; i++) { const u = i / n, e = d0 + (dL - d0) * u * u * (3 - 2 * u) + m0 * X * u * (1 - u) * (1 - u), s = L.s0 + X * u; TRK.pos(s, e, 0, V); raw.push([V.x, V.z]); }
    let P = raw; for (let w = clamp(v * .7, 20, 70) / 4; w >= 1; w *= .6) { // rounder is smoother, but never through a building
      P = raw; for (let r = 0; r < 2; r++) P = P.map((_, i) => { const q = Math.min(w | 0, i, n - i); let x = 0, z = 0; for (let j = i - q; j <= i + q; j++) { x += P[j][0]; z += P[j][1]; } return [x / (2 * q + 1), z / (2 * q + 1)]; });
      const D = this.lineLen(P), all = D[n], t1 = all / v, g = 2 * (L.vy * t1 - (Y(L.s0 + X) - L.at.y)) / t1 / t1; if (this.lineClear(L, P, D, L.vy, g)) break; P = raw;
    }
    const t1 = this.lineLen(P)[n] / v; L.g = clamp(2 * (L.vy * t1 - (Y(L.s0 + X) - L.at.y)) / t1 / t1, 5, 60); this.lineSet(L, P, L.s0 + X, dL, lim); if (ROAD) this.makeRoom(c, L.s0 + X, t1);
  },
  rampAt(s) { return RAMPS.some(r => { const g = lapGap(r.s, s); return !r.top && !r.roof && !r.trail && Math.abs(r.d) < TRK.W / 2 && g > -r.len - 12 && g < 45; }); },
  lineLen(P) { const D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return D; },
  lineClear(L, P, D, vy, g) { for (let i = 1; i < P.length - 3; i++) { const t = D[i] / L.v, y = L.at.y + vy * t - g * t * t / 2, F = this.flyFloor(L, P[i][0], P[i][1], y); if (F.wall || (!F.on && y < F.f + 1)) return false; } return true; },
  lineSet(L, P, s1, dL, lim) { // beyond the landing place it goes on along the road, for whoever flies further than planned
    const n = P.length - 1; P = P.slice(); const V = new THREE.Vector3(), end = L.R[L.R.length - 1][3]; for (let s = s1 + 4; s < Math.min(end, s1 + 1200); s += 4) { TRK.pos(s, dL, 0, V); P.push([V.x, V.z]); } L.line = { P, D: this.lineLen(P), m: 0, i: 0, off: 0, vo: 0, bank: L.left?.bank || 0, s1, dL, n, lo: -lim - dL, hi: lim - dL };
  },
  linePoint(N, m, o) { const { P, D } = N, n = P.length - 1; let i = N.i; while (i < n - 1 && D[i + 1] < m) i++; while (i > 0 && D[i] > m) i--; N.i = i; const u = (m - D[i]) / Math.max(.01, D[i + 1] - D[i]); o[0] = P[i][0] + (P[i + 1][0] - P[i][0]) * u; o[1] = P[i][1] + (P[i + 1][1] - P[i][1]) * u; return o; },
  lineStep(c, L, dt) { // one step along the line. Steering only moves you over within the road
    const N = L.line, A = [0, 0], B = [0, 0], p = [0, 0], r = clamp(L.v * .1, 4, 12), was = L.a; N.m += L.v * dt; if (N.m > N.D[N.D.length - 1] - 20) { L.line = null; return; }
    this.linePoint(N, N.m - Math.min(r, N.m), A); this.linePoint(N, N.m + r, B); this.linePoint(N, N.m, p); const h = Math.atan2(-(B[1] - A[1]), B[0] - A[0]); N.vo = damp(N.vo, clamp(c.steer * 9, (N.lo - N.off) * 4, (N.hi - N.off) * 4), 9, dt); N.off += N.vo * dt; L.at.x = p[0] + Math.sin(h) * N.off; L.at.z = p[1] + Math.cos(h) * N.off;
    L.a = was + clamp(turnBy(h - Math.atan(N.vo / Math.max(L.v, 12)) - was), -4 * dt, 4 * dt); const low = clamp((L.at.y - (N.y ?? L.at.y - 9)) / 7, 0, 1); N.bank = damp(N.bank, clamp(-turnBy(L.a - was) / dt * L.v / 110, -.6, .6) * low, 5, dt); // it leans into the bend, and is level again when it lands
  },
  lineHands(c, L, st, dt) { // what your hands do in the air: hold a key and you leave the line, steer back in time and you are on it again
    const q = Math.abs(st) > .35 ? Math.sign(st) : 0; L.holdT = q && q === L.holdQ ? (L.holdT || 0) + dt : 0; L.holdQ = q; L.idle = q ? 0 : (L.idle || 0) + dt; if (L.owe) { const e = Math.sign(L.owe) * Math.min(Math.abs(L.owe), .6 * dt); L.owe -= e; L.a -= e; }
    if (L.line) { L.asked = q && L.holdT > dt ? L.asked + c.steer * .62 * dt : 0; if (L.holdT < .27) return; const J = L.jump, N = L.line; L.left = N; L.leftT = L.t; L.line = null; L.astray = 1; L.side = q; L.back = 0; L.a0 = L.a; L.g = L.g1; L.owe = L.asked - Math.atan(N.vo / Math.max(L.v, 12)); /* the rest of the turn you have asked for so far */ if (L.rode) L.wide = L.lit = 1;
      const to = q > 0 && !L.rode && c.s < 7000 && J?.short2?.(c); if (to) this.lineDown(c, L, to.W, to.u + clamp((L.v - 48) * .6, 0, 22)); return; }
    if (L.astray !== 1 || L.met || L.wide) return; if (L.left) L.left.m += L.v * dt; if (q === -L.side && !L.back) { L.back = 1; if (L.t - L.leftT > 1.1) L.left = null; } if (L.idle < .12 || !(L.back || SOAR) || (L.homeT = (L.homeT || 0) - dt) > 0) return; L.homeT = .15; this.lineHome(c, L);
  },
  lineDown(c, L, W, u) { // steered for something beside the road that you can land on, such as the barge
    const b = W.pos(u, 0, 0, new THREE.Vector3()), D = Math.hypot(b.x - L.at.x, b.z - L.at.z), p = this.arc(L.at.clone(), L.a, b.clone(), W.head(u), D, 1, 0, 0), P = [], V = new THREE.Vector3(), n = Math.max(6, Math.round(D / 4)); for (let i = 0; i <= n; i++) { p.at(i / n, V); P.push([V.x, V.z]); } const T = this.lineLen(P)[n] / L.v, g = 2 * (L.vy * T - (b.y - L.at.y)) / T / T; if (g < 5 || g > 70) return;
    for (let q = u + 4; q < W.n - 1; q += 4) { W.pos(q, 0, 0, V); P.push([V.x, V.z]); } L.g = g; L.owe = 0; L.holdT = -1.5; this.lineSet(L, P, W.get(W.S, u), 0, 1);
  },
  lineAgain(c, L) { // you steered back early enough: in a smooth curve on to the line you left, and down where it leads
    const N = L.left, D0 = N.D, V = new THREE.Vector3(), end = N.n /* where it comes down */; for (const w of [1.2, .85, .55, 1.6]) { let i = D0.findIndex(d => d > N.m + L.v * w); if (i < 1 || i > end - 3) return false; const A = N.P[i], B = N.P[i + 1], h = Math.atan2(-(B[1] - A[1]), B[0] - A[0]), D = Math.hypot(A[0] - L.at.x, A[1] - L.at.z), ch = Math.atan2(-(A[1] - L.at.z), A[0] - L.at.x); if (Math.abs(turnBy(L.a - ch)) > 1 || Math.abs(turnBy(h - ch)) > 1) continue;
      const p = this.arc(L.at.clone(), L.a, V.set(A[0], 0, A[1]).clone(), h, D, 1, 0, 0), P = [], n = Math.max(4, Math.round(D / 4)); for (let k = 0; k < n; k++) { p.at(k / n, V); P.push([V.x, V.z]); } for (let k = i; k <= end; k++) P.push(N.P[k]); const E = this.lineLen(P), T = E[E.length - 1] / L.v, dL = N.dL, g = 2 * (L.vy * T - (TRK.pos(N.s1, dL, 0, V).y - L.at.y)) / T / T; if (g < 3 || g > 60 || !this.lineClear(L, P, E, L.vy, g)) continue; L.g = g; L.owe = 0; L.astray = 0; L.holdT = 0; this.lineSet(L, P, N.s1, dL, N.hi + dL); return true;
    } return false;
  },
  lineHome(c, L) { // hands off again: back to the road, if that is where you were steering, or if there is only empty ground under you. Never to a piece of road behind a bend you did not drive
    if (L.back && L.left && this.lineAgain(c, L)) return; const q = this.flyUnder(L, L.at.x, L.at.z); if (!q) return; const near = Math.abs(q.d) < TRK.W / 2 + 7; if (!(L.back && near)) { if (!SOAR) return; const F = this.foresee(L); if (!F || F.on) return; const x = L.at.x + Math.cos(L.a) * L.v * F.t, z = L.at.z - Math.sin(L.a) * L.v * F.t, U = this.flyFloor(L, x, z, 1e4); if (U.roof || U.way) return; }
    const lim = TRK.W / 2 - c.wid / 2 - 1.2, V = new THREE.Vector3(), up = L.at.y - q.y, Tr = (L.vy + Math.sqrt(Math.max(0, L.vy * L.vy + 2 * L.g * Math.max(0, up)))) / L.g; if (Tr < .35) return; let best = null;
    for (let s = q.s + 20; s < q.s + L.v * Tr * 1.5 + 20; s += 6) { const dL = clamp(q.d, -lim, lim); TRK.pos(s, dL, 0, V); const D = Math.hypot(V.x - L.at.x, V.z - L.at.z), T = D * 1.04 / L.v; if (s - L.s0 > L.run + D * 1.12 + 20 || T < Tr * .55 || T > Tr * 1.4 || this.rampAt(s)) continue; const ch = Math.atan2(-(V.z - L.at.z), V.x - L.at.x), e1 = Math.abs(turnBy(L.a - ch)), e2 = Math.abs(turnBy(TRK.head(s) - ch)); if (e1 > .5 || e2 > .6) continue; const cost = e1 + e2 + Math.abs(Math.log(T / Tr)) * .6 + Math.abs(TRK.k(s + 20)) * 20; if (!best || cost < best.cost) best = { cost, s, dL, D, y: V.y, x: V.x, z: V.z }; }
    if (!best) return; const p = this.arc(L.at.clone(), L.a, new THREE.Vector3(best.x, best.y, best.z), TRK.head(best.s), best.D, 1, 0, 0), P = [], n = Math.max(6, Math.round(best.D / 4)); for (let i = 0; i <= n; i++) { p.at(i / n, V); P.push([V.x, V.z]); } const D = this.lineLen(P), T = D[n] / L.v, g = 2 * (L.vy * T - (best.y - L.at.y)) / T / T; if (g < 3 || g > 60 || !this.lineClear(L, P, D, L.vy, g)) return;
    L.g = g; L.owe = 0; L.astray = 0; L.holdT = 0; this.lineSet(L, P, best.s, best.dL, lim); if (ROAD) this.makeRoom(c, best.s, T);
  },
  flyUnder(L, x, z, y = 1e9, from = L.down ? L.s0 - 150 : L.s0) { // the piece of road nearest to this point, no higher than y. d = metres right of its middle
    let b = null, m = 1e9; const last = !ROAD ? L.s0 + (L.run || 0) * 1.5 + 150 : 1e9; /* the two ovals only have the other side of the lap: there you have to fly the distance */ for (const r of L.R) { if (r[3] < from || r[2] > y || r[3] > last) continue; const q = (r[0] - x) ** 2 + (r[1] - z) ** 2; if (q < m) { m = q; b = r; } } if (!b) return null;
    let s = b[3]; const V = this.flyV1 = this.flyV1 || new THREE.Vector3(); for (let i = 0; i < 2; i++) { const h = TRK.head(s); TRK.pos(s, 0, 0, V); s += clamp((x - V.x) * Math.cos(h) - (z - V.z) * Math.sin(h), -5, 5); } const h = TRK.head(s); TRK.pos(s, 0, 0, V); let d = (x - V.x) * Math.sin(h) + (z - V.z) * Math.cos(h); const off = Math.hypot(x - V.x, z - V.z); if (off > Math.abs(d) + 12) d = off * (Math.sign(d) || 1); /* beyond the end of the piece it knows: that is not on the road */
    return { s, d, y: Math.abs(d) < 14 ? TRK.pos(s, d, 0, V).y : V.y, far: Math.hypot(x - V.x, z - V.z) };
  },
  flyFloor(L, x, z, y) { // what is under the car: road, a roof or the mountain
    const q = this.flyUnder(L, x, z), on = !!q && Math.abs(q.d) < TRK.W / 2 + .6; let f = on ? q.y : TRK.ground(x, z), wall = null, roof = null; if (!on) for (const b of TRK.solids) { const X = x - b.x, Z = z - b.z; if (Math.abs(X) > 60 || Math.abs(Z) > 60 || Math.abs(X * b.c - Z * b.s) > b.w + 1 || Math.abs(X * b.s + Z * b.c) > b.l + 1) continue; const top = b.barn ? b.top + .34 * b.l - .714 * Math.abs(X * b.s + Z * b.c) : b.top; /* a barn has a pitched roof */ if (y > top - 1.5) { if (top > f) { f = top; roof = b; } } else wall = b; }
    let way = null; if (!on) for (const W of WAYS) { if (Math.hypot(x - W.mid.x, z - W.mid.z) > W.mid.r + 20) continue; const w = W.find(x, z); if (w.u < 3 || w.u > W.n - 5 || Math.abs(w.x) > W.wide(w.u) + .5) continue; const h = W.pos(w.u, w.x, 0, this.flyV3 = this.flyV3 || new THREE.Vector3()).y; if (y > h - 2.5) { way = { W, u: w.u, x: w.x }; f = h; wall = roof = null; } } // a side trip in the way: you can land in it
    return { f, on, q, wall, way, roof };
  },
  foresee(L) { // where it comes down if you hold this course
    let x = L.at.x, y = L.at.y, z = L.at.z, vy = L.vy; for (let t = 0; t < 8; t += .06) { x += Math.cos(L.a) * L.v * .06; z -= Math.sin(L.a) * L.v * .06; vy -= L.g * .06; y += vy * .06; const F = this.flyFloor(L, x, z, y); if (y <= F.f) return { s: F.q?.s, d: F.q?.d, on: F.on, t }; } return null;
  },
  liftStep(c, dt, inp) {
    const L = c.lift; if (L.sim) return this.freeStep(c, dt, inp); if (L.fall && !ROAD) return this.fallDown(c, L, dt); flyBase.liftStep.call(this, c, dt, inp); if (L.backTo == null) return;
    if (!c.lift) { c.s = L.backTo; return; } const f = TRK.ground(L.at.x, L.at.z) + .6; if (L.at.y < f) { L.at.y = f; L.vy = Math.abs(L.vy) * .35; L.go.multiplyScalar(.75); this.dust(c, L, 6); } // it tumbles down the slope, not through it
  },
  ditch(c, L, dt) { // the lake: fast enough and it skips on the way it was going, otherwise it goes under
    if (c.mis > 0) this.loose(c, 1); c.wing = c.dive = c.dived = 0;
    if (L.v >= SKIP_V) {
      L.down = 0; L.met = 1; L.at.y = this.flyFloor(L, L.at.x, L.at.z, L.at.y).f + .1; L.vy = 4.6 + (L.v - SKIP_V) * .06; L.g = GRAV; L.v *= .984; L.v0 = L.v; L.a0 = L.a; this.shake = Math.max(this.shake, .5); Snd.noise(3200, 500, .5, .7); for (let i = 0; i < 46; i++) this.fx.p(0, L.at, { x: c.vel.x * .45 + (Math.random() - .5) * 14, y: 3 + Math.random() * 10, z: c.vel.z * .45 + (Math.random() - .5) * 14 }, .7 + Math.random() * .7, .8, 3.6, [.78, .88, .95], .7, 15, .5);
      L.skips = (L.skips || 0) + 1; this.award('stunt', L.skips > 1 ? `Water skip x${L.skips}` : 'Water skip', 300 * Math.min(6, L.skips)); return this.flyAlong(c, dt, L, this.flyFloor(L, L.at.x, L.at.z, L.at.y), false);
    }
    const q = nearRoad(L.at, c.s, 16); c.lift = null; c.fl = c.tr = 0; c.s = q.s; c.d = q.d; c.h = 0; c.v = L.v; c.psi = turnBy(TRK.head(q.s) - L.a); this.splash(c);
  },
  fallDown(c, L, dt) { // the same as in js/roadplay.js, for the tracks without it
    L.t = (L.t || 0) + dt; L.vy -= 22 * dt; L.at.addScaledVector(L.go, dt); L.at.y = Math.max(TRK.ground(L.at.x, L.at.z) + .6, L.at.y + L.vy * dt); L.tr += dt * 3.2 * L.fall; c.v = damp(c.v, 0, .6, dt); if (L.t < 1.7) return; c.lift = null; c.h = c.vh = 0; c.d = 0; c.psi = 0; c.v = 22; c.inv = 2.6; c.wrecks++; c.hp = Math.max(c.hpMax * .25, c.hp - c.hpMax * .25); this.camPos = null; this.cd = null; c.s = L.backTo;
  },
  freeStep(c, dt, inp) {
    inp = this.misHands(c, inp); const L = c.lift, st = inp?.steer || 0, rolling = inp?.roll || inp?.hold && Math.abs(st) > .3; L.t += dt; L.dt = dt; c.steer = damp(c.steer, st, 8, dt); c.psi = c.ax = c.yaw = c.slip = 0; if (inp?.nitro) L.v = Math.min(L.v0 * 1.3, L.v + 24 * dt); else if (!L.down) c.nitro = Math.min(1, c.nitro + dt * .1);
    if (!L.down) { // in the air
      if (inp?.roll) L.tr += st * 5.4 * dt; else L.tr = damp(L.tr, Math.round(L.tr / TAU) * TAU + (L.line ? c.steer * .2 + L.line.bank : c.steer * .45), 5, dt); this.tumbling(c, dt, inp?.flip);
      if (L.rode && L.line && this.overLine(c, L)) return; this.lineHands(c, L, rolling ? 0 : st, dt); if (c.lift !== L) return; if (L.wide && this.roundHome(c, L, dt)) return; if (!rolling && !L.line) L.a = clamp(L.a - c.steer * .62 * dt, L.a0 - 1.5, L.a0 + 1.5); this.heldUp(c, L, dt, inp);
    }
    if (L.down && this.backFree(c, L, dt, inp)) return; const x = L.at.x, y = L.at.y, z = L.at.z; L.run = (L.run || 0) + L.v * dt; if (L.line && !L.down) this.lineStep(c, L, dt); else { L.at.x += Math.cos(L.a) * L.v * dt; L.at.z -= Math.sin(L.a) * L.v * dt; } if (L.down) L.vy -= 24 * dt; L.at.y += L.vy * dt; let F = this.flyFloor(L, L.at.x, L.at.z, L.at.y);
    if (L.line) L.line.y = F.f; if (F.wall) L.line = null; if (F.wall && SOAR) { this.alongWall(c, L, F.wall, x, z); F = this.flyFloor(L, L.at.x, L.at.z, L.at.y); }
    const up = (10 + L.v * .9) * dt + .3; L.rockT = (L.rockT || 0) - dt; if (TRACK === 'oval' && L.at.y <= F.f + .3 && L.vy <= 0 && !F.on && !F.way && !F.roof && LAKE.inside(L.at.x, L.at.z) && !this.icy() && !FLOATS[c.id]) return this.ditch(c, L, dt); if (F.wall || F.f - L.at.y > up + (L.down ? 0 : 1)) F = this.alongRock(c, L, F, x, z, up + (L.down ? 0 : 1), dt);
    if (SOAR && L.down > .1 && !L.hop && !F.on && !F.way && !F.roof) this.overKerb(L, F.q); if (HILL && L.down > .1 && !F.on && !F.way && !L.hop && F.q && F.q.far < 36 && L.v < 40 && F.q.y < L.at.y + 3 && ((L.hops || 0) < 2 || L.t - L.hopAt > 2)) this.overRim(L, F.q);
    if (L.down && L.at.y > F.f + (SOAR ? .9 : 1.5)) { L.down = 0; L.a0 = L.a; L.v0 = Math.max(L.v, 30); L.to = null; L.g = 24; L.vy = Math.min(L.vy, 0); L.met = 1; } // the ground drops away under it: flying again, and yours to steer
    const hit = L.at.y <= F.f; if (hit) { if (c.mis > 0) this.loose(c, 1); if (c.wing > 0) { if (c.dived) this.diveBomb(c); c.wing = c.dive = c.dived = 0; }
      L.line = null;       if (L.touch == null) L.touch = F.q?.s ?? c.s; if (!L.down) { L.down = 1e-3; this.shake = clamp(-L.vy / 40, .3, 1); Snd.play('crash', .6); L.hop = 0; if (F.on) this.fx.sparks(L.at, c.vel, 22, 9); L.bad = L.bad || Math.max(offTurn(L.tr), offTurn(c.fl || 0)) > 1.1; L.rolls = Math.round(L.tr / TAU); L.flips = Math.round((c.fl || 0) / TAU); this.dust(c, L, 14); }
      L.at.y += L.down > .05 ? Math.min(F.f - L.at.y, (10 + L.v * .9) * dt) : F.f - L.at.y; L.vy = clamp((L.at.y - y) / dt, -L.v, 3); /* it follows the slope */ if (L.at.y > y && !F.on && !F.way && !F.roof) L.v = Math.max(Math.min(L.v, 22), L.v - 14 * (L.at.y - y) / Math.max(L.v, 22)); /* uphill costs speed */
    }
    if (L.down) { // on the ground: it slides, comes round, and follows the slope down to a road
      const held = HILL && inp?.hold; if (!held) { L.down += dt; L.gnd = (L.gnd || 0) + dt; } L.tr = damp(L.tr, Math.round(L.tr / TAU) * TAU, 7, dt); c.fl = damp(c.fl || 0, Math.round((c.fl || 0) / TAU) * TAU, 7, dt); if (SOAR && !F.way && !F.on) return this.ownWay(c, dt, inp, L, F, hit); const to = L.to = this.roadBelow(L); if (!F.way && (!to || to.far > (L.met || SOAR ? 400 : 150))) return this.lost(c, L, F.q);
      const e = F.way ? turnBy(F.way.W.head(F.way.u) + clamp(F.way.x * .04, -.3, .3) - L.a) : this.homeTurn(c, L), w = clamp(70 / Math.max(L.v, 12), 1.1, 3.4); if (!(L.rockT > 0 && e * L.rockS < 0)) L.a += clamp(e, -w * dt, w * dt); /* not back into the rock it is passing */ const slow = Math.abs(e) * (F.on ? 1.5 : .9) + (F.on ? 0 : .25); L.v = Math.max(L.v - L.v * slow * dt, Math.min(L.v, 24)); if (held) L.v = Math.max(0, L.v - this.bite(c) * dt); else if (L.v < 32) L.v = Math.min(32, L.v + 14 * dt); /* from a standstill you can always drive away */ if (hit) this.dust(c, L, F.on && Math.abs(e) < .3 ? 0 : 1);
      if (F.way && hit) { const { W, u, x } = F.way, over = Math.abs(x) - W.wide(u) + c.wid / 2, h = W.head(u); if (Math.abs(turnBy(h - L.a)) < .5) { const a = L.a; c.s = F.q?.s ?? c.s; c.lift = null; c.fl = c.tr = 0; c.v = L.v; c.inv = Math.max(c.inv, 1); this.onTo(c, W, u, x, a); c.way.flew = 1; return; } if (over > 0) { const n = Math.sign(x) * Math.min(over, 30 * dt); L.at.x -= Math.sin(h) * n; L.at.z -= Math.cos(h) * n; } }
      if (F.on) { const lim = TRK.W / 2 - c.wid / 2, h = TRK.head(F.q.s), rel = turnBy(h - L.a), out = Math.abs(F.q.d) - lim; if (out > 0 && hit && L.v * Math.sin(rel) * Math.sign(F.q.d) > 0) { const n = Math.sign(F.q.d) * out; L.at.x -= Math.sin(h) * n; L.at.z -= Math.cos(h) * n; if (!L.rail) { L.rail = 1; L.v *= .8; this.shake = .7; Snd.play('crash', .6); this.fx.sparks(L.at, c.vel, 20, 8); } } if (hit && Math.abs(rel) < .4) return this.settleDown(c, L, F.q, rel); }
      if (SOAR ? (L.onT = (L.onT || 0) + dt) > 6 : L.down > 6 || L.gnd > 12) return to.far < 9 ? this.settleDown(c, L, to, 0) : this.lost(c, L, F.q);
    }
    if (!L.down && !L.line && L.vy < 0 && (L.lowT = (L.lowT || 0) - dt) < 0) { L.lowT = .1; const b = this.flyUnder(L, L.at.x, L.at.z, ROAD ? L.at.y + 4 : 1e9 /* flat ground beside a banked bend is no abyss */); if (!b || b.far > (L.met || SOAR ? AWAY : 240)) return this.lost(c, L, F.q); } // no road left that it could still reach
    this.flyAlong(c, dt, L, F, hit);
  },
  flyAlong(c, dt, L, F, hit) { // where the race thinks you are, and how the car is drawn
    const near = F.q ? F.q.s : c.s; c.s += clamp(near - c.s, 0, 420 * dt); c.d = 0; c.h = Math.max(F.on ? 1 : 12, L.at.y - TRK.pos(c.s, 0, 0, this.flyV1).y); /* beside the road nothing on the road can reach it */ c.v = L.v; const ny = hit ? 0 : clamp(L.vy / L.v, -1, .6), A = L.a + (L.veer = damp(L.veer || 0, 0, 7, dt)), nx = Math.cos(A), nz = -Math.sin(A); L.look = damp(L.look, ny, 6, dt); L.dir.set(nx, L.look, nz).normalize();
    if (!L.down && !L.line && (L.nextT = (L.nextT || 0) - dt) < 0) { L.nextT = .15; const p = L.land = this.foresee(L); if (p?.on && p.s > L.s0 + 260 && Math.abs(p.s - (L.room || 0)) > 60) { L.room = p.s; this.makeRoom(c, p.s, p.t); } }
  },
  view(dt) { // over the edge: the camera stays behind and watches you go down
    flyBase.view.call(this, dt); const L = this.P.lift; if (L?.sim && !this.P.out) { const C = this.camera, up = TRK.ground(C.position.x, C.position.z) + 1.4 - C.position.y; L.rise = Math.max(up, damp(L.rise || 0, Math.max(0, up), 5, dt), 0); if (L.rise > .01) { const far = Math.max(4, C.position.distanceTo(L.at)); C.position.y += L.rise; C.rotateX(-Math.atan(L.rise / far)); } } // never inside the mountain
    if (!ROAD) { // the two ovals: from the camera on the road to the one in the air, and back again, without a jump
      const P = this.P, C = this.camera, g = P.G.position, W = P.camWas = P.camWas || { p: new THREE.Vector3(0, 1e9, 0), q: new THREE.Quaternion() }; if (L?.sim && !P.out) { if (L.camT == null) { L.camT = W.p.length() < 40 ? 0 : 9; L.camP = W.p.clone(); L.camQ = W.q.clone(); } if (L.camT < .9) { L.camT += dt; const e = smooth(0, .9, L.camT), a = C.position.clone().sub(g), q = C.quaternion.clone(); C.position.lerpVectors(L.camP, a, e).add(g); C.quaternion.slerpQuaternions(L.camQ, q, e); } }
      W.p.copy(C.position).sub(g); W.q.copy(C.quaternion); if (L?.sim && P.eye) { P.eye.p.copy(W.p); P.eye.q.copy(W.q); }
    }
    if (!L?.eye || this.P.out) return; const C = this.camera; L.eye.y = Math.max(L.eye.y, TRK.ground(L.eye.x, L.eye.z) + 3); C.position.copy(L.eye); C.up.set(0, 1, 0); C.lookAt(L.at);
  },
  backFree(c, L, dt, inp) { // S held on open ground or a roof: once you stand still the car backs up, as it does on the road
    if (!inp?.hold || !c.rev || L.v > .5) { L.back = 0; return false; } const v = L.back = Math.min(16, (L.back || 0) + 16 * dt), a = L.a + c.steer * Math.min(1, v / 4) * .93 * dt, x = L.at.x - Math.cos(a) * v * dt, z = L.at.z + Math.sin(a) * v * dt, tail = c.len / 2, F = this.flyFloor(L, x, z, L.at.y), T = this.flyFloor(L, x - Math.cos(a) * tail, z + Math.sin(a) * tail, L.at.y);
    if (F.wall || T.wall || Math.abs(F.f - L.at.y) > v * dt * .9 + .3 || Math.abs(T.f - F.f) > tail * .9 || HILL && !((this.flyUnder(L, x, z, L.at.y + 4)?.far ?? 99) < 30) || TRACK === 'oval' && !F.on && !this.icy() && !FLOATS[c.id] && LAKE.inside(x, z)) L.back = 0; /* something solid, a drop, the lake or too far from the road */ else { L.a = a; L.at.set(x, F.f, z); } L.v = L.vy = 0; L.line = null; this.flyAlong(c, dt, L, F, true); c.v = -L.back; return true;
  },
  ownWay(c, dt, inp, L, F, hit) { // on a roof, or on open ground beside the road: you drive. With your hands off on the ground, the car heads back to the road
    const st = inp?.steer || 0, brk = inp?.hold ? this.bite(c) : 0, q = F.q, w = clamp(80 / Math.max(L.v, 15), .8, 2.6), low = q ? L.at.y - TRK.pos(q.s, 0, 0, this.flyV1).y : 0; if (!brk) L.out = (L.out || 0) + dt * (Math.abs(st) > .2 ? .35 : 1); /* as long as you steer yourself you get far more time */ if (hit && !F.roof && TRACK === 'highway' && low < -9) return this.lost(c, L, q); // down in the river bed
    if (F.roof) { const p = q && this.padAt(q.s, q.d), rel = q ? turnBy(TRK.head(q.s) - L.a) : 9; if (hit && p && !p.over && Math.abs(rel) < .5) return this.toPad(c, L, q, p, rel); L.a -= c.steer * w * dt; L.v = Math.max(L.v - ((inp?.thr > 0 || inp?.nitro ? 1.5 : 7) + brk) * dt, Math.min(L.v, brk ? 0 : 14)); if (!brk && L.v < 14) L.v += 12 * dt; if (hit && L.v > 12 && (L.roofM = (L.roofM || 0) + L.v * dt) > 45) { L.roofM = 0; this.award('stunt', 'Roof run', 300, false); } if (hit) this.dust(c, L, Math.random() < .3 ? 1 : 0); }
    else { if (hit) L.dirty = 1; L.seek = (L.seek || 0) - dt; if (L.seek < 0 || !L.go) { L.seek = .1; L.go = this.openWay(L); } L.to = q; if (!q || q.far > AWAY || L.out > 16) return this.lost(c, L, q); const V = L.go || TRK.pos(q.s + 20, 0, 0, this.flyV2 = this.flyV2 || new THREE.Vector3()), e = turnBy(Math.atan2(-(V.z - L.at.z), V.x - L.at.x) - L.a); const own = Math.abs(st) > .2, turn = own ? -c.steer * w * dt : clamp(e, -w * dt, w * dt); if (!(L.rockT > (own ? .4 : 0) && turn * L.rockS < 0) && !this.intoWall(L, turn, dt)) L.a += turn; /* not back into the rock or the wall it is passing */ const v = brk ? 0 : 50 * (Math.abs(st) > .2 ? 1 : 1 - .72 * smooth(.35, 1.3, Math.abs(e))); /* it slows down for a sharp turn */ L.v = L.v > v ? Math.max(v, L.v - (3 + brk + L.v * .07 + (50 - v) * .9) * dt) : L.v + 14 * dt; if (hit) { this.dust(c, L, Math.random() < .5 ? 1 : 0); if (L.v > 15) this.shake = Math.max(this.shake, .1); } }
    this.flyAlong(c, dt, L, F, hit);
  },
  openWay(L) { // the quickest way back to the race from here, round the buildings: worked out once, when you touch the ground
    const n = 101, H = n >> 1, at = (x, z) => { const C = F.C, i = Math.round((x - F.x) / C) + H, j = Math.round((z - F.z) / C) + H; return i < 0 || j < 0 || i >= n || j >= n ? -1 : i * n + j; }; let F = L.field;
    if (!F || Math.hypot(F.x - L.at.x, F.z - L.at.z) > 210) {
      F = L.field = { C: L.farWay ? 13 : clamp(Math.ceil(((this.flyUnder(L, L.at.x, L.at.z)?.far || 0) + 60) / 50), 6, 15) /* metres per square: far from the road the map has to reach further */, x: L.at.x, z: L.at.z, to: new Int32Array(n * n).fill(-1), on: new Float32Array(n * n).fill(-1) }; const C = F.C, T = new Float32Array(n * n).fill(1e9), shut = new Uint8Array(n * n), Q = [], put = (k, t) => { T[k] = t; (Q[t * 8 | 0] = Q[t * 8 | 0] || []).push(k); };
      for (const o of TRK.solids) { if (o.top < L.at.y + 1.5 || Math.abs(o.x - F.x) > C * 57 || Math.abs(o.z - F.z) > C * 57) continue; const w = o.w + 3.2, l = o.l + 3.2, m = Math.hypot(w, l); for (let x = o.x - m; x <= o.x + m; x += C) for (let z = o.z - m; z <= o.z + m; z += C) { const k = at(x, z); if (k < 0) continue; const X = ((k / n | 0) - H) * C + F.x - o.x, Z = (k % n - H) * C + F.z - o.z; if (Math.abs(X * o.c - Z * o.s) < w && Math.abs(X * o.s + Z * o.c) < l) shut[k] = 1; } }
      const end = L.R[L.R.length - 1][3]; for (const r of L.R) { const k = at(r[0], r[1]), t = (end - r[3]) / 62; if (k < 0 || r[3] < L.s0 || (SOAR && r[3] > L.s0 + 750) || T[k] <= t || (!ROAD && r[3] > L.s0 + ((L.run || 0) + Math.hypot(r[0] - F.x, r[1] - F.z)) * 1.5 + 130) /* flyUnder does not count that piece yet when you get there */) continue; F.on[k] = r[3]; put(k, t); } // what is left of the road from there, in seconds
      for (let b = 0; b < Q.length; b++) for (let i = 0; Q[b] && i < Q[b].length; i++) { const k = Q[b][i]; if ((T[k] * 8 | 0) !== b) continue; const x = k / n | 0, z = k % n; for (let a = -1; a < 2; a++) for (let e = -1; e < 2; e++) { const u = x + a, v = z + e, m = u * n + v; if ((!a && !e) || u < 0 || v < 0 || u >= n || v >= n || shut[m]) continue; const t = T[k] + Math.hypot(a, e) * C / 44; if (t < T[m] - 1e-4) { F.to[m] = k; F.on[m] = -1; put(m, t); } } }
    }
    const C = F.C; let k = at(L.at.x, L.at.z); if (k < 0) return null; if (F.to[k] < 0 && F.on[k] < 0) { let b = 1e9; const x = k / n | 0, z = k % n; for (let a = -3; a < 4; a++) for (let e = -3; e < 4; e++) { const m = (x + a) * n + z + e, d = a * a + e * e; if (F.to[m] >= 0 && d < b) { b = d; k = m; } } } if (F.to[k] < 0 && F.on[k] < 0) { if (F.C > 12) return null; L.farWay = 1; L.field = null; return this.openWay(L); } /* the way round is longer than this map: once more on a bigger one. No way there either: straight for the road */ for (let i = 0; i < 4 && F.to[k] >= 0; i++) k = F.to[k]; return { x: ((k / n | 0) - H) * C + F.x, z: (k % n - H) * C + F.z };
  },
  alongWall(c, L, b, x, z) { // into the side of a building: it scrapes along the wall. Head on costs most of its speed
    const X = x - b.x, Z = z - b.z, pw = X * b.c - Z * b.s, pl = X * b.s + Z * b.c, face = Math.abs(pw) - b.w > Math.abs(pl) - b.l, tx = face ? b.s : b.c, tz = face ? b.c : -b.s, dx = Math.cos(L.a), dz = -Math.sin(L.a); let k = dx * tx + dz * tz; const to = L.go || null, q = Math.abs(k) > .25 || !to ? Math.sign(k) || 1 : Math.sign((to.x - x) * tx + (to.z - z) * tz) || 1, into = 1 - Math.abs(k), n = Math.sign(face ? pw : pl) || 1, nx = (face ? b.c : b.s) * n, nz = (face ? -b.s : b.c) * n;
    const gap = Math.max(0, (face ? b.w - Math.abs(pw) : b.l - Math.abs(pl)) + 1.05), d = Math.min(gap, .6); const go = L.v * Math.max(.3, Math.abs(k)) / 60; L.at.x = x + nx * d + tx * q * go; L.at.z = z + nz * d + tz * q * go; const was = L.a; L.a = Math.atan2(-tz * q, tx * q); L.veer = turnBy((L.veer || 0) + was - L.a); /* the nose comes round, it does not flip */ L.wallAt = L.t; L.wallS = -(nx * Math.sin(L.a) + nz * Math.cos(L.a)) > 0 ? 1 : -1; if (into > .05 && !(L.bumpT > this.time)) { L.bumpT = this.time + .5; this.shake = .3 + into * .6; Snd.play('crash', .3 + into * .5); this.fx.sparks(L.at, c.vel, 12 + 20 * into, 8); c.hp = Math.max(c.hpMax * .15, c.hp - into * Math.min(L.v, 80) * .2); L.v = Math.max(16, L.v * (1 - into * .6)); } if (L.vy > 4) L.vy = 4;
  },
  intoWall(L, turn, dt) { // scraping along a building: would this turn put the nose back into it?
    if (!(L.t - L.wallAt < .5) || turn * L.wallS >= 0) return false; const a = L.a + turn, m = Math.max(L.v * dt * 4, 1.5); if (!this.flyFloor(L, L.at.x + Math.cos(a) * m, L.at.z - Math.sin(a) * m, L.at.y).wall) return false; L.wallAt = L.t; return true;
  },
  overKerb(L, q) { // back over the low wall or fence along the road, with a hop
    if (!q || L.v < 9 || TRACK === 'oval' && q.d < 0) return; /* there it is all grass */ const edge = TRK.W / 2 + .4, x = Math.abs(q.d) - edge, in_ = Math.sin(turnBy(TRK.head(q.s) - L.a)) * -Math.sign(q.d) * L.v; if (in_ < 1.5 || x < .3 || x > in_ * .34 + 1) return; L.hop = 1; L.down = 0; L.met = 1; L.g = 24; L.vy = (TRACK === 'oval' || TRACK === 'eight' && Math.abs(TRK.k(q.s)) > .001) && wallSide(q.s) === Math.sign(q.d) ? 18.5 : 8.6; /* there is a high fence round the outside of its bends */ L.a0 = L.a; L.v0 = Math.max(L.v, 30); this.shake = Math.max(this.shake, .3); Snd.play('crash', .3);
  },
  toPad(c, L, q, p, rel) { // the roofs of the shops along the street: you drive there as you always do
    const flips = L.flips, rolls = L.rolls; c.lift = null; c.fl = c.tr = 0; c.s = q.s; c.d = TRACK === 'eight' ? slopeD(q.s, q.d) : q.d; this.tune(c); c.v = L.v; c.psi = clamp(rel, -.45, .45); c.steer = 0; c.air = 1; c.airT = .3; c.from = null; c.onr = null; c.h = Math.max(p.hgt + .15, L.at.y - this.gnd(q.s, q.d)); c.vh = -2; c.noCut = 1; c.hands = 1; c.inv = Math.max(c.inv, 1); if (L.bad) { UI.msg('Bad landing!'); c.v *= .78; this.hurt(c, 24, null, 1); } else { if (rolls) this.award('stunt', Math.abs(rolls) > 1 ? `${Math.abs(rolls)} barrel rolls` : 'Barrel roll', 800 * trick(Math.abs(rolls))); this.flipped(Math.abs(flips), Math.abs(rolls)); this.spun(rolls); }
    this.leapDone(c, L, q.s);
  },
  leapDone(c, L, s) { // the big jump itself, once you are past it. True if it counted
    const J = L.jump?.leap; if (!J || (SOAR ? SOAR.past ? !L.astray || L.dirty || s % TRK.LEN < SOAR.past : (L.touch ?? s) < J.s - 45 : s < J.s - 330)) return false; /* in the city and over the barn: without touching the ground in between */ const n = this.leaps = (this.leaps || 0) + 1, again = this.leapt.has(J), known = Save.leapt = Save.leapt || {}, id = TRACK + J.name; this.leapt.add(J); if (TRACK === 'city' ? n >= 3 : this.leapt.size > 1) { const f = { highway: 'water', pass: 'blimp', city: 'roof' }[TRACK]; if (f) this.feat(f); } this.award('stunt', J.name, J.pay * (again ? .25 : known[id] ? .4 : 1)); known[id] = 1; if (n === 1) this.giveSpecial(); if (J.id) { if (FEATS.some(f => f.id === J.id)) this.feat(J.id); else this.secret(J.id, 1); } return true;
  },
  alongRock(c, L, F, x, z, up, dt) { // rock too steep to run up, or a building: the car glides along it, to the side it was already going, and keeps to that side until it is past
    const go = L.v * dt, free = a => { const X = x + Math.cos(a) * go, Z = z - Math.sin(a) * go, G = this.flyFloor(L, X, Z, L.at.y); if (G.wall || G.f - L.at.y > up) return null; const N = this.flyFloor(L, X + Math.cos(a) * .8, Z - Math.sin(a) * .8, L.at.y); return N.wall || N.f - L.at.y > up + 2 ? null : [X, Z, G]; };
    if (L.hop && L.vy > 0 && !F.wall) { L.at.x = x; L.at.z = z; return this.flyFloor(L, x, z, L.at.y); } // on the way up over the rim
    const look = q => { for (let k = 1; k <= 12; k++) { const r = free(L.a + q * k * .26); if (r) return { r, k, q }; } return null; }; const fwd = L.a + this.homeTurn(c, L), cost = o => { const a = L.a + o.q * o.k * .26; return o.k * .26 + Math.abs(turnBy(a - fwd)) * .4 + (L.t - (L.rockAt ?? -9) < 3 ? Math.abs(turnBy(a - L.rockA)) * 1.2 : 0); }, l = look(1), r = look(-1), b = !l ? r : !r ? l : cost(l) < cost(r) ? l : r;
    if (!b) { L.at.x = x; L.at.z = z; L.at.y += up; return this.flyFloor(L, x, z, L.at.y); } // in a hole: up and out
    const into = Math.sin(Math.min(b.k * .26, 1.57)); if (!(L.rockT > 0)) { this.shake = Math.max(this.shake, .2 + into * .6); Snd.play('crash', .3 + into * .4); this.fx.sparks(L.at, c.vel, 8 + 12 * into, 8); L.v = Math.max(Math.min(L.v, 20), L.v * (1 - into * .7)); }
    L.rockT = .7; L.rockS = b.q; L.rockAt = L.t; L.rockA = L.a + b.q * b.k * .26; L.v = Math.max(Math.min(L.v, 20), L.v * (1 - into * 3 * dt)); L.a += b.q * Math.min(b.k * .26, 6 * dt); L.at.x = b.r[0]; L.at.z = b.r[1]; return b.r[2];
  },
  overRim(L, q) { // the rock along the edge of the road has a gully behind it: the car bounces over it and drops on to the road
    const V = TRK.pos(q.s + 8, 0, 0, this.flyV2 = this.flyV2 || new THREE.Vector3()), a = Math.atan2(-(V.z - L.at.z), V.x - L.at.x); let top = q.y; for (let i = 1; i < 9; i++) top = Math.max(top, TRK.ground(L.at.x + Math.cos(a) * i * 2, L.at.z - Math.sin(a) * i * 2)); const h = top - L.at.y; if (h < 1.5 || h > 13) return;
    L.hops = L.t - (L.hopAt ?? -9) > 2 ? 1 : L.hops + 1; L.hopAt = L.t; L.hop = 1; L.down = 0; L.met = 1; L.g = 24; L.vy = Math.sqrt(48 * (h + 1.2)); L.veer = turnBy((L.veer || 0) + L.a - a); /* you see it come round, not flip */ L.a = L.a0 = a; L.v = L.v0 = Math.max(L.v, 18); L.to = null; this.shake = .6; Snd.play('crash', .5);
  },
  roadBelow(L) { // the road it slides to: the one beside it, or else one well below. Never up the mountain
    const a = this.flyUnder(L, L.at.x, L.at.z, ROAD ? L.at.y + 4 : 1e9); if (!a || a.far < 30 || a.y < L.at.y - a.far * .15) return a; return this.flyUnder(L, L.at.x, L.at.z, L.at.y - 12) || a;
  },
  homeTurn(c, L) { // how far it has to come round to run on to the road below and along it
    const t = L.to || this.roadBelow(L); if (!t) return 0; const V = this.flyV2 = this.flyV2 || new THREE.Vector3(), on = Math.abs(t.d) < TRK.W / 2; if (on) return turnBy(TRK.head(t.s) + clamp(t.d * .03, -.25, .25) - L.a); TRK.pos(t.s + clamp(t.far * .5, 6, 40), 0, 0, V); return turnBy(Math.atan2(-(V.z - L.at.z), V.x - L.at.x) - L.a);
  },
  dust(c, L, n) { const T = this.T; for (let i = 0; i < n; i++) this.fx.smoke(L.at, { x: c.vel.x * .4 + (Math.random() - .5) * 9, y: 1, z: c.vel.z * .4 + (Math.random() - .5) * 9 }, 1.2, T.snow ? .8 : .5, .35); },
  lost(c, L, q) { // flown past the last road there is: over the edge, and back to the road between the bends. A bad aim is no way to skip them
    const go = new THREE.Vector3(Math.cos(L.a) * L.v * .6, 0, -Math.sin(L.a) * L.v * .6); c.s = Math.max(L.s0, q?.s ?? c.s); c.h = 3; c.fl = 0; c.lift = { eye: L.at.clone().addScaledVector(L.dir, -12).add(new THREE.Vector3(0, 7, 0)), backTo: L.jump ? L.jump.leap.lose.s + (TRK.long ? 0 : Math.floor(L.s0 / TRK.LEN) * TRK.LEN) : L.s0, fall: Math.sign(q?.d || 1), own: ROAD ? 0 : 1, at: L.at, go, vy: 4, tr: L.tr, dir: go.clone().normalize() }; this.chainT = 0; UI.msg(SOAR ? TRACK === 'highway' && L.at.y < (q ? q.y : 0) - 9 ? 'Into the river bed!' : L.out > 4 ? 'Back to the race!' : 'Bad landing!' : 'Over the edge!', 1); Snd.noise(900, 120, 1.6, .7);
  },
  settleDown(c, L, q, rel) { // wheels on the road, and off you go
    const lim = TRK.W / 2 - c.wid / 2 + .42, gain = q.s - L.s0 - Math.hypot(L.at.x - L.R[25][0], L.at.z - L.R[25][1]); c.lift = null; c.fl = 0; c.tr = 0; c.h = c.vh = 0; c.air = 0; c.s = q.s; c.d = clamp(slopeD(q.s, q.d), -lim, lim); this.slideOver(c, slopeD(q.s, q.d) - c.d); c.psi = clamp(rel, -.45, .45); c.noCut = 1; c.inv = Math.max(c.inv, 1); c.v = ROAD ? Math.min(L.v, Math.max(30, this.cornerV(c, 14))) : L.v;
    if (L.bad) { UI.msg('Bad landing!'); c.v *= .78; this.hurt(c, 24, null, 1); return; }
    if (this.leapDone(c, L, q.s)); else if (L.astray !== 0 && gain > 150) this.award('stunt', 'Cut the corner', Math.min(2000, Math.round(gain * 5 / 50) * 50));
    if (L.rolls) this.award('stunt', Math.abs(L.rolls) > 1 ? `${Math.abs(L.rolls)} barrel rolls` : 'Barrel roll', 800 * trick(Math.abs(L.rolls))); this.flipped(Math.abs(L.flips), Math.abs(L.rolls)); this.spun(L.rolls); if (c.charged > 0) this.discharge(c);
  },
});
