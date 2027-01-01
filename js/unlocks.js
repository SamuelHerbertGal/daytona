// Things you cannot buy. Each one is the reward for a legend (see FEATS in extras.js).
const LOCKS = {
  water: ['car', 'tide'], vault: ['car', 'tank'], roof: ['car', 'jet'],
  zap: ['gun', 'tesla'], ice: ['gun', 'frost'], boom: ['gun', 'fireworks'],
  twist: ['special', 'twister'], blimp: ['special', 'wings'], sonic: ['special', 'hole'],
  getaway: ['track', 'highway'], copper: ['track', 'city'], marathon: ['track', 'dirt'], high: ['track', 'pass'],
  grain: ['gun', 'hook'], heist: ['car', 'interceptor'], barn: ['special', 'stampede'], faith: ['special', 'boulder'],
};
CARS.push(
  { id: 'tide', name: 'Tidebreaker', lock: 'water', price: 120000, top: 99, acc: 1.5, grip: 1.22, hp: 125, blurb: 'Wet is home. It drives on the lake, keeps its grip in the rain, and water under its wheels fills the nitro.', paint: 0x12c4c8, colors: [0x12c4c8, 0xf4f6f8, 0xff6a3a, 0x14243c] },
  { id: 'tank', name: 'Vault Breaker', lock: 'vault', price: 120000, top: 93, acc: 1.35, grip: 1.08, hp: 300, mass: 3.2, blurb: 'Three tons of armor and a plow. Brick, steel, traffic: drive straight through it.', paint: 0x3a4048, colors: [0x3a4048, 0xd8a018, 0x7a1418, 0x4a5a34] },
  { id: 'jet', name: 'Jetstar', lock: 'roof', price: 160000, top: 108, acc: 1.75, grip: 1.28, hp: 120, blurb: 'A jet engine with a car attached. Comes with a fresh rocket every single lap.', paint: 0xf2f4f6, colors: [0xf2f4f6, 0x101216, 0xe01a28, 0x3a1a8c] },
  { id: 'interceptor', name: 'Interceptor', lock: 'heist', price: 90000, top: 104, acc: 1.7, grip: 1.3, hp: 160, mass: 1.3, blurb: 'You borrowed a police car. Traffic pulls over when it hears you coming, and the real police take twice as long to get angry.', paint: 0xf0f2f4, colors: [0xf0f2f4, 0x14171c, 0x123a8c, 0x5a1216] },
);
SHAPES.tide = { ...SHAPES.bugatti, base: 'bugatti' }; SHAPES.tank = { ...SHAPES.ram, base: 'ram' }; SHAPES.jet = { ...SHAPES.lambo, base: 'lambo' }; SHAPES.interceptor = { ...SHAPES.maxima, base: 'maxima', police: 1, rim: { ...SHAPES.maxima.rim, c: 0x8d9298 } };
WEAPONS.push(
  { id: 'tesla', name: 'Tesla coil', lock: 'zap', price: 0, ammo: 40, rate: 2.2, dmg: 26, range: 75, blurb: 'Lightning that jumps from your target to the two cars nearest it. Hits half as hard again in a thunderstorm.' },
  { id: 'frost', name: 'Freeze ray', lock: 'ice', price: 0, ammo: 40, rate: 2.5, dmg: 5, range: 100, blurb: 'Freezes a car solid. Ram a frozen car and it shatters. Fire it near the lake with nobody in your sights and the lake freezes over.' },
  { id: 'fireworks', name: 'Fireworks launcher', lock: 'boom', price: 0, ammo: 8, rate: 1, dmg: 62, range: 220, blurb: 'A homing rocket that bursts into four explosions. Best aimed at a crowd. Nobody around? It puts on a show.' },
  { id: 'hook', name: 'Grapple hook', lock: 'grain', price: 0, ammo: 14, rate: .8, dmg: 14, range: 150, blurb: 'Fires a cable at the car ahead, slows it down and slings you past it.' },
);
SPECIALS.push(
  { id: 'twister', name: 'Pocket tornado', lock: 'twist', blurb: 'Send a tornado up the track. It hunts down cars and throws them into the sky.' },
  { id: 'wings', name: 'Glider wings', lock: 'blimp', blurb: 'Take off from anywhere and fly for 6 seconds. Hold brake to dive-bomb whoever is below. Open them off the lake jump to reach the blimp without a rocket.' },
  { id: 'hole', name: 'Black hole', lock: 'sonic', blurb: 'Opens up ahead of you and swallows every car it can reach.' },
  { id: 'stampede', name: 'Stampede', lock: 'barn', on: 'dirt', blurb: 'A herd of angry bulls runs up the road ahead of you. Cars do not stop them. Only on the dirt road.' },
  { id: 'boulder', name: 'Boulder', lock: 'faith', on: 'pass', blurb: 'A giant rock rolls after the cars ahead and flattens them one by one. Only on the Himalayan pass.' },
);
Object.assign(KILLS, { twist: ['Blown away', 2000], shatter: ['Shattered', 2500], hole: ['Swallowed', 2500], herd: ['Trampled by bulls', 2000], rock: ['Rolled flat', 2500] });
const LOCKED = { car: CARS, gun: WEAPONS, special: SPECIALS, track: ROADLIST }, LOCKWORD = { car: 'Secret car', gun: 'Secret weapon', special: 'Secret special', track: 'New road' };
const roadLegend = t => Object.keys(LOCKS).find(k => LOCKS[k][0] === 'track' && LOCKS[k][1] === t), roadOpen = t => { const k = roadLegend(t); return !k || !!Save.feats[k] || !!Save.roads?.[t]; }; // open after its legend, or with a cheat code
const giftOf = id => { const L = LOCKS[id]; return L && { kind: L[0], word: LOCKWORD[L[0]], item: LOCKED[L[0]].find(q => q.id === L[1]) }; };
const howTo = lock => FEATS.find(f => f.id === lock); // which legend opens this
const grant = id => { const g = giftOf(id); if (g?.kind === 'car') Save.cars[g.item.id] = 1; if (g?.kind === 'gun') Save.weapons[g.item.id] = 1; };

// ---- bodywork for the secret cars (nose is +z) ----
Object.assign(KITS, {
  interceptor(g, S) {
    const H = S.L / 2, T = Math.max(...S.h.map(q => q[1])), K = { color: 0x15171b, metal: .5, rough: .4 };
    g.rbox(1.3, .07, .34, .03, { at: [0, T + .04, -.1], ...K }); for (const s of [1, -1]) { g.rbox(.52, .13, .3, .04, { at: [s * .34, T + .12, -.1], color: s > 0 ? 0xff1a1a : 0x1a50ff, rough: .2, glow: 2.4 }); g.rbox(.06, .5, .07, .025, { at: [s * .3, .54, H + .05], ...K }); g.rbox(.05, .05, .3, .02, { at: [s * .3, .4, H - .08], ...K }); g.rbox(.06, .09, .24, .02, { at: [s * .46, T - .005, -.1], ...K }); } g.box(.2, .13, .3, { at: [0, T + .12, -.1], color: 0xffffff, glow: .8 });
    for (const [y, w] of [[.38, .86], [.72, .74]]) { g.cyl(.026, .026, w, 16, { at: [0, y, H + .07], rot: [0, 0, 1.571], ...K }); for (const s of [1, -1]) g.add(new THREE.SphereGeometry(.026, 12, 8), { at: [s * w / 2, y, H + .07], ...K }); } for (const s of [1, -1]) { g.cyl(.052, .03, .1, 24, { at: [s * .7, 1.1, H - 1.62], rot: [1.57, 0, 0], ...K }); g.cyl(.046, .046, .012, 24, { at: [s * .7, 1.1, H - 1.565], rot: [1.57, 0, 0], color: 0xf0f4f8, rough: .1, glow: .5 }); }
  },
  tide(g, S) {
    const H = S.L / 2, W = { color: 0xf2f5f7, rough: .25 }, N = { color: 0x20e0ff, glow: 2 };
    for (const s of [1, -1]) { g.add(new THREE.LatheGeometry([[0, -2.2], [.09, -2.17], [.145, -2.05], [.165, -1.8], [.17, 0], [.17, 1.3], [.16, 1.75], [.135, 2.15], [.095, 2.5], [.045, 2.75], [0, 2.84]].map(q => new THREE.Vector2(...q)), 32), { at: [s * 1.24, .3, 0], rot: [1.571, 0, 0], ...W }); g.rbox(.03, .035, 3.3, .012, { at: [s * 1.402, .32, -.2], ...N }); for (const z of [.72, -.72]) g.rbox(.4, .05, .2, .02, { at: [s * 1.06, .5, z], color: 0x33383e, metal: .8, rough: .3 }); }
    g.add(new THREE.TorusGeometry(.52, .06, 16, 64), { at: [0, 1.42, -H + .3], color: 0x1b1e22, metal: .6, rough: .3 }); g.add(new THREE.TorusGeometry(.46, .012, 8, 64), { at: [0, 1.42, -H + .24], ...N }); for (let i = 0; i < 6; i++) g.rbox(.085, .9, .025, .011, { at: [0, 1.42, -H + .3], rot: [0, .5, i * Math.PI / 6], color: 0xc8ced4, metal: .9, rough: .25 }); g.add(new THREE.SphereGeometry(.1, 24, 16), { at: [0, 1.42, -H + .4], scale: [1, 1, 1.7], color: 0xe0501e, rough: .3 }); for (const s of [1, -1]) g.box(.05, .5, .1, { at: [s * .3, 1.02, -H + .35], color: 0x1b1e22 });
  },
  tank(g, S) {
    const H = S.L / 2, K = { color: 0x24282d, metal: .7, rough: .4 }, Y = { color: 0xffc21a, metal: .3, rough: .4, glow: .25 };
    for (const s of [1, -1]) { g.box(1.16, .62, .08, { at: [s * .52, .56, H + .34], rot: [0, s * .4, 0], ...K }); g.box(1.18, .1, .11, { at: [s * .52, .25, H + .35], rot: [0, s * .4, 0], ...Y }); g.box(1.18, .1, .11, { at: [s * .52, .87, H + .35], rot: [0, s * .4, 0], ...Y }); g.box(.1, .62, 2.1, { at: [s * 1.07, .95, 0], ...K }); g.box(.12, .08, 2.1, { at: [s * 1.08, 1.22, 0], ...Y });
      for (const z of [-.8, 0, .8]) g.cyl(0, .11, .42, 10, { at: [s * 1.3, .95, z], rot: [0, 0, -s * 1.57], color: 0xc8ced4, metal: 1, rough: .2 }); for (const z of [-1.4, -2.2]) g.cyl(.09, .09, 1.1, 14, { at: [s * .78, 1.9, z], color: 0xb9bdc2, metal: 1, rough: .15 }); g.box(.5, .32, .07, { at: [s * .4, 1.72, 1.02], rot: [-.95, 0, 0], ...K }); }
    g.box(1.5, .7, 1.5, { at: [0, 1.62, -1.85], ...K }); g.box(1.52, .1, 1.52, { at: [0, 1.9, -1.85], ...Y }); g.cyl(.3, .3, .08, 26, { at: [0, 1.64, -2.62], rot: [1.57, 0, 0], ...Y });
  },
  jet(g, S) {
    const H = S.L / 2, M = { color: 0xb4bac0, metal: 1, rough: .22 };
    g.cyl(.36, .43, 1.9, 56, { at: [0, 1.36, -H + 1.0], rot: [1.57, 0, 0], ...M }); g.add(new THREE.TorusGeometry(.42, .055, 20, 64), { at: [0, 1.36, -H + 1.96], color: 0xe01a28, rough: .3 }); g.add(new THREE.CircleGeometry(.4, 30), { at: [0, 1.36, -H + 1.92], color: 0x050506, rough: .95 }); g.cyl(0, .13, .3, 32, { at: [0, 1.36, -H + 2.05], rot: [1.57, 0, 0], ...M }); for (let i = 0; i < 9; i++) g.box(.05, .78, .02, { at: [0, 1.36, -H + 1.94], rot: [0, 0, i * Math.PI / 9], color: 0x9aa2ac, metal: .9, rough: .3 });
    g.add(new THREE.CircleGeometry(.33, 30), { at: [0, 1.36, -H + .03], rot: [0, Math.PI, 0], color: 0xff7a20, glow: 3 }); g.add(new THREE.TorusGeometry(.36, .04, 10, 36), { at: [0, 1.36, -H + .04], color: 0x2a2d32, metal: 1, rough: .4 }); g.box(.16, .4, 1.1, { at: [0, .98, -H + 1.05], color: 0x15171b });
    for (const s of [1, -1]) { const f = new THREE.Shape(); f.moveTo(-.42, 0); f.lineTo(.46, 0); f.lineTo(-.12, .86); f.quadraticCurveTo(-.17, .93, -.27, .93); f.lineTo(-.46, .93); f.closePath(); g.add(new THREE.ExtrudeGeometry(f, { depth: .022, bevelEnabled: true, bevelSize: .014, bevelThickness: .014, bevelSegments: 3 }), { m: new THREE.Matrix4().makeTranslation(s * .7 + .011, .92, -H + .5).multiply(new THREE.Matrix4().makeRotationZ(-s * .3)).multiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2)), color: 0xc01420, rough: .3 }); g.rbox(.03, .035, 1.7, .012, { at: [s * .955, .33, 0], color: 0xff5a20, glow: 1.6 }); }
  },
});
const GUNKIT = {
  hook(g) { g.rbox(.3, .24, .5, .05, { at: [0, .2, .08], color: 0xffc21a, rough: .4 }); g.cyl(.16, .16, .32, 18, { at: [0, .24, .1], rot: [0, 0, 1.571], color: 0x2a2d32, metal: .7, rough: .3 }); g.cyl(.06, .06, .6, 12, { at: [0, .26, -.45], rot: [1.57, 0, 0], color: 0x9aa4ae, metal: 1, rough: .25 }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; g.cyl(0, .035, .3, 6, { at: [Math.cos(a) * .12, .26 + Math.sin(a) * .12, -.78], rot: [1.2 * Math.sin(a) + 1.57, 0, -1.2 * Math.cos(a)], color: 0xdfe5ea, metal: 1, rough: .15 }); } },
  tesla(g) { g.cyl(.17, .24, .2, 18, { at: [0, .15, 0], color: 0x2a2d32, metal: .8, rough: .3 }); g.cyl(.07, .1, .62, 14, { at: [0, .5, 0], color: 0xb5672a, metal: .9, rough: .3 }); for (let i = 0; i < 5; i++) g.add(new THREE.TorusGeometry(.15 - i * .012, .022, 8, 22), { at: [0, .28 + i * .11, 0], rot: [1.57, 0, 0], color: 0x8ab8ff, glow: 1.6 }); g.add(new THREE.SphereGeometry(.17, 20, 14), { at: [0, .92, 0], color: 0xdfe8f2, metal: 1, rough: .1, glow: .4 }); },
  frost(g) { g.rbox(.26, .22, .7, .06, { at: [0, .22, 0], color: 0xdff2fb, rough: .2 }); g.cyl(.13, .07, .4, 18, { at: [0, .22, -.52], rot: [1.57, 0, 0], color: 0x9fd8f0, rough: .15, glow: .5 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.cyl(0, .045, .3, 5, { at: [Math.cos(a) * .15, .22 + Math.sin(a) * .15, -.7], rot: [-1.57, 0, 0], color: 0x7fe0ff, glow: 1.4 }); } g.cyl(.1, .1, .34, 14, { at: [0, .42, .12], color: 0x3aa8e8, glow: .9 }); },
  fireworks(g) { g.rbox(.66, .16, .5, .04, { at: [0, .14, 0], color: 0x2a1a4a, rough: .5 }); [0xff2a4a, 0xffc21a, 0x30d060, 0x3a8cff, 0xd050ff, 0xff7a20].forEach((c, i) => { const x = (i % 3 - 1) * .2, y = .3 + (i / 3 | 0) * .2; g.cyl(.08, .08, .8, 14, { at: [x, y, 0], rot: [1.57, 0, 0], color: c, rough: .5, glow: .3 }); g.cyl(0, .085, .2, 14, { at: [x, y, -.5], rot: [-1.57, 0, 0], color: 0xf4f4f4 }); }); },
};

Object.assign(Game, {
  unlock(f) { // called the first time a legend is done
    const g = giftOf(f.id); if (!g) return; grant(f.id); (this.got = this.got || []).push(g); setTimeout(() => { UI.msg(`Unlocked: ${g.item.name}!`, 1); Snd.play('go'); }, 2000); if (g.kind === 'track') { Save.roads = { ...Save.roads, [g.item.id]: 1 }; Save.opt.track = g.item.id; } if (g.kind === 'special' && this.P && !this.P.sp) this.P.sp = g.item.id; // try it straight away
  },
  icy() { return this.T.ice || this.lakeIce > 0; }, // is the lake frozen, by snow or by the freeze ray?
  resetSecrets(old) { this.got = []; for (const q of this.fields || []) if (q.m) this.scene.remove(q.m); this.fields = []; this.pops = []; if (this.lakeIce > 0) this.thaw(); this.lakeIce = 0; if (old) for (const p of this.players) p.jetLap = Math.max(1, p.lap); },
  thaw() { const w = this.world.water; if (!w || this.T.ice) return; w.color.set(0x16394a); w.roughness = .08; w.metalness = .35; },

  // ---- secret weapons ----
  ray(c, w, t, prop, m, dir) {
    if (w.id === 'hook') { const e = t ? t.wpos.clone().setY(t.wpos.y + t.h + .8) : prop ? prop.m.position : m.clone().addScaledVector(dir, 60); this.fx.rope(m, e, .2, 3 + this.players.indexOf(c), c.vel); Snd.tone(300, 1300, .2, .2, 'sawtooth'); if (t && this.gap(t, c) > 0) { c.hook = { o: t, t: 1.1, q: t.d - c.d > 0 ? 1 : -1 }; this.hurt(t, w.dmg, c); if (!t.civ) t.v = Math.max(20, t.v - 9); } if (prop) this.hitProp(prop, w, c); return; }
    const e = prop ? prop.m.position.clone().setY(prop.m.position.y + (prop.k ? 0 : .6)) : t ? t.wpos.clone().setY(t.wpos.y + t.h + .8) : m.clone().addScaledVector(dir, w.id === 'tesla' ? 28 : 70);
    if (w.id === 'tesla') { this.bolt(m, e); this.bolt(m, e); Snd.noise(5000, 900, .28, .5, 'bandpass'); Snd.tone(1400, 200, .2, .15, 'sawtooth'); if (t) { this.fx.sparks(e, t.vel, 12, 9); const near = this.chainFrom(t, c, this.T.wet ? 4 : 2), k = this.T.wet ? 1.5 : 1; this.hurt(t, w.dmg * k, c, 0, 'zap'); let a = t; for (const q of near) { this.bolt(a.wpos.clone().setY(a.wpos.y + 1), q.wpos.clone().setY(q.wpos.y + 1)); this.hurt(q, w.dmg * .7 * k, c, 0, 'zap'); a = q; } } }
    else { this.fx.frost(m, e, c.vel); Snd.tone(1900, 700, .22, .16, 'sine'); for (let i = 0; i < 8; i++) this.fx.p(0, m.clone().lerp(e, Math.random()), { x: c.vel.x * .8, y: .5, z: c.vel.z * .8 }, .5, .2, .9, [.85, .96, 1], .7); if (t) { this.freeze(t); this.hurt(t, w.dmg, c); } else if (!prop) this.freezeLake(c); }
    if (prop) { this.fx.sparks(e, { x: 0, y: 0, z: 0 }, 8, 7); this.hitProp(prop, w, c); }
  },
  chainFrom(o, c, n) { return this.cars.filter(q => q !== o && q !== c && !q.wreck && !q.haul && Math.abs(this.gap(q, o)) < 45).sort((a, b) => Math.abs(this.gap(a, o)) - Math.abs(this.gap(b, o))).slice(0, n); },
  freezeLake(c) {
    const at = TRK.wrap(c.s); if (TRACK !== 'oval' || this.icy() || at < 1500 || at > 2300) return; this.lakeIce = 25; const w = this.world.water; w.color.set(0xbfd8e4); w.roughness = .35; w.metalness = 0; UI.msg('You froze the lake! Drive across', 1); Snd.noise(6000, 1500, 1.2, .5, 'highpass'); this.award('stunt', 'Lake frozen', 1500);
  },
  // ---- secret specials ----
  useSecret(id, P) {
    if (id === 'wings') { P.wing = 6; P.dived = 0; P.onr = null; if (!P.air) { P.air = 1; P.airT = 0; P.tr = 0; P.from = null; } P.vh = Math.max(P.vh, 14); if (P.from?.lake) { P.vh = Math.sqrt(Math.max(0, 9 * (DECK - P.h))) + 1.5; this.callBlimp(P, 4.5); this.catchT = 9; } Snd.noise(400, 1600, 1, .6, 'bandpass'); UI.msg('Flying! Hold brake to dive-bomb', 1); }
    if (id === 'stampede' || id === 'boulder') this.rollOut(id, P);
    if (id === 'twister') { this.fields.push({ k: 'twister', by: P, s: P.s + 25, d: P.d, v: P.v + 38, t: 8, hit: new Set() }); Snd.noise(200, 1400, 2, .8, 'bandpass'); }
    if (id === 'hole') {
      const near = this.cars.filter(o => o !== P && !o.wreck && this.gap(o, P) > 0 && this.gap(o, P) < 260), v = near.length ? near.reduce((a, o) => a + o.v, 0) / near.length : P.v * .9, m = new THREE.Group(); m.add(new THREE.Mesh(new THREE.SphereGeometry(2.7, 32, 24), new THREE.MeshBasicMaterial({ color: 0, fog: false })));
      for (const [r, w, col] of [[3.5, .32, [6, 2.4, .5]], [4.5, .2, [3.4, .7, .15]], [2.85, .09, [7, 5, 3]]]) { const q = new THREE.Mesh(new THREE.TorusGeometry(r, w, 10, 60), new THREE.MeshBasicMaterial({ color: new THREE.Color(...col), fog: false })); q.rotation.x = r < 3 ? 0 : 1.25; q.scale.z = r < 3 ? 1 : .3; m.add(q); }
      this.scene.add(m); this.fields.push({ k: 'hole', by: P, m, s: P.s + (near.length ? clamp(Math.min(...near.map(o => this.gap(o, P))) + 45, 90, 200) : 140), d: 0, v, t: 5.4, h: 3.4 }); Snd.tone(220, 28, 3, .8, 'sine');
    }
  },
  // bulls and boulders: things that run up the road ahead of you
  rollOut(id, P) {
    const m = new THREE.Group(); if (id === 'boulder') { const g = new THREE.IcosahedronGeometry(2.3, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .09 * Math.sin(p.getX(i) * 3.1 + p.getY(i) * 2.3) * Math.cos(p.getZ(i) * 2.7); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); const b = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x7d746a, roughness: .95, flatShading: true })); b.castShadow = true; m.add(b); }
    else { if (!this.bull) { const g = new Geo(), C = { color: 0x3a2418, rough: .85 }; g.add(new THREE.SphereGeometry(1, 18, 12), { at: [0, 1.25, 0], scale: [.55, .6, 1.15], ...C }); g.add(new THREE.SphereGeometry(1, 14, 10), { at: [0, 1.5, -.85], scale: [.5, .55, .55], ...C }); g.add(new THREE.SphereGeometry(1, 14, 10), { at: [0, 1.25, -1.45], scale: [.3, .33, .42], color: 0x2a1810, rough: .8 }); for (const s of [1, -1]) { g.cyl(0, .08, .5, 8, { at: [s * .38, 1.62, -1.5], rot: [0, 0, -s * 1.1], color: 0xf0e8d8, rough: .4 }); for (const z of [-.7, .7]) g.cyl(.12, .09, .9, 8, { at: [s * .3, .45, z], rot: [z * .5, 0, 0], ...C }); g.add(new THREE.SphereGeometry(.05, 6, 4), { at: [s * .2, 1.38, -1.75], color: 0xff3020, glow: 2 }); } this.bull = g.build(); } for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(this.bull, vmat()); b.castShadow = true; b.position.set((i % 3 - 1) * 3.4 + (i / 3 | 0) % 2, 0, (i / 3 | 0) * 4 + (i % 2) * 1.4); b.userData.p = i * 1.7; m.add(b); } }
    this.scene.add(m); this.fields.push({ k: 'roll', rock: id === 'boulder', by: P, m, s: P.s + 22, d: id === 'boulder' ? P.d : clamp(P.d, -3, 3), v: P.v + 26, t: 8, hit: new Set(), a: 0 }); Snd.tone(70, 40, 2.4, .8, 'sine'); Snd.noise(300, 90, 2.4, .9);
  },
  rollStep(q, L, G, dt) {
    const t = L.filter(o => !q.hit.has(o) && !o.civ && G(o) > -8 && G(o) < 260).sort((a, b) => G(a) - G(b))[0], lim = TRK.W / 2 - (q.rock ? 2 : 5); q.d = damp(q.d, clamp(t ? t.d : q.d, -lim, lim), q.rock ? 2.6 : 1, dt); if (ROAD && q.by.d < -14) q.d = Math.min(q.d, q.by.d); q.v = damp(q.v, t ? t.v + clamp(G(t) * .5, 12, 55) : q.v, 3, dt); q.a += q.v * dt; TRK.pos(q.s, q.d, 0, q.m.position); q.m.quaternion.setFromRotationMatrix(TRK.basis(q.s, q.d, this.M)); if (q.rock) { q.m.translateY(2.1); q.m.children[0].rotation.x = -q.a / 2.3; } else for (const b of q.m.children) { b.position.y = Math.abs(Math.sin(q.a * .22 + b.userData.p)) * .5; b.rotation.x = Math.sin(q.a * .22 + b.userData.p) * .16; }
    if (Math.random() < .5) this.fx.smoke(q.m.position, { x: 0, y: 1, z: 0 }, 1.6, .5, .3); const w = q.rock ? 3.3 : 5.4; for (const o of L) if (!q.hit.has(o) && Math.abs(G(o)) < (q.rock ? 4 : 7) && Math.abs(o.d - q.d) < w && o.h < 4) { q.hit.add(o); this.hurt(o, q.rock ? 9999 : 120, q.by, 0, q.rock ? 'rock' : 'herd'); if (!o.wreck) { o.air = 1; o.airT = 0; o.tr = 0; o.onr = null; o.vh = 12; } }
    if (q.t <= 0) { this.scene.remove(q.m); this.fx.smoke(q.m.position, { x: 0, y: 2, z: 0 }, 5, .5, .5, 1.6); }
  },
  gravity(c) { return c.meteor ? 95 : c.wing > 0 ? c.dive ? 95 : 4.5 : c.floaty > 0 ? 7 : c.loft && c.from?.lake && c.from.look ? c.loft : c.id === 'ufo' ? 10 : GRAV; },
  secretStep(dt) {
    if (this.lakeIce > 0) { const was = this.lakeIce; this.lakeIce -= dt; if (was > 5 && this.lakeIce <= 5 && this.players.some(p => p.d < -50)) UI.msg('The ice is melting!', 1); if (this.lakeIce <= 0) this.thaw(); }
    for (const q of this.pops) { q.t -= dt; if (q.t <= 0) { const p = TRK.pos(q.s, q.d, .8, new THREE.Vector3()); this.blast(p, q.s, q.d, q.c, 45, 9); } } this.pops = this.pops.filter(q => q.t > 0);
    for (const c of this.cars) if (c.frozen > 0 && Math.random() < .3) this.fx.p(0, c.wpos.clone().setY(c.wpos.y + 1), c.vel, .5, .6, 1.8, [.86, .96, 1], .6);
    this.each(P => {
      if (P.hook) { const h = P.hook, o = h.o; h.t -= dt; const g = this.gap(o, P); if (h.t <= 0 || o.wreck || P.wreck || g < -6 || P.air) { P.hook = null; if (g < 0) this.award('stunt', 'Slingshot', 400); } else { P.v = damp(P.v, Math.max(P.v, o.v + 34), 5, dt); if (g < 30) P.d = damp(P.d, o.d - h.q * 3.2, 4, dt); this.fx.rope(this.muzzle(P), o.wpos.clone().setY(o.wpos.y + o.h + .8), .03, 3 + this.players.indexOf(P)); } }
      if (P.id === 'jet') { if (!P.sp && P.lap > 0 && P.jetLap !== P.lap && !P.out && !P.wreck) { P.jetLap = P.lap; P.sp = 'rocket'; UI.msg(`Rocket ready! Press ${P === this.players[1] ? '\\' : 'X'}`); } if (P.nOn) for (let i = 0; i < 2; i++) this.fx.p(1, P.body.localToWorld(new THREE.Vector3((Math.random() - .5) * .4, 1.36, -P.S.L / 2 - .1)), { x: P.vel.x * .6, y: 0, z: P.vel.z * .6 }, .22, 1, .2, i ? [4, 1.4, .3] : [1.2, 2.4, 6], .9); }
      if (P.wing > 0) { P.wing -= dt; if ((!P.air && !P.lift?.free && !P.lift?.cut && !P.lift?.wide) || P.wreck) P.wing = 0; } const on = P.wing > 0; if (on && !P.wings) { const g = new Geo(), T = P.top * .62; for (const s of [1, -1]) { g.quad([s * .7, T, 1], [s * 4.6, T + .75, -.5], [s * 4.4, T + .75, -1.3], [s * .7, T, -1.2], { color: 0xffc21a, rough: .4, glow: .3 }); g.quad([s * 3.4, T + .53, -.1], [s * 4.62, T + .77, -.5], [s * 4.42, T + .77, -1.3], [s * 3.2, T + .53, -1.27], { color: 0xd8231c, rough: .4, glow: .4 }); } P.wings = new THREE.Mesh(g.build(), this.stuntM); P.wings.castShadow = true; P.body.add(P.wings); } if (P.wings) { P.wings.visible = on; if (on) P.wings.scale.x = damp(P.wings.scale.x, 1, 8, dt); else P.wings.scale.x = .1; }
    });
    for (const q of this.fields) {
      q.t -= dt; q.s += q.v * dt; const L = this.cars.filter(o => o !== q.by && !o.wreck && !o.haul && !o.ride && !o.roof && !o.space && !o.heli && !o.lift), G = o => lapGap(o.s, q.s);
      if (q.k === 'roll') this.rollStep(q, L, G, dt); else if (q.k === 'twister') {
        const t = L.filter(o => !q.hit.has(o) && G(o) > -8 && G(o) < 260).sort((a, b) => G(a) - G(b))[0]; q.d = damp(q.d, t ? t.d : 0, 2.6, dt); q.v = damp(q.v, t ? t.v + clamp(G(t) * .5, 14, 60) : q.v, 3, dt); this.funnel(q.s, q.d);
        for (const o of L) if (!q.hit.has(o) && Math.abs(G(o)) < 6 && Math.abs(o.d - q.d) < 4.5 && !o.air) { q.hit.add(o); o.air = 1; o.airT = 0; o.tr = 0; o.onr = null; o.vh = 19; o.psi = (Math.random() - .5) * .3; if (q.cold) this.freeze(o); if (q.zap) this.bolt(o.wpos.clone().setY(o.wpos.y + 30), o.wpos); this.hurt(o, q.shark || q.zap ? 999 : 88, q.by, 0, q.shark ? 'shark' : q.zap ? 'zap' : 'twist'); }
      } else {
        if (!q.wide && q.t < 3.9) q.v = damp(q.v, Math.max(14, q.by.v * .35), 2.2, dt); /* once it has had its fill it slows down, so you can catch it and drive in */ const p = TRK.pos(q.s, q.d, q.h, q.m.position); q.m.quaternion.setFromRotationMatrix(TRK.basis(q.s, q.d, this.M)); q.m.children[1].rotation.z += dt * 5; q.m.scale.setScalar(Math.min(1, ((q.wide ? 7 : 5.4) - q.t) * 3 + .02, q.t * 4 + .01));
        for (let i = 0; i < 4; i++) { const a = Math.random() * TAU, r = 9 + Math.random() * 9, x = new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r * .5, (Math.random() - .5) * 14); this.fx.p(1, p.clone().add(x), { x: q.v * -Math.sin(TRK.head(q.s)) * 0 - x.x * 2.2, y: -x.y * 2.2, z: -x.z * 2.2 }, .4, .35, .05, [4, 1.8, .5], .9); }
        for (const o of L) { const g = G(o); const R = q.wide ? 450 : 130; if (Math.abs(g) > R) continue; const f = 1 - Math.abs(g) / (R + 20); o.s -= clamp(g, -26, 26) * f * (q.wide ? 3 : 1.7) * dt; o.d = damp(o.d, q.d, 1.8 * f, dt); if (Math.abs(g) < 5) this.hurt(o, 9999, q.by, 0, 'hole'); }
        if (q.t <= 0) { this.scene.remove(q.m); this.fx.boom(p.clone(), { x: 0, y: 0, z: 0 }, 1.6); this.fx.rings[this.fx.ri].s = 5; Snd.play('boom', .8); this.shake = Math.max(this.shake, .6); }
      }
    }
    this.fields = this.fields.filter(q => q.t > 0);
  },
  diveBomb(c) { // hit the ground hard with the wings open
    c.wing = c.dive = 0; const p = c.wpos.clone().setY(c.wpos.y + .5); this.fx.boom(p, c.vel, 1.2); this.fx.rings[this.fx.ri].s = 4; Snd.play('boom'); this.shake = 1; this.award('stunt', 'Dive bomb', 1200); this.blastAt = c.G.position; this.blastProps(c.s, c.d, 14, 80, c); this.blastAt = null; for (const o of this.cars) if (o !== c && !o.wreck && !o.haul && Math.abs(this.gap(o, c)) < 22 && this.inReach(c.G.position, o.G.position, 22)) this.hurt(o, 999, c, 0, 'stomp');
  },
  // The Tidebreaker is at home in the wet. Rain fills its nitro slowly; puddles, mud and shallow water quickly. It leaves a wake you can see. Snow and ice are ordinary ground to it
  wetHome(c, dt) {
    if (FLOATS[c.id] && TRACK === 'pass' && TRK.riverLine?.some(l => !l.wet)) for (const l of TRK.riverLine) if (!l.wet) this.riverRound(l); // at the start of the race, not in mid-fall
    if (c.id !== 'tide' || this.T.snow || c.air || c.lift || c.ride || c.roof || c.space || c.heli || c.skims || !c.way && c.h > .5 || c.d < -50 && this.onLake(c) /* the lake has its own: boating */) return;
    const deep = this.T.wet && c.patch > 0 || this.time - (c.wadeAt ?? -9) < .15 /* set by the side paths with water in them */ || this.spills?.some(w => w.t > 1.4 && w.t < SPILL - 2 && Math.abs(lapGap(c.s, w.s)) < w.L * .85);
    if (!deep && !this.T.wet || c.v < 8) return;
    c.nitro = Math.min(1, c.nitro + dt * (deep ? .3 : .07)); if (!c.wetTold && this.time > 3) { c.wetTold = 1; UI.msg('Wet: your nitro is filling up'); }
    const side = this.wk = (this.wk || new THREE.Vector3()).setFromMatrixColumn(c.G.matrixWorld, 0), at = this.wk2 = this.wk2 || new THREE.Vector3();
    for (const q of [-1, 1]) { if (!deep && Math.random() > .6) continue; const out = q * (deep ? 3 + Math.random() * 4 : 2 + Math.random() * 2); c.G.localToWorld(at.set(q * c.wid * .55, .15, -c.len * .48)); this.fx.p(0, at, { x: c.vel.x * .78 + side.x * out, y: deep ? 3.5 + Math.random() * 3 : 1.8 + Math.random() * 1.6, z: c.vel.z * .78 + side.z * out }, deep ? .6 : .45, .4, deep ? 2 : 1.3, [.74, .85, .96], deep ? .4 : .24, 14); } // the same drops and mist as any other water here
  },
  carveSpray(c) { // a wall of water on the outside of the turn
    const turn = Math.abs(c.steer || 0); if (turn > .2 && c.v > 15 && !this.icy()) { const side = (this.wk = this.wk || new THREE.Vector3()).setFromMatrixColumn(c.G.matrixWorld, 0), q = Math.sign(c.steer); for (let i = 0; i < 3; i++) { const out = q * (6 + Math.random() * 9) * turn; this.fx.p(0, c.wpos, { x: c.vel.x * .55 + side.x * out, y: 4 + Math.random() * 6 * turn, z: c.vel.z * .55 + side.z * out }, .9, .6, 3.4, [.82, .91, .97], .5, 13); } }
  },
  boating(c, dt) { // the Tidebreaker on the lake
    c.boatAt = this.time; this.carveSpray(c);
    c.nitro = Math.min(1, c.nitro + dt * .22); c.boat = (c.boat || 0) + dt; if (c.boat > 1) { c.boat = 0; this.award('stunt', 'Driving on water', 350, false); } if (this.T.wet && !(c.charged > 0) && c.boatLap !== c.lap) { c.boatLap = c.lap; this.charge(c, 'The storm water charged you up!'); }
    for (let i = 0; i < 4; i++) { const q = i % 2 ? 1 : -1; this.fx.p(0, c.wpos, { x: c.vel.x * .5 + (Math.random() - .5) * 5, y: 3 + Math.random() * 5, z: c.vel.z * .5 + q * (3 + Math.random() * 4) }, .8, .5, 3, [.8, .9, .96], .55, 13); }
  },
});
