// What you buy for a car can be seen on it: every level of every upgrade adds or changes a part.
// engine: pipes, hood vents, more pipes, a scoop, a blower. tires: a coloured ring that gets bolder, wider rubber. nitro: a bottle for every level. armor: steel plates.
const FITTED = {}, MID = { porsche: 1, maserati: 1, mclaren: 1, lambo: 1, bugatti: 1 }; // MID: the engine sits behind the seats, so its air comes in there
const dressed = id => Save.shield > 0 || PARTS.some(p => upg(id, p[0]) > 0), fitKey = id => PARTS.map(p => upg(id, p[0])).join('') + (Save.shield || 0);
const TIRERING = [null, [0xe8eaec, .05], [0xe8eaec, .1], [0xffc21a, .1], [0xff7a1a, .12], [0xe01a28, .15]]; // like racing tires: the softer the rubber, the hotter the colour
// the height and width of the bodywork at any place, measured on the model itself
function skinOf(M) {
  if (M.skinAt) return M.skinAt; const P = M.body.attributes.position.array, K = M.body.attributes.part.array, I = M.body.index.array, cuts = {};
  const cut = z => { const k = Math.round(z * 500); if (cuts[k]) return cuts[k]; z = k / 500 + .0003; const L = []; for (let i = 0; i < I.length; i += 3) { if (K[I[i]] > 1.5) continue; const q = []; for (let e = 0; e < 3; e++) { const a = I[i + e] * 3, b = I[i + (e + 1) % 3] * 3, u = P[a + 2] - z, v = P[b + 2] - z; if (u * v < 0) { const t = u / (u - v); q.push(lerp(P[a], P[b], t), lerp(P[a + 1], P[b + 1], t)); } } if (q.length === 4) L.push(q); } return cuts[k] = L; };
  const far = (z, v, j) => { let m = 0; for (const q of cut(z)) { const a = q[j], b = q[j + 2]; if ((a - v) * (b - v) > 0 || a === b) continue; m = Math.max(m, lerp(q[1 - j], q[3 - j], (v - a) / (b - a))); } return m; };
  return M.skinAt = { top: (x, z) => far(z, Math.abs(x) + 1e-4, 0), side: (y, z) => far(z, y, 1) };
}
function fittedGeo(id, up) {
  const key = id + PARTS.map(p => up[p[0]] || 0).join(''); if (FITTED[key]) return FITTED[key];
  const M = carModel(id), S = M.S, C = M.C, base = S.base || id, H = S.L / 2, Z = t => H - t * S.L, K = skinOf(M), g = new Geo(), E = up.eng || 0, N = up.nitro || 0, A = up.armor || 0;
  const STEEL = { color: 0x7d858d, rough: .42, metal: .85 }, BOLT = { color: 0xc4cad0, rough: .3, metal: .9 }, DARK = { color: 0x08090a, rough: .8 }, CHROME = { color: 0xc8cdd2, rough: .16, metal: 1 }, RED = { color: 0xb01418, rough: .35 };
  // a sheet of metal that follows a surface: at(u, v) gives the point on it, out the way it faces, lift its thickness. Its rim is bent down on to the surface
  const sheet = (at, out, nu, nv, lift, o) => {
    const p = [], J = [], w = nv + 3, f = (i, n) => clamp((i - 1) / n, 0, 1); for (let i = 0; i < nu + 3; i++) for (let j = 0; j < w; j++) { const u = f(i, nu), v = f(j, nv), rim = i === 0 || j === 0 || i === nu + 2 || j === nv + 2, q = at(u, v), h = rim ? -.015 : typeof lift === 'function' ? lift(u, v) : lift; p.push(q[0] + out[0] * h, q[1] + out[1] * h, q[2] + out[2] * h); }
    for (let i = 0; i < nu + 2; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j, b = a + w; J.push(a, b, a + 1, b, b + 1, a + 1); }
    const m = ((nu >> 1) + 1) * w + (nv >> 1) + 1, v = k => new THREE.Vector3(p[k * 3], p[k * 3 + 1], p[k * 3 + 2]), n = v(m + w).sub(v(m)).cross(v(m + 1).sub(v(m))); if (n.x * out[0] + n.y * out[1] + n.z * out[2] < 0) for (let k = 0; k < J.length; k += 3) [J[k], J[k + 1]] = [J[k + 1], J[k]];
    const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); e.setIndex(J); e.computeVertexNormals(); g.add(e, o);
  };
  const bolt = (x, y, z) => g.add(new THREE.SphereGeometry(.014, 8, 5), { at: [x, y, z], ...BOLT });
  const flank = (z0, z1, y0, y1, n = 3) => { for (const s of [1, -1]) { let ok = 1; const at = (u, v) => { const z = lerp(z0, z1, u), y = lerp(y0, y1, v), x = K.side(y, z); if (x < .4) ok = 0; return [s * x, y, z]; }; at(0, 0); at(1, 0); at(0, 1); at(1, 1); if (!ok) continue; sheet(at, [s, 0, 0], 10, 3, .016, STEEL); for (let i = 0; i < n; i++) for (const v of [.2, .8]) { const p = at(lerp(.06, .94, i / (n - 1)), v); bolt(p[0] + s * .016, p[1], p[2]); } } };
  const roof = (x0, x1, z0, z1, n = 3) => { const at = (u, v) => { const x = lerp(x0, x1, v), z = lerp(z0, z1, u); return [x, K.top(x, z), z]; }; sheet(at, [0, 1, 0], 8, 8, .014, STEEL); for (let i = 0; i < n; i++) for (const v of [.06, .94]) { const p = at(lerp(.07, .93, i / (n - 1)), v); bolt(p[0], p[1] + .014, p[2]); } };
  // an air scoop, open at the front (z1)
  const scoop = (x0, x1, z0, z1, h, o) => { const y = (x, z) => K.top(x, z), up = v => 1 - .3 * Math.abs(v * 2 - 1) ** 4; sheet((u, v) => { const x = lerp(x0, x1, v), z = lerp(z0, z1, u); return [x, y(x, z), z]; }, [0, 1, 0], 10, 8, (u, v) => h * smooth(0, .75, u) * up(v) + .002, o); const q = z1 + .004, w = (x1 - x0) * .07; sheet((u, v) => { const x = lerp(x0 + w, x1 - w, u); return [x, y(x, z1) + lerp(.004, h * up(u) - .018, v), q]; }, [0, 0, 1], 8, 2, .001, DARK); };

  if (base === 'bugatti' && S.only) { // the Saucer has no hood, wheels or doors
    const Y = r => .85 + .34 * Math.sqrt(Math.max(0, 1 - (r / 2.1) ** 2)); for (let i = 0; i < E; i++) { const a = (i - (E - 1) / 2) * .3, x = Math.sin(a) * 2.08, z = -Math.cos(a) * 2.08; g.cyl(.1, .13, .24, 20, { at: [x, .85, z], rot: [1.57, 0, a], ...CHROME }); g.add(new THREE.SphereGeometry(.09, 16, 10), { at: [x + Math.sin(a) * .1, .85, z - Math.cos(a) * .1], color: 0x5ab4ff, glow: 2.6 }); }
    if (up.tire) { const [c, w] = TIRERING[up.tire]; g.add(new THREE.TorusGeometry(1.25, .03 + w * .35, 10, 64), { at: [0, .56, 0], rot: [1.57, 0, 0], color: c, glow: 1.1, rough: .4 }); }
    for (let i = 0; i < A; i++) for (const s of [1, -1]) { const a0 = s * (.12 + i * .56), a1 = s * (.12 + i * .56 + .46), at = (u, v) => { const a = lerp(a0, a1, u), r = lerp(1.35, 1.95, v); return [Math.sin(a) * r, Y(r), Math.cos(a) * r]; }; sheet(at, [0, 1, 0], 10, 4, .02, STEEL); for (const u of [.1, .9]) for (const v of [.12, .8]) { const p = at(u, v); bolt(p[0], p[1] + .022, p[2]); } }
  } else {
    // ---- engine ----
    const back = { maxima: [[.56, .36, .05], .41], jeep: [[.44, .43, .045], .3], ram: [[.62, .54, .06], .45], porsche: [[.075, .3, .062], .24], maserati: [[.13, .56, .066], .3], mclaren: [[.17, .665, .078], .37], lambo: [[.12, .7, .076], .31], bugatti: [[.2, .292, .055], .34] }[base];
    const pipe = (x, y, r) => { const ze = S.block ? -H - .1 : -H + S.tuck[1] * .5 + S.end[1] * .06 * (x / .5) + (base === 'maxima' ? .11 : 0) - .01; for (const s of [1, -1]) { const at = [s * x, y, ze], rot = [1.571, 0, 0]; g.add(new THREE.CylinderGeometry(r, r * .92, .24, 24, 1, true), { at, rot, ...CHROME }); g.add(new THREE.CylinderGeometry(r * 1.03, r * 1.03, .07, 24, 1, true), { at: [s * x, y, ze - .09], rot, color: 0x4a62d8, rough: .2, metal: .9 }); g.add(new THREE.CylinderGeometry(r * 1.025, r * 1.025, .03, 24, 1, true), { at: [s * x, y, ze - .04], rot, color: 0xc08a3a, rough: .2, metal: .9 }); g.add(new THREE.TorusGeometry(r, .009, 8, 28), { at: [s * x, y, ze - .125], color: 0x5a72e0, rough: .2, metal: .9 }); g.add(new THREE.CircleGeometry(r * .97, 24), { at: [s * x, y, ze - .1], rot: [0, Math.PI, 0], color: 0x020202, rough: 1 }); } };
    if (E > 0) pipe(back[0][0], back[0][1], back[0][2] * 1.28); if (E > 2) pipe(back[1], back[0][1], back[0][2] * 1.1);
    if (E > 1) { const w = base === 'ram', x0 = w ? .42 : .2, x1 = w ? .72 : .46, z0 = Z(.215), z1 = Z(.135); for (const s of [1, -1]) { sheet((u, v) => { const x = s * lerp(x0, x1, v), z = lerp(z0, z1, u); return [x, K.top(x, z), z]; }, [0, 1, 0], 6, 6, .004, DARK); for (let i = 0; i < 5; i++) { const z = lerp(z0, z1, (i + .5) / 5), x = s * (x0 + x1) / 2, ya = K.top(s * x0, z), yb = K.top(s * x1, z); g.rbox(x1 - x0 + .01, .01, .045, .004, { at: [x, (ya + yb) / 2 + .02, z], rot: [-.35 + Math.atan2(K.top(x, z0) - K.top(x, z1), z1 - z0), 0, s * Math.atan2(yb - ya, x1 - x0)], color: 0x3a3f45, rough: .35, metal: .8 }); } } }
    if (MID[base]) {
      if (E > 3) for (const s of [1, -1]) { const hi = base === 'porsche', z1 = hi ? -.62 : Z(S.zr) + S.arch + .42, z0 = z1 - .34, y = hi ? .865 : lerp(C.yb(.6), C.ys(.6), .8), k = hi ? .055 : .085 /* the race number is further back on this one, so the intake sits above it */, at = (u, v) => { const z = lerp(z0, z1, u), q = y + lerp(-k, k, v); return [s * K.side(q, z), q, z]; }; sheet(at, [s, 0, 0], 8, 4, u => .055 * smooth(0, .8, u) + .002, { color: 0x15171a, rough: .25 }); sheet((u, v) => { const q = at(1, lerp(.12, .88, v)); return [q[0] + s * lerp(.004, .044, u), q[1], z1 + .004]; }, [0, 0, 1], 2, 3, .001, RED); }
      if (E > 4 && id !== 'jet') scoop(-.13, .13, Z(.76), Z(.625), .15, { color: 0x15171a, rough: .25 });
      if (E > 4 && id === 'jet') for (const [r, k] of [[.27, 1], [.17, 1.6]]) g.add(new THREE.TorusGeometry(r, .022, 10, 40), { at: [0, 1.36, -H + .02], color: 0x4aa0ff, glow: 2.2 * k }); // hotter fire in the engine it already has
    } else if (E > 3) { // a blower through the hood
      const z = Z(.195), y = K.top(0, z), big = E > 4, yc = base === 'ram' ? y + .02 : y; if (!big && base !== 'ram') scoop(-.15, .15, Z(.26), Z(.15), .085, { color: 0x15171a, rough: .3 });
      else { g.rbox(.3, .12, .4, .02, { at: [0, yc + .04, z], ...CHROME }); for (let i = 0; i < 6; i++) g.box(.31, .014, .018, { at: [0, yc + .1, z - .16 + i * .064], ...STEEL }); g.cyl(.05, .05, .03, 20, { at: [0, yc + .05, z + .215], rot: [1.571, 0, 0], ...DARK }); if (big) { g.rbox(.34, .09, .24, .03, { at: [0, yc + .15, z + .02], ...RED }); for (const x of [-.105, 0, .105]) { g.cyl(.04, .04, .012, 18, { at: [x, yc + .15, z + .142], rot: [1.571, 0, 0], ...DARK }); g.add(new THREE.TorusGeometry(.04, .006, 6, 20), { at: [x, yc + .15, z + .146], ...CHROME }); } } }
    }
    // ---- armor: along the sills, front, back, windows, roof ----
    const zf = Z(S.zf) - S.arch - (S.block ? .2 : .07), zr = Z(S.zr) + S.arch + (S.block ? .18 : .07), y = t => C.yb(t);
    if (id === 'tide') { // its floats hide the sills, so the plates lie on the floats
      const R = z => z > 1.75 ? lerp(.16, .095, (z - 1.75) / .75) : z < -1.8 ? lerp(.165, .145, (-1.8 - z) / .25) : .168, wrap = (za, zb, n) => { for (const s of [1, -1]) { const at = (u, v) => { const z = lerp(za, zb, u), a = lerp(-.6, 1.3, v), q = R(z); return [s * (1.24 + q * Math.sin(a)), .3 + q * Math.cos(a), z]; }; sheet(at, [s * .35, 1, 0], 12, 10, .012, STEEL); for (let i = 0; i < n; i++) for (const v of [.12, .88]) { const p = at(lerp(.06, .94, i / (n - 1)), v), a = lerp(-.6, 1.3, v); bolt(p[0] + s * Math.sin(a) * .012, p[1] + Math.cos(a) * .012, p[2]); } } };
      if (A > 0) wrap(-1.05, 1.05, 5); if (A > 1) wrap(1.17, 2.3, 3);
    } else if (A > 0) flank(zr, zf, y(.5) + .025, y(.5) + (S.block ? .15 : .17), 5);
    if (A > 1 && id !== 'tide') { if (id === 'tank') for (const s of [1, -1]) roof(s * .4, s * .8, Z(.23), Z(.08)); else if (S.block) { const at = (u, v) => [lerp(-.5, .5, u), lerp(.27, .5, v), H + lerp(-.12, base === 'jeep' ? .2 : .12, v)]; sheet(at, [0, -.35, .94], 6, 3, .02, STEEL); for (const u of [.08, .36, .64, .92]) for (const v of [.2, .8]) { const p = at(u, v); bolt(p[0], p[1] - .007, p[2] + .02); } } else flank(Z(S.zf) + S.arch + .06, H - S.end[0] * .42, y(.05) + .1, y(.05) + .27, 2); }
    if (A > 2) { if (S.block) { const j = base === 'jeep'; for (const s of [1, -1]) { const x = s * (j ? .25 : .54), w = j ? .42 : .64, zb = -H - (j ? .165 : .135); g.rbox(w, .17, .02, .008, { at: [x, j ? .62 : .67, zb], ...STEEL }); for (const q of [-1, 1]) for (const v of [-.05, .05]) bolt(x + q * (w / 2 - .04), (j ? .62 : .67) + v, zb - .012); } } else flank(-H + S.end[1] * .42, Z(S.zr) - S.arch - .06, y(.97) + (base === 'lambo' ? .2 : .06), y(.97) + (base === 'lambo' ? .38 : .25), 2); }
    if (A > 3) { const t0 = Math.max(S.pillars[0] || .57, .5) + .02, t1 = S.win[1] - .02, b = Math.max(C.ys(t0), C.ys(t1)) + .05, top = C.h(t0) - .1; for (let i = 0; i < 3; i++) { const q = lerp(b, top, (i + .4) / 3); let t = t1; while (t > t0 && C.h(t) - .09 < q) t -= .01; if (t - t0 < .04) continue; for (const s of [1, -1]) sheet((u, v) => { const z = lerp(Z(t), Z(t0), u), w = q + (v - .5) * .045; return [s * K.side(w, z), w, z]; }, [s, 0, 0], 10, 2, .018, STEEL); } }
    if (A > 4) { const hi = Math.max(...S.h.map(q => q[1])); let a = .5, b = .5; while (C.h(a - .01) > hi - .045) a -= .01; while (C.h(b + .01) > hi - .045) b += .01; b = Math.min(b, a + .3, base === 'ram' ? .62 : 1); roof(-S.rw * .82, S.rw * .82, Z(b), Z(a), 4); }
  }
  // ---- nitro: blue bottles on the tail, one more with every level ----
  if (N) {
    const [t, side] = { maxima: [.93], jeep: [.86], ram: [.74], tank: [.83], jet: [1 - 1.2 / S.L], porsche: [.88], lambo: [.875], tide: [.8], ufo: [.86] }[id] || [.93].map(q => id === 'interceptor' ? q : .885), z = S.only ? -1.55 : Z(t), r = .062, l = .4;
    const y = (x, q) => id === 'tank' ? 1.96 : id === 'jet' ? 1.36 + Math.sqrt(.4 ** 2 - x * x) : S.only ? .85 + .34 * Math.sqrt(1 - (Math.hypot(x, q) / 2.1) ** 2) : K.top(x, q), xs = []; for (let i = 0; i < N; i++) { const s = i % 2 ? -1 : 1; xs.push(side ? s * (side + (i >> 1) * .14) : (i - (N - 1) / 2) * .145); }
    for (const x of xs) { const yf = y(x, z + l / 2), yb = y(x, z - l / 2), a = Math.atan2(yf - yb, l), m = new THREE.Matrix4().makeTranslation(x, Math.max((yf + yb) / 2, y(x, z)) + r + .022, z).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2 - a)), put = (f, q, o) => f(new THREE.Matrix4().copy(m).multiply(new THREE.Matrix4().makeTranslation(0, q, 0)), o), cyl = (r1, r2, h, q, o) => put((k, o) => g.cyl(r1, r2, h, 24, { m: k, ...o }), q, o);
      cyl(r, r, l * .78, 0, { color: 0x1450d0, rough: .22, metal: .35 }); cyl(r * 1.012, r * 1.012, .07, .02, { color: 0xf2f4f6, rough: .4 }); for (const e of [1, -1]) put((k, o) => g.add(new THREE.SphereGeometry(r, 20, 12), { m: k.multiply(new THREE.Matrix4().makeScale(1, .6, 1)), ...o }), e * l * .39, { color: 0x1450d0, rough: .22, metal: .35 }); cyl(.02, .024, .06, l * .5, { color: 0xc79a3a, rough: .25, metal: 1 }); for (const e of [.11, -.11]) cyl(r + .006, r + .006, .022, e, { color: 0x17191c, rough: .5 }); }
    if (id === 'jet') for (const e of [.11, -.11]) g.add(new THREE.TorusGeometry(.405, .016, 8, 48), { at: [0, 1.36, z + e], color: 0x17191c, rough: .5 }); // strapped round the engine
    else { const lo = Math.min(...xs), hi = Math.max(...xs); for (const e of [.11, -.11]) for (const [a, b] of side ? [[side - .07, Math.max(...xs) + .07], [-Math.max(...xs.map(Math.abs)) - .07, -side + .07]].slice(0, N > 1 ? 2 : 1) : [[lo - .08, hi + .08]]) { const q = (a + b) / 2, ya = y(a, z + e), yb = y(b, z + e); g.rbox(b - a, .05, .04, .01, { at: [q, Math.max((ya + yb) / 2, y(q, z + e)) + .008, z + e], color: 0x17191c, rough: .5 }); } }
  }
  return FITTED[key] = g.p.length ? g.build() : null;
}
function ringGeo(id, l) { // the ring on the side of the tire, in two halves so you see it turn, and a thin line round the tread
  const k = id + 'ring' + l; if (FITTED[k]) return FITTED[k]; const S = carModel(id).S, h = S.tw / 2, rr = S.r * (S.block ? .6 : .76), g = new Geo(), [c, w] = TIRERING[l], o = { color: c, rough: .55, glow: .06 }, r1 = S.r * .89, r0 = Math.max(rr * 1.03, r1 - S.r * w * (S.block ? 1.5 : .9)), X = r => lerp(h * .92, h, (r - rr) / (S.r * .9 - rr)) + .004;
  for (const a of [.18, Math.PI + .18]) g.add(new THREE.LatheGeometry([new THREE.Vector2(r0, X(r0)), new THREE.Vector2(r1, X(r1))].reverse(), 28, a, Math.PI - .36), o); const y = S.block ? 0 : h * .25; if (!S.block) g.add(new THREE.LatheGeometry([new THREE.Vector2(S.r + .002, y - .008), new THREE.Vector2(S.r + .002, y + .008)], 48), o);
  const b = g.build(); b.rotateZ(-Math.PI / 2); return FITTED[k] = b;
}
function shieldGeo(id, n) { // the bars of the car shield
  const g = new Geo(), o = { color: 0x8a9096, rough: .3, metal: .9 }, { S, C } = carModel(id), w = C.w(.05) * .8; for (let k = 0; k < n; k++) g.cyl(.035, .035, w * 2, 10, { at: [0, S.r * .75 + k * .14, S.L / 2 + .1], rot: [0, 0, 1.57], ...o }); for (const x of [-.45, .45]) g.cyl(.03, .03, .16 + n * .14, 8, { at: [x, S.r * .75 + n * .06, S.L / 2 + .1], ...o }); for (const x of [1, -1]) g.cyl(.03, .03, S.L * .36, 8, { at: [x * (C.w(.5) + .04), S.r * .8, 0], rot: [1.57, 0, 0], ...o }); return g.build();
}
function fitParts(c, up = {}) { // puts them on a car made by makeCar
  const add = (G, to) => { const m = new THREE.Mesh(G, vmat()); m.castShadow = m.receiveShadow = true; m.userData.fitted = 1; to.add(m); return m; }, G = fittedGeo(c.id, up), l = up.tire || 0; if (G) c.fit = add(G, c.body);
  if (l && !c.S.only) for (const w of c.wheels) { const m = w.sp.children[0], k = l * .035; m.scale.x = 1 + k; m.position.x = -Math.sign(w.h.position.x) * c.S.tw / 2 * k; add(ringGeo(c.id, l), m).castShadow = false; } // wider towards the inside, so the car stays as wide as it was
}

// ---- the menu pictures of a car with parts on it: the same place, light and angle as the pictures in img/ ----
const newPartRear = (id, p, l) => p === 'nitro' || (p === 'eng' ? id === 'ufo' || l === 1 || l === 3 || (l === 5 && !!MID[carModel(id).S.base || id]) : p === 'armor' && (l === 3 || (id === 'ufo' && l > 3))); // is the part you just bought on the back?
const Photo = {
  W: 1500, H: 1000, done: new Map(),
  key(c, i, rear) { return `${c.id}-${i}-${fitKey(c.id)}${rear ? 'r' : ''}`; },
  has(c, i, rear) { return this.done.get(this.key(c, i, rear)); },
  take(c, i, rear) { // gives the address of the picture, or nothing if the 3D part is not ready
    const k = this.key(c, i, rear), old = this.done.get(k); if (old) return old; if (!window.booted || !['menu', 'over'].includes(Game.state)) return; let u; try { u = this.shoot(c, i, rear); } catch (e) { console.error(e); return; }
    if (this.done.size > 40) this.done.delete(this.done.keys().next().value); this.done.set(k, u); this.rest(); return u;
  },
  rest() { clearTimeout(this.idle); this.idle = setTimeout(() => Game.state === 'menu' && UI.tab === 'tune' ? this.rest() : this.close(), 20000); }, // the studio stays ready as long as you are choosing upgrades
  ready(id) { // sets the studio up in the background, so the first part you buy shows without a wait
    if (this.B || !window.booted || Game.state !== 'menu') return; const B = this.open(), { S, C, rt } = B, r = Game.r, M = makeCar(id, 0x808080), was = r.getRenderTarget(); fitParts(M, { eng: 1 }); S.add(M.G); this.rest();
    r.setRenderTarget(rt); r.compileAsync(S, C).catch(() => 0); r.setRenderTarget(was); S.remove(M.G); B.keep = M.mat;
  },
  close() { const B = this.B; if (!B) return; this.B = null; for (const q of [B.rt, B.out, B.env, B.comp.renderTarget1, B.comp.renderTarget2]) q.dispose(); B.bloom.dispose(); B.sun.shadow.map?.dispose(); B.T.dispose(); B.keep?.dispose(); },
  open() {
    if (this.B) return this.B; const r = Game.r, S = new THREE.Scene(), C = new THREE.PerspectiveCamera(24, 1.5, .3, 300), E = new THREE.Scene(), { W, H } = this;
    // what the paint mirrors: dusk sky, dark ground, long soft lights overhead and beside the car
    E.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float y=p.y;vec3 c=mix(vec3(1.05,.72,.58),vec3(.34,.34,.46),smoothstep(0.,.75,y));c=mix(c,vec3(.055,.05,.055),smoothstep(.02,-.04,y));gl_FragColor=vec4(c,1.);}' })));
    const box = (w, h, x, y, z, k, col) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...col).multiplyScalar(k * 1.25), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
    box(26, 3, -14, 17, 8, 5, [1, .93, .85]); box(20, 2, -24, 8, 2, 3, [1, .8, .62]); box(14, 4, 10, 20, -12, 3, [.7, .8, 1]); box(5, 3, -6, 9, 26, 2.5, [1, .9, .8]);
    const pm = new THREE.PMREMGenerator(r), env = pm.fromScene(E, .012); pm.dispose(); S.environment = env.texture; S.environmentIntensity = 1.1;
    // backdrop: out-of-focus stands and lamps
    const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1024; const c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 1024); [[0, '#6d5a78'], [.3, '#a87276'], [.52, '#d08a68'], [.6, '#e2a274'], [1, '#e2a274']].forEach(q => g.addColorStop(...q)); c.fillStyle = g; c.fillRect(0, 0, 2048, 1024); let q = 7; const R = () => (q = q * 16807 % 2147483647) / 2147483647;
    c.filter = 'blur(26px)'; c.fillStyle = '#4b3a4a'; c.fillRect(-60, 560, 900, 130); c.fillStyle = '#5a4350'; c.fillRect(900, 585, 1300, 100); for (let i = 0; i < 150; i++) { c.fillStyle = ['#8a4a44', '#c9a27e', '#54658c', '#b98a50', '#7c6a72'][R() * 5 | 0]; c.fillRect(R() * 2048, 575 + R() * 80, 26, 22); } c.fillStyle = '#d9d0c4'; c.fillRect(-60, 680, 2200, 42); c.fillStyle = '#5d6b3c'; c.fillRect(-60, 720, 2200, 60); c.fillStyle = '#3a353a'; c.fillRect(-60, 772, 2200, 300);
    c.filter = 'blur(2.5px)'; c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 15; i++) { const x = 70 + i * 140 + R() * 60, y = 520 + R() * 70, z = 24 + R() * 20, a = .08 + R() * .13, k = R(), f = o => 'rgba(' + (k < .6 ? '255,205,150,' : k < .8 ? '255,120,90,' : '170,200,255,') + o + ')', G = c.createRadialGradient(x, y, z * .6, x, y, z); G.addColorStop(0, f(a)); G.addColorStop(.92, f(a * 1.35)); G.addColorStop(1, f(0)); c.fillStyle = G; c.beginPath(); c.arc(x, y, z, 0, 7); c.fill(); }
    const T = new THREE.CanvasTexture(cv); T.colorSpace = THREE.SRGBColorSpace; const back = new THREE.Mesh(new THREE.PlaneGeometry(74, 37), new THREE.MeshBasicMaterial({ map: T, fog: false, depthWrite: false })); back.renderOrder = -5; S.add(back);
    const sun = new THREE.DirectionalLight(0xffe9d2, 3.4); sun.position.set(-7, 9, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 30 }); sun.shadow.radius = 5; sun.shadow.normalBias = .03; S.add(sun, sun.target, new THREE.HemisphereLight(0xd8d0d8, 0x3a363a, .9));
    const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    // damp asphalt: the mirrored car, softer the further it is from the ground, broken up by the grain
    const gm = new THREE.ShaderMaterial({ uniforms: { tR: { value: rt.texture }, cam: { value: C.position } }, vertexShader: 'varying vec3 w;varying vec4 s;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;s=projectionMatrix*viewMatrix*q;gl_Position=s;}', fragmentShader: `varying vec3 w;varying vec4 s;uniform sampler2D tR;uniform vec3 cam;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){vec2 u=s.xy/s.w*.5+.5;u.y=1.-u.y;float wet=smoothstep(.25,.7,n(w.xz*vec2(.5,.8))*.65+n(w.xz*2.3)*.35),gr=n(w.xz*90.)*.6+n(w.xz*210.)*.4,far=length(w-cam);
      vec3 a=mix(vec3(.070,.062,.066),vec3(.040,.036,.042),wet)*(.72+.56*gr*smoothstep(26.,5.,far)+.14*n(w.xz*vec2(.7,5.)));
      vec3 v=normalize(cam-w);float fr=.17+.83*pow(1.-max(v.y,0.),4.);vec3 r=vec3(0.);float W=0.;for(int i=-6;i<=6;i++)for(int j=-3;j<=3;j++){vec2 o=vec2(float(j)*.0016,float(i)*.0042);float k=exp(-float(i*i)/14.-float(j*j)/5.);r+=texture2D(tR,u+o+vec2(gr-.5,0.)*.002,1.5).rgb*k;W+=k;}
      r/=W;gl_FragColor=vec4(mix(a*vec3(1.02,1.,1.06)+min(r,vec3(6.))*fr*mix(.62,1.1,wet),vec3(.085,.055,.068),smoothstep(14.,48.,far)),1.);}` });
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), gm); gr.rotation.x = -Math.PI / 2; S.add(gr); const sh = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .62 })); sh.rotation.x = -Math.PI / 2; sh.position.y = .006; sh.receiveShadow = true; S.add(sh);
    const comp = new EffectComposer(r, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })), bloom = new UnrealBloomPass(new THREE.Vector2(W, H), .32, .55, 1.15); comp.renderToScreen = false; comp.addPass(new RenderPass(S, C)); comp.addPass(bloom);
    return this.B = { S, C, env, back, sun, rt, gr, sh, comp, bloom, T, out: new THREE.WebGLRenderTarget(W, H) };
  },
  shoot(cd, i, rear) {
    const { S, C, back, rt, gr, sh, comp, out } = this.open(), { W, H } = this, r = Game.r, id = cd.id, M = makeCar(id, cd.colors[i] ?? cd.colors[0]), G = M.G, z = Math.max(1, M.top / 1.55) ** .75 * (id === 'tide' ? 1.12 : id === 'ufo' ? 1.2 : 1), up = id === 'ufo' ? .05 : 0, cx = (M.top - 1.2) * .25, look = new THREE.Vector3(.1, .46 * z + cx + up * .35, .05), pts = [], q = new THREE.Vector3(), B = M.blob;
    S.add(G); M.mat.userData.u.uBrake.value = 0; for (const w of M.wheels) if (w.front) w.h.rotation.y = -.2; G.position.y = up; if (rear) G.rotation.y = 1.8; C.clearViewOffset(); C.up.set(0, 1, 0); G.updateMatrixWorld(true); G.traverse(m => { if (!m.isMesh || m === B || !m.visible) return; const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i += 7) pts.push(new THREE.Vector3().fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld)); }); // framed without the parts, so the car does not move when you buy one
    let dist = 1.05 * z, lo, hi; for (let n = 0; n < 6; n++) { C.position.set(-6.15 * dist, (rear ? 1.9 : 1.5) * z, 6.3 * dist); C.lookAt(look); C.updateMatrixWorld(true); C.updateProjectionMatrix(); lo = 9; hi = -9; for (const p of pts) { q.copy(p).project(C); lo = Math.min(lo, q.x); hi = Math.max(hi, q.x); } dist *= (hi - lo) / 2 / .645; }
    fitParts(M, Save.up[id]); if (Save.shield) M.body.add(new THREE.Mesh(shieldGeo(id, Save.shield), vmat()));
    C.setViewOffset(W, H, Math.round(((lo + hi) / 4 + .5 - .475) * W), 0, W, H); C.updateProjectionMatrix(); { const d = new THREE.Vector3(); C.getWorldDirection(d); d.y = 0; d.normalize(); back.position.copy(C.position).addScaledVector(d, 70); back.position.y = 4.5; back.lookAt(C.position.x, 4.5, C.position.z); }
    const was = r.getRenderTarget(), F = Game.fin, U = F.uniforms, keep = {}, scr = F.renderToScreen; for (const k of ['sp', 'hurt', 'gray', 'ex', 'warm', 't', 'asp', 'tDiffuse']) keep[k] = U[k].value;
    try {
      for (const o of [sh, gr, back]) o.visible = false; B.visible = false; const D = C.clone(); D.position.y *= -1; const L = look.clone(); L.y *= -1; D.lookAt(L); D.updateMatrixWorld(true); S.background = new THREE.Color(.17, .125, .125); r.setRenderTarget(rt); r.clear(); r.render(S, D); S.background = null; for (const o of [sh, gr, back]) o.visible = true; B.visible = !up;
      comp.render(0); U.sp.value = U.hurt.value = U.gray.value = 0; U.ex.value = 1.02; U.warm.value = .15; U.t.value = 1; U.asp.value = 1.5; F.renderToScreen = false; F.render(r, out, comp.readBuffer);
      const px = new Uint8Array(W * H * 4), im = new ImageData(W, H), row = W * 4; r.readRenderTargetPixels(out, 0, 0, W, H, px); for (let y = 0; y < H; y++) im.data.set(px.subarray((H - 1 - y) * row, (H - y) * row), y * row); for (let k = 3; k < im.data.length; k += 4) im.data[k] = 255;
      const o = document.createElement('canvas'); o.width = W; o.height = H; o.getContext('2d').putImageData(im, 0, 0); return o.toDataURL('image/jpeg', .86);
    } finally { for (const k in keep) U[k].value = keep[k]; F.renderToScreen = scr; r.setRenderTarget(was); S.remove(G); M.mat.dispose(); B.geometry.dispose(); }
  },
};
