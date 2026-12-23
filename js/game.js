// Race simulation, camera, rendering and HUD.
const LAPS = 4, CARS_ON_TRACK = 10;
const PAY = [12000, 8000, 6000, 4500, 3200, 2200, 1400, 800, 300, 0];
const WEAPONS = [
  { id: 'pistol', name: 'Roof pistol', price: 1500, ammo: 60, rate: 4, dmg: 9, range: 90, blurb: 'Cheap, accurate, reliable. Everyone starts here.' },
  { id: 'grenade', name: 'Grenades', price: 4500, ammo: 6, rate: 1, dmg: 45, range: 60, blurb: 'Lobbed ahead, or dropped behind while you look back. Hits everyone nearby.' },
  { id: 'mg', name: 'Machine gun', price: 7500, ammo: 320, rate: 13, dmg: 4.6, range: 110, blurb: 'Twin roof guns and a hail of tracers. Hold fire and sweep.' },
  { id: 'blaster', name: 'Plasma blaster', price: 14000, ammo: 70, rate: 5, dmg: 15, range: 150, blurb: 'Glowing bolts that bend toward their target.' },
  { id: 'missile', name: 'Missile launcher', price: 22000, ammo: 5, rate: .9, dmg: 80, range: 260, blurb: 'Locks on, chases, and usually ends the argument.' },
];
const SHIELDS = [{ price: 6000, cut: .4 }, { price: 14000, cut: .62 }, { price: 28000, cut: .8 }];
const RIVALS = ['Ruby Vance', 'Dex Calloway', 'Moe Tarrant', 'Skye Okafor', 'Buck Delaney', 'Inez Marlow', 'Tank Rourke', 'Juno Price', 'Cole Whitaker', 'Vera Lund', 'Ace Moreno', 'Hattie Boone'];
const upg = (id, k) => (Save.up[id] || {})[k] || 0;
function carStats(id) { const c = CARS.find(q => q.id === id), e = upg(id, 'eng'), t = upg(id, 'tire'), a = upg(id, 'armor'); return { top: c.top * (1 + e * .012), acc: c.acc * (1 + e * .07), grip: c.grip * (1 + t * .035), hp: c.hp * (1 + a * .15), nitro: 1 + upg(id, 'nitro') * .35 }; }

const Game = {
  state: 'menu', keys: {}, touch: {}, cars: [], shots: [], picks: [], shake: 0, cam: 0, time: 0, scale: 1,
  init(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NoToneMapping; r.info.autoReset = false;
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(62, 1, .35, 4200); this.scene.add(this.camera);
    const L = this.sun = new THREE.DirectionalLight(0xffffff, 3); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); L.shadow.normalBias = .05; L.shadow.bias = -.0004; const s = L.shadow.camera; s.left = s.bottom = -62; s.right = s.top = 62; s.near = 1; s.far = 420; this.scene.add(L, L.target);
    this.hemi = new THREE.HemisphereLight(0xbcd4f0, 0x4a5030, .5); this.scene.add(this.hemi); this.scene.fog = new THREE.FogExp2(0xa9bfd2, .00042);
    this.world = buildWorld(this.scene, { crowd: 1, T: { lamps: 1 } }); this.fx = new Fx(this.scene); this.skies = {};
    const rt = this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); this.comp = new EffectComposer(r, rt); this.comp.addPass(new RenderPass(this.scene, this.camera)); this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .32, .55, 1.15); this.comp.addPass(this.bloom);
    this.fin = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sp: { value: 0 }, ex: { value: 1 }, hurt: { value: 0 }, asp: { value: 1.7 }, t: { value: 0 }, warm: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D tDiffuse;uniform float sp,ex,hurt,asp,t,warm;
      vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777);const mat3 b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(b*x,0.,1.);}
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){vec2 c=v-vec2(.5,.54);float r=length(c*vec2(asp,1.)*vec2(.8,1.));float k=sp*smoothstep(.26,.95,r)*.075;vec3 s=vec3(0.);float j=h(gl_FragCoord.xy+fract(t))*.9;
      if(k>.0004){for(int i=0;i<8;i++){float f=(float(i)+j)/8.;s+=min(texture2D(tDiffuse,v-c*k*f).rgb,vec3(24.));}s/=8.;}else s=texture2D(tDiffuse,v).rgb;
      s*=ex*1.32;s=mix(s,s*vec3(1.06,1.,.93),warm);s=aces(s);float l=dot(s,vec3(.2126,.7152,.0722));s=mix(vec3(l),s,1.13);s=mix(s,s*s*(3.-2.*s),.22);
      s*=1.-.3*smoothstep(.45,1.15,r);s=mix(s,vec3(.55,.02,.01),hurt*smoothstep(.45,1.15,r)*.75);
      s=mix(s*12.92,1.055*pow(max(s,0.),vec3(1./2.4))-.055,step(.0031308,s));s+=(h(gl_FragCoord.xy+t)-.5)*.012;gl_FragColor=vec4(s,1.);}` }); this.comp.addPass(this.fin);
    
    // start at a sensible quality for this machine, then adapt; the result is remembered
    const gi = r.getContext().getExtension('WEBGL_debug_renderer_info'), gn = gi ? r.getContext().getParameter(gi.UNMASKED_RENDERER_WEBGL) : ''; const q = Save.opt.q; if (q) { this.scale = q[0]; if (q[1] === 2) this.setAA(2); } else if (/intel|mali|adreno|swiftshader|basic render/i.test(gn)) { this.setAA(2); this.scale = clamp(Math.sqrt(9e5 / (innerWidth * innerHeight)), .6, 1); }
    this.resize(); addEventListener('resize', () => this.resize()); this.setTime('day'); this.M = new THREE.Matrix4(); this.v = [0, 1, 2, 3, 4].map(() => new THREE.Vector3()); this.last = performance.now(); this.ft = 16; this.buildPicks();
    requestAnimationFrame(() => this.loop());
  },
  resize() { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 1.5) * this.scale; this.r.setPixelRatio(d); this.r.setSize(w, h, false); this.comp.setPixelRatio(d); this.comp.setSize(w, h); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.fin.uniforms.asp.value = w / h; this.ph = h * d; },
  setAA(n) { this.msaa = n; for (const r of [this.comp.renderTarget1, this.comp.renderTarget2]) { r.samples = n; r.dispose(); } },
  setTime(k) {
    const T = TIMES[k]; this.T = T; if (!this.skies[k]) { const bg = bakeSky(this.r, T), pm = new THREE.PMREMGenerator(this.r); this.skies[k] = { bg, env: pm.fromEquirectangular(bg).texture }; pm.dispose(); }
    const s = this.scene; s.background = this.skies[k].bg; s.environment = this.skies[k].env; s.environmentIntensity = T.env; s.fog.color.set(T.fog); s.fog.density = k === 'sunset' ? .0005 : .00036; this.sun.color.set(T.sunC); this.sun.intensity = T.sunI; this.sd = new THREE.Vector3(...T.sun).normalize(); this.hemi.intensity = { day: .35, sunset: 1.15, night: .3 }[k]; this.hemi.color.set({ day: 0xbcd4f0, sunset: 0xd8a89c, night: 0x9db4dc }[k]); this.world.vm.userData.glow.value = T.lamps; this.world.boards.emissiveIntensity = T.lamps * .55; this.fin.uniforms.ex.value = T.expo; this.fin.uniforms.warm.value = k === 'sunset' ? 1 : .3; this.bloom.strength = k === 'night' ? .45 : .28; this.world.fence.opacity = k === 'night' ? .4 : .5;
  },
  buildPicks() { // three kinds of pickup on the racing surface
    const col = { ammo: 0xffc81f, repair: 0x35d06a, nitro: 0x2a9dff }, g = {}; for (const k in col) { const q = new Geo(), o = { color: col[k], rough: .3, glow: .9 }; if (k === 'ammo') { for (const x of [-.32, 0, .32]) { q.cyl(.12, .12, .55, 12, { at: [x, 0, 0], color: 0xd8a040, metal: .9, rough: .25 }); q.add(new THREE.SphereGeometry(.12, 12, 8), { at: [x, .28, 0], scale: [1, 2, 1], ...o }); } } else if (k === 'repair') { q.rbox(.28, .9, .28, .05, o); q.rbox(.9, .28, .28, .05, o); } else { q.cyl(.24, .24, .75, 16, o); q.cyl(.1, .1, .2, 10, { at: [0, .47, 0], color: 0xdddddd, metal: .9, rough: .2 }); } q.add(new THREE.TorusGeometry(.95, .045, 8, 40), o); g[k] = q.build(); }
    const vm = makeVMat(); vm.userData.glow.value = 1.6; const kinds = ['ammo', 'nitro', 'repair']; for (let i = 0; i < 24; i++) { const k = kinds[i % 3], m = new THREE.Mesh(g[k], vm); m.castShadow = true; this.scene.add(m); this.picks.push({ k, m, s: 210 + i * 158, d: [-5.5, 0, 5][(i * 7 + (i / 3 | 0)) % 3], t: 0 }); }
  },
  mountGeo(id) { const g = new Geo(), K = { color: 0x1b1d20, rough: .35, metal: .8 }, S = { color: 0x777d84, rough: .25, metal: 1 }; g.cyl(.12, .16, .1, 16, { at: [0, .05, 0], ...K });
    if (id === 'pistol') { g.rbox(.1, .12, .5, .02, { at: [0, .2, -.12], ...S }); g.box(.08, .2, .12, { at: [0, .1, .08], ...K }); g.cyl(.02, .02, .08, 8, { at: [0, .2, -.4], rot: [1.57, 0, 0], ...K }); }
    if (id === 'mg') for (const x of [-.22, .22]) { g.rbox(.15, .17, .6, .03, { at: [x, .2, 0], ...K }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.cyl(.016, .016, .7, 6, { at: [x + Math.cos(a) * .05, .2 + Math.sin(a) * .05, -.6], rot: [1.57, 0, 0], ...S }); } g.cyl(.075, .075, .04, 12, { at: [x, .2, -.85], rot: [1.57, 0, 0], ...K }); g.rbox(.16, .16, .24, .03, { at: [x * 1.8, .18, .1], color: 0x5a5a32, rough: .6 }); }
    if (id === 'blaster') { g.rbox(.24, .2, .7, .06, { at: [0, .22, 0], color: 0xe8ecf0, rough: .25 }); g.cyl(.07, .09, .5, 16, { at: [0, .22, -.55], rot: [1.57, 0, 0], ...S }); for (const z of [-.42, -.56, -.7]) g.add(new THREE.TorusGeometry(.11, .02, 8, 20), { at: [0, .22, z], color: 0x20d8ff, glow: 2.5 }); g.box(.26, .04, .4, { at: [0, .24, .05], color: 0x20d8ff, glow: 2 }); }
    if (id === 'grenade') { g.rbox(.4, .24, .4, .05, { at: [0, .2, .05], color: 0x4a5230, rough: .6 }); g.cyl(.1, .1, .5, 16, { at: [0, .32, -.3], rot: [1.2, 0, 0], ...K }); }
    if (id === 'missile') for (const x of [-.24, .24]) for (const y of [.2, .44]) { g.cyl(.115, .115, 1.05, 16, { at: [x, y, 0], rot: [1.57, 0, 0], color: 0x4a5236, rough: .5 }); g.cyl(.0, .085, .24, 14, { at: [x, y, -.58], rot: [-1.57, 0, 0], color: 0xd8231c, rough: .3 }); }
    return g.build(); },
  setWeapon(i) { const P = this.P; if (!P || !P.arms[i]) return; P.wi = i; if (P.mount) P.body.remove(P.mount); P.mount = new THREE.Mesh(this.mountGeo(P.arms[i].id), vmat()); P.mount.castShadow = true; const S = P.S, C = carModel(P.id).C; P.mount.position.set(0, C.h(.5) - .01, S.L * (.5 - .5)); P.body.add(P.mount); P.mount.rotation.y = Math.PI; // modelled facing -z, cars face +z
    UI.weapons(P); },

  start(time) {
    this.clearRace(); this.setTime(time); const R = Math.random, own = CARS.findIndex(c => c.id === Save.car), nums = [3, 7, 11, 21, 24, 42, 48, 88, 99, 5, 17].sort(() => R() - .5), names = [...RIVALS].sort(() => R() - .5);
    const st = carStats(Save.car), pace = 84.6 + Math.max(0, st.top - 84) * .74 + Math.min(1.6, Math.max(0, st.grip - 1) * 6), tough = clamp((own + Save.races * .25) / 7, 0, 1);
    for (let i = 0; i < CARS_ON_TRACK; i++) {
      const me = i === CARS_ON_TRACK - 1, id = me ? Save.car : CARS[Math.min(7, Math.max(0, Math.min(own, 5) - 2) + Math.floor(R() * 5.5))].id, spec = CARS.find(c => c.id === id), num = me ? 1 : nums[i];
      const c = makeCar(id, me ? spec.colors[Save.paint[id] || 0] : spec.colors[R() * spec.colors.length | 0], num); this.scene.add(c.G);
      const row = i >> 1; Object.assign(c, { me, num, name: me ? 'You' : names[i], spec, st: me ? st : { hp: 85 + 25 * tough, top: pace, acc: 1.1, grip: 1.3 }, skill: me ? 1 : 1.012 - i * .0062 + (R() - .5) * .006, s: -70 - row * 11, d: i % 2 ? 3.2 : -3.2, v: 42, psi: 0, lap: 0, hpMax: 0, wreck: 0, inv: 0, steer: 0, spin: 0, lane: i % 2 ? 3 : -3, laneT: R() * 3, nitro: 1, arms: [], fireT: 2 + R() * 5, dmgT: 0, thr: 1, brk: 0, roll: 0, pitch: 0, mass: { jeep: 1.35, ram: 1.7 }[id] || 1, kills: 0, prog: 0, wpos: new THREE.Vector3(), vel: new THREE.Vector3(), gun: !me && R() < .3 + tough * .35 });
      c.hp = c.hpMax = c.st.hp; this.cars.push(c); if (me) this.P = c;
    }
    const P = this.P; P.arms = WEAPONS.filter(w => Save.weapons[w.id]).map(w => ({ ...w, left: w.ammo, cool: 0 })); P.cut = Save.shield ? SHIELDS[Save.shield - 1].cut : 0; if (P.arms.length) this.setWeapon(P.arms.length - 1);
    if (Save.shield) { const g = new Geo(), o = { color: 0x8a9096, rough: .3, metal: .9 }, S = P.S, C = carModel(P.id).C, w = C.w(.05) * .8; for (let k = 0; k < Save.shield; k++) g.cyl(.035, .035, w * 2, 10, { at: [0, S.r * .75 + k * .14, S.L / 2 + .1], rot: [0, 0, 1.57], ...o }); for (const x of [-.45, .45]) g.cyl(.03, .03, .16 + Save.shield * .14, 8, { at: [x, S.r * .75 + Save.shield * .06, S.L / 2 + .1], ...o }); for (const x of [1, -1]) g.cyl(.03, .03, S.L * .36, 8, { at: [x * (C.w(.5) + .04), S.r * .8, 0], rot: [1.57, 0, 0], ...o }); const m = new THREE.Mesh(g.build(), vmat()); m.castShadow = true; P.body.add(m); }
    this.rank = null; this.hurtF = 0; this.time = 0; this.count = 4.2; this.beepN = 4; this.state = 'grid'; this.shake = 0; this.done = 0; this.camPos = null; this.msgs = 0; this.picks.forEach(p => { p.t = 0; p.m.visible = true; }); this.cars.forEach(c => this.place(c, 0)); UI.hud(true); UI.weapons(P); Snd.start(); this.warm = 3;
  },
  clearRace() { for (const c of this.cars) { this.scene.remove(c.G); c.mat.userData.u.uNum.value?.dispose(); c.mat.dispose(); } for (const s of this.shots) this.scene.remove(s.m); this.cars = []; this.shots = []; this.fx.clear(); this.P = null; },

  // ---- driving ----
  gripAt(c) { return 21.4 * c.st.grip + 9.8 * Math.sin(TRK.bank(c.s)); },
  drive(c, dt, inp) {
    const k = TRK.k(c.s), off = c.d < -TRK.W / 2 - TRK.APRON, top = c.st.top * (c.draft ? 1.035 : 1) * (inp.nitro ? 1.1 : 1), aMax = 9.5 * c.st.acc + (inp.nitro ? 9 : 0) + (c.draft ? 2.5 : 0);
    c.thr = inp.thr; c.brk = inp.brk; const vr = c.v / top; let a = inp.thr * aMax * (1 - Math.pow(vr, 3)); if (vr > 1) a = -(c.v - top) * .8 - (inp.thr ? 0 : 1); if (!inp.thr) a -= 1.6 + c.v * .022; a -= inp.brk * 22; if (off) a -= c.v * .2; if (c.hp < c.hpMax * .3) a -= c.v * .006;
    c.steer = damp(c.steer, inp.steer, 9, dt); const grip = this.gripAt(c) * (off ? .55 : 1) * (inp.brk ? .93 : 1), want = c.steer * Math.min(1.5, 30 / Math.max(c.v, 12)) * .62;
    let yaw = want - k * c.v * inp.assist - c.psi * (Math.abs(c.steer) > .1 ? 1.1 : 2.6); const lim = grip / Math.max(c.v, 8); c.slip = Math.max(0, Math.abs(yaw) - lim) / lim; yaw = clamp(yaw, -lim, lim); if (c.slip > 0) a -= c.slip * 9;
    c.v = Math.max(0, c.v + a * dt); c.psi = clamp(c.psi + (yaw + k * c.v) * dt, -.6, .6); c.ax = a; c.yaw = yaw + k * c.v;
    const rad = 1 + k * c.d * .92; c.s += c.v * Math.cos(c.psi) / rad * dt; c.d += c.v * Math.sin(c.psi) * dt;
  },
  bounds(c) {
    const lim = TRK.W / 2 - c.wid / 2 + .42, m = TRK.wrap(c.s), hm = Math.min(m, TRK.LEN - m), inn = hm < 440 ? -TRK.W / 2 - 30 : -TRK.W / 2 - 24;
    for (const [hit, at, sg] of [[c.d > lim, lim, 1], [c.d < inn, inn, -1]]) if (hit) { const vn = Math.max(0, c.v * Math.sin(c.psi) * sg); c.d = at; const p = this.v[0]; TRK.pos(c.s, at + sg * c.wid / 2, .5, p); if (vn > 2.2) { this.hurt(c, Math.pow(vn, 1.35) * 1.15, null, 1); c.v *= 1 - Math.min(.45, vn * .022); this.fx.sparks(p, c.vel, 8 + vn * 2, 9); if (c.me) { this.shake = Math.min(1.2, vn * .09); Snd.play('crash', Math.min(1, vn / 12)); } } else { c.v *= .9988; if (Math.random() < .5 && c.v > 20) this.fx.sparks(p, c.vel, 2, 4); if (c.me && Math.random() < .3) { Snd.play('scrape'); this.shake = Math.max(this.shake, .08); } } c.psi = -c.psi * .35 - sg * .004; }
  },
  hurt(c, dmg, by, crash) { if (c.wreck > 0 || c.inv > 0 || this.state === 'grid' || c.out) return; if (crash) dmg *= (1 - (c.cut || 0)) * (c.me || by ? 1 : .3); /* rivals rarely wreck each other */ if (c.me) { this.hurtF = Math.min(.75, (this.hurtF || 0) + dmg * .014); if (!crash) Snd.play('hit'); } c.hp -= dmg; if (by) c.lastBy = by; if (c.hp <= 0) this.wreck(c, by || null); },
  wreck(c, by) { c.hp = 0; c.wreck = 3.6; c.wv = c.v; c.jump = 7 + Math.random() * 4; c.wy = 0; c.wr = 0; c.ww = (Math.random() < .5 ? -1 : 1) * (5 + Math.random() * 4); this.fx.boom(c.wpos.clone().setY(c.wpos.y + .8), c.vel, 1.25); const n = this.near(c); Snd.play('boom', n); this.shake = Math.max(this.shake, n * .9); if (by && by.me) { by.kills++; UI.msg(`You wrecked ${c.name}!`); } else if (c.me) UI.msg(by ? `${by.name} took you out` : 'Wrecked!'); },
  near(c) { return clamp(1.15 - c.wpos.distanceTo(this.P.wpos) / 160, 0, 1); },
  gap(a, b) { let g = a.s - b.s; g -= Math.round(g / TRK.LEN) * TRK.LEN; return g; },
  ai(c, dt) {
    const P = this.P, lead = c.prog - P.prog; let pace = c.st.top * c.skill; if (!c.me && this.state !== 'grid') pace *= 1 - clamp(lead / 420, -.05, .035); const k = TRK.k(c.s + 25); c.laneT -= dt;
    if (c.laneT < 0) { c.laneT = 2 + Math.random() * 4; c.lane = k > .001 ? [-5.2, -2, 1.5, 5][Math.random() * 4 | 0] : [-6, -3, 0, 3, 6][Math.random() * 5 | 0]; }
    let block = 0, L = 0, Rr = 0; for (const o of this.cars) { if (o === c) continue; const g = this.gap(o, c); if (g > 0 && g < 9 + Math.max(0, c.v - o.v) * 1.6 + 8 && Math.abs(o.d - c.d) < 2.5) block = Math.max(block, o.v < c.v + 1 ? 1 : .3); if (Math.abs(g) < 8) { if (o.d < c.d && o.d > c.d - 4.6) L = 1; if (o.d > c.d && o.d < c.d + 4.6) Rr = 1; } }
    let tgt = c.lane; if (block) { tgt = !L && c.d > -4.5 ? c.d - 4 : !Rr && c.d < 5 ? c.d + 4 : c.d; c.lane = tgt; c.laneT = 1.5; } if (L && tgt < c.d) tgt = c.d; if (Rr && tgt > c.d) tgt = c.d; tgt = clamp(tgt, -7.4, 7); const e = tgt - c.d;
    const want = clamp(e * .02, -.055, .055), corner = Math.sqrt(this.gripAt(c) / Math.max(k, 1e-5)) * .985; const vt = Math.min(pace, corner), over = c.v - vt, boxed = block && L && Rr;
    return { thr: over < 0 && !boxed ? 1 : 0, brk: over > 5 ? .5 : boxed ? .25 : 0, steer: clamp((want - c.psi) * 14, -1, 1), assist: 1, nitro: false };
  },
  input(dt) { const K = this.keys, T = this.touch, P = this.P, st = (K.right ? 1 : 0) - (K.left ? 1 : 0) || T.steer || 0, n = (K.nitro || T.nitro) && P.nitro > .02; if (n && !P.nOn) Snd.play('nitro'); P.nOn = n; if (n) P.nitro = Math.max(0, P.nitro - dt / (3.2 * P.st.nitro)); else P.nitro = Math.min(1, P.nitro + dt * .02); return { thr: K.brk || T.brk ? 0 : K.gas || T.on ? 1 : 0, brk: K.brk || T.brk ? 1 : 0, steer: st, assist: Save.opt.assist ? 1 : .72, nitro: n }; },
  collide() {
    const A = this.cars; for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const a = A[i], b = A[j]; if (a.wreck || b.wreck) continue; const g = this.gap(b, a), dd = b.d - a.d, ol = (a.len + b.len) / 2 * .97 - Math.abs(g), ow = (a.wid + b.wid) / 2 * .97 - Math.abs(dd); if (ol <= 0 || ow <= 0) continue; const ma = b.mass / (a.mass + b.mass), mb = 1 - ma; let hit;
      if (ow < ol) { const sg = Math.sign(dd) || 1; a.d -= sg * ow * ma; b.d += sg * ow * mb; const va = a.v * Math.sin(a.psi), vb = b.v * Math.sin(b.psi), rv = (va - vb) * sg; hit = Math.max(0, rv); if (rv > 0) { a.psi -= sg * rv * 1.3 * ma / Math.max(a.v, 15); b.psi += sg * rv * 1.3 * mb / Math.max(b.v, 15); } }
      else { const sg = Math.sign(g) || 1, rv = (a.v - b.v) * sg; a.s -= sg * ol * ma; b.s += sg * ol * mb; hit = Math.max(0, rv); if (rv > 0) { a.v -= sg * rv * 1.25 * ma; b.v += sg * rv * 1.25 * mb; if (rv > 5) { const q = (Math.random() - .5) * .05; b.psi += q; a.psi -= q; } } }
      if (hit > 1.6) { const d = Math.pow(hit, 1.3) * .85; this.hurt(a, d * ma * (a.me ? .9 : 1.5), b.me ? b : null, 1); this.hurt(b, d * mb * (b.me ? .9 : 1.5), a.me ? a : null, 1); const p = a.wpos.clone().lerp(b.wpos, .5); p.y += .5; this.fx.sparks(p, a.vel, 6 + hit, 7); if (a.me || b.me) { this.shake = Math.max(this.shake, Math.min(.8, hit * .07)); Snd.play('crash', Math.min(1, hit / 10)); } } }
  },
  // ---- weapons ----
  target(c, back, range) { let best = null, bs = 1e9; for (const o of this.cars) { if (o === c || o.wreck) continue; const g = this.gap(o, c) * (back ? -1 : 1); if (g < 4 || g > range) continue; const off = Math.abs(o.d - c.d - c.psi * g); if (off > 2 + g * .055) continue; const sc = g + off * 9; if (sc < bs) { bs = sc; best = o; } } return best; },
  muzzle(c) { const p = new THREE.Vector3(0, c.top + .22, -0); if (c.me && c.mount) p.set(0, c.mount.position.y + .22, .9); return c.body.localToWorld(p); },
  fire(c, w, back) {
    const t = this.target(c, back, w.range), m = this.muzzle(c), dir = c.vel.clone().normalize().multiplyScalar(back ? -1 : 1), n = c.me ? 1 : this.near(c) * .6;
    if (w.id === 'pistol' || w.id === 'mg') { const e = t ? t.wpos.clone().add(new THREE.Vector3((Math.random() - .5) * .9, .5 + Math.random() * .5, (Math.random() - .5) * .9)) : m.clone().addScaledVector(dir, 90); this.fx.beam(m.clone().lerp(e, .04), e, w.id === 'mg' ? 0xffc060 : 0xffe0a0, w.id === 'mg' ? .045 : .06); this.fx.p(1, m, c.vel, .05, w.id === 'mg' ? .8 : 1, .3, [5, 3, 1], 1); if (t) { this.fx.sparks(e, t.vel, 4, 6); this.hurt(t, w.dmg * (c.me ? 1 : .55), c); } Snd.play(w.id, n); }
    else { const s = { w, c, t, back, s: c.s + (back ? -3 : 3), d: c.d, h: c.top + .25, life: w.id === 'grenade' ? 1.15 : 3.4, v: c.v + (back ? -40 : w.id === 'blaster' ? 105 : w.id === 'missile' ? 62 : 34), vh: w.id === 'grenade' ? 7 : 0, dr: c.psi * c.v };
      if (w.id === 'grenade' && back) s.v = c.v - 26; let g; if (w.id === 'blaster') { g = new THREE.Mesh(this.bg || (this.bg = new THREE.CapsuleGeometry(.09, 1.5, 4, 10).rotateX(Math.PI / 2)), this.bm || (this.bm = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 9, 12), fog: false }))); } else if (w.id === 'missile') { const q = new Geo(); q.cyl(.1, .1, 1, 12, { rot: [1.57, 0, 0], color: 0xe8e8e8, rough: .3 }); q.cyl(0, .1, .3, 12, { at: [0, 0, -.65], rot: [-1.57, 0, 0], color: 0xd8231c }); for (const a of [0, 1.57]) q.box(.5, .02, .25, { at: [0, 0, .45], rot: [0, 0, a], color: 0x333333 }); g = new THREE.Mesh(this.mg || (this.mg = q.build()), vmat()); } else g = new THREE.Mesh(this.gg || (this.gg = new THREE.IcosahedronGeometry(.17, 2)), this.gm || (this.gm = new THREE.MeshStandardMaterial({ color: 0x3c4426, roughness: .5, emissive: 0xff2200, emissiveIntensity: .6 })));
      s.m = g; this.scene.add(g); this.shots.push(s); if (w.id === 'grenade') Snd.play('throw', n); else Snd.play(w.id, n); this.fx.p(1, m, c.vel, .09, 1.3, .4, w.id === 'blaster' ? [.5, 3, 5] : [5, 3, 1], 1); }
  },
  blast(p, s, d, c, dmg, r) { this.fx.boom(p, c.vel.clone().multiplyScalar(.5), 1); const n = clamp(1.1 - p.distanceTo(this.P.wpos) / 150, 0, 1); Snd.play('boom', n); this.shake = Math.max(this.shake, n * .55); for (const o of this.cars) { if (o === c) continue; let g = o.s - s; g -= Math.round(g / TRK.LEN) * TRK.LEN; const q = Math.hypot(g, o.d - d); if (q < r) { this.hurt(o, dmg * (1 - .6 * q / r) * (c.me ? 1 : .5), c); o.psi += Math.sign(o.d - d || 1) * .06; o.v *= .93; } } },
  updShots(dt) {
    for (const q of this.shots) { q.life -= dt; q.s += q.v * dt; const p = q.m.position; if (q.w.id === 'grenade') { q.vh -= 16 * dt; q.h = Math.max(.2, q.h + q.vh * dt); if (q.h <= .2) q.vh = Math.abs(q.vh) * .3; q.d = clamp(q.d + q.dr * dt, -30, 8); } else { q.h = damp(q.h, .8, 3, dt); if (q.t && !q.t.wreck) q.d += clamp(q.t.d - q.d, -1, 1) * Math.min(1, dt * 4) * (q.w.id === 'missile' ? 5 : 3.5); if (q.w.id === 'missile') q.v += 30 * dt; } TRK.pos(q.s, q.d, q.h, p); TRK.basis(q.s, q.d, this.M); q.m.quaternion.setFromRotationMatrix(this.M);
      if (q.w.id === 'missile') { this.fx.p(1, p, q.c.vel, .16, .9, .2, [4, 2, .6], .9); if (Math.random() < .8) this.fx.smoke(p, { x: 0, y: 0, z: 0 }, .7, .55, .4, 1.3); } if (q.w.id === 'grenade') q.m.rotateX(this.time * 9);
      let hit = null; for (const o of this.cars) { if (o === q.c || o.wreck) continue; let g = o.s - q.s; g -= Math.round(g / TRK.LEN) * TRK.LEN; if (Math.abs(g) < 2.6 + Math.abs(q.v - o.v) * dt * .5 && Math.abs(o.d - q.d) < 1.35 && q.h < 2.4) { hit = o; break; } }
      if (hit || q.life <= 0) { q.dead = 1; if (q.w.id === 'blaster') { if (hit) { this.hurt(hit, q.w.dmg, q.c); for (let i = 0; i < 10; i++) this.fx.p(1, p, { x: hit.vel.x + (Math.random() - .5) * 9, y: Math.random() * 6, z: hit.vel.z + (Math.random() - .5) * 9 }, .3, .5, .1, [.6, 3.5, 5], 1); } } else this.blast(p.clone(), q.s, q.d, q.c, q.w.dmg, q.w.id === 'missile' ? 8 : 11); this.scene.remove(q.m); } } this.shots = this.shots.filter(q => !q.dead);
  },
  // ---- one simulation step ----
  step(dt) {
    const P = this.P, racing = this.state === 'race', grid = this.state === 'grid'; if (racing) this.time += dt;
    for (const c of this.cars) { c.draft = 0; for (const o of this.cars) if (o !== c && !o.wreck) { const g = this.gap(o, c); if (g > 4 && g < 34 && Math.abs(o.d - c.d) < 1.7) c.draft = 1; } }
    for (const c of this.cars) {
      c.inv = Math.max(0, c.inv - dt);
      if (c.wreck > 0) { c.wreck -= dt; c.v = damp(c.v, 0, .75, dt); c.s += c.v * dt; c.d = clamp(c.d - dt * 1.6, -14, 7); c.jump -= 15 * dt; c.wy = Math.max(0, c.wy + c.jump * dt); if (c.wy === 0 && c.jump < 0) { c.jump *= -.35; c.ww *= .55; if (c.v > 8) this.fx.sparks(c.wpos, c.vel, 6, 8); } c.wr += c.ww * dt; if (Math.random() < .75) { this.fx.smoke(c.wpos, { x: c.vel.x * .3, y: 2, z: c.vel.z * .3 }, 1.5, .05, .55, 1.8); this.fx.p(1, c.wpos, { x: c.vel.x * .6, y: 2.5, z: c.vel.z * .6 }, .45, 1.6, .5, [2.4, .8, .15], .7); } if (c.wreck <= 0) { c.wreck = 0; c.hp = c.hpMax * (c.me ? .7 : .8); c.inv = 2.6; c.v = 48; c.psi = 0; c.wy = c.wr = 0; c.d = clamp(c.d, -7, 6); } continue; }
      let inp; if (grid) inp = { thr: 0, brk: 0, steer: clamp(-c.psi * 10, -1, 1), assist: 1 }; else if (c.me && !this.auto && !c.out) inp = this.input(dt); else inp = this.ai(c, dt); if (grid) { c.v = 42; } this.drive(c, dt, inp); if (grid) c.v = 42; if (c.out) c.v = Math.min(c.v, 62); this.bounds(c);
      if (!grid && !c.out && c.gun) { c.fireT -= dt; if (c.fireT < 0) { const t = this.target(c, false, 60); if (t && this.time > 8) { c.burst = (c.burst || 0) + 1; this.fire(c, WEAPONS[2], false); c.fireT = c.burst > 7 ? (c.burst = 0, 6 + Math.random() * 8) : .1; } else c.fireT = .8; } }
      if (c.hp < c.hpMax * .45 && Math.random() < .35) this.fx.smoke(c.body.localToWorld(new THREE.Vector3(0, .9, c.len * .36)), c.vel.clone().multiplyScalar(.7), .7, .12, .3 * (1 - c.hp / c.hpMax), .9);
      if (c.slip > .12 && c.v > 25) for (const w of [2, 3]) if (Math.random() < .5) this.fx.smoke(c.wheels[w].h.getWorldPosition(new THREE.Vector3()), c.vel.clone().multiplyScalar(.45), .55, .75, .16, .7);
      if (c.d < -TRK.W / 2 - TRK.APRON && c.v > 15 && Math.random() < .6) this.fx.p(0, c.wpos, { x: c.vel.x * .4, y: 2, z: c.vel.z * .4 }, .9, .7, 3, [.22, .17, .09], .35);
    }
    this.collide(); this.updShots(dt);
    if (P && !grid) { for (const w of P.arms) w.cool = Math.max(0, w.cool - dt); const w = P.arms[P.wi]; if (w && !P.wreck && !P.out && (this.keys.fire || this.touch.fire || this.autoFire) && w.cool <= 0) { if (w.left > 0) { w.cool = 1 / w.rate; w.left--; this.fire(P, w, this.keys.back || this.touch.back); UI.ammo(P); } else if (!w.told) { w.told = 1; UI.msg(`${w.name} empty. Grab yellow ammo rings.`); } }
      for (const q of this.picks) { if (q.t > 0) { q.t -= dt; if (q.t <= 0) q.m.visible = true; continue; } let g = P.s - q.s; g -= Math.round(g / TRK.LEN) * TRK.LEN; if (Math.abs(g) < 3 && Math.abs(P.d - q.d) < 1.9 && !P.wreck && !P.out) { q.t = 16; q.m.visible = false; Snd.play('pick'); if (q.k === 'ammo') { P.arms.forEach(a => { a.left = Math.min(a.ammo, a.left + Math.ceil(a.ammo * .4)); a.told = 0; }); UI.msg(P.arms.length ? 'Ammo +40%' : 'Ammo: buy a weapon in the shop'); UI.ammo(P); } else if (q.k === 'repair') { P.hp = Math.min(P.hpMax, P.hp + P.hpMax * .3); UI.msg('Repaired +30%'); } else { P.nitro = Math.min(1, P.nitro + .5); UI.msg('Nitro +50%'); } } } }
    for (const c of this.cars) { c.prog = c.s; if (!c.fin && c.s >= LAPS * TRK.LEN) { c.fin = this.time; c.place = this.cars.filter(o => o.fin).length; } }
    this.rank = [...this.cars].sort((a, b) => (a.fin && b.fin) ? a.fin - b.fin : a.fin ? -1 : b.fin ? 1 : b.prog - a.prog);
    if (racing && P.fin && !P.out) { P.out = 1; this.finish(); }
    const lap = clamp(Math.floor(P.s / TRK.LEN) + 1, 1, LAPS); if (racing && lap > P.lap) { P.lap = lap; if (lap > 1) UI.msg(lap === LAPS ? 'White flag. Last lap!' : `Lap ${lap} of ${LAPS}`, 1); }
  },
  finish() { Save.opt.q = [this.scale, this.msaa || 4]; const place = this.rank.indexOf(this.P); this.state = 'over'; Save.races++; if (!place) Save.wins++; Save.money += PAY[place]; const t = this.time; if (!Save.best || t < Save.best) Save.best = t; save(); this.result = { place, pay: PAY[place], t }; Snd.play('go'); setTimeout(() => UI.results(this.result, this.rank), 1800); },
  // ---- put a car in the world ----
  place(c, dt) {
    const g = c.G, p = this.v[1]; TRK.pos(c.s, c.d, 0, p); TRK.basis(c.s, c.d, this.M); const old = this.v[2].copy(c.wpos); g.position.copy(p); g.position.y += c.wy || 0; g.quaternion.setFromRotationMatrix(this.M); g.rotateY(Math.PI - c.psi); // models face +z
    if (dt > 0) { c.vel.copy(p).sub(old).divideScalar(dt); if (c.vel.length() > 200) c.vel.set(0, 0, 0); } c.wpos.copy(p);
    const lat = clamp((c.yaw || 0) * c.v / 30, -1, 1); c.roll = damp(c.roll, -lat * .045 + (c.steer || 0) * -.02, 6, dt); c.pitch = damp(c.pitch, clamp((c.ax || 0) / 22, -1, 1) * -.022, 5, dt); const j = c.v * .00006 * (this.warmed ? 1 : 0); c.body.rotation.set(c.pitch + (Math.random() - .5) * j, 0, c.roll + (c.wr || 0)); if (c.wreck) { c.body.rotation.y = c.wr * .6; } c.body.position.y = (Math.random() - .5) * j * 2 + (c.wreck ? .5 * Math.abs(Math.sin(c.wr / 2)) : 0);
    c.spin += Math.min(c.v / c.S.r, 47) * dt; for (const w of c.wheels) { w.sp.rotation.x = c.spin; if (w.front) w.h.rotation.y = -(c.steer || 0) * .16 + (c.yaw ? clamp(TRK.k(c.s) * 6, 0, .08) : 0); }
    const u = c.mat.userData.u; u.uDmg.value = damp(u.uDmg.value, c.wreck ? 1 : (1 - c.hp / c.hpMax) * .8, 4, dt || 1); u.uBrake.value = c.brk ? 3 : this.T.lamps ? 1 : .55; u.uHead.value = this.T.lamps ? 2.4 : 1.1; g.visible = !(c.inv > 0 && Math.sin(c.inv * 26) > .55);
  },
  view(dt) {
    const P = this.P, C = this.camera, a = this.v, big = P.S.block ? 1 : 0, back = (this.keys.back || this.touch.back) && !P.out; TRK.basis(P.s, P.d, this.M); const up = a[0].setFromMatrixColumn(this.M, 1); let pos = a[1], look = a[2], fov;
    this.cd = this.cd == null || !this.camPos ? P.d : damp(this.cd, P.d, 5.5, dt); const v = P.v / 90;
    if (P.out || this.orbit) { const t = performance.now() / 1000 * .35; const o = P.G.localToWorld(new THREE.Vector3(Math.sin(t) * 6.2, 1.5 + big * .5, Math.cos(t) * 7)); pos.copy(o); look.copy(P.wpos).addScaledVector(up, .7); fov = 46; }
    else if (this.cam === 1 && !back) { pos.copy(P.body.localToWorld(new THREE.Vector3(0, P.top * (P.S.block ? .86 : .83) + .12, P.len * (P.S.block ? .22 : .16)))); TRK.pos(P.s + 26, P.d + P.psi * 26 - TRK.k(P.s + 13) * 0, .9, look); fov = 70 + v * 8; }
    else { const D = (6.9 + big * 1.7 + v * .7 - clamp(P.ax || 0, -8, 12) * .035) * (back ? -1 : 1); TRK.pos(P.s - D, lerp(P.d, this.cd, .85) - (back ? 0 : P.psi * D * .4), 2.35 + big * .8, pos); TRK.pos(P.s + 9 * (back ? -1 : 1), P.d + (back ? 0 : P.psi * 7), 1.0 + big * .4, look); fov = 58 + v * 13 + (P.nOn ? 7 : 0); }
    if (!P.out && !this.orbit && this.cam !== 1 && this.camPos && pos.distanceTo(this.camPos) < 30 && !back) { /* follow exactly along the track so speed feels steady */ }
    this.camPos = (this.camPos || new THREE.Vector3()).copy(pos); this.shake = Math.max(0, this.shake - dt * 1.9); const sh = this.shake * this.shake * .55 + v * v * .006; pos.x += (Math.random() - .5) * sh; pos.y += (Math.random() - .5) * sh; C.position.copy(pos); this.ups = (this.ups || new THREE.Vector3(0, 1, 0)).lerp(up, 1 - Math.exp(-7 * dt)).normalize(); C.up.set(0, 1, 0).lerp(this.ups, .72).normalize(); C.lookAt(look); this.fv = this.fv == null ? fov : damp(this.fv, fov, 6, dt); if (Math.abs(this.fv - C.fov) > .02) { C.fov = this.fv; C.updateProjectionMatrix(); }
    const f = a[3].copy(P.wpos).addScaledVector(a[4].subVectors(look, pos).setY(0).normalize(), 38); const tx = 124 / 2048, sx = Math.round(f.x / tx / 8) * tx * 8, sz = Math.round(f.z / tx / 8) * tx * 8; this.sun.target.position.set(sx, 0, sz); this.sun.position.set(sx, 0, sz).addScaledVector(this.sd, 210);
    const U = this.fin.uniforms; this.hurtF = Math.max(0, (this.hurtF || 0) - dt * 1.6); U.hurt.value = this.hurtF + (P.hp < P.hpMax * .25 && !P.wreck ? .25 + .15 * Math.sin(performance.now() / 160) : 0); U.sp.value = P.out || back ? 0 : clamp(v - .35, 0, 1) * (P.nOn ? 2.1 : 1); U.t.value = performance.now() / 1000 % 10;
  },
  loop() {
    requestAnimationFrame(() => this.loop()); const now = performance.now(); let dt = Math.min(.1, (now - this.last) / 1000); this.last = now; if (this.state === 'menu' || this.paused) return; this.frame(dt, now);
  },
  frame(dt, now) {
    const P = this.P;
    if (this.warm > 0) { this.warm--; dt = 0; } else if (dt > 0 && !this.fixed) { this.ft = lerp(this.ft, dt * 1000, .05); this.ftN = (this.ftN || 0) + 1; if (this.ftN > 45) { if (this.ft > 21 && this.msaa !== 2) { this.setAA(2); this.ftN = 0; } else if (this.ft > 25 && this.scale > .55) { this.scale = Math.max(.55, this.scale * .88); this.resize(); this.ftN = 0; } else if (this.ft < 15 && this.scale < 1) { this.scale = Math.min(1, this.scale * 1.08); this.resize(); this.ftN = 20; } } }
    if (this.state === 'grid' && dt) { this.count -= dt; const n = Math.ceil(this.count - .6); if (n < this.beepN && n >= 0) { this.beepN = n; UI.count(n); Snd.play(n ? 'beep' : 'go'); if (!n) this.state = 'race'; } }
    let left = dt * (this.rate || 1); while (left > 1e-5) { const h = Math.min(left, 1 / 60); this.step(h); left -= h; }
    this.warmed = dt > 0; for (const c of this.cars) this.place(c, dt); this.view(dt); this.world.update(dt, now / 1000); this.world.excite.value = this.P.out || P.s < 200 || P.lap === LAPS ? .4 : .2; this.fx.update(dt, this.ph / (2 * Math.tan(this.camera.fov * Math.PI / 360)));
    for (const q of this.picks) if (q.m.visible) { TRK.pos(q.s, q.d, 1.15 + Math.sin(now / 400 + q.s) * .12, q.m.position); TRK.basis(q.s, q.d, this.M); q.m.quaternion.setFromRotationMatrix(this.M); q.m.rotateY(now / 700); }
    if (dt) { const v = P.v / 95, gears = 6, gv = clamp(P.v / P.st.top, 0, .999) * gears, rpm = P.v < 1 ? .1 : .35 + .65 * Math.pow(gv % 1 * .55 + .45 * (Math.floor(gv) / gears), .9); let near = null, nd = 1e9; for (const o of this.cars) if (o !== P) { const q = o.wpos.distanceTo(P.wpos); if (q < nd) { nd = q; near = o; } } const m = TRK.wrap(P.s), hm = Math.min(m, 4000 - m); Snd.drive(rpm, P.thr, clamp(v, 0, 1.2), smooth(900, 350, hm), clamp((P.slip || 0) * 3, 0, 1), clamp(1 - nd / 45, 0, 1), near ? clamp((near.d - P.d) / 5, -1, 1) : 0, near ? near.v / 90 : 0); }
    UI.tick(this, now); this.r.info.reset(); this.comp.render(dt);
  },
  stop() { this.state = 'menu'; Snd.quiet(); UI.hud(false); this.clearRace(); },
};
