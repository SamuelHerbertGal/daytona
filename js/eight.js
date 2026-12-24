// Second track, only in the Intense version: a downtown figure-8 whose straights cross at ground level.
// It offers the same functions as the speedway in track.js. Left turns bank up to the right, right turns to the left.
function eightTrack() {
  const W = 24, R = 190, EASE = 75, AL = 40 * Math.PI / 180, ANG = Math.PI + 2 * AL, TL = ANG * R + EASE, FROM = 160; // the start line is FROM metres after the crossing
  const kap = (u, L) => { const x = u - L; return x < 0 || x > TL ? 0 : Math.min(1, x / EASE, (TL - x) / EASE) / R; };
  const end = L => { let x = 0, y = 0, h = -AL; const H = 2 * L + TL, n = Math.round(H); for (let i = 0; i < n; i++) { h += kap((i + .5) * H / n, L) * H / n; x += Math.cos(h) * H / n; y += Math.sin(h) * H / n; } return y; };
  let lo = 60, hi = 900; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; end(m) > 0 ? lo = m : hi = m; } const L = (lo + hi) / 2, H = 2 * L + TL, LEN = 2 * H, N = Math.round(LEN), DS = LEN / N;
  const A = () => new Float32Array(N + 1), X = A(), Z = A(), HD = A(), K = A(), BK = A(), ku = u => { u = ((u % LEN) + LEN) % LEN; return u < H ? kap(u, L) : -kap(u - H, L); };
  let x = 0, y = 0, h = -AL; { const n = 400; for (let i = 0; i < n; i++) { h += ku((i + .5) * FROM / n) * FROM / n; x += Math.cos(h) * FROM / n; y += Math.sin(h) * FROM / n; } }
  for (let i = 0; i <= N; i++) { const u = i * DS + FROM; X[i] = x; Z[i] = -y; HD[i] = h; K[i] = ku(u); BK[i] = 21 * Math.PI / 180 * smooth(0, 1, Math.abs(K[i]) * R) * Math.sign(K[i]); h += ku(u + DS / 2) * DS; x += Math.cos(h) * DS; y += Math.sin(h) * DS; }
  const ex = X[N] - X[0], ez = Z[N] - Z[0]; for (let i = 0; i <= N; i++) { X[i] -= ex * i / N; Z[i] -= ez * i / N; } HD[N] = HD[0];
  const wrap = s => ((s % LEN) + LEN) % LEN, at = (Q, s) => { s = wrap(s) / DS; const i = Math.min(N - 1, s | 0); return lerp(Q[i], Q[i + 1], s - i); };
  const pos = (s, d, up = 0, out = new THREE.Vector3()) => {
    const hd = at(HD, s), b = at(BK, s), sg = b < 0 ? -1 : 1, c = Math.cos(b), n = Math.sin(Math.abs(b)), e = d * sg + W / 2; let off, yy = 0;
    if (e >= 0) { off = (-W / 2 + Math.min(e, W + 1) * c + Math.max(0, e - W - 1)) * sg; yy = Math.min(e, W + 1) * n; if (e > W + 1) yy = Math.max(-.5, yy - (e - W - 1) * .33 + .2 * Math.min(1, n * 9)); } else off = d;
    const nx = Math.sin(hd), nz = Math.cos(hd); out.set(at(X, s) + nx * off, yy, at(Z, s) + nz * off); if (up) { const on = e >= 0 && e <= W + 1; out.y += up * (on ? c : 1); if (on) { out.x -= nx * n * sg * up; out.z -= nz * n * sg * up; } } return out;
  };
  const a = [0, 1, 2, 3].map(() => new THREE.Vector3());
  const basis = (s, d, m = new THREE.Matrix4()) => { pos(s + 1.4, d, 0, a[0]).sub(pos(s - 1.4, d, 0, a[1])).normalize(); pos(s, d + .8, 0, a[2]).sub(pos(s, d - .8, 0, a[3])).normalize(); const up = a[1].crossVectors(a[2], a[0]).normalize(); a[2].crossVectors(a[0], up); return m.makeBasis(a[2], up, a[3].copy(a[0]).negate()); };
  const cross = [LEN - FROM, H - FROM]; // where the two straights meet, once per pass
  const ramps = cross.map((c, i) => ({ s: wrap(c - 78), d: -8, w: 6, len: 16, hgt: 2.6, ...(i ? { look: 'tyres' } : { look: 'carrier', back: 4, box: 1 }), hoop: { x: 78, h: 7.2, r: 3.8 } }));
  ramps.push({ s: 560, d: -8.4, w: 5.4, len: 15, hgt: 2.3, lean: .13, look: 'plates' }, { s: 1590, d: 8.2, w: 6, len: 19, hgt: 2.5, bow: .1, back: 12, look: 'earth' }); // one more on each big curve
  return { both: 1, laps: 5, par: 188, cross, ramps, LEN, W, APRON: 0, wrap, pos, basis, k: s => at(K, s), bank: s => at(BK, s), head: s => at(HD, s), X, Z, N, L, H };
}

function buildEight(scene, Q) {
  const W = TRK.W, out = W / 2 + 1, G = new THREE.Group(), V = new THREE.Vector3(), M = new THREE.Matrix4(), R = rng(77), vm = makeVMat(), upd = []; scene.add(G);
  const add = (g, m, o = {}) => { const k = new THREE.Mesh(g, m); k.receiveShadow = o.rec ?? true; k.castShadow = !!o.cast; k.matrixAutoUpdate = false; G.add(k); return k; };
  const pts = []; for (let s = 0; s < TRK.LEN; s += 7) { TRK.pos(s, 0, 0, V); pts.push([V.x, V.z]); } const away = (x, z) => { let b = 1e9; for (const p of pts) b = Math.min(b, Math.hypot(p[0] - x, p[1] - z)); return b; };
  const gp = new THREE.PlaneGeometry(9000, 9000); gp.rotateX(-Math.PI / 2); gp.translate(0, -.12, 0); add(gp, grassMaterial());
  // the road, in pieces between the crossings so off-screen parts are skipped
  const [c1, c0] = [TRK.cross[1], TRK.cross[0] - TRK.LEN], arcs = [[c0 + 19, c1 - 19], [c1 + 19, c0 + TRK.LEN - 19]], cols = [-out, -W / 4, 0, W / 4, out].map(d => [d]), road = asphaltMaterial(0);
  for (const [a, b] of arcs) for (let i = 0; i < 3; i++) add(trackStrip(lerp(a, b, i / 3), lerp(a, b, (i + 1) / 3), 5, cols), road);
  // crossing: plain road with a hatched box
  add(trackStrip(c0 - 19, c0 + 19, 2, cols), road); { const m = asphaltMaterial(0); m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; add(trackStrip(c1 - 19, c1 + 19, 2, cols), m).renderOrder = 1; }
  { const t = canvasTex(512, 512, (c, w) => { c.clearRect(0, 0, w, w); c.strokeStyle = 'rgba(255,205,30,.92)'; c.lineWidth = 9; c.strokeRect(6, 6, w - 12, w - 12); for (let i = -w; i < w; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + w, w); c.moveTo(i + w, 0); c.lineTo(i, w); c.stroke(); } }), p = [], hw = W / 2 - .6, h0 = TRK.head(c0), h1 = TRK.head(c1), n0 = [Math.sin(h0), Math.cos(h0)], n1 = [Math.sin(h1), Math.cos(h1)], D = n0[0] * n1[1] - n0[1] * n1[0], o = TRK.pos(c0, 0).clone();
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) p.push(o.x + (a * hw * n1[1] - b * hw * n0[1]) / D, .02, o.z + (n0[0] * b * hw - n1[0] * a * hw) / D); // corners where the two roads' edges meet
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    add(g, new THREE.MeshLambertMaterial({ map: t, transparent: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 })).renderOrder = 2; }
  // walls on both sides, with sponsor boards
  const conc = new THREE.MeshStandardMaterial({ color: 0xd9dad6, roughness: .7, side: THREE.DoubleSide }), ads = sponsorTex(), adM = new THREE.MeshStandardMaterial({ map: ads, roughness: .5, side: THREE.DoubleSide }), L = [];
  for (const [a, b] of arcs) for (const q of [1, -1]) { add(trackStrip(a, b, 5, [[q * (out - .45), 0], [q * (out - .45), 1.15], [q * out, 1.15], [q * (out + .02), -1.2]]), conc); let i = 0; for (let s = a + 6; s < b - 10; s += 26, i++) { const k = i % 8, u0 = k % 2 * .5, v0 = 1 - (k >> 1) * .25; L.push(trackStrip(s, s + 8.6, 2.9, [[q * (out - .47), .14], [q * (out - .47), 1.05]], (t, _, j) => [u0 + (q > 0 ? 1 - (t - s) / 8.6 : (t - s) / 8.6) * .5, j ? v0 : v0 - .25])); } }
  add(BufferGeometryUtils.mergeGeometries(L), adM);
  // catch fence round the outside of both loops
  const ftex = canvasTex(256, 256, c => { c.strokeStyle = 'rgba(190,196,200,.95)'; c.lineWidth = 5; for (let i = -8; i < 16; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 256, 256); c.moveTo(i * 32 + 256, 0); c.lineTo(i * 32, 256); c.stroke(); } }, { repeat: 1 }), fence = new THREE.MeshLambertMaterial({ map: ftex, transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: .5 });
  arcs.forEach(([a, b], i) => { const q = i ? -1 : 1, g = new Geo(); add(trackStrip(a + 130, b - 130, 5, [[q * (out - .2), 1.15], [q * (out - .2), 5.2], [q * (out - 1.2), 6.4]], (s, d, j) => [s / 1.6, [0, 2.5, 3.6][j]]), fence, { rec: false }).renderOrder = 3; for (let s = a + 130; s < b - 130; s += 9) { TRK.basis(s, q * (out - .1), M); TRK.pos(s, q * (out - .1), 3.2, V); M.setPosition(V); g.box(.11, 4.2, .11, { m: M.clone(), color: 0x6c7176, rough: .4, metal: .7 }); } add(g.build(), vm); });
  // grandstands: along the start straight and round both loops
  const people = [], g = new Geo(), seat = [0x1d56b8, 0xd8a312, 0xb8262a, 0x2a9a6a, 0xe2e2dc], BL = 22;
  const on = (s, d, y, w, h, l, o) => { const m = new THREE.Matrix4().makeRotationY(TRK.head(s)); TRK.pos(s, d, 0, V); m.setPosition(V.x, y, V.z); g.box(w, h, l, { m, ...o }); };
  const stand = (s0, n, q) => { for (let i = 0; i < n; i++) { const c = s0 + i * BL; for (let r = 0; r < 16; r++) { const y = 3 + r * .58 + 6 * smooth(0, 1, Math.abs(TRK.k(c)) * 190), d = q * (out + 9 + r * .9); on(c, d, y / 2 - .3, BL + 1.5, y, .9, { color: 0x9b9c9b, rough: .9 }); on(c, d + q * .2, y + .25, BL - 1, .34, .1, { color: seat[(i * 2 + (r >> 2)) % 5], rough: .6 }); for (let x = -BL / 2 + .6; x < BL / 2; x += .66) if (R() < .88 * Q.crowd) people.push([c + x, d - q * .05, y, R()]); } on(c, q * (out + 24.6), 9, BL + 1.5, 21, .8, { color: 0xbab9b3, rough: .85 }); on(c, q * (out + 16), 21, BL + 1.5, .3, 19, { color: 0xf0f0ee, rough: .5 }); on(c, q * (out + 6.6), 20.8, BL + 1.5, 1.4, .3, { color: i % 2 ? 0xd8231c : 0xffc81f, rough: .4 }); on(c, q * (out + 7), 20, 8, .6, .3, { color: 0xffffff, glow: 2.6, rough: .3 }); } };
  stand(-60, 6, 1); const mid = [TRK.L + 0, TRK.L + TRK.H]; for (const [i, q] of [[0, 1], [1, -1]]) { const t0 = arcs[i][0] - 19 + TRK.L; stand(t0 + 190, 6, q); stand(t0 + 540, 6, q); }
  add(g.build(), vm, { cast: true }); addCrowd(G, people, upd);
  // light towers
  { const t = new Geo(); arcs.forEach(([a, b], i) => { for (let s = a + 30; s < b - 10; s += 88) { const q = i ? 1 : -1, d = q * (out + 6); TRK.pos(s, d, 0, V); const x = V.x, z = V.z, m = new THREE.Matrix4().makeRotationY(TRK.head(s)); t.cyl(.2, .4, 24, 8, { at: [x, 12, z], color: 0xa9adb0, metal: .7, rough: .4 }); t.box(6, 2.4, .35, { m: m.clone().setPosition(x, 24, z), color: 0x55595d }); for (let k = 0; k < 8; k++) t.cyl(.48, .4, .2, 12, { m: m.clone().setPosition(x, 24, z).multiply(new THREE.Matrix4().makeTranslation(-2.2 + k % 4 * 1.45, k > 3 ? .6 : -.6, -q * .28)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)), color: 0xffffff, rough: .15, glow: 3 }); } }); add(t.build(), vm, { cast: true }); }
  // downtown: towers of lit windows all round
  const win = canvasTex(256, 512, (c, w, h) => { const q = rng(9); c.fillStyle = '#2a2f3a'; c.fillRect(0, 0, w, h); for (let y = 0; y < 32; y++) for (let x = 0; x < 12; x++) { const a = q(); c.fillStyle = a < .42 ? ['#ffd890', '#ffe9c0', '#bfe0ff', '#ffc060'][q() * 4 | 0] : '#11151d'; c.fillRect(x * 21.3 + 4, y * 16 + 4, 14, 9); } }, { repeat: 1 }), bm = new THREE.MeshStandardMaterial({ map: win, emissiveMap: win, emissive: 0xffffff, emissiveIntensity: 0, roughness: .35, metalness: .3 }), B = [], neon = new Geo();
  for (let i = 0, n = 0; i < 900 && n < 150; i++) { const a = R() * TAU, r = 300 + R() * 620, x = Math.cos(a) * r * 1.35, z = Math.sin(a) * r, w = 22 + R() * 26, l = 22 + R() * 26, h = 24 + R() * R() * 150; if (away(x, z) < W / 2 + 52) continue; n++; const b = new THREE.BoxGeometry(w, h, l), uv = b.attributes.uv; for (let k = 0; k < uv.count; k++) { const roof = k >= 8 && k < 16; uv.setXY(k, roof ? .01 : uv.getX(k) * Math.round(w / 14) / 2, roof ? .005 : uv.getY(k) * h / 90); } b.translate(x, h / 2 - .2, z); B.push(b); if (R() < .45) neon.box(w + .6, 1.1, l + .6, { at: [x, h - 2 - R() * 6, z], color: [0xff2a6a, 0x20d8ff, 0xffc21a, 0x9a4cff][R() * 4 | 0], glow: 2.2 }); }
  add(BufferGeometryUtils.mergeGeometries(B), bm, { cast: false }); add(neon.build(), vm, { rec: false });
  { const pl = [[], [], [], []]; for (let i = 0; i < 700; i++) { const x = (R() - .5) * 1500, z = (R() - .5) * 900; if (away(x, z) < W / 2 + 34) continue; if (B.some(b => { b.boundingBox || b.computeBoundingBox(); const q = b.boundingBox; return x > q.min.x - 6 && x < q.max.x + 6 && z > q.min.z - 6 && z < q.max.z + 6; })) continue; pl[R() * 4 | 0].push([x, z, 8 + R() * 8]); } plantTrees(G, pl, R); }
  return { G, vm, boards: { set emissiveIntensity(v) { bm.emissiveIntensity = v * 1.5; } }, water: new THREE.MeshStandardMaterial(), trees: G.userData.trees, update: (dt, t) => upd.forEach(f => f(dt, t)), excite: G.userData.excite, midZ: 0, fence };
}
