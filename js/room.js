// The edges of the world, made softer. On the ground a grassy bank slows you and turns you round. In the air there are no walls
// above the height of the real ones: you can drift out over the side, and a breeze carries you back before you land. Loaded last.
const roomBase = {}; for (const k of ['bounds', 'terrain', 'liftStep', 'fly']) roomBase[k] = Game[k];
const EDGE = { oval: 9, eight: 4, highway: 8, city: 4, dirt: 8, pass: 1.5 }[TRACK]; // how far out over the side you can float, before trees, buildings or rock are in the way

// Every way off the main road: from a to b you can turn off, to the side q. f = where it runs, w = half its width, end = where it is over
const EXITS = (() => {
  const L = [], hw = TRK.W / 2;
  if (TRACK === 'oval') {
    L.push({ q: -1, a: TRK.LEN - PIT.end, b: TRK.LEN - PIT.half - 10, end: TRK.LEN - PIT.half, w: 6, f: s => PIT.c(s) }, { q: -1, a: DIRT.s0, b: 1740, end: DIRT.a - 60, w: 6, f: s => DIRT.d(s) });
    for (const [a, b] of PIT.doors) for (const [x, y] of [[a, b], [TRK.LEN - b, TRK.LEN - a]]) L.push({ q: -1, a: x - 70, b: y - 25, end: y, w: 5, on: c => c.d < -14, f: s => s < x + 4 ? PIT.wall + 4 : PIT.wall - 9 });
  } else if (ROAD) {
    for (const o of RD.twin ? [0, RD.twin] : [0]) { L.push({ q: 1, a: LANE.at[0] + o, get b() { return LANE.cut[0] + o - 8; }, end: LANE.at[3] + o - 30, w: LANE.w / 2, f: laneC }); for (const D of LANE.doors) L.push({ q: 1, a: D[0] + o + 6, b: D[1] + o - 32, end: LANE.at[3] + o - 30, w: LANE.w / 2, f: laneC }); }
    if (RD.spur) for (const [a, b] of RD.spurs) L.push({ q: 1, a, b: b - 130, end: b - 20, w: RD.spur.w / 2, f: s => Math.min(RD.spur.c, spurOut(clamp(s, a, b)) - 1.6) });
    for (const t of TRAILS) L.push({ q: t.q, a: t.a, b: t.barn ? t.barn - 90 : t.b - 200, end: t.b - 40, w: t.w, f: s => trailC(t, s) });
    for (const [a, b] of RD.gaps || []) L.push({ q: -1, a, b: b - 40, end: b, w: 4, on: c => c.d > -14.5, f: () => -21 }, { q: 1, a, b: b - 40, end: b, w: 4, on: c => c.d < -13.5, f: () => -7 });
  } return L;
})();

Object.assign(Game, {
  bounds(c) { // brushing the rail while you turn off is part of the fun, not a crash
    const was = c.inv; if (c.me && c.exit && !c.air) c.inv = Math.max(was, .01); this.edges(c); if (c.inv === .01) c.inv = was;
  },
  turnOff(c, dt) { // at 350 mph an exit is as easy to take as at 150: hold the key towards it and the car answers as sharply as it would when slower. Without the key, nothing happens
    const v = c.v, s = TRK.wrap(c.s), q = Math.abs(c.steer) > .35 ? Math.sign(c.steer) : 0; let E = c.exit; if (E && (v < 50 || s < E.a || s > E.end || q === -E.q)) E = c.exit = null;
    const out = Math.abs(c.d) > TRK.W / 2 + .3 || (TRACK === 'highway' && c.d < -14); c.turnT = q && q === c.turnQ && (out || c.psi * q > .02 || c.d * q > TRK.W / 2 - 4) ? (c.turnT || 0) + dt : 0; c.turnQ = q; // changing lanes, or following a bend, is not turning off
    if (!E && c.turnT > .15 && v > 60) E = c.exit = EXITS.find(e => e.q === q && s > e.a && s < e.b && (e.on ? e.on(c) : c.d * q > -TRK.W / 2 - 1) && (e.f(s) - c.d) * q > -e.w) || null; if (!E) return;
    const f = E.f(s), x = (f - c.d) * E.q, inside = x < E.w; if (!q && !(inside && out)) { c.exit = null; return; }
    const slope = Math.atan((E.f(s + 6) - E.f(s - 6)) / 12), lat = clamp((v - 55) * .55, 0, 45); if (q && x > 0) c.d += E.q * Math.min(x, lat * dt); // you are still on your way across
    c.psi = damp(c.psi, clamp(inside ? slope + (f - c.d) * .025 : E.q * Math.max(.06, Math.abs(slope)), -.45, .45), inside ? 9 : 5, dt);
  },
  wallTop(c, q) { // how high the barrier on this side really is, from the road
    if (TRACK === 'oval') return q > 0 ? 6.8 : 1.2; if (TRACK === 'eight') return Math.abs(TRK.k(c.s)) > .001 && wallSide(c.s) === q ? 6.6 : 1.3; return RD.fence === 6 ? 1.5 : 1.3;
  },
  edges(c) {
    if (!c.me || c.wreck || c.homing || c.tent || c.roof || c.skims || c.meteor || c.space || c.haul || c.ride || c.lift || c.heli || c.wall) return roomBase.bounds.call(this, c); const dt = 1 / 60;
    if (c.air) c.exit = null; else this.turnOff(c, dt);
    if (!c.air) { c.breeze = 0; if (ROAD && c.d > TRK.W / 2 - 1 && c.v > 12 && (inSpur(TRK.wrap(c.s)) || inPitZone(c.s))) { const [a, b] = this.limits(c, TRK.W / 2 - c.wid / 2 + .42), o = b - c.d < 3.6 ? 1 : c.d - a < 3.6 && a > 0 ? -1 : 0; if (o && c.psi * o > .04) c.psi = damp(c.psi, .04 * o, 10, dt); } /* walls beside the side roads straighten you out, like the ones along the main road */
      if (TRACK === 'oval' && foldS(c.s) >= PIT.half) { const L = BANK.lim(c.s), x = L + BANK.w - c.d; if (x > 0) this.upBank(c, x / BANK.w, L, dt); } return roomBase.bounds.call(this, c); }
    const lim = TRK.W / 2 - c.wid / 2 + .42, s = TRK.wrap(c.s), hm = foldS(s); let a = -lim, b = lim;
    if (ROAD) { const t = besideC(c); if (t?.barn && s > t.barn - 8 && s < t.barn + BARN.len + 2) return roomBase.bounds.call(this, c); if (RD.open && (openEdge(c.s, 1) || openEdge(c.s, -1) || c.over > 0)) return roomBase.bounds.call(this, c); [a, b] = this.limits(c, lim); }
    else if (TRACK === 'oval') { if (c.d > lim && hm < 560) return roomBase.bounds.call(this, c); a = hm < PIT.half ? -63.5 : BANK.lim(s); }
    const q = c.d > b ? 1 : c.d < a ? -1 : 0; if (!q) { c.breeze = Math.max(0, (c.breeze || 0) - dt * 2); if (hm < PIT.half && TRACK === 'oval') return roomBase.bounds.call(this, c); return; }
    const x = (c.d - (q > 0 ? b : a)) * q, top = this.wallTop(c, q), high = c.h - top; if (high < 0 && !c.breeze) return roomBase.bounds.call(this, c);
    // a breeze from the side: just strong enough to bring you home before you are down to the height of the wall
    const g = this.gravity(c), t = c.wing > 0 && !c.dive ? Math.max(.1, high / 2.5) : (c.vh + Math.sqrt(Math.max(0, c.vh * c.vh + 2 * g * Math.max(0, high)))) / g, need = high < 0 ? 22 : x / Math.max(.06, t - .25), over = Math.max(0, x / EDGE - .55);
    if (!c.breeze && x > 1) { c.breeze = .01; Snd.noise(500, 1100, 1.1, .16, 'bandpass'); } else if (x > .4) c.breeze = Math.min(1, Math.max(.01, c.breeze || 0) + dt * 1.6);
    const wind = clamp(Math.max(need, x * .7 + over * over * 60), 0, 26); c.d -= q * Math.min(x, wind * dt); if (c.psi * q > 0) c.psi = damp(c.psi, 0, 2.5 + over * 6, dt);
    if (c.breeze > .1 && Math.random() < c.breeze * .5) { const p = TRK.pos(c.s + 4 + Math.random() * 16, c.d + q * (2 + Math.random() * 5), 0, new THREE.Vector3()), o = TRK.pos(c.s, c.d - q * 10, 0, this.v[1]).sub(TRK.pos(c.s, c.d, 0, this.v[2])); p.y += c.h + (Math.random() - .3) * 4; const leaf = this.T.snow || TRACK === 'pass' ? [.9, .93, .97] : TRACK === 'dirt' ? [.5, .4, .24] : TRACK === 'city' ? [.62, .62, .6] : [.2, .27, .1]; this.fx.p(0, p, { x: c.vel.x * .55 + o.x * 1.3, y: 1 - Math.random() * 2, z: c.vel.z * .55 + o.z * 1.3 }, .8, .1, .07, leaf, .9); } // leaves, dust or snow on the wind
  },
  // ---- cutting a corner through the air: in a long flight, steer into the bend and the car leaves the road behind. Already pointed at a later piece of road? Then it simply flies there ----
  shortcut(c, q = 0, aim = null) { // is there a later piece of road that this flight can reach? The best one, or nothing
    const v = c.v, wing = c.wing > 0 ? 12 : 0, LIFT = Math.max(0, c.vh, c.upV || 0) + 12 + wing, steep = TRACK === 'city' ? [9, 12, 15] : [9], from = TRK.pos(c.s, c.d, c.h, new THREE.Vector3()), a0 = TRK.head(c.s) - c.psi, V = new THREE.Vector3(), end = Math.min((Math.floor(c.s / TRK.LAP) + 1) * TRK.LAP - 40, TRK.long ? TRK.LEN - 150 : 1e9); let best = null; // a finish line or a stage line is always crossed on the road
    for (let x = 100; x < 1500 && c.s + x < end; x += 10) {
      const s = c.s + x, w = TRK.wrap(s); TRK.pos(s, 0, 0, V); const D = Math.hypot(V.x - from.x, V.z - from.z), gain = x - D; if (gain < 45 || D < 70 || D > v * 6 || (best && gain <= best.gain)) continue;
      const T = D * 1.16 / v, up = G => (V.y - from.y) / T + G * T / 2; if (up(9) > LIFT || T < .9 || T > (wing ? 7 : 5.4)) continue; // too far for this jump
      const turn = q => Math.atan2(Math.sin(q), Math.cos(q)), chord = Math.atan2(-(V.z - from.z), V.x - from.x), side = turn(a0 - chord), in_ = turn(TRK.head(s) - chord); if (Math.abs(side) > 1 || (q && side * q < -.07) || (aim !== null && Math.abs(turn(aim - chord)) > .15) || Math.abs(in_) > 1.2) continue;
      if (inPitZone(w) || inPitZone(w + 60) || [0, 30, 60].some(q => Math.abs(TRK.k(s + q)) > 1 / 75) || RAMPS.some(r => { const g = lapGap(r.s, s); return g > -r.len - 30 && g < 70; })) continue;
      let p; if (steep.some(G => up(G) < LIFT + (G - 9) * 2 && this.clearWay(p = this.arc(from, a0, V.clone(), TRK.head(s), D, T, up(G), G)))) best = { gain, side, p: Object.assign(p, { s0: c.s, s1: s, d1: 0 }), D };
    } return best;
  },
  arc(a, ha, b, hb, D, T, up, G) { // leaves along the way you are flying, arrives along the road
    const k = D * .8, ax = Math.cos(ha) * k, az = -Math.sin(ha) * k, bx = Math.cos(hb) * k, bz = -Math.sin(hb) * k, y0 = a.y; return { D: D * 1.055, at(u, o = new THREE.Vector3()) { const u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = u3 - 2 * u2 + u, h2 = 3 * u2 - 2 * u3, h3 = u3 - u2, t = u * T; return o.set(a.x * h0 + ax * h1 + b.x * h2 + bx * h3, y0 + up * t - G * t * t / 2, a.z * h0 + az * h1 + b.z * h2 + bz * h3); } };
  },
  clearWay(p) { // nothing in the way: no hillside, no building
    const e = new THREE.Vector3(); for (let u = .04; u < .96; u += .03) { p.at(u, e); if (e.y - TRK.ground(e.x, e.z) < (u < .12 || u > .88 ? .4 : 2.5)) return false; for (const b of TRK.solids) { const x = e.x - b.x, z = e.z - b.z; if (Math.abs(x) > 60 || Math.abs(z) > 60 || e.y > b.top + 1.5) continue; if (Math.abs(x * b.c - z * b.s) < b.w + 2 && Math.abs(x * b.s + z * b.c) < b.l + 2) return false; } } return true;
  },
  terrain(c, dt) { if (ROAD && c.me && c.air && this.cutting(c, dt)) return; return roomBase.terrain.call(this, c, dt); },
  fly(c, dt, inp, ...r) { c.airS = inp.hold || inp.roll || inp.flip ? 1 : 0; c.airIn = c.airS ? 0 : inp.steer; return roomBase.fly.call(this, c, dt, inp, ...r); }, // what your hands ask for. S is for tricks, never for a shortcut
  cutting(c, dt) {
    c.upV = c.airT < .1 ? c.vh : Math.max(c.upV || 0, c.vh); // how hard the ramp threw you
    if (c.airT < .1) { c.aim0 = TRK.head(c.s) - c.psi; c.hands = c.noCut = 0; } else if (c.airS || Math.abs(c.airIn) > .3) c.hands = 1;
    if (c.airT < .2 || c.v < 45 || c.wreck || c.lift || c.homing || c.skims || c.meteor || c.mis > 0 || c.dive || c.d < -14 || c.noCut || this.state !== 'race' || (c.h < 1.5 && c.vh < 4)) { c.inT = 0; return false; }
    const q = Math.abs(c.airIn) > .45 && Math.abs(c.tr) < .5 ? Math.sign(c.airIn) : 0; c.inT = q && q === c.inQ ? (c.inT || 0) + dt : 0; c.inQ = q; c.lookT = (c.lookT || 0) - dt; const lined = !c.hands && c.airT < .5, steer = c.inT >= .22; if (c.lookT > 0 || (!steer && !lined && Save.told.cut > 2)) return false; c.lookT = .08; let B = steer ? this.shortcut(c, q) : lined ? this.shortcut(c, 0, c.aim0) : null; const go = !!B; if (!B && !steer && !(Save.told.cut > 2)) B = this.shortcut(c); if (!B) return false;
    if (!go) { if (!(c.cutTip > this.time)) { c.cutTip = this.time + 25; Save.told.cut = (Save.told.cut || 0) + 1; UI.msg('Steer into the bend to cut the corner'); } return false; }
    this.makeRoom(c, B.p.s1, B.D * 1.16 / c.v);
    c.lift = { r: { s: c.s, d: c.d, leap: { s: B.p.s1, name: 'Cut the corner', pay: Math.min(2000, Math.round(B.gain * 5 / 50) * 50) } }, p: B.p, miss: false, base: 0, k: 0, tr: c.tr, v: c.v, at: B.p.at(0), dir: new THREE.Vector3(), cut: 1, held: q, way: q }; c.air = 0; c.from = null; c.vh = 0; c.wing = 0; c.inT = 0; c.breeze = 0; c.drift = 0; c.over = 0; if (steer) Save.told.cut = 3; Snd.noise(300, 1500, 1.5, .45, 'bandpass'); return true;
  },
  backOut(c, dt, inp) { // changed your mind early on: let go, then steer back to the road you left, and the flight follows it again
    const L = c.lift, q = inp.hold || inp.roll || Math.abs(inp.steer) < .45 ? 0 : Math.sign(inp.steer); if (L.held && q !== L.held) L.held = 0; if (!q) L.back = 0; if (!q || L.held || L.k > .4) return false;
    const P = this.cutV = this.cutV || new THREE.Vector3(), n = s => { TRK.pos(s, 0, 0, P); return Math.hypot(P.x - L.at.x, P.z - L.at.z); }; let s = L.r.s, m = n(s); for (let x = 4; x < 260; x += 4) { const e = n(L.r.s + x); if (e < m) { m = e; s = L.r.s + x; } }
    const h = TRK.head(s); TRK.pos(s, 0, 0, P); const d = (L.at.x - P.x) * Math.sin(h) + (L.at.z - P.z) * Math.cos(h), to = Math.abs(d) > 2 ? -Math.sign(d) : -Math.sign(TRK.k(s + 40)) || q; if (Math.abs(d) > 22 || (Math.abs(d) > TRK.W / 2 - 2 && RD.open && [0, 40, 80, 120, 160].some(x => openEdge(s + x, Math.sign(d)))) /* not above a cliff */ || q !== (L.way ? -L.way : to)) { L.back = 0; return false; }
    L.back = (L.back || 0) + dt; if (L.back < .35) return false; const a = Math.atan2(-L.dir.z, L.dir.x) || 0, up = L.dir.y * L.v; c.lift = null; c.s = s; c.d = d; c.h = Math.max(.5, L.at.y - TRK.pos(s, d, 0, P).y); c.vh = Math.min(up, 8); c.psi = clamp(Math.atan2(Math.sin(h - a), Math.cos(h - a)), -.3, .3); c.air = 1; c.airT = Math.max(c.airT || 0, .3); c.from = null; c.noCut = 1; c.hands = 1; return true;
  },
  makeRoom(c, s, T) { // nobody comes down on top of a bus: the far-off traffic has moved on before you land
    for (const o of this.cars) { if (!o.civ || o.wreck) continue; const g = lapGap(o.s, s); if (g > (o.opp ? -40 : -60 - 22 * T) && g < 90 + (o.opp && !o.across ? 24 * T + 40 : 40) && !this.players.some(p => p !== c && Math.abs(lapGap(p.s, o.s)) < 260)) o.gone = 1; }
    this.trT = Math.max(this.trT || 0, T); for (const x of this.lights || []) { const g = lapGap(x.s, s); if (g > -30 && g < 150) x.t = Math.max(x.t, T + 2.5); }
  },
  liftStep(c, dt, inp) { // a shortcut is not one of the famous leaps
    if (!c.lift.cut) return roomBase.liftStep.call(this, c, dt, inp); if (inp && this.backOut(c, dt, inp)) return; const keep = [this.leapt, this.leaps, Save.leapt]; this.leapt = new Set(); this.leaps = 1; Save.leapt = {}; try { roomBase.liftStep.call(this, c, dt, inp); } finally { [this.leapt, this.leaps, Save.leapt] = keep; } if (!c.lift && !c.wreck) c.inv = Math.max(c.inv, 1.4);
  },
  upBank(c, x, L, dt) { // x = 0 at the foot of the bank, 1 at the top
    c.psi = damp(c.psi, Math.max(c.psi, .05 + x * .3), x * 9, dt); c.v = Math.max(Math.min(c.v, 9), c.v - (4 + x * 16) * clamp(-c.psi * 3, .1, 1) * dt); if (c.d < L) { c.d = damp(c.d, L, 12, dt); if (c.v > 0) c.psi = Math.max(c.psi, 0); }
    if (c.v > 9 && c.h < .3 && BANK.y(c.s, c.d) > .1 && Math.random() < c.v / 60) this.fx.p(0, c.wpos, { x: c.vel.x * .35 + (Math.random() - .5) * 5, y: 1.5 + Math.random() * 3, z: c.vel.z * .35 + (Math.random() - .5) * 5 }, .9, .3, 2, this.T.snow ? [.88, .92, .96] : [.24, .2, .12], .4, 6);
  },
});
