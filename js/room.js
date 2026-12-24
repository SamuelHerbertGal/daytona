// The edges of the world, made softer. On the ground a grassy bank slows you and turns you round. In the air there are no walls
// above the height of the real ones: you can drift out over the side, and a breeze carries you back before you land. Loaded last.
const roomBase = {}; for (const k of ['bounds', 'raceReady']) roomBase[k] = Game[k];
const EDGE = { oval: 9, eight: 4, highway: 8, city: 4, dirt: 8, pass: 1.5 }[TRACK]; // how far out over the side you can float, before trees, buildings or rock are in the way

Object.assign(Game, {
  wallTop(c, q) { // how high the barrier on this side really is, from the road
    if (TRACK === 'oval') return q > 0 ? 6.8 : 1.2; if (TRACK === 'eight') return Math.abs(TRK.k(c.s)) > .001 && wallSide(c.s) === q ? 6.6 : 1.3; return RD.fence === 6 ? 1.5 : 1.3;
  },
  bounds(c) {
    if (!c.me || c.wreck || c.homing || c.tent || c.roof || c.skims || c.meteor || c.space || c.haul || c.ride || c.lift || c.heli || c.wall) return roomBase.bounds.call(this, c); const dt = 1 / 60;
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
  upBank(c, x, L, dt) { // x = 0 at the foot of the bank, 1 at the top
    c.psi = damp(c.psi, Math.max(c.psi, .05 + x * .3), x * 9, dt); c.v = Math.max(Math.min(c.v, 9), c.v - (4 + x * 16) * clamp(-c.psi * 3, .1, 1) * dt); if (c.d < L) { c.d = damp(c.d, L, 12, dt); if (c.v > 0) c.psi = Math.max(c.psi, 0); }
    if (c.v > 9 && c.h < .3 && BANK.y(c.s, c.d) > .1 && Math.random() < c.v / 60) this.fx.p(0, c.wpos, { x: c.vel.x * .35 + (Math.random() - .5) * 5, y: 1.5 + Math.random() * 3, z: c.vel.z * .35 + (Math.random() - .5) * 5 }, .9, .3, 2, this.T.snow ? [.88, .92, .96] : [.24, .2, .12], .4, 6);
  },
});
