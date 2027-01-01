// The speedway: a 2.5 mile tri-oval. Lap order: start line in the tri-oval (slight curve), short chute,
// turns 1-2 (31 degree banking), the long back stretch, turns 3-4, then back to the tri-oval.
// Everything uses track coordinates: s = metres along the lap, d = metres right of the centre line (outside wall is +d).
const TRK = TRACK === 'eight' ? eightTrack() : ROAD ? roadTrack() : (() => {
  const LEN = 4000, W = 18, APRON = 7, triA = 13 * Math.PI / 180, turnA = Math.PI - triA, DS = 1, N = LEN / DS;
  // curvature along half a lap: half tri-oval bend, chute, eased turn, half the back stretch
  const triL = 95, ease = 90, R = 262, turnL = turnA * R + ease; // easing adds length but no extra angle
  const trap = (s, s0, L, k, e) => { const x = s - s0; return x < 0 || x > L ? 0 : k * Math.min(1, x / e, (L - x) / e); };
  const kap = (s, chute) => trap(s, -triL, 2 * triL, triA / (triL - 20), 40) + trap(s, triL + chute, turnL, 1 / R, ease);
  const run = chute => { let x = 0, y = 0, h = 0; for (let i = 0; i < N / 2; i++) { h += kap((i + .5) * DS, chute) * DS; x += Math.cos(h) * DS; y += Math.sin(h) * DS; } return { x, h }; };
  let lo = 50, hi = 900; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; run(m).x > 0 ? hi = m : lo = m; } const chute = (lo + hi) / 2;
  const X = new Float32Array(N + 1), Z = new Float32Array(N + 1), HD = new Float32Array(N + 1), K = new Float32Array(N + 1), BK = new Float32Array(N + 1);
  const deg = Math.PI / 180, t1 = triL + chute, t2 = t1 + turnL; let x = 0, z = 0, h = 0;
  const half = run(chute), fix = (Math.PI - half.h) / (N / 2);
  for (let i = 0; i <= N; i++) {
    const s = i * DS, m = s <= LEN / 2 ? s : LEN - s; X[i] = x; Z[i] = -z; HD[i] = h; K[i] = kap(m, chute) + fix;
    BK[i] = deg * (3 + 15 * smooth(triL + 150, triL - 20, m) + 28 * smooth(t1 - 70, t1 + 90, m) * smooth(t2 + 70, t2 - 90, m));
    const mk = (s + .5) <= LEN / 2 ? s + .5 : LEN - s - .5; h += (kap(mk, chute) + fix) * DS; x += Math.cos(h) * DS; z += Math.sin(h) * DS;
  }
  const ex = X[N], ez = Z[N]; for (let i = 0; i <= N; i++) { X[i] -= ex * i / N; Z[i] -= ez * i / N; }
  const wrap = s => ((s % LEN) + LEN) % LEN;
  const at = (A, s) => { s = wrap(s) / DS; const i = s | 0; return lerp(A[i], A[Math.min(N, i + 1)], s - i); };
  // World position. Pivot is the inside edge of the racing surface, so the banking rises toward the wall.
  const pos = (s, d, up = 0, out = new THREE.Vector3(), soft) => { // soft: see leanAt in util.js
    const hd = at(HD, s), b = at(BK, s), c = Math.cos(b), n = Math.sin(b); let e = d + W / 2, off, y;
    if (e >= 0) { off = -W / 2 + Math.min(e, W + 1) * c + Math.max(0, e - W - 1); y = Math.min(e, W + 1) * n; if (e > W + 1) y = Math.max(-.5, y - (e - W - 1) * .33 + .2 * (soft ? smooth(0, 2.5, e - W - 1) : 1)); }
    else { off = d; y = e > -APRON ? e * .035 * (b / deg / 31) : -APRON * .035 * (b / deg / 31); }
    const nx = Math.sin(hd), nz = Math.cos(hd); // right-hand normal
    out.set(at(X, s) + nx * off, y, at(Z, s) + nz * off); if (up) { const k = leanAt(e, W + 1, soft); out.y += up * lerp(1, c, k); if (k) { out.x -= nx * n * up * k; out.z -= nz * n * up * k; } }
    return out;
  };
  const a = [0, 1, 2, 3].map(() => new THREE.Vector3());
  // Orientation of something sitting on the surface: columns are right, up, back
  const basis = (s, d, m = new THREE.Matrix4()) => { pos(s + 1.4, d, 0, a[0]).sub(pos(s - 1.4, d, 0, a[1])).normalize(); pos(s, d + .8, 0, a[2]).sub(pos(s, d - .8, 0, a[3])).normalize(); const up = a[1].crossVectors(a[2], a[0]).normalize(); a[2].crossVectors(a[0], up); return m.makeBasis(a[2], up, a[3].copy(a[0]).negate()); };
  return { laps: 4, par: 192, LEN, W, APRON, wrap, pos, basis, k: s => at(K, s), bank: s => at(BK, s), head: s => at(HD, s), t1, t2, triL, chute, X, Z, N };
})();

TRK.MOD ??= TRK.LEN; TRK.LAP ??= TRK.LEN; TRK.END ??= TRK.LEN * TRK.laps; // MOD: distances repeat after this much road. LAP: one lap, or one stage of a long course. END: the finish

// Lap position folded so both sides of the start line read the same (0 = start line, 2000 = middle of the back stretch)
const foldS = s => { const m = TRK.wrap(s); return Math.min(m, TRK.LEN - m); };
const LAKE = TRACK !== 'oval' ? { inside: () => false } : (() => { // infield lake; its shape is shared by the 3D model and the splash check
  const c = TRK.pos(2000, -TRK.W / 2 - 148), r = a => 1 + .07 * Math.sin(a * 3 + 1) + .05 * Math.sin(a * 5);
  // p runs along the back stretch, q towards it. Besides the round middle, a long arm at each end runs on along the straight, so a boat has real water ahead of it
  const has = (p, q) => { if (Math.hypot(p / 330, q / 92) < r(Math.atan2(q / 92, p / 330))) return true; const a = Math.abs(p), end = p < 0 ? 610 : 530; if (a <= 230 || a >= end) return false; const o = q - 10 - 5 * Math.sin(p * .031), k = Math.sqrt(1 - (Math.max(0, a - end + 80) / 80) ** 2); return o > -62 * k && o < (62 + 30 * smooth(245, 320, p) * smooth(505, 420, p) /* the near arm comes closer to the road, to be reached in time at speed */) * k; };
  const outline = () => { const top = [], low = []; for (let p = -609; p <= 529; p += p < -580 || p >= 499 ? 2.9 : 7) { let a = null, b = null; for (let q = -130; q <= 130; q += .5) if (has(p, q)) { a = a ?? q; b = q; } if (a != null) { low.push([p, a]); top.push([p, b]); } } return [...low, ...top.reverse()]; };
  return { x: c.x, z: c.z, outline, inside: (x, z) => has(x - c.x, c.z - z) };
})();
// Pit lane: runs behind the pit wall, with a curved road in and out
const PIT = TRACK !== 'oval' ? { half: -1e9, end: -1e9, wall: -99, c: () => -48, on: () => false } : { half: 430, end: 620, wall: -TRK.W / 2 - 31.6, c: s => lerp(-13, -48, smooth(620, 430, foldS(s))), on(s, d, w = 6.5) { const m = foldS(s); return m < 430 ? d < -41 && d > -66.5 : m < 620 && Math.abs(d - this.c(s)) < w; } };
// Dirt road off the back stretch that jumps the corner of the lake
const DIRT = TRACK !== 'oval' ? { s0: 1e9, s3: -1, b: 1e9, d: () => 0, on: () => false } : { s0: 1470, s1: 1880, s2: 2190, s3: 2560, d: s => { s = TRK.wrap(s); return lerp(-12.5, -71, smooth(1470, 1880, s) * smooth(2560, 2190, s)); }, on(s, d, w = 6.8) { s = TRK.wrap(s); return s > 1470 && s < 2560 && Math.abs(d - this.d(s)) < w; } };
// Openings in the pit wall, on both sides of the start line, so you can change your mind about a pit stop
PIT.doors = TRACK === 'oval' ? [[100, 190], [260, 350]] : []; PIT.door = s => { const m = foldS(s); return PIT.doors.find(q => m > q[0] && m < q[1]); };
// How far down the infield you can drive. A grassy bank runs along that line, so you can see it coming
const BANK = { h: 3.4, w: 13, lim(s) { const m = TRK.wrap(s), far = lerp(-75, -92, smooth(PIT.half, PIT.end, foldS(s))); return m > 1300 && m < 2930 ? Math.min(far, lerp(far, lerp(lerp(-264, -229, smooth(2200, 2350, m)), far, smooth(2500, 2930, m)), smooth(1300, 1525, m))) : far; /* behind the lake, so all of it is open to you; it comes back in slowly, or a car out there would be shoved aside */ }, y(s, d) { if (TRACK !== 'oval' || d > -50 || foldS(s) < PIT.half) return 0; const L = this.lim(s); return d > L + this.w ? 0 : this.h * smooth(L + this.w, L - 2, d) * smooth(PIT.half, PIT.half + 40, foldS(s)) * this.gap(s, d); },
  gap(s, d) { const W = (TRK.ways || []).find(W => W.id === 'camp'); if (!W) return 1; const p = (TRK.real || TRK).pos(s, d, 0, this.v = this.v || new THREE.Vector3()); return Math.hypot(p.x - W.mid.x, p.z - W.mid.z) > W.mid.r + 20 ? 1 : this.cut(W, p); }, // the camp road goes through it: on the ground you drive on as well as in the picture
  cut(W, p) { const f = W.find(p.x, p.z); return f.u > 0 && f.u < W.n ? smooth(W.wide(f.u) + 3.5, W.wide(f.u) + 13, Math.abs(f.x)) : 1; } };
if (TRACK === 'oval') { const v = new THREE.Vector3(); let a = 0, b = 0; for (let s = 1700; s < 2400; s++) { TRK.pos(s, DIRT.d(s), 0, v); if (LAKE.inside(v.x, v.z)) { a = a || s; b = s; } } DIRT.a = a; DIRT.b = b; } // where the road meets the water
// every ramp has its own shape. bow above 0 is a rounded mound, below 0 curls up into a kicker; lean tips it to one side; back is the far slope
const rampH = (r, x, d = r.d) => { const u = Math.min(1, x / r.len), f = u + (r.bow || 0) * u * (1 - u), b = r.back && !r.box && x > r.len ? Math.max(0, 1 - (x - r.len) / r.back) : 1; if (r.plank) return r.base + (r.hgt - r.base) * f * b * clamp((r.w / 2 + .5 - Math.abs(d - r.d)) / .9, 0, 1); /* planks on a roof: they start at the roof, and their sides slope too */ return Math.max(0, (r.hgt + (r.lean || 0) * (d - r.d)) * f * b); };
const rampUp = (r, x) => r.back && x > r.len ? r.box ? 0 : -(r.hgt - (r.base || 0)) / r.back : (r.hgt - (r.base || 0)) / r.len * (1 + (r.bow || 0) * (1 - 2 * Math.min(1, x / r.len)));
const RAMPS = TRACK !== 'oval' ? TRK.ramps : [
  { s: 300, d: -12.6, w: 5.6, len: 16, hgt: 2.6, back: 4, box: 1, look: 'carrier', paint: 0x1d4f9c, hoop: { x: 75, h: 7.4, r: 3.6 } },
  { s: DIRT.a - 38, d: DIRT.d(DIRT.a - 20), w: 14, len: 34, hgt: 8.5, lake: 1, look: 'bluff', hoop: { x: 136, h: 21, r: 5.5 } },
  { s: 2060, d: -12.8, w: 6.4, len: 20, hgt: 2.7, bow: .1, back: 14, look: 'earth' },
  { s: 2700, d: -50, w: 7, len: 18, hgt: 3, bow: .1, back: 12, look: 'bank' },
  { s: 3640, d: -12.6, w: 5, len: 15, hgt: 2.3, bow: -.45, look: 'tyres', hoop: { x: 100, h: 9, r: 4 } },
];
// Weather controls shared by the ground materials
const ENV = { tint: { value: new THREE.Color(1, 1, 1) }, amt: { value: 0 }, wet: { value: 0 }, snow: { value: 0 }, sky: { value: new THREE.Color(0, 0, 0) } }; // sky = the light of the sky that still reaches flat ground in the shade

function fenced(a, b, q, min = 1) { // the parts of a wall from a to b that stay when the openings of the little detours are taken out
  let L = [[a, b]]; for (const o of TRK.openings || []) if (o.q === q) for (const m of TRK.long ? [0] : [-TRK.LEN, 0, TRK.LEN]) L = L.flatMap(([x, y]) => o.b + m <= x || o.a + m >= y ? [[x, y]] : [[x, o.a + m], [o.b + m, y]].filter(p => p[1] - p[0] > min)); return L;
}
const nearWays = (x, z, r, calm = 1) => (TRK.ways || []).some(W => { if (!calm && W.calm) return false; if (Math.hypot(x - W.mid.x, z - W.mid.z) > W.mid.r + r + 8) return false; const f = W.find(x, z); return f.u > -r && f.u < W.n + r && Math.abs(f.x) < W.wide(clamp(f.u, 0, W.n)) + r; }); // is there a detour here?
function trackStrip(s0, s1, step, cols, uvf) { // ribbon following the track; cols = list of [d, up]
  const p = [], uv = [], ix = [], v = new THREE.Vector3(), n = Math.round((s1 - s0) / step), c = cols.length;
  for (let i = 0; i <= n; i++) { const s = lerp(s0, s1, i / n); cols.forEach((q, j) => { TRK.pos(s, q[0], q[1] || 0, v); p.push(v.x, v.y, v.z); const u = uvf ? uvf(s, q[0], j) : [q[0], s]; uv.push(u[0], u[1]); }); }
  for (let i = 0; i < n; i++) for (let j = 0; j < c - 1; j++) { const a = i * c + j, b = a + c; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

function wallEnds(g, ends) { // closes the ends of a wall, so that it is solid and not a folded sheet. ends = list of [s, outline], outline = list of [d, up] from one foot over the top to the other
  const P = [...g.attributes.position.array], N = [...g.attributes.normal.array], U = g.attributes.uv && [...g.attributes.uv.array], I = [...g.index.array], n = new THREE.Vector3(), e = new THREE.Vector3();
  for (const [s, L] of ends) { const a = L[0], z = L[L.length - 1], v = [[(a[0] + z[0]) / 2, Math.min(a[1], z[1])], ...L].map(q => TRK.pos(s, q[0], q[1], new THREE.Vector3())); n.subVectors(v[2], v[1]).cross(e.subVectors(v[3], v[1])).normalize();
    for (const k of [1, -1]) { const b = P.length / 3; for (const p of v) { P.push(p.x, p.y, p.z); N.push(n.x * k, n.y * k, n.z * k); if (U) U.push(0, s); } for (let i = 1; i < v.length - 1; i++) { const c = e.subVectors(v[i], v[0]).cross(new THREE.Vector3().subVectors(v[i + 1], v[0])).dot(n) * k > 0; I.push(b, b + (c ? i : i + 1), b + (c ? i + 1 : i)); } } } // seen from both sides
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); if (U) o.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); o.setIndex(I); return o;
}

const TIMES = {
  day: { name: 'Afternoon', sun: [.45, .62, .5], sunC: 0xfff0d8, sunI: 3.3, top: [.10, .27, .62], hor: [.60, .74, .88], glow: [1.0, .85, .6], fog: 0xa9bfd2, env: .95, cloud: [1.0, .99, .97], shade: [.50, .57, .68], expo: 1.0, cover: .5, lamps: 0 },
  sunset: { name: 'Sunset', sun: [-.72, .2, .52], sunC: 0xffa45c, sunI: 3.5, top: [.10, .17, .42], hor: [1.0, .52, .26], glow: [1.7, .72, .22], fog: 0xc98f70, env: .9, cloud: [1.25, .68, .42], shade: [.30, .23, .36], expo: 1.08, cover: .56, lamps: .55 },
  night: { name: 'Under the lights', sun: [.3, .85, .38], sunC: 0xe8f0ff, sunI: 2.1, top: [.004, .008, .026], hor: [.03, .045, .09], glow: [.05, .06, .1], fog: 0x0e1420, env: 1.5, cloud: [.045, .052, .08], shade: [.012, .015, .03], expo: 1.15, cover: .5, lamps: 1.6 },
  // Weather. grip scales the tyres, pay scales everything you earn, par is extra seconds on the time-bonus target.
  storm: { name: 'Thunderstorm', sun: [.3, .7, .4], sunC: 0xb8c4d4, sunI: .9, top: [.10, .12, .15], hor: [.27, .30, .34], glow: [.05, .05, .06], fog: 0x59626c, fd: .0014, env: .85, cloud: [.36, .38, .42], shade: [.09, .10, .12], expo: 1.2, cover: .8, lamps: 1.1, hemi: 0x9fb0c4, hemiI: .5, grip: .85, pay: 1.15, par: 14, wx: 'rain', wet: 1, note: 'Slick track, and once in a while lightning hits a car. If it hits you, your next landing zaps everyone near. Everything pays 15% more.' },
  fog: { name: 'Dawn fog', sun: [-.6, .35, .5], sunC: 0xffe9cc, sunI: 1.3, top: [.52, .57, .63], hor: [.70, .72, .74], glow: [.3, .24, .16], fog: 0xb6babd, fd: .0105, env: .9, cloud: [.74, .76, .78], shade: [.55, .58, .62], expo: 1, cover: .6, lamps: .8, hemi: 0xd0d6dc, hemiI: .7, sight: 130, pay: 1.1, par: 0, note: 'You see trouble late, and weapons only lock on up close. Everything pays 10% more.' },
  snow: { name: 'Snow', sun: [.4, .4, .5], sunC: 0xe6eeff, sunI: 1.7, top: [.42, .50, .60], hor: [.74, .79, .85], glow: [.3, .3, .3], fog: 0xbcc8d2, fd: .0017, env: .95, cloud: [.86, .89, .93], shade: [.50, .55, .62], expo: 1, cover: .7, lamps: .5, hemi: 0xdce8f6, hemiI: .6, grip: .76, pay: 1.2, par: 24, wx: 'snow', snow: 1, ice: 1, tint: 0xdfe8f0, amt: .94, tree: 0xc6d2da, note: 'Very little grip, but the lake is frozen solid, so drift on it. Your explosives freeze cars. Everything pays 20% more.' },
  desert: { name: 'Desert wind', sun: [.55, .5, .35], sunC: 0xffe0b0, sunI: 3.5, top: [.20, .38, .64], hor: [.95, .76, .54], glow: [1.2, .8, .4], fog: 0xd6b184, fd: .0011, env: .95, cloud: [1, .92, .82], shade: [.6, .48, .38], expo: 1, cover: .3, lamps: 0, hemi: 0xf0d8b4, hemiI: .45, pay: 1.1, par: 3, wx: 'dust', wind: 1, tint: 0xb98a52, amt: .88, tree: 0xc9a468, note: 'Crosswind gusts shove every car sideways, and a tornado by the lake can throw you onto the blimp. Everything pays 10% more.' },
};

// Paints sky + clouds once into a panorama; it is both the backdrop and the reflections on the cars.
function bakeSky(ren, T) {
  const rt = new THREE.WebGLRenderTarget(4096, 2048, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false });
  rt.texture.mapping = THREE.EquirectangularReflectionMapping; rt.texture.wrapS = THREE.RepeatWrapping;
  const v = a => ({ value: new THREE.Vector3(...a) }), m = new THREE.ShaderMaterial({
    depthTest: false, uniforms: { n: { value: noiseTex() }, sun: { value: new THREE.Vector3(...T.sun).normalize() }, top: v(T.top), hor: v(T.hor), glow: v(T.glow), cl: v(T.cloud), sh: v(T.shade), cov: { value: T.cover }, night: { value: T === TIMES.night ? 1 : 0 }, haze: { value: TRACK === 'pass' ? 1 : 0 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 u;uniform sampler2D n;uniform vec3 sun,top,hor,glow,cl,sh;uniform float cov,night,haze;
      float bl(vec2 p){return 1.-abs(textureLod(n,p,0.).r*2.-1.);}
      float f(vec2 p){return textureLod(n,p*.8,0.).b*.5+bl(p*1.7+.3)*.27+bl(p*4.3+.7)*.14+bl(p*11.)*.09;}
      void main(){float th=(u.y-.5)*3.14159265,ph=(u.x-.5)*6.2831853;vec3 d=vec3(cos(th)*cos(ph),sin(th),cos(th)*sin(ph));
      float y=max(d.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.75,y),.55));float sd=max(dot(d,sun),0.);
      c+=glow*(pow(sd,6.)*.28+pow(sd,60.)*.5)*(1.-.5*y);c+=glow*pow(1.-y,9.)*.16*(.4+.6*sd);
      if(night<.5)c+=glow*smoothstep(.99965,.9998,sd)*60.;
      if(d.y>.012){vec2 p=d.xz/(d.y+.11)*.085;vec2 w=vec2(textureLod(n,p*3.,0.).a,textureLod(n,p*3.+.5,0.).a)*.012;
        float a=f(p+w),b=f(p+w+sun.xz*.022);float big=textureLod(n,p*.37+.21,0.).r;float dn=smoothstep(1.-cov+.06,1.-cov+.2,a*.62+big*.42);
        float lit=clamp(.74+(a-b)*4.5-.38*smoothstep(1.-cov+.12,1.-cov+.38,a*.62+big*.42),0.,1.);vec3 k=mix(sh,cl,lit)*(1.+pow(sd,10.)*1.2);k=mix(k,hor,exp(-d.y*9.)*.75);
        float wisp=smoothstep(.45,.85,textureLod(n,p*vec2(.5,2.6)+.37,0.).r)*.22;c=mix(c,cl,wisp*smoothstep(.05,.3,d.y)*(1.-night));
        c=mix(c,k,dn*smoothstep(.012,.12,d.y)*.96);
        if(night>.5){float st=step(.9985,fract(sin(dot(floor(u*vec2(2600.,1300.)),vec2(12.9,78.2)))*43758.5));c+=st*.6*(1.-dn)*y;}}
      if(d.y<0.){vec3 g=mix(vec3(.13,.15,.10),vec3(.17,.17,.18),smoothstep(-.1,-.35,d.y))*(night>.5?.35:1.)*mix(vec3(1.),hor,.45);c=mix(hor*.75,g,smoothstep(0.,-.045,d.y));c=mix(c,hor*mix(.92,.55,smoothstep(0.,-.5,d.y)),haze);}
      gl_FragColor=vec4(c,1.);}`,
  });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; const s = new THREE.Scene(); s.add(q);
  ren.setRenderTarget(rt); ren.render(s, new THREE.Camera()); ren.setRenderTarget(null); m.dispose(); return rt.texture;
}

function asphaltMaterial(kind) { // 0 = racing surface + apron, 1 = pit road and infield roads
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .85, metalness: 0 });
  m.onBeforeCompile = s => {
    s.uniforms.uWet = ENV.wet; s.uniforms.uSnow = ENV.snow; s.uniforms.tN = { value: noiseTex() }; s.uniforms.uWd = { value: TRK.W / 2 }; s.uniforms.uLen = { value: TRK.LEN };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT=uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vT; uniform sampler2D tN; uniform float uWd,uLen,uWet,uSnow; float gR;
      float ln(float x,float c,float w){float a=fwidth(x)*.75+.004;return smoothstep(w+a,w-a,abs(x-c));}`)
      .replace('#include <color_fragment>', `vec2 p=vT; float s=p.y,d=p.x;
      float fine=texture2D(tN,p*.42).g, mid=texture2D(tN,p*vec2(.09,.05)).r, big=texture2D(tN,p*vec2(.03,.004)+.3).b, str=texture2D(tN,vec2(d*.31,s*.0021)).g;
      vec3 c=vec3(.118,.120,.126)*(.72+.42*fine)*(.86+.3*mid)*(.88+.26*big); gR=.82-.1*mid;
      ${kind ? `c*=1.25; float ed=ln(d,-uWd,.1);` : `
      float on=smoothstep(-uWd-.2,-uWd+.3,d);
      c*=mix(1.32,1.,on);                                    // apron is paler concrete-grey
      float gv=exp(-pow((d+4.6)/2.1,2.))+.85*exp(-pow((d-1.2)/2.3,2.))+.45*exp(-pow((d-6.1)/1.5,2.));
      c*=1.-.42*gv*on*(.62+.6*str); gR-=.2*gv*on*str;           // rubbered-in grooves, slightly shiny
      float sk=smoothstep(.70,.80,texture2D(tN,vec2(d*.55,s*.006)).b)*smoothstep(.45,.7,texture2D(tN,vec2(d*.05+.4,s*.0013)).r); c*=1.-.5*sk*on;
      c*=1.-.35*max(ln(d,-3.0,.02),ln(d,3.0,.02));            // paving seams
      c*=1.-.3*ln(fract(s/46.)*46.,.1,.03)*step(.4,texture2D(tN,vec2(.1,floor(s/46.)*.173)).r);
      float wear=.72+.28*smoothstep(.3,.55,fine);
      float yl=max(ln(d,-uWd+.05,.085),ln(d,-uWd+.4,.085)); c=mix(c,vec3(.82,.55,.03),yl*wear); 
      c=mix(c,vec3(.75),ln(d,uWd-.5,.07)*wear);
      float sl=min(s,uLen-s); if(sl<30.){ // start-finish line
        float in1=step(abs(s<uLen*.5?s:s-uLen),1.35)*step(-uWd,d); vec2 ck=floor(vec2(d,(s<uLen*.5?s:s-uLen)+10.)/.68); float bw=mod(ck.x+ck.y,2.); c=mix(c,vec3(bw*.78+.02),in1*wear*.95); }
      if(d<-uWd-uWd*.72){c=mix(c,vec3(.6),0.);}`}
      c*=mix(1.,.6,uWet); gR=mix(gR,.16+.3*smoothstep(.4,.65,mid),uWet);
      float sn=uSnow*(.16+.6*smoothstep(.42,.62,mid*.6+big*.4)); c=mix(c,vec3(.62,.66,.70),sn);
      diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
      .replace('#include <normal_fragment_maps>', `{float a=texture2D(tN,vT*.9).g,b=texture2D(tN,vT*.9+vec2(.004,0.)).g,e=texture2D(tN,vT*.9+vec2(0.,.004)).g; float fd=clamp(1.-length(vViewPosition)/70.,0.,1.); normal=normalize(normal+fd*1.1*vec3(a-b,0.,a-e));}`);
  };
  return m;
}
function grassMaterial() {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = s => {
    s.uniforms.tN = { value: noiseTex() }; s.uniforms.uTint = ENV.tint; s.uniforms.uAmt = ENV.amt; s.uniforms.uSky = ENV.sky;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform sampler2D tN; uniform vec3 uTint,uSky; uniform float uAmt;').replace('#include <opaque_fragment>', 'outgoingLight=max(outgoingLight,diffuseColor.rgb*uSky);\n#include <opaque_fragment>').replace('#include <color_fragment>', `
      ${typeof dugOut === 'function' ? dugOut('vW') : ''}vec2 p=vW.xz; float a=texture2D(tN,p*.31).g,b=texture2D(tN,p*.021).r,c=texture2D(tN,p*.0031+.4).b;
      float st=mix(.5,smoothstep(-.12,.12,sin(p.x*.36+p.y*.08)),step(length((p-vec2(0.,-333.))/vec2(860.,345.)),1.));
      vec3 g=mix(vec3(.075,.135,.03),vec3(.15,.205,.055),a*.55+b*.45); g*=mix(.86,1.1,st); g=mix(g,vec3(.23,.215,.10),smoothstep(.56,.8,b*.5+c*.55)*.6); diffuseColor.rgb=mix(g*1.3,uTint*(.72+.4*a+.12*b),uAmt);`);
  };
  return m;
}

const SPONSORS = [['VOLT COLA', '#d8231c', '#fff'], ['BAYSTAR OIL', '#0c3b8f', '#ffd21f'], ['SUNCOAST TIRES', '#111', '#ffd21f'], ['PELICAN BANK', '#f4f4f0', '#0b5a3c'], ['THUNDER 500', '#ffd21f', '#111'], ['BIG MIKE\'S BBQ', '#7a1410', '#ffe9c0'], ['ATLANTIC AIR', '#eaf1f7', '#0c3b8f'], ['ROCKET FUEL', '#ff6a13', '#111']];
function sponsorTex() { return canvasTex(2048, 1024, (c, w, h) => { SPONSORS.forEach(([t, b, f], i) => { const x = i % 2 * w / 2, y = (i >> 1) * h / 4; c.fillStyle = b; c.fillRect(x, y, w / 2, h / 4); c.fillStyle = f; c.font = 'italic 900 150px "Saira Condensed",Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; const k = Math.min(1, 940 / c.measureText(t).width); c.save(); c.translate(x + w / 4, y + h / 8 + 8); c.scale(k, 1); c.fillText(t, 0, 0); c.restore(); c.fillRect(x, y + h / 4 - 14, w / 2, 8); }); }); }

function treeTex() { // four painted trees: two oaks, pine, palm
  return canvasTex(2048, 512, c => {
    const R = rng(11); const leaf = (x, y, r, l) => { c.fillStyle = `hsl(${lerp(72, 108, R())} ${lerp(28, 46, R())}% ${l}%)`; c.beginPath(); c.ellipse(x, y, r, r * .6, R() * 3, 0, TAU); c.fill(); };
    for (const ox of [0, 512]) { c.fillStyle = '#3a2f24'; c.beginPath(); c.moveTo(ox + 240, 512); c.lineTo(ox + 250, 330); c.lineTo(ox + 268, 330); c.lineTo(ox + 278, 512); c.fill(); const bl = []; for (let i = 0; i < 15; i++) bl.push([ox + 256 + (R() - .5) * 270, 215 + (R() - .5) * 230, 60 + R() * 50]); for (let pass = 0; pass < 3; pass++) for (const [bx, by, br] of bl) for (let i = 0; i < 150; i++) { const a = R() * TAU, q = Math.sqrt(R()) * br, x = bx + Math.cos(a) * q, y = by + Math.sin(a) * q * .8 + (2 - pass) * 9; if (x < ox + 12 || x > ox + 500 || y < 10) continue; leaf(x, y, 3 + R() * 6, clamp(7 + pass * 6 + (by + br * .5 - y) * .12 + (260 - y) * .03 + R() * 5, 5, 40)); } }
    { const ox = 1024; c.fillStyle = '#4a382a'; c.fillRect(ox + 248, 200, 14, 312); for (let l = 0; l < 13; l++) for (let i = 0; i < 230; i++) { const y0 = 20 + l * 27, wd = 22 + l * 10 * (.8 + R() * .3), x = ox + 256 + (R() - .5) * 2 * wd; leaf(x, y0 + Math.abs(x - ox - 256) * .28 + R() * 30, 3 + R() * 5, clamp(20 - R() * 13 + (12 - l) * .5, 5, 34)); } }
    { const ox = 1536; c.strokeStyle = '#6b5a48'; c.lineWidth = 15; c.beginPath(); c.moveTo(ox + 250, 512); c.quadraticCurveTo(ox + 240, 320, ox + 262, 130); c.stroke(); for (let i = 0; i < 17; i++) { const a = -Math.PI * .5 + (i / 16 - .5) * 4.6, L = 120 + R() * 45, ex = ox + 262 + Math.cos(a) * L, ey = 125 + Math.sin(a) * L * .75 + 48; for (let k = 0; k < 60; k++) { const t = k / 60, u = 1 - t, mx = ox + 262 + Math.cos(a) * L * .55, my = 100 + Math.sin(a) * L * .75, x = u * u * (ox + 262) + 2 * u * t * mx + t * t * ex, y = u * u * 128 + 2 * u * t * my + t * t * ey; c.strokeStyle = `hsl(88 38% ${14 + R() * 16}%)`; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (R() - .5) * 16, y + 12 + 22 * (1 - t)); c.stroke(); } } }
  });
}

function addCrowd(G, people, upd) { // people: [s, d, height, random]
  const V = new THREE.Vector3();
  { const t = canvasTex(512, 128, c => { const R = rng(3), skin = ['#e8b48c', '#8a5a3a', '#f0c8a0', '#c08a5e', '#5c3a26', '#e0a880', '#f2cfae', '#a8714a']; for (let i = 0; i < 8; i++) { const x = i * 64 + 32, up = i % 3 === 0; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - 17, 46, 34, 60, 10); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); if (up) { c.moveTo(x - 14, 56); c.lineTo(x - 23, 16); c.moveTo(x + 14, 56); c.lineTo(x + 23, 14); } else { c.moveTo(x - 17, 56); c.lineTo(x - 21, 86); c.moveTo(x + 17, 56); c.lineTo(x + 21, 86); } c.stroke(); c.fillStyle = skin[i]; c.beginPath(); c.arc(x, 30, 13, 0, TAU); c.fill(); if (up) { c.beginPath(); c.arc(x - 23, 12, 5, 0, TAU); c.arc(x + 23, 11, 5, 0, TAU); c.fill(); } c.fillStyle = ['#111', '#5a3a1c', '#c01818', '#e8d8a0', '#fff', '#183a80', '#222', '#d8b030'][i]; c.beginPath(); c.arc(x, 26, 13.5, Math.PI, TAU); c.fill(); c.fillStyle = '#25304a'; c.fillRect(x - 15, 104, 30, 24); } });
    const pg = new THREE.PlaneGeometry(.62, 1.15); pg.translate(0, .5, 0); const cm = new THREE.MeshLambertMaterial({ map: t, alphaTest: .45, side: THREE.DoubleSide }), tm = { value: 0 }, ex = { value: .35 };
    cm.onBeforeCompile = s => { s.uniforms.uT = tm; s.uniforms.uX = ex; s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;'); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ph; uniform float uT,uX;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv=vec2((uv.x+floor(ph*8.))/8.,uv.y);').replace('#include <begin_vertex>', 'vec3 transformed=position; transformed.y+=max(0.,sin(uT*(5.+ph*5.)+ph*40.))*uX*step(.35,fract(ph*7.3));').replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,.75,.66);'); };
    const cols = [0xd8231c, 0xf2f2f0, 0x1d56b8, 0xffc81f, 0x1c1d20, 0xf28a1c, 0x2a8a5a, 0x8ab8e0, 0xe06a8a, 0xb8b8b8], C = new THREE.Color(), M = new THREE.Matrix4(), chunk = 2600; people.sort((a, b) => a[0] - b[0]);
    for (let o = 0; o < people.length; o += chunk) { const part = people.slice(o, o + chunk), g = pg.clone(), im = new THREE.InstancedMesh(g, cm, part.length), ph = new Float32Array(part.length); part.forEach(([s, d, y, r], i) => { TRK.pos(s, d, 0, V); M.makeRotationY(TRK.head(s) + Math.PI); M.setPosition(V.x, y, V.z); im.setMatrixAt(i, M); C.set(cols[r * 9973 % 10 | 0]).multiplyScalar(.7 + r * .4); im.setColorAt(i, C); ph[i] = r; }); g.setAttribute('ph', new THREE.InstancedBufferAttribute(ph, 1)); im.computeBoundingSphere(); G.add(im); }
    upd.push((dt, t) => { tm.value = t; }); G.userData.excite = ex; }
}
function plantTrees(G, pl, R) { // pl: four lists (oak, oak, pine, palm) of [x, z, height, ground]
  const tt = treeTex(), tm = new THREE.MeshLambertMaterial({ map: tt, alphaTest: .42, side: THREE.DoubleSide }); G.userData.trees = tm; tm.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;'); /* light cut-outs the same from both sides */ s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(position.x*.9,.72,position.z*.9);'); };
    const kinds = [0, 1, 2, 3].map(k => { const a = new THREE.PlaneGeometry(1, 1); a.translate(0, .49, 0); const uv = a.attributes.uv; for (let i = 0; i < 4; i++) uv.setX(i, (k + uv.getX(i)) / 4); const b = a.clone(); b.rotateY(Math.PI / 2); return BufferGeometryUtils.mergeGeometries([a, b]); });
    const M = new THREE.Matrix4(), Qn = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), C = new THREE.Color();
    pl.forEach((L, k) => { const im = new THREE.InstancedMesh(kinds[k], tm, L.length); L.forEach(([x, z, h, y = -.7], i) => { M.compose(new THREE.Vector3(x, y, z), Qn.setFromAxisAngle(Y, R() * 3), new THREE.Vector3(h * (k === 2 ? .8 : 1.15), h, h * (k === 2 ? .8 : 1.15))); im.setMatrixAt(i, M); im.setColorAt(i, C.setScalar(.75 + R() * .5)); }); im.frustumCulled = false; G.add(im); });
}
// The side streets are shut for the race: red and white barriers across each mouth, in line with the kerb walls. Where traffic drives across (RD.busy) they sink into the
// road to let it out. The figure-8 has the same ones across its crossing. A car coming from behind them, thrown into the street, knocks them aside. One drawing object for all of them.
// streets: where the openings are (metres along the road), each n blocks wide; pass(i): is opening i to be open now
function gateBarriers(G, upd, streets, n, pass) {
  const hw = TRK.W / 2, box = (h, w, y) => new THREE.BoxGeometry(1.9, h, w).translate(0, y, 0), geo = BufferGeometryUtils.mergeGeometries([box(.3, .6, .15), box(.55, .26, .56)]), L = [], col = new THREE.Color();
  streets.forEach((x, i) => { const h = TRK.head(x), o = TRK.pos(x, 0, 0, new THREE.Vector3()); for (const q of [-1, 1]) for (let k = 0; k < n; k++) { const s = x - n + 1 + k * 2, p = TRK.pos(s, q * (hw + .4), 0, new THREE.Vector3()); L.push({ i, x, p, q, h: TRK.head(s), ax: Math.sin(h), az: Math.cos(h), o, tone: k % 2 ? 0xe8e6e0 : 0xc8301f, sunk: 0, hit: null }); } });
  const M = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: .6 }), L.length), m = new THREE.Matrix4(), turn = new THREE.Quaternion(), spin = new THREE.Quaternion(), at = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0), axis = new THREE.Vector3();
  const set = (b, k) => { turn.setFromAxisAngle(UP, b.h); at.copy(b.p); at.y -= b.sunk; const f = b.hit; if (f) { at.set(f.x, f.y, f.z); turn.premultiply(spin.setFromAxisAngle(axis.set(f.vz, 0, -f.vx).normalize(), f.a)); } M.setMatrixAt(k, m.compose(at, turn, one)); };
  L.forEach((b, k) => { set(b, k); M.setColorAt(k, col.setHex(b.tone)); }); M.castShadow = M.receiveShadow = true; M.frustumCulled = false; M.userData.gate = L; G.add(M);
  upd.push(dt => {
    const cars = Game.cars || [], players = Game.players || [], open = streets.map((x, i) => pass(i)); let moved = 0;
    L.forEach((b, k) => {
      const was = b.sunk; b.sunk = clamp(b.sunk + (open[b.i] ? 3 : -1.5) * dt, 0, 1.05); let now = b.sunk !== was;
      if (b.hit) { const f = b.hit; if (f.y > b.p.y + .2 || f.vy > 0) { f.vy -= 20 * dt; f.x += f.vx * dt; f.z += f.vz * dt; f.y = Math.max(b.p.y + .2, f.y + f.vy * dt); f.a = Math.min(f.a + 7 * dt, 1.57 + Math.PI * 2 * f.turns); now = true; } else if (f.a !== 1.57) { f.a = 1.57; now = true; } if (Game.state === 'grid' || players.every(p => Math.abs(lapGap(p.s, b.x)) > 150)) { b.hit = null; now = true; } } // set up again once you are well away, or for a new race
      else if (b.sunk < .5) for (const c of cars) { if (c.across || !c.G) continue; const P = c.G.position, dx = P.x - b.p.x, dz = P.z - b.p.z; if (dx * dx + dz * dz > 2.6 || Math.abs(P.y - b.p.y) > 1.1 || ((P.x - b.o.x) * b.ax + (P.z - b.o.z) * b.az) * b.q < hw - .2) continue; /* from the road you only ever touch them */ const d = Math.hypot(dx, dz) || 1, v = clamp(Math.abs(c.v) * .5, 5, 16); b.hit = { x: b.p.x, y: b.p.y + .25, z: b.p.z, vx: -dx / d * v, vz: -dz / d * v, vy: 4 + Math.random() * 3, a: 0, turns: Math.random() * 2 | 0 }; now = true; if (c.me) Snd.play('scrape'); break; }
      if (now) { set(b, k); moved = 1; }
    });
    if (moved) M.instanceMatrix.needsUpdate = true;
  });
}

function infieldBank(G, add, grass, V, R, upd) { // the grassy bank round the infield. It runs behind the lake
  const camp = (TRK.ways || []).find(W => W.id === 'camp'), prof = [[16, 0], [13, 0], [9, 0], [5, 0], [1.5, 0], [-2, 0], [-5, .3], [-9, -.5], [-14, -2], [-20, -3.45], [-24, -3.9]];
  let p = [], uv = [], ix = [], k = 0; const n = prof.length, flush = () => { if (k > 1) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(ix); q.computeVertexNormals(); add(q, grass); } p = []; uv = []; ix = []; k = 0; };
  for (let s = PIT.half; s <= 4000 - PIT.half; s += 5) {
    const L = BANK.lim(s);
    const end = smooth(PIT.half, PIT.half + 40, foldS(s)); for (const [o, y] of prof) { TRK.pos(s, L + o, 0, V); const gap = camp ? BANK.cut(camp, V) : 1, h = gap * (y + (o > -2 ? BANK.h * smooth(BANK.w, -2, o) : BANK.h)), rough = o < 9 && o > -18 ? Math.sin(s * .07 + o) * .12 : 0; p.push(V.x, -.63 + (h + rough * gap) * end, V.z); uv.push(L + o, s); }
    if (k++) for (let j = 0; j < n - 1; j++) { const a = (k - 2) * n + j, b = a + n; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  } flush();
}
function buildWorld(scene, Q) {
  const W = TRK.W, out = W / 2 + 1, G = new THREE.Group(), V = new THREE.Vector3(), R = rng(42), vm = makeVMat(), upd = []; scene.add(G);
  const add = (g, m, o = {}) => { const k = new THREE.Mesh(g, m); k.receiveShadow = o.rec ?? true; k.castShadow = !!o.cast; k.matrixAutoUpdate = false; G.add(k); return k; };
  // --- ground, racing surface, banking ---
  const grass = grassMaterial(), gp = new THREE.PlaneGeometry(9000, 9000, 1, 1); gp.rotateX(-Math.PI / 2); gp.translate(0, -.62, -300); add(gp, grass);
  for (let i = 0; i < 4; i++) { // four pieces so off-screen parts are skipped
    const a = i * 1000, b = a + 1000; add(trackStrip(a, b, 5, [[-W / 2 - TRK.APRON], [-W / 2 - 3], [-W / 2], [-W / 4], [0], [W / 4], [W / 2], [out]]), asphaltMaterial(0));
    add(trackStrip(a, b, 10, [[-W / 2 - TRK.APRON - 14, -.66], [-W / 2 - TRK.APRON - 3, -.12], [-W / 2 - TRK.APRON]]), grass); add(trackStrip(a, b, 10, [[out + .1], [out + 8], [out + 34, -.1]]), grass);
  }
  // --- outside wall with sponsor boards, and the catch fence ---
  const conc = new THREE.MeshStandardMaterial({ color: 0xd9dad6, roughness: .7 }), ads = sponsorTex();
  const adM = new THREE.MeshStandardMaterial({ map: ads, roughness: .5 });
  const GAP = [3050, 3240], gapless = [[0, GAP[0]], [GAP[1], 4000]], shut = s => s < GAP[0] || s > GAP[1]; // the way out to the service ramp
  for (const [a, b] of gapless) { const L = [[out - .45, 0], [out - .45, 1.15], [out, 1.15], [out + .02, -1]]; add(wallEnds(trackStrip(a, b, 4, L), [[a ? a : b, L]]), conc, { cast: false }); }
  const adG = (s0, d, h0, h1, len, i, flip) => { const k = i % 8, u0 = k % 2 * .5, v0 = 1 - (k >> 1) * .25; return trackStrip(s0, s0 + len, len / 3, [[d, h0], [d, h1]], (s, _, j) => { let t = (s - s0) / len; if (flip) t = 1 - t; return [u0 + t * .5, j ? v0 : v0 - .25]; }); };
  const merge = L => BufferGeometryUtils.mergeGeometries(L);
  { const L = []; for (let i = 0, s = 20; s < 3980; s += 26, i++) if (shut(s) && shut(s + 8.6)) L.push(adG(s, out - .47, .14, 1.05, 8.6, i, true)); const m = merge(L); add(m, new THREE.MeshStandardMaterial({ map: ads, roughness: .5, side: THREE.DoubleSide })); }
  const ftex = canvasTex(256, 256, c => { c.clearRect(0, 0, 256, 256); c.strokeStyle = 'rgba(190,196,200,.95)'; c.lineWidth = 5; for (let i = -8; i < 16; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 256, 256); c.moveTo(i * 32 + 256, 0); c.lineTo(i * 32, 256); c.stroke(); } }, { repeat: 1 });
  const fence = new THREE.MeshLambertMaterial({ map: ftex, transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: .55 });
  for (const [a, b] of gapless) { const f = add(trackStrip(a, b, 4, [[out - .2, 1.15], [out - .2, 5.2], [out - 1.4, 6.6]], (s, d, j) => [s / 1.6, [0, 2.5, 3.6][j]]), fence, { rec: false }); f.renderOrder = 2; }
  { const g = new Geo(), m = new THREE.Matrix4(); for (let s = 0; s < 4000; s += 8) { if (!shut(s)) continue; TRK.basis(s, out - .1, m); TRK.pos(s, out - .1, 3.2, V); m.setPosition(V); g.box(.11, 4.2, .11, { m, color: 0x6c7176, rough: .4, metal: .7 }); }
    add(g.build(), vm); const cab = new Geo(), pp = new THREE.LineBasicMaterial({ color: 0x9aa0a5, transparent: true, opacity: .7 }); for (const h of [2.2, 3.2, 4.2, 5.2]) for (const [a, b] of gapless) { const P = []; for (let s = a; s <= b; s += 4) P.push(TRK.pos(s, out - .22, h).clone()); const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(P), pp); G.add(l); } }
  // --- pit road, pit wall, stalls, garages ---
  const P0 = -430, P1 = 430, pitD = -W / 2 - 40;
  TRK.solids = []; const solid = (s, d, w, l, top) => { const a = TRK.head(s); TRK.pos(s, d, 0, V); TRK.solids.push({ x: V.x, z: V.z, c: Math.cos(a), s: Math.sin(a), w: w / 2, l: l / 2, top }); }; // what you can bump into, or land on, away from the road
  add(trackStrip(P0, P1, 6, [[pitD - 17, .02], [pitD, .02], [pitD + 8, .02]]), asphaltMaterial(1));
  for (const [a, b] of [[P0 - 190, P0], [P1, P1 + 190]]) add(trackStrip(a, b, 5, [[0, .03], [1, .03]], (s, d) => [d * 9, s]), asphaltMaterial(1)).geometry = (() => { const p = [], uv = [], ix = [], n = 30, inn = a < -500 ? 0 : 1; for (let i = 0; i <= n; i++) { const t = i / n, s = lerp(a, b, t), q = smooth(0, 1, inn ? 1 - t : t), c = lerp(-W / 2 - 4, pitD + 1, q); for (const o of [6, -6]) { TRK.pos(s, c + o, .03, V); p.push(V.x, Math.max(V.y, .02), V.z); uv.push(o, s); } if (i < n) { const k = i * 2; ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; })();
  const on = (g, s, d, y, o = {}, w, h, l) => { const m = new THREE.Matrix4().makeRotationY(TRK.head(s) + (o.turn || 0)); TRK.pos(s, d, 0, V); m.setPosition(V.x, y, V.z); return g.box(w, h, l, { m, ...o }); }; // box: l across the track, w along it
  { const g = new Geo(), cols = [0xd8231c, 0x0c3b8f, 0xffc81f, 0x1b1c1f, 0xf1f1ee, 0xff6a13, 0x1a7f4c, 0x6b2fa0];
    for (const [a, b] of PIT.doors) for (const q of [1, -1]) for (const e of [a, b]) for (let i = 0; i < 3; i++) for (const y of [.18, .54, .9]) { TRK.pos(q * (e + (e === a ? -1 : 1) * (.5 + i * .1)), pitD + 8.1 + (i - 1) * .95, 0, V); g.cyl(.46, .46, .34, 14, { at: [V.x, y, V.z], color: (i + y * 10 | 0) % 2 ? 0x17181a : 0xb0231c, rough: .9 }); } // stacks of tyres at the ends of the wall
    for (let s = P0; s < P1; s += 10) { if (!PIT.door(s + 5)) { on(g, s + 5, pitD + 8.4, .4, { color: 0xe6e6e2 }, 10, .9, .3); solid(s + 5, pitD + 8.4, 10, .3, .85); } solid(s + 5, pitD - 17.4, 10, .3, .85); on(g, s + 5, pitD - 17.4, .4, { color: 0xe6e6e2 }, 10, .9, .3); }
    for (let i = 0, s = -330; s < 330; s += 16.5, i++) { const c = cols[i % 8]; solid(s, pitD - 20.5, 6.4, 4.2, 3.55); on(g, s, pitD - 20.5, 1.2, { color: c, rough: .35 }, 5, 2.2, 2.4); on(g, s, pitD - 20.5, 3.5, { color: c, rough: .5 }, 6.4, .12, 4.2); for (const a of [-2.9, 2.9]) for (const b of [-1.9, 1.9]) on(g, s + a, pitD - 20.5 + b, 1.75, { color: 0xbbbbbb, metal: .8, rough: .3 }, .08, 3.5, .08); on(g, s + 4.6, pitD - 19.4, .5, { color: 0x101010 }, 1.1, 1, 1.1); for (const o of [-7, 7]) on(g, s + o, pitD - 12, .045, { color: 0xe8e8e4 }, .14, .02, 9); for (let k = 0; k < 3; k++) { const q = s - 2 + k * 1.6; on(g, q, pitD - 16.2, .85, { color: c, rough: .8 }, .42, 1.0, .3); on(g, q, pitD - 16.2, 1.5, { color: 0xeeeeee, rough: .3 }, .27, .28, .27); } }
    // garage blocks with roller doors, scoring tower, media centre
    for (const d of [-92, -128, -164]) for (let s = -230; s < 230; s += 46) { solid(s, d, 44, 18, 5.85); on(g, s, d, 2.6, { color: 0xe9e7df, rough: .8 }, 42, 5.6, 15); on(g, s, d, 5.6, { color: 0x0f4aa8, rough: .4, metal: .4 }, 44, .5, 18); for (let k = -4; k <= 4; k++) for (const e of [7.55, -7.55]) on(g, s + k * 4.5, d + e, 1.9, { color: k % 2 ? 0x9aa2aa : 0xb0231c, rough: .5, metal: .3 }, 3.7, 3.7, .1); }
    solid(0, -205, 60, 18, 18); solid(40, -72, 8, 3.4, 38); solid(-60, -75, 14, 9, 1.6);
    on(g, 0, -205, 9, { color: 0xf0efe9, rough: .7 }, 60, 18, 18); for (let f = 0; f < 4; f++) on(g, 0, -195.9, 3.5 + f * 4.3, { color: 0x16283c, rough: .08, metal: .7 }, 56, 2.6, .2);
    on(g, 40, -72, 17, { color: 0x15171a, rough: .5 }, 7, 34, 3); on(g, 40, -72, 36, { color: 0xffc81f, rough: .5 }, 8, 4, 3.4);
    // victory lane podium
    on(g, -60, -74, .8, { color: 0x111418 }, 14, 1.6, 8); on(g, -60, -77, 4, { color: 0x0f4aa8, rough: .4 }, 14, 5, .5);
    add(g.build(), vm, { cast: true }); }
  // scoring pylon numbers
  const pyl = canvasTex(128, 640, (c, w, h) => { c.fillStyle = '#0a0b0d'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffb21a'; c.font = '900 58px "Saira Condensed",Arial'; c.textAlign = 'center'; [7, 24, 3, 48, 11, 88, 5, 21, 99, 42].forEach((n, i) => c.fillText(n, 64, 56 + i * 63)); });
  for (const e of [1.56, -1.56]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 32), new THREE.MeshBasicMaterial({ map: pyl, color: 0xdddddd })); TRK.pos(40, -72 + e, 0, V); m.position.set(V.x, 17, V.z); m.rotation.y = TRK.head(40) + (e > 0 ? 0 : Math.PI); G.add(m); }

  // --- grandstands with a crowd ---
  const blocks = []; const S0 = -560, S1 = 560, BL = 28; const seat = [0x1d56b8, 0xd8a312, 0xb8262a, 0x2a9a6a, 0xe2e2dc];
  const lower = { d: out + 13, y: 4.2, rows: 24, rise: .52, run: .86 }, upper = { d: out + 36, y: 19.5, rows: 18, rise: .62, run: .84 };
  const people = [], mk = (geo, s, tier, bs) => {
    for (let r = 0; r < tier.rows; r++) { const y = tier.y + r * tier.rise, d = tier.d + r * tier.run; on(geo, s, d, y - tier.rise / 2, { color: 0x9b9c9b, rough: .9 }, bs - .2, tier.rise, tier.run); on(geo, s, d + .15, y + .25, { color: seat[(Math.floor(s / BL * 1.7 + r / 7) % 5 + 5) % 5], rough: .6 }, bs - 1.6, .34, .1);
      for (let q = -bs / 2 + 1; q < bs / 2 - .9; q += .62) if (R() < .9 * Q.crowd) people.push([s + q + (R() - .5) * .16, d - .08, y, R()]); }
  };
  { let g = new Geo(), n = 0; const flush = () => { if (g.p.length) add(g.build(), vm, { cast: true, rec: true }); g = new Geo(); };
    for (let s = S0; s < S1; s += BL, n++) { const c = s + BL / 2, far = d => BL * (1 + Math.max(...[-BL, 0, BL].map(e => Math.abs(TRK.k(c + e)))) * d) /* round the outside of the bend a piece has to be longer, or there are slits a car gets stuck in */; for (const [a, b, y] of [[11.5, 19, 8], [19, 27, 13], [27, 35, 17], [35, 53, 40.65]]) solid(c, out + (a + b) / 2, far(out + b) * 1.04, b - a, y); mk(g, c, lower, BL); mk(g, c, upper, BL);
      on(g, c, lower.d - 1.2, 2.2, { color: 0xe4e3dd, rough: .8 }, BL, 5, .5); on(g, c, upper.d - .9, upper.y - 1.1, { color: n % 2 ? 0x0f4aa8 : 0xf2f1ec, rough: .5 }, BL, 2.6, .4); on(g, c, upper.d - .5, upper.y - 3.5, { color: 0x13202e, rough: .1, metal: .6 }, BL - .6, 2.4, .3); on(g, c, upper.d + 7, upper.y - 5.2, { color: 0xc8c8c4, rough: .8 }, BL, .6, 17);
      on(g, c, upper.d + 15.5, upper.y / 2 + 2, { color: 0xbab9b3, rough: .85 }, far(upper.d + 16), upper.y + 14, 1);
      for (const k of [-BL / 2 + .4, 0]) { on(g, c + k, upper.d + 1, upper.y / 2 - 2, { color: 0xd8d8d4, rough: .7 }, .7, upper.y - 3, .9); on(g, c + k, upper.d + 15, upper.y + 13, { color: 0xe8e8e6, metal: .4, rough: .4 }, .4, 14, .5); on(g, c + k, upper.d + 7, upper.y + 20.4, { color: 0xe8e8e6, metal: .4, rough: .4, }, .35, .7, 19); }
      on(g, c, upper.d + 7, upper.y + 21, { color: 0xf4f4f2, rough: .5 }, far(upper.d + 17.5), .3, 21); on(g, c, upper.d - 3.6, upper.y + 20.7, { color: n % 3 ? 0xd8231c : 0xffc81f, rough: .4 }, BL, 1.5, .3);
      if (n % 2) { for (const e of [-1, 1]) on(g, c + e * 4, upper.d - 3.9, upper.y + 20, { color: 0xffffff, glow: Q.T.lamps * 2.2, rough: .3 }, 5.4, 1, .3); }
      if (n % 5 === 4) flush(); } flush(); }
  addCrowd(G, people, upd);
  // --- flags on the roof ---
  { const fm = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), tm = { value: 0 }; fm.onBeforeCompile = s => { s.uniforms.uT = tm; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', 'vec3 transformed=position; float fx=uv.x; transformed.y+=sin(fx*7.-uT*8.+position.x*.3)*.35*fx; transformed.z+=cos(fx*6.-uT*7.+position.x)*.6*fx;'); };
    const L = [], g = new Geo(), cols = [0xd8231c, 0xffffff, 0x0f4aa8, 0xffc81f, 0x111111]; let i = 0; for (let s = S0 + 14; s < S1; s += 28, i++) { TRK.pos(s, upper.d + 15, 0, V); g.cyl(.07, .1, 9, 6, { at: [V.x, upper.y + 25.5, V.z], color: 0xeeeeee, metal: .5, rough: .4 }); const f = new THREE.PlaneGeometry(4.4, 2.7, 8, 2); f.translate(2.2, 0, 0); f.rotateY(.5); f.translate(V.x, upper.y + 28.4, V.z); const c = new THREE.Color(cols[i % 5]), a = []; for (let k = 0; k < f.attributes.position.count; k++) a.push(c.r, c.g, c.b); f.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); L.push(f); } add(merge(L), fm, { rec: false }); add(g.build(), vm); upd.push((dt, t) => tm.value = t); }
  // --- light towers all round ---
  { const g = new Geo(); for (let s = 60; s < 4000; s += 100) { const m = s < 2000 ? s : 4000 - s; for (const side of [1, -1]) { if (side > 0 && m < 640) continue; let d = side > 0 ? out + 16 : -W / 2 - 27; for (let k = 0; k < 14 && nearWays(TRK.pos(s, d, 0, V).x, V.z, 3); k++) d += side * 3; if (side < 0 && (DIRT.on(s, d, 9.5) || PIT.on(s, d, 9))) continue; TRK.pos(s, d, 0, V); const b = V.clone(), y0 = Math.max(-.6, side > 0 ? b.y - 1 : -.6); g.cyl(.2, .42, 27, 8, { at: [b.x, y0 + 13.5, b.z], color: 0xa9adb0, metal: .7, rough: .4 }); const rot = TRK.head(s); const mm = new THREE.Matrix4().makeRotationY(rot).setPosition(b.x, y0 + 27, b.z); g.box(7, 2.6, .35, { m: mm, color: 0x55595d, rough: .5 }); for (let k = 0; k < 10; k++) { const mk2 = new THREE.Matrix4().makeRotationY(rot).setPosition(b.x, y0 + 27, b.z).multiply(new THREE.Matrix4().makeTranslation(-2.7 + (k % 5) * 1.35, k > 4 ? .6 : -.6, -side * .28)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)); g.cyl(.5, .42, .2, 12, { m: mk2, color: 0xffffff, rough: .15, glow: Q.T.lamps * 3 }); } } } add(g.build(), vm, { cast: true }); }
  // --- big boards + video screens ---
  { const L = [], g = new Geo(); let i = 0, joke; for (const [s, d, w, h] of [[720, 34, 30, 9], [900, 36, 30, 9], [1130, 40, 36, 11], [1500, 38, 34, 10], [1750, 38, 34, 10], [2000, 40, 44, 13], [2250, 38, 34, 10], [2500, 38, 34, 10], [2880, 40, 36, 11], [3110, 36, 30, 9], [3290, 34, 30, 9]]) { TRK.pos(s, out + d, 0, V); const y = Math.max(V.y, 0) + 10 + h / 2, rot = TRK.head(s) + Math.PI; const p = new THREE.PlaneGeometry(w, h), k = i++ % 8, uv = p.attributes.uv; for (let q = 0; q < 4; q++) uv.setXY(q, k % 2 * .5 + uv.getX(q) * .5, 1 - (k >> 1) * .25 - .25 + uv.getY(q) * .25); const m = new THREE.Matrix4().makeRotationY(rot + Math.PI).setPosition(V.x, y, V.z); p.rotateY(Math.PI); p.applyMatrix4(m); if (s === 2250) { joke = new THREE.PlaneGeometry(w, h); joke.rotateY(Math.PI); joke.applyMatrix4(m); } else L.push(p); const mm = m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, .5)); g.box(w + .8, h + .8, .6, { m: mm, color: 0x2a2d30 }); for (const e of [-w * .3, w * .3]) g.box(.9, y + 2, .9, { m: m.clone().multiply(new THREE.Matrix4().makeTranslation(e, -y / 2 - 1, 1)), color: 0x5b6064, metal: .5 }); }
    const bm = G.userData.boards = new THREE.MeshStandardMaterial({ map: ads, emissiveMap: ads, emissive: 0xffffff, emissiveIntensity: 0, roughness: .5 }); add(merge(L), bm); add(g.build(), vm, { cast: true });
    const jt = canvasTex(1360, 400, (c, W, H) => { c.fillStyle = '#f4f1e6'; c.fillRect(0, 0, W, H); c.fillStyle = '#1d3d73'; c.fillRect(0, H - 118, W, 118); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 900 168px "Saira Condensed",Arial'; c.fillText('GRAND LEFT', W * .37, 92, 860); c.font = 'italic 900 104px "Saira Condensed",Arial'; c.fillText('AUTO INSURANCE', W * .37, 212, 860); c.fillStyle = '#fff'; c.font = '800 80px "Saira Condensed",Arial'; c.fillText('WE COVER LEFT TURNS ONLY', W / 2, H - 56, W - 80); c.strokeStyle = '#d8231c'; c.lineWidth = 38; c.lineJoin = 'round'; c.beginPath(); c.moveTo(1240, 236); c.lineTo(1240, 110); c.lineTo(1070, 110); c.stroke(); c.fillStyle = '#d8231c'; c.beginPath(); c.moveTo(980, 110); c.lineTo(1080, 40); c.lineTo(1080, 180); c.fill(); });
    const jm = new THREE.MeshStandardMaterial({ map: jt, emissiveMap: jt, emissive: 0xffffff, emissiveIntensity: 0, roughness: .5 }), jb = add(joke, jm); if (jb) jb.onBeforeRender = () => { jm.emissiveIntensity = bm.emissiveIntensity; }; } // one of the sponsors is not quite like the others
  // start/finish gantry
  { const g = new Geo(); TRK.pos(0, out + 4, 0, V); const a = V.clone(); g.box(1.2, 13, 1.2, { at: [a.x, a.y + 5, a.z], color: 0xeeeeee, metal: .3 }); g.box(1, 1, 7, { at: [a.x, a.y + 11, a.z - 3.4], color: 0xeeeeee, metal: .3 }); g.box(2.6, .2, 2.6, { at: [a.x, a.y + 7.6, a.z - 3.4], color: 0x222222 }); g.box(2.6, 1.1, .1, { at: [a.x, a.y + 8.2, a.z - 4.7], color: 0xffc81f }); add(g.build(), vm, { cast: true }); }
  // --- lake, infield roads, motorhomes ---
  { const sh = new THREE.Shape(), c = LAKE, O = LAKE.outline(), P = O.map(([p, q]) => new THREE.Vector2(p, q)); sh.setFromPoints(P); const w = new THREE.MeshStandardMaterial({ color: 0x16394a, roughness: .08, metalness: .35 }), tm = { value: 0 }; w.onBeforeCompile = s => { s.uniforms.uT = tm; s.uniforms.tN = { value: noiseTex() }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position.xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;uniform float uT;uniform sampler2D tN;').replace('#include <normal_fragment_maps>', 'vec3 wn=vec3(texture2D(tN,vW*.03+uT*.006).g+texture2D(tN,vW*.071-uT*.01).b-1.,0.,texture2D(tN,vW*.033-uT*.007).a+texture2D(tN,vW*.077+uT*.009).g-1.);normal=normalize(normal+mat3(viewMatrix)*wn*.16);'); };
    const g = new THREE.ShapeGeometry(sh, 1); g.rotateX(-Math.PI / 2); g.translate(c.x, -.35, c.z); add(g, w); G.userData.water = w; const b = new THREE.ShapeGeometry(new THREE.Shape(P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], n = new THREE.Vector2(b.y - a.y, a.x - b.x).normalize(); return p.clone().addScaledVector(n, 4); })), 1) /* the sandy shore */; b.rotateX(-Math.PI / 2); b.translate(c.x, -.5, c.z); add(b, new THREE.MeshLambertMaterial({ color: 0x8a7a55 })); upd.push((dt, t) => tm.value = t); G.userData.lake = { x: c.x, z: c.z }; }
  const c0 = TRK.pos(0, 0).clone(), c1 = TRK.pos(2000, 0).clone(), midZ = (c0.z + c1.z) / 2, rv = new Geo();
  const rvs = []; for (const row of [0, 1, 2, 3]) for (let x = -640; x < 640; x += 12 + R() * 5) if (R() < .8 && !(Math.abs(x) < 290)) rvs.push([x, midZ + 58 - row * 34 + (R() - .5) * 3, R()]);
  const line = []; for (let s = 440; s < 3560; s += 12) { const p = TRK.pos(s, BANK.lim(s) - 4, 0, V); line.push([p.x, p.z]); } for (const [x, z, r] of rvs) { if (line.some(p => Math.hypot(p[0] - x, p[1] - z) < 25) || [-5, 0, 5].some(e => nearWays(x, z + e, 3.5))) continue; /* not on the camp road */  TRK.solids.push({ x, z, c: 1, s: 0, w: 1.55, l: 4.4, top: 2.8 }); campVan(rv, x, z, r); }
  add(rv.build(), vm, { cast: false }); infieldBank(G, add, grass, V, R, upd);
  { const rd = (x0, z0, x1, z1, w) => { const g = new THREE.PlaneGeometry(1, 1), L = Math.hypot(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); const p = g.attributes.position, uv = g.attributes.uv, a = Math.atan2(z1 - z0, x1 - x0); for (let i = 0; i < 4; i++) { const u = p.getX(i) * L, v = p.getZ(i) * w; p.setXYZ(i, (x0 + x1) / 2 + Math.cos(a) * u - Math.sin(a) * v, -.55 + (w > 8 ? 0 : .02), (z0 + z1) / 2 + Math.sin(a) * u + Math.cos(a) * v); uv.setXY(i, v, u); } add(g, asphaltMaterial(1)); }; rd(-680, midZ + 40, 680, midZ + 40, 8); rd(-680, midZ - 28, 680, midZ - 28, 8); rd(-300, c0.z - 80, -300, midZ - 30, 7); rd(300, c0.z - 80, 300, midZ - 30, 7); }
  // giant lettering painted on the tri-oval grass
  { const t = canvasTex(1024, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.font = 'italic 900 210px "Saira Condensed",Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 26; c.lineJoin = 'round'; c.strokeStyle = '#0c3b8f'; c.strokeText('THUNDER 500', w / 2, h / 2 + 10, 980); c.fillStyle = '#fff'; c.fillText('THUNDER 500', w / 2, h / 2 + 10, 980); }); const g = trackStrip(-62, 62, 6, [[-W / 2 - 29, .07], [-W / 2 - 23, .07], [-W / 2 - 9, .16]], (s, d) => [(62 - s) / 124, (-(W / 2 + 9) - d) / 20]); add(g, new THREE.MeshLambertMaterial({ map: t, transparent: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })).renderOrder = 1; add(trackStrip(-85, 85, 6, [[-W / 2 - 31, .02], [-W / 2 - 23, .02], [-W / 2 - 7.2, .1]]), grass); }
  // --- trees ---
  { const pl = [[], [], [], []];
    const camp = (TRK.ways || []).find(W => W.id === 'camp'), onCamp = (x, z) => { const f = camp?.find(x, z); return f && f.u > 0 && f.u < camp.n && Math.abs(f.x) < camp.wide(f.u) + 2.5; };
    const put = (k, x, z, h) => { for (let i = 0; i < 4 && onCamp(x, z); i++) x += 9; pl[k].push([x, z, h]); }; // no tree on the camp road: it stands further along
    for (let s = 0; s < 4000; s += 7) { const m = s < 2000 ? s : 4000 - s; for (let j = 0; j < (m > 620 ? 4 : 1); j++) { const d = m > 620 ? out + 52 + R() * 150 : out + 95 + R() * 90; TRK.pos(s + R() * 6, d, 0, V); put(R() < .42 ? 2 : R() < .5 ? 0 : 1, V.x, V.z, 12 + R() * 12); } }
    for (let i = 0; i < 90; i++) { const a = R() * TAU, r = 1.1 + R() * .22, l = G.userData.lake; if (Math.sin(a) * 95 * r < -20) continue; const k = R() < .5 ? 3 : R() * 2 | 0, h = 8 + R() * 6, x = l.x + Math.cos(a) * 335 * r, z = l.z + Math.sin(a) * 95 * r; if (![-7, 0, 7].some(o => LAKE.inside(x + o, z) || LAKE.inside(x, z + o))) put(k, x, z, h); }
    for (let i = 0; i < 40; i++) { put(3, -640 + i * 33, midZ + 47, 9 + R() * 3); } for (let i = 0; i < 26; i++) { TRK.pos(-330 + i * 27, -W / 2 - 61 - 12, 0, V); }
    plantTrees(G, pl, R); }
  // distant tree line + hotels
  { const g = new Geo(), cz = midZ; const tc = 0x2c3b26; for (let i = 0; i < 150; i++) { const a = i / 150 * TAU, h = 16 + R() * 14; g.add(new THREE.SphereGeometry(1, 7, 5), { at: [Math.cos(a) * 1900, 0, cz + Math.sin(a) * 1500], scale: [70, h, 60], color: tc, rough: 1 }); } for (let i = 0; i < 26; i++) { const x = -900 + i * 75 + R() * 40, h = 22 + R() * 60, z = c0.z + 700 + R() * 420, w = 20 + R() * 22; g.box(w, h, 18, { at: [x, h / 2, z], color: [0xd8cfc0, 0xb8c4cc, 0xe4e0d6, 0xc9b8a4][i % 4], rough: .7 }); for (let f = 4; f < h - 3; f += 4) g.box(w * .9, 1.7, 18.3, { at: [x, f, z], color: 0x6b665c, rough: .15, metal: .3, glow: Q.T.lamps * .35 * R() }); } add(g.build(), vm, { rec: false }); }
  // --- blimp ---
  { const g = new Geo(); g.add(new THREE.SphereGeometry(1, 32, 20), { scale: [24, 6.6, 6.6], color: 0xe9ecef, rough: .35 }); g.add(new THREE.SphereGeometry(1, 32, 8, 0, TAU, 1.35, .45), { scale: [24.1, 6.65, 6.65], color: 0x0f4aa8, rough: .35 }); g.box(6, 1.6, 2, { at: [2, -7, 0], color: 0x222222 }); for (const a of [0, 1.57, 3.14, 4.71]) g.box(5, 5.5, .3, { m: new THREE.Matrix4().makeRotationX(a).multiply(new THREE.Matrix4().makeTranslation(-20, 5, 0)), color: 0xd8231c }); const b = new THREE.Mesh(g.build(), vm); G.add(b); G.userData.blimp = b; upd.push((dt, t) => { if (b.userData.busy) return; const a = t * .012; b.position.set(Math.cos(a) * 420, 150, midZ + Math.sin(a) * 260); b.rotation.y = -a - Math.PI / 2; }); }
  return { G, vm, boards: G.userData.boards, water: G.userData.water, trees: G.userData.trees, blimp: G.userData.blimp, update: (dt, t) => upd.forEach(f => f(dt, t)), excite: G.userData.excite, midZ, fence };
}
