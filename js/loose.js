// Loose things beside the jumps: stones, lumps of snow, cones, tyres, hay bales, slabs of road. A car that hits one knocks it away; it rolls
// on and stays where it ends up until the next race. It never slows the car down. Built in ramps.js (loose), all those of one jump in one mesh.
// h = height of its middle above the road. Everything moves along the road (s), across it (d) and up (h).
const looseBase = {}; for (const k of ['step', 'raceReady']) looseBase[k] = Game[k];
const _lq = new THREE.Quaternion(), _la = new THREE.Vector3(), _lv = new THREE.Vector3(), _lp = new THREE.Vector3();

Object.assign(Game, {
  addLoose(geo, list) {
    const p = geo.attributes.position, n = geo.attributes.normal; p.setUsage(THREE.DynamicDrawUsage); n.setUsage(THREE.DynamicDrawUsage); geo.computeBoundingSphere(); geo.boundingSphere.radius += 90; // they roll a long way
    for (const q of list) { q.p0 = p.array.slice(q.i * 3, (q.i + q.n) * 3); q.n0 = n.array.slice(q.i * 3, (q.i + q.n) * 3); q.geo = geo; q.s0 = q.s; q.d0 = q.d; q.h0 = q.h; q.q = new THREE.Quaternion(); q.v = [0, 0, 0]; (this.looseL = this.looseL || []).push(q); }
  },
  raceReady(old) { // everything back in its place
    looseBase.raceReady.call(this, old); for (const q of this.looseL || []) if (q.hit) { q.hit = q.on = 0; q.s = q.s0; q.d = q.d0; q.h = q.h0; q.v = [0, 0, 0]; q.q.identity(); this.drawLoose(q); }
  },
  step(dt) { looseBase.step.call(this, dt); if (this.looseL) this.moveLoose(dt); },
  drawLoose(q) {
    const P = q.geo.attributes.position, N = q.geo.attributes.normal, [x, y, z] = q.c, at = q.hit ? TRK.pos(q.s, q.d, q.h, _lp) : _lp.set(x, y, z);
    for (let k = 0; k < q.n; k++) { const i = k * 3; _lv.set(q.p0[i] - x, q.p0[i + 1] - y, q.p0[i + 2] - z).applyQuaternion(q.q).add(at); P.setXYZ(q.i + k, _lv.x, _lv.y, _lv.z); _lv.set(q.n0[i], q.n0[i + 1], q.n0[i + 2]).applyQuaternion(q.q); N.setXYZ(q.i + k, _lv.x, _lv.y, _lv.z); } P.needsUpdate = N.needsUpdate = true;
  },
  knock(q, c) { // does this car touch it? Then away it goes, ahead of the car or off to the side
    if (c.way || c.lift || c.ride || c.space || c.heli || c.roof || c.homing || c.sunk || c.out || c.h > q.h + q.a * .7 || q.h - q.a * .5 > c.h + (c.top || 1.2) * (c.big || 1)) return; const g = lapGap(q.s, c.s), z = c.big || 1, len = c.len / 2 + q.a * .8, wid = c.wid / 2 * z + q.a * .8; if (Math.abs(g) > len + 3) return;
    const a = (c.psi || 0) + (c.slide || 0) + (c.nose || 0), C = Math.cos(a), S = Math.sin(a), x = q.d - c.d - (c.sk || 0), f = g * C + x * S, e = x * C - g * S; if (Math.abs(f) > len || Math.abs(e) > wid) return;
    if (q.arch) this.archHits(q, c); const v = Math.abs(c.v), front = f > 0 && len - f < wid - Math.abs(e) + v / 30, side = Math.sign(e) || 1, first = !q.on || this.time - (q.t || -9) > .4; q.on = q.hit = 1; q.t = this.time;
    if (front) { // a slow car shoves it aside, a fast one flips it over its roof or off to the free side, away from the jump
      q.s += len - f; const out = Math.sign(q.d - q.r.d) || side; if (first) { const over = v > 22 && Math.random() < .55; q.v[0] = v * (over ? .72 + Math.random() * .12 : 1.05 + Math.random() * .1) + 1; q.v[1] = c.v * Math.sin(c.psi || 0) + (over ? side * Math.random() * 2 : out * (2 + Math.min(8, v * .12) * (.6 + Math.random() * .6))); q.v[2] = over ? 6 + Math.random() * 2.5 : Math.min(3.5, .3 + v * .06); } else { q.v[0] = Math.max(q.v[0], v * 1.02 + .3); q.v[1] = out * Math.max(q.v[1] * out, 4 + v * .08); /* not pushed along for ever */ if (v > 12) q.v[2] = Math.max(q.v[2], 3); } }
    else { q.d += side * (wid - Math.abs(e)); q.v[0] = Math.max(q.v[0], v * .6); q.v[1] = side * (1.5 + v * .05); if (first) q.v[2] = Math.max(q.v[2], Math.min(3, v * .04)); }
    if (first) { q.w = 3 + Math.random() * 3; if (v > 4) { TRK.pos(q.s, q.d, q.h, _lp); for (let i = 0; i < 3; i++) this.fx.smoke(_lp, { x: c.vel.x * .3, y: .5, z: c.vel.z * .3 }, .5, .6, .3, .6); if (c.me) { Snd.play('knock', Math.min(1, .3 + v / 70)); this.jolt(c, Math.min(.12, v * .002)); } } }
  },
  moveLoose(dt) {
    const hw = TRK.W / 2; for (const q of this.looseL) {
      if (!this.players.some(p => Math.abs(lapGap(q.s, p.s)) < 260)) { if (q.on) { q.on = 0; } continue; } for (const c of this.cars) this.knock(q, c); if (!q.on) continue;
      const v = q.v, r = q.r, d0 = q.d; v[2] -= 16 * dt; q.s += v[0] * dt; q.d += v[1] * dt; q.h += v[2] * dt;
      const wall = hw - q.a * .7, x = lapGap(q.s, r.s), up = (d, m = 0) => x > 0 && x < r.len + (r.back || 0) && Math.abs(d - r.d) < r.w / 2 + m ? rampH(r, x, d) : 0; // the walls beside the road, and the jump itself
      if (Math.abs(d0) <= hw && Math.abs(q.d) > wall && (q.d > 0 || TRK.both || ROAD)) { q.d = Math.sign(q.d) * wall; v[1] *= -.4; }
      let y = up(q.d); if (y + q.rest - q.h > .5) { if (up(d0, .1) > 0) q.h = Math.min(y + q.rest, q.h + 9 * dt); else { q.d = d0; v[1] *= -.4; y = 0; } } // against its side
      const lie = y + q.rest, down = q.h <= lie + .02; if (q.h < lie) { q.h = y + q.rest - q.h > .5 ? q.h : lie; if (v[2] < 0) v[2] = v[2] < -1.5 ? -v[2] * .35 : 0; }
      if (down) { const k = Math.exp(-(q.tip ? 1.8 : 2.8) * dt); v[0] *= k; v[1] *= k; }
      const go = Math.hypot(v[0], v[1]); _la.set(Math.cos(TRK.head(q.s)) * v[0] + Math.sin(TRK.head(q.s)) * v[1], 0, -Math.sin(TRK.head(q.s)) * v[0] + Math.cos(TRK.head(q.s)) * v[1]); if (go > .01) { const t = _la.x; _la.x = _la.z; _la.z = -t; _la.normalize(); /* it rolls the way it goes */ _lq.setFromAxisAngle(_la, Math.min(14, down ? go / Math.max(.3, q.a) : q.w + go * .1) * dt); q.q.premultiply(_lq); }
      if (down && go < 4 && (q.rest < q.a * .49 || q.a > .46 || q.tip)) { _la.set(0, 1, 0).applyQuaternion(q.q); const to = q.tip ? _lv.set(_la.x, 0, _la.z) : _lv.set(0, _la.y < 0 ? -1 : 1, 0); if (to.lengthSq() < .01) to.set(1, 0, 0); _lq.setFromUnitVectors(_la, to.normalize()); q.q.premultiply(new THREE.Quaternion().slerp(_lq, Math.min(1, dt * 9))); } // flat things end up flat, a cone on its side
      if (down && go < .35 && v[2] === 0) { q.on = 0; v[0] = v[1] = 0; } this.drawLoose(q);
    }
  },
});
