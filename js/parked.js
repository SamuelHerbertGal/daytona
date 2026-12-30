// The cars on the top deck of the car park beside the figure-8. They are somebody's: bump one and its alarm goes off, shoot one and it blows up and
// takes its neighbours along, shove one over the edge and it falls. They never cost you health or more than a trace of speed, and stay where they end up until the next race.
// Each has a place on the deck: u along it, x across it, y above it, yaw its angle, vu/vx/vy/w how it moves. One that falls off moves through the world instead (at, vel).
if (TRACK === 'eight') {
  const DECK = WAYS.find(w => w.id === 'deck'), lotBase = {}; for (const k of ['raceReady', 'step', 'propAhead', 'hitProp', 'blastProps', 'updShots', 'fire', 'useSpecial']) lotBase[k] = Game[k];
  const HL = 2.15, HB = .9, EDGE = 10.5, HORNS = [[520, 520], [660, 440], [440, 430], [780, 760]], _pm = new THREE.Matrix4(), _pq = new THREE.Quaternion(), _pp = new THREE.Vector3(), _p1 = new THREE.Vector3(1, 1, 1), _px = new THREE.Vector3(1, 0, 0), _py = new THREE.Vector3(0, 1, 0), _pf = new THREE.Quaternion(), _pc = new THREE.Color();
  const wideOf = q => { const c = Math.abs(Math.cos(q.yaw)), s = Math.abs(Math.sin(q.yaw)); return [c * HL + s * HB, s * HL + c * HB]; }; // how far it reaches along the deck and across it

  const slab = (L, w, y = 0, bev = .05) => { const s = new THREE.Shape(); L.forEach((p, i) => p.length > 2 ? s.absarc(...p) : i ? s.lineTo(...p) : s.moveTo(...p)); const g = new THREE.ExtrudeGeometry(s, { depth: w - bev * 2, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 2, curveSegments: 9 }); return g.translate(0, y, -(w - bev * 2) / 2); };
  const model = () => { // an ordinary family car, nose towards +x: the painted part and the rest
    const a = new Geo(), b = new Geo(), W = { color: 0xffffff, rough: .28, metal: .3 }, glass = { color: 0x0d1216, rough: .08, metal: .5 }, dark = { color: 0x16181a, rough: .8 }, arc = x => [x, .33, .41, 0, Math.PI, false];
    a.add(slab([[2.08, .3], [2.1, .62], [1.95, .78], [.95, .92], [-1.45, .95], [-2.02, .9], [-2.1, .7], [-2.06, .3], [-1.72, .3], ...[Math.PI, 2.5, 2, 1.571, 1.1, .6, 0].map(t => [-1.31 + .41 * Math.cos(t), .33 + .41 * Math.sin(t)]), [-.9, .26], [.9, .26], ...[Math.PI, 2.5, 2, 1.571, 1.1, .6, 0].map(t => [1.31 + .41 * Math.cos(t), .33 + .41 * Math.sin(t)]), [1.72, .3]], 1.74), W);
    a.add(slab([[1, .88], [.2, 1.38], [-.95, 1.4], [-1.62, .92]], 1.42, 0, .06), W);
    for (const s of [1, -1]) { a.box(.16, .1, .2, { at: [.62, .98, s * .88], ...W }); for (const L of [[[.74, .96], [.17, 1.31], [-.36, 1.32], [-.36, .96]], [[-.43, .96], [-.43, 1.32], [-.9, 1.32], [-1.36, .96]]]) b.add(slab(L, .02, 0, 0), { at: [0, 0, s * .708], ...glass }); }
    const pane = (x0, y0, x1, y1, w) => b.box(Math.hypot(x1 - x0, y1 - y0), .02, w, { at: [(x0 + x1) / 2, (y0 + y1) / 2, 0], rot: [0, 0, Math.atan2(y1 - y0, x1 - x0)], ...glass }); pane(1, .95, .28, 1.4, 1.26); pane(-1.62, .985, -1.03, 1.41, 1.24);
    b.box(3.9, .16, 1.5, { at: [0, .3, 0], ...dark }); for (const x of [2.1, -2.09]) { b.rbox(.1, .16, 1.6, .04, { at: [x, .42, 0], ...dark }); b.box(.03, .1, .42, { at: [x * 1.028, .47, 0], color: 0xdedcd0, rough: .5 }); }
    b.box(.04, .11, .8, { at: [2.1, .62, 0], ...dark }); for (const s of [1, -1]) { b.rbox(.1, .13, .38, .03, { at: [2.06, .64, s * .62], color: 0xe4ebee, rough: .1, glow: .12 }); b.rbox(.07, .13, .4, .03, { at: [-2.09, .72, s * .62], color: 0x9a1212, rough: .2, glow: .25 }); for (const x of [1.31, -1.31]) { b.cyl(.325, .325, .2, 20, { at: [x, .325, s * .76], rot: [1.571, 0, 0], color: 0x121315, rough: .85 }); b.cyl(.205, .205, .21, 14, { at: [x, .325, s * .765], rot: [1.571, 0, 0], color: 0x9aa0a5, metal: .7, rough: .35 }); b.cyl(.06, .06, .22, 8, { at: [x, .325, s * .767], rot: [1.571, 0, 0], color: 0x2a2c2f }); } }
    return [a.build(), b.build()];
  };

  Object.assign(Game, {
    lotReady() { // built once, set back in its place for every race
      if (!this.lotM) { const n = DECK.lot.length; this.lotM = model().map(g => { const m = new THREE.InstancedMesh(g, makeVMat(), n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.scene.add(m); return m; }); this.lot = DECK.lot.map((p, i) => ({ i, p })); }
      for (const q of this.lot) { Object.assign(q, { u: q.p.u, x: q.p.x, y: 0, yaw: q.i * 7 % 5 < 2 ? -1.571 : 1.571, vu: 0, vx: 0, vy: 0, w: 0, tr: 0, spin: 0, on: 0, alarm: 0, beep: 0, fuse: 0, dead: 0, burn: 0, gone: 0, at: null, vel: null, t: -9, by: null, need: 3 }); this.lotM[0].setColorAt(q.i, _pc.set(q.p.color)); this.lotM[1].setColorAt(q.i, _pc.set(0xffffff)); this.lotDraw(q); }
      for (const m of this.lotM) m.instanceColor.needsUpdate = true; this.lotRow = null; this.lotFx = 0;
    },
    lotAt(q, up = .7) { return q.at ? new THREE.Vector3().copy(q.at).setY(q.at.y + up) : DECK.pos(q.u, q.x, q.y + up, new THREE.Vector3()); },
    lotDraw(q) {
      if (q.gone) _pm.makeScale(0, 0, 0); else { _pq.setFromAxisAngle(_py, (q.at ? q.hd : DECK.head(q.u)) + q.yaw); if (q.tr) _pq.multiply(_pf.setFromAxisAngle(_px, q.tr)); const c = q.at ? _pp.copy(q.at) : DECK.pos(q.u, q.x, q.y, _pp); if (q.tr) { c.y += .7; c.sub(new THREE.Vector3(0, .7, 0).applyQuaternion(_pq)); } _pm.compose(c, _pq, _p1); } for (const m of this.lotM) { m.setMatrixAt(q.i, _pm); m.instanceMatrix.needsUpdate = true; }
    },
    lotWake(q, t = 5 + Math.random() * 3) { if (!q.dead && !q.gone && q.alarm < t) { if (!q.alarm) q.beep = Math.random() * .15; q.alarm = t; } }, // its alarm goes off
    lotNear(p, r, f) { for (const q of this.lot) if (!q.gone && this.lotAt(q, 0).setY(p.y).distanceTo(p) < r) f(q); },
    lotBoom(q, by) {
      q.fuse = 0; if (q.dead || q.gone) return; const p = this.lotAt(q), first = !this.lotRow || this.time - this.lotRow.t > 1.6, R = first ? this.lotRow = { n: 0, by, t: 0 } : this.lotRow, k = clamp(1.15 - p.distanceTo(this.P.wpos) / 160, .1, 1); R.n++; R.t = this.time; Object.assign(q, { dead: 1, alarm: 0, burn: 5, on: 1, by });
      this.lotM[0].setColorAt(q.i, _pc.set(0x17130f)); this.lotM[1].setColorAt(q.i, _pc.set(0x3a332c)); for (const m of this.lotM) m.instanceColor.needsUpdate = true; this.fx.boom(p, { x: 0, y: 0, z: 0 }, .6); if (this.time - (this.lotFx || -9) > .1) { this.lotFx = this.time; Snd.play('boom', k * .8); this.shake = Math.max(this.shake, k * .35); }
      if (!q.at) { q.vy = 6 + Math.random() * 2.5; q.w += (Math.random() - .5) * 3; q.vx += (Math.random() - .5) * 3; q.vu += (Math.random() - .5) * 3; q.spin = (Math.random() < .5 ? -1 : 1) * TAU / (q.vy / 8); } // up it goes, once round, and back on its wheels
      this.lotNear(p, 17, o => { if (o === q || o.dead) return; this.lotWake(o); if (!o.fuse && this.lotAt(o).distanceTo(p) < 10) { o.fuse = .1 + Math.random() * .08; o.by = by; } });
      if (by?.me) this.as(by, () => { if (first) this.award('smash', 'Parked car', 200); if (R.n === 5) this.award('stunt', 'Domino', 1500); });
    },
    lotShove(q, vu, vx, ru, rx, hard) { q.vu += vu; q.vx += vx; q.w = clamp(q.w + (rx * vu - ru * vx) * .22, -7, 7); q.on = 1; this.lotWake(q); if (hard > 26 && q.y < .05) q.vy = Math.min(3.6, hard * .045); }, // pushed at a point of its side: it moves and turns
    lotOn(c) { // where a car is on the deck, also while it still slides in from a flight
      if (c.way) return c.way.W === DECK && c.way.u > 140 ? c.way : null; const p = c.lift?.at; if (!p || Math.hypot(p.x - DECK.mid.x, p.z - DECK.mid.z) > DECK.mid.r + 20) return null; const f = DECK.find(p.x, p.z), h = p.y - DECK.get(DECK.Y, f.u); return f.u > 150 && f.u < DECK.n && Math.abs(f.x) < EDGE && h > -.5 && h < 1 ? f : null;
    },
    lotTouch(q, c, dt) { // a car drives into it
      const w = this.lotOn(c); if (!w || q.at || q.gone || q.y > 1.3 * (c.big || 1)) return; const du = q.u - w.u, dx = q.x - w.x; if (Math.abs(du) > 7 || Math.abs(dx) > 6) return; const [hu, hx] = wideOf(q), B = c.wid / 2 * (c.big || 1), ou = c.len / 2 * (c.big || 1) + hu - Math.abs(du), ox = B + hx - Math.abs(dx); if (ou <= 0 || ox <= 0) return;
      const first = this.time - q.t > .5, v = c.v, side = Math.sign(dx) || 1, head = Math.min(1, ox / (2 * B)), slide = v * Math.sin(c.psi || 0); q.t = this.time; q.on = 1;
      if (first) { // how squarely it is hit decides whether it is thrown ahead or spun out of the way
        const ru = -Math.sign(du) * Math.min(hu, Math.abs(du)), rx = clamp(-dx, -hx, hx); this.lotShove(q, v * lerp(.3, 1, head) - q.vu, side * (3 + Math.abs(v) * .07) + Math.max(0, slide * side) * side * .5 - q.vx * .5, ru, rx, Math.abs(v)); if (c.v > 10) c.v *= .985;
        if (Math.abs(v) > 3) { const p = DECK.pos(clamp(w.u + c.len / 2, q.u - hu, q.u + hu), w.x + side * B, .6, _pp); this.fx.sparks(p, c.vel, 14, 9); if (c.me) { Snd.play('crash', Math.min(1, .25 + Math.abs(v) / 90)); this.jolt(c, Math.min(.4, .08 + Math.abs(v) * .004)); } }
      } else if (ou < ox) { /* right in front of it: see lotPress */ } else { q.x += side * Math.min(ox, 20 * dt); q.vx = side * Math.max(q.vx * side, 3 + Math.abs(v) * .05); }
    },
    lotCrash(q, o) { // one pushed into another
      if (o === q || o.gone || o.at || q.at || Math.abs(q.y - o.y) > 1.2 || Math.abs(o.u - q.u) > 5 || Math.abs(o.x - q.x) > 5) return; const [a, b] = wideOf(q), [c, d] = wideOf(o), du = o.u - q.u, dx = o.x - q.x, ou = a + c - Math.abs(du) - .15, ox = b + d - Math.abs(dx) - .15; if (ou <= 0 || ox <= 0) return;
      const along = ou < ox, s = Math.sign(along ? du : dx) || 1, v = ((along ? q.vu - o.vu : q.vx - o.vx)) * s; if (along) { q.u -= s * ou * .5; o.u += s * ou * .5; } else { q.x -= s * ox * .5; o.x += s * ox * .5; } if (v < .5) { o.on = 1; return; }
      const J = v * .58 * s, ru = -Math.sign(du) * Math.min(c, Math.abs(du)) , rx = clamp(-dx, -d, d); this.lotShove(o, along ? J : 0, along ? 0 : J, ru, rx, v); if (along) q.vu -= J; else q.vx -= J; if (v > 4 && this.time - (this.lotKn || -9) > .06) { this.lotKn = this.time; Snd.play('knock', Math.min(.8, v / 25)); this.fx.sparks(this.lotAt(q, .5).lerp(this.lotAt(o, .5), .5), { x: 0, y: 0, z: 0 }, 6, 6); }
    },
    lotMove(q, dt) {
      if (q.at) { // off the edge: down to the ground
        q.vel.y -= 16 * dt; q.at.addScaledVector(q.vel, dt); q.yaw += q.w * dt; q.tr += q.spin * dt; const n = nearRoad(q.at, q.near), road = Math.abs(n.d) < TRK.W / 2 + 1.5, y = road ? TRK.pos(n.s, slopeD(n.s, n.d), 0, _pp).y : TRK.ground ? TRK.ground(q.at.x, q.at.z) : 0; if (q.at.y > y) return this.lotDraw(q);
        q.at.y = y; q.on = 0; q.tr = 0; this.lotBoom(q, q.by); if (road) q.gone = 1; /* nothing is left lying on the road */ this.lotDraw(q); return;
      }
      q.u += q.vu * dt; q.x += q.vx * dt; q.yaw += q.w * dt; if (q.y > 0 || q.vy > 0) { q.vy -= 16 * dt; q.y += q.vy * dt; q.tr += q.spin * dt; if (q.y <= 0) { q.y = 0; if (q.vy < -3) Snd.play('knock', .5); q.vy = q.vy < -4 ? -q.vy * .22 : 0; q.tr = q.spin = 0; } }
      const [, hx] = wideOf(q); if (q.x > EDGE - hx) { q.x = EDGE - hx; if (q.vx > 3) this.lotWake(q); q.vx *= -.3; q.w *= .7; } if (q.u < 152 && q.vu < 0) { q.u = 152; q.vu = 0; } // the wall along the right, the way up behind
      if (q.x < -EDGE - .5 || q.u > DECK.n + .3) { const h = DECK.head(q.u), C = Math.cos(h), S = Math.sin(h); q.at = DECK.pos(q.u, q.x, q.y, new THREE.Vector3()); q.vel = new THREE.Vector3(C * q.vu + S * q.vx, q.vy, -S * q.vu + C * q.vx); q.hd = h; q.near = DECK.get(DECK.S, Math.min(q.u, DECK.n)); q.spin = q.spin || (q.x < 0 ? -1.6 : 1.1); return this.lotDraw(q); }
      if (q.y <= 0) { const v = Math.hypot(q.vu, q.vx), k = v > .01 ? Math.max(0, 1 - (8 + v * .35) * dt / v) : 0; q.vu *= k; q.vx *= k; q.w *= Math.exp(-(1.4 + 5 / (1 + v)) * dt); if (v > 9 && Math.random() < .3) this.fx.smoke(this.lotAt(q, .2), { x: 0, y: .6, z: 0 }, .7, .5, .25, .5); if (v < .15 && Math.abs(q.w) < .1) { q.on = 0; q.vu = q.vx = q.w = 0; } }
      this.lotDraw(q);
    },
    lotPress(c, dt) { // what the car is up against goes ahead of it, and so does whatever stands in front of that: nothing is left inside the car. A pile with its back to the wall stops it
      const w = this.lotOn(c); if (!w) return; const dir = c.v < 0 ? -1 : 1, me = { u: w.u, x: w.x, a: c.len / 2 * (c.big || 1), b: c.wid / 2 * (c.big || 1) }, row = [me]; let jam = 0;
      for (const q of this.lot.filter(q => !q.at && !q.gone && q.y < 1.2 && Math.abs(q.u - w.u) < 50).sort((a, b) => dir * (a.u - b.u))) {
        const [a, b] = wideOf(q); let led = 0; for (const h of row) {
          const ou = a + h.a - Math.abs(q.u - h.u), ox = b + h.b - Math.abs(q.x - h.x); if (ou <= .02 || ox <= .02) continue; const side = Math.sign(q.x - h.x) || 1, shut = side > 0 && EDGE - b - q.x < ox; q.on = 1;
          if (dir * (q.u - h.u) > 0 && (ou <= ox || shut && h !== me)) { q.u += dir * ou; if (dir * q.vu < dir * c.v) q.vu = c.v; led = 1; } else if (h !== me) q.x += side * Math.min(ox, 20 * dt); else if (shut) { w.x -= Math.min(ox, 15 * dt); me.x = w.x; } // squeezed between the car and the wall: the car gives way
        }
        if (led) { row.push({ u: q.u, x: q.x, a, b, q }); if (dir < 0) jam = Math.max(jam, 152 - q.u); }
      }
      if (jam > 0) { for (const h of row) if (h.q) { h.q.u += jam; h.q.vu = 0; } w.u += jam; c.v = 0; } for (const q of this.lot) if (q.on && !q.at) this.lotDraw(q);
    },
    lotStep(dt) {
      let loud = 0; const up = this.cars.filter(c => !c.out && this.lotOn(c)); for (const c of up) for (const q of this.lot) this.lotTouch(q, c, dt);
      for (const q of this.lot) {
        if (q.fuse > 0 && (q.fuse -= dt) <= 0) this.lotBoom(q, q.by); if (q.on) { if (!q.at) for (const o of this.lot) this.lotCrash(q, o); this.lotMove(q, dt); }
        if (q.burn > 0) { q.burn -= dt; if (!q.gone && Math.random() < dt * 9) { const p = this.lotAt(q, 1); this.fx.p(0, p, { x: 0, y: 2.4, z: 0 }, 1.5, .8, 2.8, [.03, .028, .026], .5, -1, .6); if (Math.random() < .6) this.fx.p(1, p, { x: 0, y: 2, z: 0 }, .35, .9, .3, [3, 1, .15], .8, -2, 1); } }
        if (q.alarm > 0) { // it hoots, and its lamps flash
          q.alarm -= dt; q.beep -= dt; if (q.alarm <= 0) q.alarm = 0; else if (q.beep <= 0) { q.beep += .44; const p = this.lotAt(q, .66), far = Math.min(...this.players.map(c => c.G.position.distanceTo(p))); if (far > 170) continue; const k = clamp(1.1 - far / 90, 0, 1), a = (q.at ? q.hd : DECK.head(q.u)) + q.yaw, C = Math.cos(a), S = Math.sin(a); for (const e of [1, -1]) for (const f of [1, -1]) this.fx.p(1, _pp.set(p.x + C * e * 2.12 + S * f * .7, p.y, p.z - S * e * 2.12 + C * f * .7), { x: 0, y: 0, z: 0 }, .2, .5, .5, [4, 1.7, .1], .9); if (k > .02 && loud++ < 3) { const [f0, f1] = HORNS[q.i % 4]; Snd.tone(f0, f1, .2, .07 * k); Snd.tone(f0 * 1.26, f1 * 1.26, .2, .05 * k); } }
        }
      }
      for (const c of up) this.lotPress(c, dt);
    },
    raceReady(old) { lotBase.raceReady.call(this, old); if (DECK.lot?.length) this.lotReady(); },
    step(dt) { lotBase.step.call(this, dt); if (this.lot) this.lotStep(dt); },

    // ---- weapons ----
    propAhead(c, back, range) { // up on the deck there is nothing else to aim at
      const w = c.way; if (w?.W !== DECK || !this.lot) return lotBase.propAhead.call(this, c, back, range); let best = null, bg = Math.min(range, this.T.sight || 1e9, 110); for (const q of this.lot) { if (q.dead || q.gone || q.at) continue; const g = (q.u - w.u) * (back ? -1 : 1); if (g < 4 || g > bg) continue; if (Math.abs(q.x - w.x - c.psi * g * (back ? -1 : 1)) - wideOf(q)[1] > .5 + g * .07) continue; bg = g; best = q; }
      return best && { q: { lot: best, m: { position: this.lotAt(best, .1) }, s: c.s + (best.u - w.u), d: c.d + best.x - w.x }, g: bg };
    },
    hitProp(p, w, c) {
      const q = p.lot; if (!q) return lotBase.hitProp.call(this, p, w, c); if (w.id === 'hook') { this.lotShove(q, -5, Math.sign((c.way?.x || 0) - q.x) * 9, 0, 0, 30); return; } /* pulled out of its space */ this.lotWake(q); if (w.id === 'frost') return; q.need -= { pistol: 1, mg: .34, blaster: 1.5, tesla: 1.5 }[w.id] || 1; if (q.need <= 0) this.lotBoom(q, c);
    },
    blastProps(s, d, r, dmg, c) { lotBase.blastProps.call(this, s, d, r, dmg, c); if (!this.lot || !c.me) return; const p = TRK.pos(s, d, 0, new THREE.Vector3()); if (Math.hypot(p.x - DECK.mid.x, p.z - DECK.mid.z) > DECK.mid.r + 40) return; this.lotNear(p, r + 14, q => this.lotWake(q)); this.lotNear(p, r, q => this.lotBoom(q, c)); },
    fire(c, w, back) { // what is thrown or launched up here flies along the deck, not along the road below
      const n = this.shots.length, W = c.way, aim = c.me && W?.W === DECK && this.lot && this.propAhead(c, back, w.range)?.q.lot; lotBase.fire.call(this, c, w, back); if (!c.me || W?.W !== DECK) return; for (const s of this.shots.slice(n)) if (s.c === c && !s.sky && (!s.t || s.w.id === 'grenade')) s.deck = { u: W.u + (back ? -3 : 3), x: W.x, h: c.top + .25, a: Math.tan(clamp(c.psi, -.5, .5)), q: aim || null, vh: s.vh };
    },
    updShots(dt) {
      const L = this.shots.filter(s => s.deck); if (!L.length) return lotBase.updShots.call(this, dt); this.shots = this.shots.filter(s => !s.deck); lotBase.updShots.call(this, dt);
      for (const s of L) {
        const k = s.deck, rk = s.w.id === 'missile' || s.w.id === 'fireworks', p = s.m.position, q = k.q && !k.q.gone && !k.q.at ? k.q : null; s.life -= dt; if (rk) s.v += (s.back ? -30 : 30) * dt; k.u += s.v * dt; if (q && s.w.id !== 'grenade') k.x += clamp(q.x - Math.sign(q.x - k.x) * wideOf(q)[1] * .7 - k.x, -26 * dt, 26 * dt); else k.x += k.a * Math.abs(s.v) * .5 * dt;
        if (s.w.id === 'grenade') { k.vh -= 16 * dt; k.h = Math.max(.2, k.h + k.vh * dt); if (k.h <= .2) k.vh = Math.abs(k.vh) * .3; s.m.rotateX(dt * 9); } else k.h = damp(k.h, .8, 3, dt); DECK.pos(k.u, k.x, k.h, p); const n = nearRoad(p, DECK.get(DECK.S, clamp(k.u, 0, DECK.n))); s.s = n.s; s.d = slopeD(n.s, n.d); s.h = p.y - TRK.pos(s.s, s.d, 0, _pp).y;
        if (s.w.id !== 'grenade') { const h = DECK.head(k.u); s.m.rotation.set(0, h - Math.PI / 2 + (s.back ? Math.PI : 0), 0); if (rk) { this.fx.p(1, p, { x: 0, y: 0, z: 0 }, .12, .5, .32, [4.4, 2.2, .6], .95); if (Math.random() < .8) this.fx.smoke(p, { x: 0, y: .5, z: 0 }, .55, .5, .3, .9); } }
        const o = this.lot.find(o => !o.gone && !o.at && (s.w.id !== 'grenade' || s.life < .7) && Math.abs(o.u - k.u) < wideOf(o)[0] + Math.abs(s.v) * dt * .6 && Math.abs(o.x - k.x) < wideOf(o)[1] + .3 && k.h < 1.7 + o.y); let end = s.life <= 0; if (o && !(o.dead && s.w.id === 'blaster')) { if (s.w.id === 'blaster') { this.hitProp({ lot: o }, s.w, s.c); this.fx.p(1, p, { x: 0, y: 0, z: 0 }, .12, 1.1, 1.8, [.7, 3, 5], .8); } end = true; }
        if (!end && (k.u > DECK.n - 1 || k.u < 2 || Math.abs(k.x) > EDGE)) { if (s.w.id === 'grenade') end = true; else { s.deck = null; this.shots.push(s); continue; } } if (!end) { this.shots.push(s); continue; }
        this.scene.remove(s.m); if (s.w.id !== 'blaster') { this.blast(p.clone(), s.s, s.d, s.c, s.w.dmg, s.w.id === 'missile' ? 8 : 11); if (s.w.id === 'fireworks') this.fireworks(p.clone()); }
      }
    },
    useSpecial() { const P = this.P, id = P?.sp, up = P?.way?.W === DECK, n = P?.wpos; lotBase.useSpecial.call(this); if (id === 'shock' && up && P.sp !== id && this.lot) this.lotNear(n, 60, q => { if (q.at) return; q.on = 1; q.vy = 7 + Math.random() * 3; q.w += (Math.random() - .5) * 4; this.lotWake(q); }); }, // the shockwave throws up every car around you, these too
  });
}
