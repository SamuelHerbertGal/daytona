// Car catalogue + 3D models. Every body is lofted from side and plan curves,
// and windows, lights, grilles and shut lines are drawn on and projected from five sides.
// Curves run from 0 (nose) to 1 (tail); heights and half-widths are metres.
// REAL is the one switch between the two versions: true = real names, photos and credits (GitHub), false = the invented cars written here (itch, set by zip.sh).
const REAL = true;
const CARS = [
  { id: 'maxima', pic: 'minima', name: "Mishap Minima", price: 0, top: 84, acc: 1.0, grip: 1.0, hp: 100, blurb: 'Your trusty starter sedan.', paint: 0x0b0c10, colors: [0x0b0c10, 0x9aa3ad, 0x7a1418, 0x1d3d73] },
  { id: 'jeep', pic: 'mangler', name: "Heap Mangler", price: 9000, top: 85.5, acc: 1.06, grip: .98, hp: 145, blurb: 'Tall, tough and hard to wreck.', paint: 0x6fd016, colors: [0x6fd016, 0xe8e8e4, 0xc22a18, 0x2c3b2c] },
  { id: 'ram', pic: 'goat', name: "Goat 1500 T-Wrex", price: 18000, top: 87.5, acc: 1.14, grip: .99, hp: 165, blurb: '700 hp and a very hard head.', paint: 0xf0c400, colors: [0xf0c400, 0xa01218, 0x23262b, 0xe6e6e6] },
  { id: 'maserati', pic: 'mozzarati', name: "Mozzarati Speciale", price: 34000, top: 91.5, acc: 1.25, grip: 1.1, hp: 105, blurb: 'Italian, fast, and a little cheesy.', paint: 0x0a2fb0, colors: [0x0a2fb0, 0xeceff2, 0xd67a10, 0x3c4046] },
  { id: 'porsche', pic: 'porch', name: "Porch 119 GT-ish", price: 48000, top: 92.5, acc: 1.28, grip: 1.24, hp: 105, blurb: 'Sticks to the banking like glue. Looks nice in front of a house.', paint: 0xf4d210, colors: [0xf4d210, 0x8e969d, 0xf2f2f0, 0x1f7a3a] },
  { id: 'mclaren', pic: 'mclouden', name: "McLouden 702", price: 65000, top: 95.5, acc: 1.38, grip: 1.17, hp: 105, blurb: 'Light as a feather, loud as a rocket.', paint: 0x59656f, colors: [0x59656f, 0xff6a00, 0xe9edf0, 0x14308c] },
  { id: 'lambo', pic: 'lambchop', name: "Lambchoppini Adventurer", price: 90000, top: 98, acc: 1.45, grip: 1.2, hp: 115, blurb: 'A V12 with wings, and extra sauce.', paint: 0xe6ee08, colors: [0xe6ee08, 0xe86a00, 0x2f9e2a, 0x9c7a5a] },
  { id: 'bugatti', pic: 'bugatoni', name: "Bugatoni Titan", price: 140000, top: 102, acc: 1.6, grip: 1.22, hp: 130, blurb: '1,500 hp, al dente. The final boss of cars.', paint: 0x1784dc, colors: [0x1784dc, 0x16181c, 0xb01020, 0xe8e8e8] },
];
if (REAL) for (const c of CARS) Object.assign(c, REALCARS[c.id]);
const FLOATS = { tide: 1 }; // cars that can drive on water
const KITS = {}; // extra bodywork, filled in by unlocks.js
const SHAPES = {
  maxima: {
    L: 4.9, zf: .2, zr: .768, r: .345, tw: .235, arch: .39, end: [.62, .4], n: 2.5, rake: [.16, .1], tuck: [.1, .06], track: .8,
    yc: [[0, .7], [.04, .77], [.15, .88], [.28, .98], [.5, 1], [.8, 1.05], [.93, 1.09], [.98, 1.08], [1, 1.03]], ys: [[0, .66], [.06, .72], [.2, .86], [.35, .9], [.6, .93], [.8, 1.0], [.93, 1.0], [1, .95]],
    yb: [[0, .2], [.12, .17], [.85, .19], [1, .32]], ym: .52, w: [[0, .9], [.2, .925], [.5, .915], [.78, .94], [1, .86]], crease: .3, tumble: .05, shoulder: .28,
    h: [[.26, .9], [.3, 1.0], [.42, 1.32], [.5, 1.43], [.6, 1.44], [.72, 1.37], [.84, 1.16], [.9, 1.02]], gw: .8, rw: .56, glass: [.3, .445, .735, .875], win: [.345, .83], pillars: [.555, .755], roof: null, rim: { n: 5, style: 'y', c: 0xb9a27c, c2: 0x1b1b1d },
  },
  jeep: {
    L: 4.45, zf: .175, zr: .84, r: .43, tw: .29, arch: .5, end: [.08, .06], n: 5, rake: [.03, .0], tuck: [0, 0], track: .8, boxy: 1,
    yc: [[0, 1.17], [.05, 1.2], [.33, 1.26], [.36, 1.22], [1, 1.22]], ys: [[0, 1.1], [.33, 1.17], [1, 1.19]], yb: [[0, .62], [.3, .55], [.7, .55], [1, .62]], ym: .85,
    w: [[0, .6], [.12, .63], [.31, .72], [.35, .79], [1, .79]], crease: .15, tumble: .0, shoulder: .15,
    h: [[.33, 1.2], [.36, 1.4], [.405, 1.79], [.43, 1.85], [.7, 1.88], [.975, 1.86], [.985, 1.82], [1, 1.2]], gw: .775, rw: .7, glass: [.337, .4, .986, .998], win: [.4, .965], pillars: [.565, .74], roof: 0x141517, rim: { n: 6, style: '5', c: 0x9a9da0, c2: 0x141414 }, block: 1,
  },
  ram: {
    L: 5.6, zf: .178, zr: .8, r: .455, tw: .32, arch: .52, end: [.3, .06], n: 3.4, rake: [.05, .02], tuck: [.1, 0], track: .87, boxy: 1,
    yc: [[0, 1.2], [.03, 1.27], [.15, 1.36], [.27, 1.4], [.6, 1.38], [.67, 1.36], [1, 1.36]], ys: [[0, 1.12], [.06, 1.18], [.27, 1.27], [.66, 1.3], [1, 1.33]], yb: [[0, .55], [.1, .5], [.9, .55], [1, .62]], ym: .95,
    w: [[0, .96], [.18, 1.0], [.4, .97], [.64, .97], [.8, 1.0], [1, .97]], crease: .2, tumble: .03, shoulder: .2,
    h: [[.255, 1.3], [.28, 1.42], [.37, 1.86], [.42, 1.96], [.52, 1.98], [.625, 1.95], [.645, 1.8], [.66, 1.3]], gw: .9, rw: .71, glass: [.27, .385, .635, .655], win: [.315, .625], pillars: [.485], roof: null, rim: { n: 9, style: '5', c: 0x4b4f54, c2: 0x111111 }, block: 1,
  },
  porsche: {
    L: 4.57, zf: .215, zr: .752, r: .35, tw: .29, arch: .385, end: [.54, .46], n: 2.4, rake: [.2, .18], tuck: [.05, .08], track: .8,
    yc: [[0, .56], [.05, .64], [.15, .76], [.27, .9], [.5, .94], [.75, .97], [.9, .9], [1, .8]], ys: [[0, .53], [.06, .62], [.14, .79], [.22, .87], [.36, .82], [.55, .86], [.74, .95], [.88, .9], [1, .76]],
    yb: [[0, .13], [.5, .13], [.9, .16], [1, .3]], ym: .5, w: [[0, .86], [.2, .93], [.36, .87], [.55, .88], [.76, .965], [1, .86]], crease: .4, tumble: .09, shoulder: .42,
    h: [[.23, .8], [.28, .92], [.4, 1.23], [.46, 1.3], [.55, 1.29], [.68, 1.15], [.8, 1.02], [.93, .86]], gw: .72, rw: .5, glass: [.27, .425, .66, .83], win: [.325, .755], pillars: [.585], roof: 0x101113, rim: { n: 10, style: 'y', c: 0x5d6166, c2: 0x101010 },
  },
  maserati: {
    L: 4.67, zf: .215, zr: .79, r: .35, tw: .28, arch: .385, end: [.6, .4], n: 2.4, rake: [.12, .1], tuck: [.12, .08], track: .83,
    yc: [[0, .5], [.05, .58], [.15, .7], [.28, .83], [.5, .86], [.75, .93], [.92, .95], [1, .88]], ys: [[0, .47], [.08, .62], [.17, .82], [.24, .84], [.4, .74], [.6, .8], [.78, .96], [.93, .92], [1, .84]],
    yb: [[0, .13], [.9, .15], [1, .3]], ym: .46, w: [[0, .86], [.2, .97], [.42, .89], [.6, .92], [.8, .985], [1, .88]], crease: .4, tumble: .09, shoulder: .42,
    h: [[.23, .74], [.28, .85], [.4, 1.12], [.49, 1.215], [.57, 1.21], [.7, 1.12], [.86, .96], [.94, .85]], gw: .7, rw: .48, glass: [.26, .435, .68, .84], win: [.325, .7], pillars: [], roof: 0x0c0d10, rim: { n: 10, style: 'y', c: 0x6a6f76, c2: 0x101010 },
  },
  mclaren: {
    L: 4.54, zf: .222, zr: .81, r: .345, tw: .28, arch: .38, end: [.62, .45], n: 2.3, rake: [.16, .12], tuck: [.1, .1], track: .82,
    yc: [[0, .44], [.05, .52], [.15, .64], [.27, .78], [.5, .84], [.75, .92], [.9, .93], [1, .86]], ys: [[0, .42], [.08, .58], [.18, .8], [.26, .8], [.42, .68], [.62, .78], [.8, .94], [.93, .9], [1, .8]],
    yb: [[0, .12], [.9, .14], [1, .3]], ym: .44, w: [[0, .84], [.2, .955], [.42, .86], [.62, .91], [.81, .97], [1, .86]], crease: .4, tumble: .1, shoulder: .45,
    h: [[.21, .68], [.27, .82], [.4, 1.12], [.49, 1.195], [.57, 1.18], [.72, 1.05], [.88, .92], [.95, .82]], gw: .72, rw: .45, glass: [.245, .43, .62, .82], win: [.3, .7], pillars: [.565], roof: 0x0d0f11, rim: { n: 5, style: 'y', c: 0x8d8578, c2: 0x151515 },
  },
  lambo: {
    L: 4.94, zf: .225, zr: .775, r: .355, tw: .32, arch: .395, end: [.4, .3], n: 2.3, rake: [.2, .16], tuck: [.06, .12], track: .86,
    yc: [[0, .42], [.05, .5], [.16, .63], [.28, .78], [.5, .82], [.75, .9], [.9, .94], [1, .9]], ys: [[0, .4], [.08, .55], [.18, .74], [.25, .77], [.4, .7], [.6, .8], [.78, .93], [.93, .92], [1, .86]],
    yb: [[0, .11], [.9, .14], [1, .32]], ym: .42, w: [[0, .9], [.2, 1.01], [.4, .92], [.58, .96], [.78, 1.04], [1, .94]], crease: .14, tumble: .12, shoulder: .16,
    h: [[.2, .64], [.26, .76], [.42, 1.07], [.5, 1.135], [.56, 1.13], [.7, 1.04], [.88, .94], [.95, .86]], gw: .74, rw: .45, glass: [.235, .44, .62, .84], win: [.31, .66], pillars: [], roof: null, rim: { n: 5, style: 'y', c: 0x55595e, c2: 0x101010 },
  },
  bugatti: {
    L: 4.54, zf: .21, zr: .807, r: .365, tw: .33, arch: .4, end: [.56, .45], n: 2.5, rake: [.08, .1], tuck: [.1, .1], track: .84,
    yc: [[0, .62], [.05, .68], [.15, .77], [.28, .9], [.5, .94], [.75, .98], [.9, .97], [1, .9]], ys: [[0, .58], [.07, .68], [.18, .85], [.27, .86], [.42, .8], [.6, .86], [.8, .98], [.93, .95], [1, .85]],
    yb: [[0, .13], [.9, .15], [1, .32]], ym: .5, w: [[0, .9], [.2, 1.0], [.42, .93], [.6, .95], [.81, 1.02], [1, .92]], crease: .42, tumble: .09, shoulder: .42,
    h: [[.22, .78], [.27, .9], [.4, 1.14], [.49, 1.215], [.58, 1.205], [.72, 1.1], [.88, .97], [.95, .86]], gw: .74, rw: .5, glass: [.25, .43, .66, .8], win: [.315, .66], pillars: [], roof: 0x0b1020, rim: { n: 5, style: 'y', c: 0x6d7480, c2: 0x0e0e0e },
  },
};

// ---- loft: turns section curves into a smooth skin ----
function loftSkin(stations, section, out, part, zfix) {
  const base = out.p.length / 3, rows = stations.length; let cols = 0;
  for (const z of stations) {
    const P = section(z), pts = []; // P: [x,y,cornerSoftness]
    let prev = P[0]; const cq = window.CARQ || 1, seg = 5 * cq, fl = 3 * cq;
    for (let i = 1; i < P.length - 1; i++) {
      const A = P[i - 1], B = P[i], C = P[i + 1], f = B[2];
      const a = [lerp(B[0], A[0], f), lerp(B[1], A[1], f)], c = [lerp(B[0], C[0], f), lerp(B[1], C[1], f)];
      for (let k = 0; k < fl; k++) pts.push([lerp(prev[0], a[0], k / fl), lerp(prev[1], a[1], k / fl)]);
      for (let k = 0; k < seg; k++) { const t = k / seg, u = 1 - t; pts.push([u * u * a[0] + 2 * u * t * B[0] + t * t * c[0], u * u * a[1] + 2 * u * t * B[1] + t * t * c[1]]); }
      prev = c;
    }
    const E = P[P.length - 1]; for (let k = 0; k <= 4; k++) pts.push([lerp(prev[0], E[0], k / 4), lerp(prev[1], E[1], k / 4)]);
    const full = pts.concat(pts.slice(0, -1).reverse().map(q => [-q[0], q[1]])); cols = full.length;
    for (const q of full) { out.p.push(q[0], q[1], zfix ? zfix(z, q[1]) : z); out.k.push(part); }
  }
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) { const a = base + r * cols + c, b = a + cols; out.i.push(a, a + 1, b, b, a + 1, b + 1); }
}
function bodyGeometry(S) {
  const L = S.L, H = L / 2, C = {}; for (const k of ['yc', 'ys', 'yb', 'w', 'h']) C[k] = curve(S[k]);
  const T = z => (H - z) / L, out = { p: [], k: [], i: [] };
  const zs = [], N = 84 * (window.CARQ || 1); for (let i = 0; i <= N; i++) { const u = i / N; zs.push(H * lerp(Math.cos(Math.PI * u), 1 - 2 * u, .45)); }
  for (const k of [0, 1]) for (const e of [.0006, .003, .008, .016, .027, .042, .062, .088]) zs.push((k ? -1 : 1) * (H - S.end[k] * e)); if (window.CARQ) for (const k of [0, 1]) for (let i = 1; i < 60; i++) zs.push((k ? -1 : 1) * (H - S.end[k] * .6 * (i / 60) ** 2.4)); zs.sort((a, b) => b - a);
  const er = (z, k) => { const r = S.end[k], e = (k ? -z : z) - (H - r); return e <= 0 ? 1 : Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, e / r), S.n)), 1 / S.n); };
  const zfix = (z, y) => { const t = T(z), f = z > 0, k = f ? 0 : 1, y0 = C.yb(t), y1 = C.yc(t), v = clamp((y - y0) / (y1 - y0), 0, 1), w = smooth(H - .8, H, Math.abs(z)); return z - Math.sign(z) * w * (S.rake[k] * Math.max(0, v - .45) ** 2 * 3.2 + S.tuck[k] * Math.max(0, .45 - v) ** 2 * 5); };
  loftSkin(zs, z => {
    const t = T(z), e = er(z, z > 0 ? 0 : 1), w = C.w(t) * e, yb = C.yb(t), ys = C.ys(t), yc = C.yc(t), ym = lerp(yb, ys, .52);
    return [[w * (S.boxy ? .97 : .93), yb, 0], [w, ym, S.boxy ? .3 : .45], [w * (1 - S.tumble), ys, S.shoulder], [w * .55, lerp(ys, yc, .72) + (S.boxy ? .01 : 0), .4], [0, yc, 0]];
  }, out, 0, zfix); const nb = out.k.length, nc = nb / zs.length;
  const a = S.h[0][0], b = S.h[S.h.length - 1][0], gs = [], M = 56 * (window.CARQ || 1); for (let i = 0; i <= M; i++) { const u = i / M; gs.push(H - L * lerp(a, b, S.block ? lerp(u, .5 - .5 * Math.cos(Math.PI * u), .8) : u)); }
  loftSkin(gs, z => {
    const t = T(z), h = C.h(t), k = (t - a) / (b - a), mid = 4 * k * (1 - k), belt = Math.min(C.ys(t), h) - .06, full = Math.max(...S.h.map(q => q[1])), rise = clamp((h - belt) / (full - belt), 0, 1);
    const gw = Math.min(S.gw * (S.block ? 1 : lerp(.8, 1, Math.sqrt(Math.max(0, mid)))), C.w(t) * .97), rw = lerp(gw * .96, S.rw, rise);
    return [[gw, belt - .1, 0], [gw, belt + .06, .2], [rw, h - lerp(.0, S.block ? .05 : .055, rise), S.block ? .16 : .24], [rw * .5, h - .004, .4], [0, h, 0]];
  }, out, 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out.p, 3)); g.setAttribute('part', new THREE.Float32BufferAttribute(out.k, 1)); g.setIndex(out.i); g.computeVertexNormals();
  const n = g.attributes.normal; for (const r of [0, nb - nc]) for (let c = 0; c < nc; c++) { const y = n.getY(r + c), z = n.getZ(r + c), l = Math.hypot(y, z) || 1; n.setXYZ(r + c, 0, y / l, z / l); }
  return { g, C, T };
}

// ---- drawn details: two canvases (colour, and rough/metal/glow) laid out as R side, L side, top, front, back ----
const AT = 2048;
function carAtlas(id, S, C) {
  const mk = s => { const c = document.createElement('canvas'); c.width = c.height = s; return c; }, AQ = window.CARQ || 1, cA = mk(AT * AQ), cB = mk(AT / 2 * AQ), A = cA.getContext('2d'), B = cB.getContext('2d');
  B.fillStyle = 'rgb(82,90,0)'; B.fillRect(0, 0, AT * AQ, AT * AQ);
  const L = S.L, H = L / 2, Ht = Math.max(...S.h.map(q => q[1])) + .06, W2 = 1.12, ps = Math.min(AT / (L + .1), 560 / Ht), pt = 1180 / (L + .1), pf = Math.min(860 / (2 * W2), 460 / Ht);
  // [a,b,c,d,e,f] canvas transforms, metres in, pixels out
  const V = { R: [ps, 0, 0, -ps, AT / 2, 556], L: [-ps, 0, 0, -ps, AT / 2, 1118], T: [pt, 0, 0, pt, 590, 1370], F: [pf, 0, 0, -pf, 1616, 1582], B: [-pf, 0, 0, -pf, 1616, 2044] };
  const clip = { R: [0, 0, AT, 560], L: [0, 560, AT, 560], T: [0, 1122, 1180, 500], F: [1184, 1122, 864, 462], B: [1184, 1586, 864, 462] };
  const Z = t => H - t * L;
  let side = false; const paint = (v, fn, col, m = {}) => { side = v === 'R' || v === 'L'; // m: r rough, m metal, e glow
    for (const [ctx, k, st] of [[A, 1, col], [B, .5, `rgb(${(m.r ?? .5) * 255 | 0},${(m.m ?? 0) * 255 | 0},${(m.e ?? 0) * 255 | 0})`]]) {
      ctx.save(); ctx.setTransform(k * AQ, 0, 0, k * AQ, 0, 0); ctx.beginPath(); ctx.rect(...clip[v]); ctx.clip(); ctx.transform(...V[v]); ctx.fillStyle = ctx.strokeStyle = st; ctx.lineJoin = ctx.lineCap = 'round'; fn(ctx); ctx.restore();
    }
  };
  // rounded polygon
  const poly = (pts, r = .02) => c => { const n = pts.length; c.beginPath(); const p0 = pts[0], pl = pts[n - 1]; c.moveTo((p0[0] + pl[0]) / 2, (p0[1] + pl[1]) / 2); for (let i = 0; i < n; i++) { const q = pts[(i + 1) % n]; c.arcTo(pts[i][0], pts[i][1], (pts[i][0] + q[0]) / 2, (pts[i][1] + q[1]) / 2, r); } c.closePath(); c.fill(); };
  const line = (pts, w = .008) => c => { c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
  const spl = (pts, w = .008) => c => { c.lineWidth = w; c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(...pts[i], i < pts.length - 2 ? (pts[i][0] + pts[i + 1][0]) / 2 : pts[i + 1][0], i < pts.length - 2 ? (pts[i][1] + pts[i + 1][1]) / 2 : pts[i + 1][1]); c.stroke(); };
  const ell = (x, y, a, b = a) => c => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
  const text = (s, x, y, h, font = '700') => (c) => { c.save(); c.translate(x, y); const t = c.getTransform(); c.scale(Math.sign(t.a) * (side ? -1 : 1), t.d < 0 ? -1 : 1); c.font = `${font} 100px "Saira Condensed",Arial,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.scale(h / 100, h / 100); c.fillText(REAL && BADGES[s] || s, 0, 0); c.restore(); };
  const sides = (fn, col, m) => { paint('R', fn, col, m); paint('L', fn, col, m); };
  const mir = pts => pts.map(p => [-p[0], p[1]]), both = (v, pts, r, col, m) => { paint(v, poly(pts, r), col, m); paint(v, poly(mir(pts), r), col, m); };
  const GL = '#07090c', gl = { r: .04, m: .0 }, BK = '#0c0d0e', bk = { r: .55 }, GB = '#08090a', gb = { r: .16 }, SEAM = 'rgba(0,0,0,.72)', CH = '#d4d8dc', ch = { r: .14, m: 1 }, WH = '#f4f8ff', RD = '#ff1206';
  const mesh = (v, pts, r, s = .035, bg = '#020203', fg = '#3c4046') => { paint(v, poly(pts, r), bg, { r: .8 }); paint(v, c => { c.globalAlpha = 0; poly(pts, r)(c); c.globalAlpha = 1; c.clip(); const q = s * 1.05, w = q * Math.sqrt(3); c.lineWidth = q * .2; c.beginPath(); for (let j = -1; j * q * 1.5 < 1.4; j++) for (let i = -18; i <= 18; i++) { const x = (i + (j & 1) / 2) * w, y = j * q * 1.5; for (let k = 0; k <= 6; k++) { const a = (k + .5) * Math.PI / 3; c[k ? 'lineTo' : 'moveTo'](x + q * Math.cos(a), y + q * Math.sin(a)); } } c.stroke(); }, fg, { r: .35 }); };
  const wh = C.w, X = (t, f) => C.w(t) * f;

  // common: sills, roof colour, glass, doors, plate
  sides(c => { c.beginPath(); c.moveTo(-3, 0); for (let i = 0; i <= 40; i++) { const t = 1 - i / 40; c.lineTo(Z(t), C.yb(t) + (S.boxy ? .05 : .085)); } c.lineTo(3, 0); c.fill(); }, BK, bk);
  const rc = S.roof != null ? '#' + new THREE.Color(S.roof).getHexString() : null, g = S.glass, h = C.h;
  if (rc) { const rm = { r: S.block ? .5 : .18 }; paint('T', poly([[Z(g[0]), -1], [Z(g[3]), -1], [Z(g[3]), 1], [Z(g[0]), 1]], .01), rc, rm); if (S.block) sides(c => { c.beginPath(); c.rect(Z(1.02), 1.24, L * .62, 1); c.fill(); }, rc, rm); }
  const gwAt = t => { const a = S.h[0][0], b = S.h[S.h.length - 1][0], k = (t - a) / (b - a); return S.gw * (S.block ? 1 : lerp(.8, 1, Math.sqrt(Math.max(0, 4 * k * (1 - k))))); };
  const rwAt = t => { const belt = Math.min(C.ys(t), h(t)) - .06, full = Ht - .06; return lerp(gwAt(t) * .96, S.rw, clamp((h(t) - belt) / (full - belt), 0, 1)); };
  const pane = (t0, t1, k) => { const p = []; for (let i = 0; i <= 10; i++) { const t = lerp(t0, t1, i / 10); p.push([Z(t), rwAt(t) * k]); } return p.concat(p.map(q => [q[0], -q[1]]).reverse()); };
  const fillPts = p => c => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.fill(); };
  paint('T', fillPts(pane(g[0], g[1], .93)), '#050608', gb); paint('T', fillPts(pane(g[0] + .008, g[1] - .006, .89)), GL, gl);
  paint('T', fillPts(pane(g[2], g[3], .84)), GL, gl);
  paint('T', line([[Z(g[0]) - .06, .02], [Z(g[0]) - .02, .5]], .014), '#000', bk); paint('T', line([[Z(g[0]) - .06, -.5], [Z(g[0]) - .02, -.02]], .014), '#000', bk);
  if (S.block) { paint('F', poly([[-S.rw * .9, h(.36) - .1], [S.rw * .9, h(.36) - .1], [S.rw * .9, Ht - .13], [-S.rw * .9, Ht - .13]], .05), GL, gl); paint('B', poly([[-S.rw * .8, C.yc(.9) + .12], [S.rw * .8, C.yc(.9) + .12], [S.rw * .78, Ht - .16], [-S.rw * .78, Ht - .16]], .05), GL, gl); }
  const [wa, wb] = S.win, up = [], dn = [], inset = S.block ? .11 : .062;
  for (let i = 0; i <= 24; i++) { const t = lerp(wa, wb, i / 24), b = C.ys(t) + (S.block ? .06 : .035); up.push([Z(t), Math.max(b, h(t) - inset)]); dn.push([Z(t), b]); }
  dn.reverse();
  sides(c => { c.lineWidth = .03; fillPts(up.concat(dn))(c); c.stroke(); }, '#050506', gb); sides(fillPts(up.concat(dn)), GL, gl);
  for (const p of S.pillars) sides(line([[Z(p) + .02, 0 + C.ys(p) + .02], [Z(p) - .03, h(p) - inset]], S.block ? .075 : .045), S.block && id === 'ram' ? '#050506' : '#060607', gb);
  const door = (a, b, lo = .1) => sides(spl([[Z(a), C.ys(a) - .0], [Z(a) + .02, .7], [Z(a) - .02, C.yb(a) + lo], [Z(b) + .2, C.yb(b) + lo], [Z(b) + .02, C.yb(b) + lo + .12], [Z(b) - .02, C.ys(b)]], .009), SEAM, { r: .6 });
  const handle = (t, y, col = null) => { sides(poly([[Z(t) - .1, y - .018], [Z(t) + .1, y - .014], [Z(t) + .1, y + .016], [Z(t) - .1, y + .018]], .015), col || 'rgba(0,0,0,.55)', col ? ch : { r: .4 }); };
  const plate = (y, w = .17) => { paint('B', poly([[-w, y - .05], [w, y - .05], [w, y + .05], [-w, y + .05]], .012), '#e9ebe6', { r: .4 }); };
  const hood = p => { for (const s of [1, -1]) paint('T', spl(p.map(q => [Z(q[0]), q[1] * s]), .008), SEAM, { r: .6 }); };
  const hoodSeam = (t0, t1, x) => hood([[t1, x], [(t0 + t1) / 2, x * .98], [t0 + .02, x * .86], [t0, x * .5], [t0, 0]]);
  const lamp = (v, pts, r = .02) => { both(v, pts, r, '#0a0c0f', { r: .08 }); };
  const beam = (v, a, w = .016, col = WH, e = 1) => { paint(v, line(a, w), col, { r: .3, e }); paint(v, line(mir(a), w), col, { r: .3, e }); };
  const topLamp = (pts, led) => { for (const s of [1, -1]) { paint('T', poly(pts.map(p => [Z(p[0]), p[1] * s]), .03), '#0b0d10', { r: .06 }); if (led) paint('T', line(led.map(p => [Z(p[0]), p[1] * s]), .022), WH, { r: .3, e: 1 }); } };
  if (S.police) { sides(c => { c.beginPath(); c.moveTo(Z(.352), 0); c.lineTo(Z(.352), 1.1); c.lineTo(Z(.75), 1.1); c.lineTo(Z(.735), .5); c.lineTo(Z(.7), 0); c.fill(); }, '#0b0c0f', { r: .3 }); sides(fillPts(up.concat(dn)), GL, gl); sides(text('POLICE', Z(.655), .62, .15, '800 italic'), '#f2f4f6', { r: .4 }); }
  const D = {
    maxima() {
      door(.36, .57); door(.572, .745); handle(.53, .86, CH); handle(.72, .9, CH); hoodSeam(.055, .29, .72);
      paint('F', poly([[-.5, .32], [.5, .32], [.46, .5], [-.46, .5]], .04), '#050506', bk); for (const y of [.37, .41, .45]) paint('F', line([[-.44, y], [.44, y]], .012), CH, ch); paint('F', poly([[-.44, .6], [.44, .6], [.42, .66], [-.42, .66]], .02), '#050506', bk);
      lamp('F', [[.5, .6], [.86, .72], [.9, .8], [.52, .7]]); beam('F', [[.54, .64], [.72, .69], [.86, .76]]); beam('F', [[.6, .69], [.84, .765]], .01); topLamp([[.03, .55], [.16, .84], [.17, .9], [.06, .62]], [[.05, .62], [.13, .84]]);
      sides(poly([[Z(.02), .64], [Z(.15), .8], [Z(.155), .76], [Z(.07), .64]], .02), '#0b0d10', { r: .06 }); sides(line([[Z(.04), .665], [Z(.13), .765]], .018), WH, { r: .3, e: .9 });
      both('F', [[.55, .28], [.8, .34], [.82, .48], [.6, .42]], .03, '#060607', bk); paint('F', line([[-.75, .23], [.75, .23]], .025), CH, ch);
      both('B', [[.42, .84], [.9, .8], [.92, .95], [.62, .97], [.42, .92]], .03, '#5a0505', { r: .1 }); beam('B', [[.46, .88], [.72, .9], [.88, .91]], .03, RD); beam('B', [[.86, .9], [.87, .83]], .025, RD); sides(poly([[Z(.9), .93], [Z(.995), .95], [Z(.995), .82], [Z(.95), .84]], .02), '#8a0a06', { r: .1, e: .35 });
      paint('B', line([[-.4, .9], [.4, .9]], .025), CH, ch); paint('B', text('MINIMA', -.62, .74, .07), CH, ch); plate(.74); paint('B', poly([[-.72, .3], [.72, .3], [.62, .46], [-.62, .46]], .03), BK, bk); both('B', [[.42, .34], [.66, .34], [.66, .42], [.42, .42]], .03, CH, ch); both('B', [[.45, .355], [.63, .355], [.63, .405], [.45, .405]], .02, '#050505', bk); paint('B', line([[-.55, 1.0], [-.5, .62], [.5, .62], [.55, 1.0]], .008), SEAM, bk);
      sides(line([[Z(.12), .74], [Z(.4), .74], [Z(.92), .84]], .008), 'rgba(255,255,255,.10)', { r: .3, m: .3 });
    },
    jeep() {
      door(.37, .565, .06); door(.57, .74, .06); handle(.54, 1.08, '#0a0a0a'); handle(.72, 1.08, '#0a0a0a'); for (const t of [.385, .58]) for (const y of [.78, 1.08]) sides(poly([[Z(t) - .02, y - .035], [Z(t) + .09, y - .02], [Z(t) + .09, y + .02], [Z(t) - .02, y + .035]], .01), 'rgba(0,0,0,.4)', { r: .4 });
      sides(text('MANGLER', Z(.215), 1.1, .1, '800'), '#101214', bk); if (REAL) sides(text('jeep', Z(.325), .9, .1, '800'), '#101214', bk);
      paint('T', poly([[Z(.12), -.36], [Z(.33), -.48], [Z(.33), .48], [Z(.12), .36]], .05), '#0c0d0f', bk); for (const s of [1, -1]) paint('T', poly([[Z(.2), .2 * s], [Z(.26), .2 * s], [Z(.26), .36 * s], [Z(.2), .32 * s]], .02), '#000', bk);
      for (const y of [.8, .9, 1.0]) paint('F', poly([[-.34, y - .032], [.34, y - .032], [.34, y + .032], [-.34, y + .032]], .012), '#040404', { r: .6 });
      for (const s of [1, -1]) { paint('F', poly([[s * .49 - .11, .82], [s * .49 + .11, .82], [s * .49 + .11, 1.06], [s * .49 - .11, 1.06]], .03), '#0b0b0c', bk); paint('F', poly([[s * .49 - .09, .84], [s * .49 + .09, .84], [s * .49 + .09, 1.04], [s * .49 - .09, 1.04]], .02), '#8f9bab', { r: .08, m: .6 }); for (const y of [.89, .99]) paint('F', line([[s * .49 - .07, y], [s * .49 + .07, y]], .03), WH, { r: .3, e: 1 }); }
      paint('F', line([[-.6, 1.13], [.6, 1.13]], .008), SEAM, bk);
      paint('B', line([[-.72, .68], [-.72, 1.2], [.72, 1.2], [.72, .68], [-.72, .68]], .01), SEAM, bk); both('B', [[.6, .86], [.77, .86], [.77, 1.1], [.6, 1.1]], .02, '#1a0202', { r: .2 }); for (const s of [1, -1]) paint('B', line([[s * .63, .9], [s * .74, .9], [s * .74, 1.06], [s * .63, 1.06], [s * .63, .9]], .026), RD, { r: .3, e: 1 }); sides(poly([[Z(.965), .86], [Z(1), .86], [Z(1), 1.1], [Z(.965), 1.1]], .01), '#7a0705', { r: .2, e: .3 });
    },
    ram() {
      door(.315, .48, .08); door(.485, .635, .08); handle(.455, 1.17, '#0a0a0a'); handle(.61, 1.17, '#0a0a0a'); sides(line([[Z(.655), 1.36], [Z(.66), .62]], .012), SEAM, bk); sides(text('GOAT', Z(.4), .9, .085, '800'), '#0a0a0a', bk); sides(text('T-WREX', Z(.9), 1.18, .16, '800 italic'), '#0a0a0a', bk);
      paint('T', poly([[Z(.055), -.28], [Z(.17), -.4], [Z(.27), -.42], [Z(.27), .42], [Z(.17), .4], [Z(.055), .28]], .06), '#0b0c0d', bk); hoodSeam(.035, .275, .8); for (const s of [1, -1]) paint('T', poly([[Z(.19), .5 * s], [Z(.25), .5 * s], [Z(.25), .64 * s], [Z(.2), .6 * s]], .02), '#060606', bk);
      paint('F', poly([[-.96, .4], [.96, .4], [.96, .78], [.62, .86], [-.62, .86], [-.96, .78]], .04), '#121315', { r: .6 });
      mesh('F', [[-.6, .82], [.6, .82], [.68, 1.12], [.6, 1.2], [-.6, 1.2], [-.68, 1.12]], .05, .06); paint('F', text('GOAT', 0, 1.02, .17, '900'), '#aab0b6', { r: .3, m: .4 });
      lamp('F', [[.7, .95], [.97, .97], [.97, 1.14], [.68, 1.14]]); beam('F', [[.72, 1.1], [.94, 1.1]], .025); beam('F', [[.74, 1.03], [.9, 1.03]], .035, WH, .7); sides(poly([[Z(.0), .96], [Z(.05), .99], [Z(.05), 1.12], [Z(.0), 1.14]], .02), '#0b0d10', { r: .06 }); both('F', [[.6, .62], [.84, .64], [.84, .72], [.6, .72]], .02, '#050505', bk); beam('F', [[.65, .68], [.79, .69]], .03, WH, .6);
      paint('B', line([[-.78, .68], [-.78, 1.33], [.78, 1.33], [.78, .68]], .012), SEAM, bk); paint('B', text('GOAT', 0, 1.06, .26, '900'), '#101112', { r: .4 }); both('B', [[.81, .92], [.97, .92], [.97, 1.27], [.81, 1.27]], .03, '#250303', { r: .12 }); for (const s of [1, -1]) paint('B', line([[s * .84, 1.23], [s * .84, .96], [s * .94, .96]], .035), RD, { r: .3, e: 1 }); sides(poly([[Z(.975), .92], [Z(1), .92], [Z(1), 1.27], [Z(.98), 1.27]], .01), '#7a0705', { r: .2, e: .3 });
    },
    porsche() {
      door(.375, .585); handle(.555, .77); hoodSeam(.06, .27, .56);
      paint('T', poly([[Z(.055), -.38], [Z(.18), -.44], [Z(.265), -.5], [Z(.265), .5], [Z(.18), .44], [Z(.055), .38]], .06), '#101214', { r: .22 }); for (const s of [1, -1]) paint('T', poly([[Z(.13), .06 * s], [Z(.215), .1 * s], [Z(.215), .37 * s], [Z(.15), .33 * s]], .03), '#020202', { r: .7 });
      topLamp([[.07, .5], [.09, .72], [.2, .84], [.17, .62]], [[.095, .58], [.12, .7], [.18, .78]]); lamp('F', [[.5, .6], [.84, .64], [.86, .76], [.56, .7]]); beam('F', [[.56, .64], [.7, .68], [.82, .71]], .022);
      mesh('F', [[-.84, .16], [.84, .16], [.8, .33], [.62, .37], [-.62, .37], [-.8, .33]], .03, .03); paint('F', poly([[-.95, .06], [.95, .06], [.95, .165], [-.95, .165]], .01), BK, bk); beam('F', [[.66, .44], [.86, .47]], .018, WH, .5);
      sides(poly([[Z(.33), .2], [Z(.67), .2], [Z(.665), .34], [Z(.35), .3]], .01), '#0b0c0d', { r: .3 }); sides(text('GT-ISH', Z(.612), .43, .1, '800 italic'), '#0b0c0d', { r: .3 }); sides(poly([[Z(.655), .56], [Z(.672), .82], [Z(.69), .84], [Z(.684), .55]], .02), '#030303', bk); sides(poly([[Z(.24), .885], [Z(.31), .8], [Z(.31), .7], [Z(.29), .76]], .01), '#080808', bk);
      for (const s of [1, -1]) for (const y of [.69, .74]) paint('B', line([[s * .4, y], [s * .88, y]], .024), RD, { r: .25, e: 1 }); paint('B', text('PORCH', 0, .665, .055, '700'), '#0a0a0a', bk); paint('B', poly([[-.9, .12], [.9, .12], [.86, .4], [.55, .46], [-.55, .46], [-.86, .4]], .04), BK, bk); plate(.54); for (const s of [1, -1]) { paint('B', ell(s * .075, .31, .066), CH, ch); paint('B', ell(s * .075, .31, .052), '#020202', bk); } for (let i = -4; i <= 4; i++) paint('B', line([[i * .17, .12], [i * .17, .24]], .02), '#000', bk);
      paint('T', c => { for (let i = 0; i < 5; i++) c.fillRect(Z(.86 + i * .012), -.42, .022, .84); }, '#050505', bk);
    },
    maserati() {
      door(.37, .6); handle(.58, .7); paint('T', spl([[Z(.27), .62], [Z(.12), .5], [Z(.05), .25], [Z(.04), 0]], .008), SEAM, bk); paint('T', spl([[Z(.27), -.62], [Z(.12), -.5], [Z(.05), -.25], [Z(.04), 0]], .008), SEAM, bk);
      mesh('F', [[.05, .2], [.5, .2], [.6, .36], [.4, .44], [.05, .4]], .05, .028); mesh('F', [[-.05, .2], [-.5, .2], [-.6, .36], [-.4, .44], [-.05, .4]], .05, .028);
      both('F', [[.64, .15], [.92, .17], [.9, .34], [.7, .28]], .03, '#050506', bk); paint('F', poly([[-.95, .06], [.95, .06], [.95, .16], [-.95, .16]], .01), BK, bk);
      topLamp([[.085, .6], [.1, .76], [.2, .83], [.215, .74]], [[.1, .7], [.13, .79], [.19, .81]]); lamp('F', [[.6, .56], [.82, .62], [.84, .78], [.7, .74]]); beam('F', [[.66, .6], [.78, .66], [.8, .75]]);
      sides(poly([[Z(.37), .13], [Z(.7), .13], [Z(.72), .5], [Z(.67), .36], [Z(.45), .24]], .02), '#050506', { r: .2 }); sides(poly([[Z(.66), .84], [Z(.71), .82], [Z(.72), .94], [Z(.69), .95]], .02), '#040404', bk); if (REAL) sides(text('maserati', Z(.33), .66, .05), CH, ch);
      for (const s of [1, -1]) { paint('B', line([[s * .34, .78], [s * .84, .8], [s * .88, .74]], .036), RD, { r: .25, e: 1 }); paint('B', ell(s * .13, .56, .07), CH, ch); paint('B', ell(s * .13, .56, .055), '#020202', bk); } paint('B', text('Mozzarati', 0, .8, .07, '600 italic'), CH, ch); paint('B', poly([[-.92, .1], [.92, .1], [.84, .44], [.4, .42], [-.4, .42], [-.84, .44]], .04), BK, bk); plate(.68); for (let i = -4; i <= 4; i++) paint('B', line([[i * .16, .1], [i * .16, .26]], .018), '#000', bk);
      paint('T', c => { for (let i = 0; i < 6; i++) c.fillRect(Z(.74 + i * .018), -.3, .03, .6); }, '#020202', bk);
    },
    mclaren() {
      sides(spl([[Z(.35), .7], [Z(.36), .3], [Z(.42), .24], [Z(.6), .3], [Z(.66), .55], [Z(.7), .86]], .009), SEAM, bk); hood([[.26, .6], [.15, .48], [.07, .36], [.06, 0]]);
      topLamp([[.075, .44], [.085, .78], [.125, .82], [.115, .46]], [[.095, .5], [.105, .76]]); both('F', [[.4, .5], [.84, .56], [.84, .64], [.42, .58]], .02, '#050607', bk); beam('F', [[.46, .54], [.8, .6]], .022);
      mesh('F', [[-.62, .14], [.62, .14], [.72, .3], [.3, .27], [-.3, .27], [-.72, .3]], .03, .03); both('F', [[.74, .13], [.92, .16], [.9, .36], [.8, .32]], .03, '#040405', bk); paint('F', poly([[-.9, .05], [.9, .05], [.9, .14], [-.9, .14]], .01), BK, bk);
      sides(poly([[Z(.1), .3], [Z(.135), .5], [Z(.12), .18]], .02), '#040405', bk); sides(spl([[Z(.33), .5], [Z(.5), .4], [Z(.68), .62], [Z(.73), .8]], .035), 'rgba(0,0,0,.35)', { r: .3 }); sides(poly([[Z(.36), .13], [Z(.72), .13], [Z(.71), .25], [Z(.6), .2]], .02), '#060607', bk); sides(text('702', Z(.31), .5, .05), '#e04a12', bk);
      paint('B', poly([[-.86, .5], [.86, .5], [.9, .8], [.5, .84], [-.5, .84], [-.9, .8]], .06), '#060607', bk); for (const s of [1, -1]) { for (const o of [0, .13, .26]) paint('B', line([[s * (.5 + o), .76], [s * (.58 + o), .76]], .05), RD, { r: .25, e: 1 }); paint('B', ell(s * .24, .68, .085), CH, ch); paint('B', ell(s * .24, .68, .068), '#010101', bk); } paint('B', text('McLouden', 0, .8, .06), CH, ch); plate(.44); paint('B', poly([[-.9, .08], [.9, .08], [.8, .34], [-.8, .34]], .03), BK, bk); for (let i = -4; i <= 4; i++) paint('B', line([[i * .17, .08], [i * .17, .26]], .018), '#000', bk);
      paint('T', c => { for (let i = 0; i < 6; i++) c.fillRect(Z(.78 + i * .018), -.42, .03, .84); }, '#020202', bk);
    },
    lambo() {
      sides(line([[Z(.33), .72], [Z(.35), .3], [Z(.4), .22], [Z(.55), .26], [Z(.6), .8]], .009), SEAM, bk); hood([[.24, .62], [.1, .5], [.05, .2], [.05, 0]]);
      for (const s of [1, -1]) paint('T', line([[Z(.085), .14 * s], [Z(.09), .42 * s]], .035), '#050505', bk);
      topLamp([[.09, .6], [.115, .86], [.19, .85], [.16, .68]], [[.11, .66], [.16, .8]]); lamp('F', [[.56, .5], [.86, .55], [.9, .68], [.66, .64]], .01); beam('F', [[.62, .54], [.84, .59]], .018); beam('F', [[.66, .585], [.84, .63]], .018);
      paint('F', poly([[-.97, .1], [-.6, .12], [0, .16], [.6, .12], [.97, .1], [.95, .36], [.66, .32], [.3, .24], [-.3, .24], [-.66, .32], [-.95, .36]], .01), '#050506', bk); both('F', [[.34, .15], [.88, .14], [.88, .3], [.66, .27]], .01, '#000', bk); paint('F', line([[-.98, .075], [.98, .075]], .04), '#0a0a0b', { r: .3 });
      sides(poly([[Z(.6), .28], [Z(.63), .74], [Z(.69), .8], [Z(.685), .34]], .01), '#030303', bk); sides(poly([[Z(.36), .1], [Z(.7), .1], [Z(.69), .24], [Z(.58), .17]], .01), '#050505', bk); sides(poly([[Z(.655), .86], [Z(.72), .86], [Z(.75), .95], [Z(.7), .97]], .01), '#040404', bk); sides(text('XL', Z(.9), .72, .14, '800 italic'), '#0a0a0a', bk);
      paint('B', poly([[-.98, .5], [.98, .5], [.95, .8], [-.95, .8]], .02), '#060607', bk); for (const s of [1, -1]) paint('B', line([[s * .38, .74], [s * .9, .74], [s * .82, .64]], .032), RD, { r: .25, e: 1 }); for (const s of [1, -1]) { paint('B', ell(s * .12, .7, .08), '#777', ch); paint('B', ell(s * .12, .7, .065), '#010101', bk); } paint('B', text('Lambchoppini', 0, .86, .07, '600 italic'), '#0a0a0a', bk); plate(.45); paint('B', poly([[-.98, .08], [.98, .08], [.88, .38], [-.88, .38]], .02), BK, bk); for (let i = -4; i <= 4; i++) paint('B', line([[i * .19, .08], [i * .19, .3]], .022), '#000', bk);
      paint('T', c => { for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(Z(.66 + i * .035), -.4); c.lineTo(Z(.69 + i * .035), 0); c.lineTo(Z(.66 + i * .035), .4); c.lineTo(Z(.675 + i * .035), .4); c.lineTo(Z(.705 + i * .035), 0); c.lineTo(Z(.675 + i * .035), -.4); c.fill(); } }, '#020202', bk);
    },
    bugatti() {
      // two-tone tail behind a straight slash
      const cz = Z(.53), dark = '#0a1430'; sides(c => { c.beginPath(); c.moveTo(Z(.7), 1.3); c.lineTo(Z(1.05), 1.3); c.lineTo(Z(1.05), 0); c.lineTo(Z(.52), 0); c.lineTo(Z(.7), 1.3); c.fill(); }, dark, { r: .3, m: .3 }); paint('T', poly([[Z(.62), -1.2], [Z(1.05), -1.2], [Z(1.05), 1.2], [Z(.62), 1.2]], .01), dark, { r: .3, m: .3 }); paint('T', fillPts(pane(g[2], g[3], .7)), GL, gl); paint('B', c => c.fillRect(-1.2, 0, 2.4, 1.3), dark, { r: .3, m: .3 });
      sides(fillPts(up.concat(dn)), GL, gl);
      sides(c => { c.lineWidth = .03; c.beginPath(); c.moveTo(Z(.645), .9); c.lineTo(Z(.545), .18); c.stroke(); }, CH, ch); sides(poly([[Z(.655), .4], [Z(.665), .85], [Z(.685), .75], [Z(.685), .42]], .02), '#030303', bk);
      door(.36, .62); hood([[.27, .62], [.12, .52], [.06, .3], [.05, .16]]);
      mesh('F', [[-.3, .18], [.3, .18], [.22, .42], [-.22, .42]], .03, .022); paint('F', line([[-.3, .45], [.3, .45]], .02), CH, ch);
      lamp('F', [[.42, .54], [.9, .62], [.92, .72], [.44, .64]]); beam('F', [[.48, .59], [.68, .62], [.88, .67]], .03); topLamp([[.06, .52], [.13, .86], [.165, .9], [.1, .56]], [[.08, .6], [.135, .84]]);
      mesh('F', [[.36, .18], [.86, .2], [.86, .4], [.4, .36]], .04, .03); mesh('F', [[-.36, .18], [-.86, .2], [-.86, .4], [-.4, .36]], .04, .03); paint('F', line([[-.92, .13], [.92, .13]], .04), BK, bk);
      paint('B', line([[-.88, .74], [0, .77], [.88, .74]], .035), RD, { r: .25, e: 1.2 }); paint('B', poly([[-.86, .46], [.86, .46], [.82, .68], [-.82, .68]], .05), '#040405', bk); paint('B', text('BUGATONI', 0, .84, .07, '700'), CH, ch); plate(.56); paint('B', poly([[-.9, .1], [.9, .1], [.82, .4], [-.82, .4]], .04), BK, bk); paint('B', poly([[-.3, .24], [.3, .24], [.26, .36], [-.26, .36]], .04), CH, ch); paint('B', poly([[-.27, .255], [.27, .255], [.24, .345], [-.24, .345]], .03), '#020202', bk);
    },
  }; D[id]();
  const tx = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.flipY = false; t.anisotropy = 8; t.premultiplyAlpha = !!srgb; return t; };
  const uv = v => { const m = V[v]; return new THREE.Vector4(m[0] / AT, m[3] / AT, m[4] / AT, m[5] / AT); };
  return { map: tx(cA, 1), mat: tx(cB), uv: { uR: { value: uv('R') }, uL: { value: uv('L') }, uT: { value: uv('T') }, uF: { value: uv('F') }, uB: { value: uv('B') } } };
}

function bodyMaterial(M, paint, num) {
  const S = M.S, m = new THREE.MeshPhysicalMaterial({ color: paint, roughness: .3, metalness: .3, clearcoat: 1, clearcoatRoughness: .03, side: THREE.DoubleSide, envMapIntensity: 1 });
  const u = m.userData.u = { uBrake: { value: .5 }, uHead: { value: 1.5 }, uDmg: { value: 0 }, uMud: { value: new THREE.Vector4(.2, .14, .08, 0) }, uNum: { value: num || null }, uHasNum: { value: num ? 1 : 0 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, M.atlas.uv, u, { tA: { value: M.atlas.map }, tM: { value: M.atlas.mat }, uW: { value: new THREE.Vector4(S.L * (.5 - S.zf), S.L * (.5 - S.zr), S.r, S.arch) }, uE: { value: new THREE.Vector3(S.L / 2, S.block || 0, S.num || 0) }, tN: { value: noiseTex() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float part; varying vec3 vO,vON; varying float vPart;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vON=normal;vPart=part;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vO,vON; varying float vPart; uniform sampler2D tA,tM,tN,uNum; uniform vec4 uR,uL,uT,uF,uB,uW; uniform vec3 uE; uniform vec4 uMud; uniform float uBrake,uHead,uDmg,uHasNum; vec4 gM; float gS;`)
      .replace('#include <color_fragment>', `
      vec2 wf=vec2(vO.z-uW.x,vO.y-uW.z), wr=vec2(vO.z-uW.y,vO.y-uW.z);
      if(vPart<.5&&abs(vO.x)>.42&&min(length(wf),length(wr))<uW.w) discard;
      vec3 an=normalize(vON); vec4 k; vec2 q,qx,qy; vec3 dx=dFdx(vO),dy=dFdy(vO); bool sd=false;
      bool endy=(vPart<.5&&abs(an.z)>.52&&abs(vO.z)>uE.x-1.0)||(vPart>.5&&uE.y>.5&&abs(an.z)>.5);
      if(endy){ k=vO.z>0.?uF:uB; if(vPart>.5&&uE.y>.5) k=an.z>0.?uF:uB; q=vO.xy;qx=dx.xy;qy=dy.xy; }
      else if(abs(an.x)>(vPart>.5?.5:.62)){ k=vO.x>0.?uR:uL; q=vO.zy;qx=dx.zy;qy=dy.zy; sd=true; }
      else { k=uT; q=vO.zx;qx=dx.zx;qy=dy.zx; }
      vec2 uvA=q*k.xy+k.zw; vec4 tx=textureGrad(tA,uvA,qx*k.xy,qy*k.xy); gM=textureGrad(tM,uvA,qx*k.xy,qy*k.xy); if(gl_FrontFacing){ tx=vec4(.004,.004,.004,1.); gM=vec4(.95,0.,0.,1.); }
      diffuseColor.rgb=diffuseColor.rgb*(1.-tx.a)+tx.rgb; gS=1.-tx.a;
      if(uHasNum>.5&&vPart<.5&&sd){ vec2 nq=(q-vec2(-.05,uE.z))/.5+.5; if(vO.x<0.) nq.x=1.-nq.x; nq.x=1.-nq.x; if(all(greaterThan(nq,vec2(0.)))&&all(lessThan(nq,vec2(1.)))){ vec4 n=textureGrad(uNum,nq,qx*2.,qy*2.); diffuseColor.rgb=mix(diffuseColor.rgb,n.rgb,n.a);} }
      float nz=texture2D(tN,vO.zy*.35+vO.x*.2).r; float sc=smoothstep(.86-uDmg*.42,.98-uDmg*.4,nz*.8+texture2D(tN,vO.zy*2.3+vO.x).g*.2)*step(.05,uDmg)*.8;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.028,.026),sc*.85);
      float mz=texture2D(tN,vO.zy*.8+vO.x*.35).g*.6+texture2D(tN,vO.zy*2.9+vO.x).r*.4, md=smoothstep(-.05,.22,uMud.a*1.5-.2-vO.y*.75+(mz-.5)*1.3)*step(.02,uMud.a)*.94; diffuseColor.rgb=mix(diffuseColor.rgb,uMud.rgb*(.7+.6*mz),md);
      float ao=smoothstep(.05,.55,vO.y); diffuseColor.rgb*=mix(.55,1.,ao);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=max(max(gM.r,sc*.8),md*.85);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gM.g*(1.-sc)*(1.-md);').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat*=(1.-md)*(1.-.9*smoothstep(.42,.55,gM.r));')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=tx.rgb*gM.b*(vO.z>0.?uHead:uBrake)*3.;')
      ;
  };
  return m;
}

// ---- wheels ----
function wheelGeometry(S) {
  const g = new Geo(), r = S.r, w = S.tw, rr = r * (S.block ? .6 : .76), V = (x, y) => new THREE.Vector2(x, y), h = w / 2, R = S.rim;
  g.add(new THREE.LatheGeometry([V(rr, -h * .92), V(r * .9, -h), V(r * .975, -h * .86), V(r, -h * .6), V(r, 0), V(r, h * .6), V(r * .975, h * .86), V(r * .9, h), V(rr, h * .92)], 64), { color: 0x0d0d0e, rough: .78 });
  if (S.block) for (let i = 0; i < 26; i++) for (const s of [-1, 1]) { const a = (i + (s > 0 ? .5 : 0)) / 26 * TAU; g.box(.05, w * .36, .03, { m: new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0, s * w * .33, r)).multiply(new THREE.Matrix4().makeRotationZ(s * .3)), color: 0x0a0a0a, rough: .9 }); }
  g.add(new THREE.LatheGeometry([V(rr * .93, -h * .9), V(rr * .9, 0), V(rr * .93, h * .78), V(rr * .985, h * .95), V(rr * 1.01, h * .93), V(rr * 1.0, h * .84)], 64), { color: R.c, rough: .28, metal: .85 });
  g.cyl(rr * .92, rr * .92, .02, 24, { at: [0, -h * .2, 0], color: 0x050505, rough: .9 });
  g.cyl(rr * .74, rr * .74, .03, 40, { at: [0, h * .12, 0], color: 0x85888c, rough: .32, metal: .9 }); g.cyl(rr * .36, rr * .36, .05, 24, { at: [0, h * .14, 0], color: 0x1a1b1d, rough: .5, metal: .5 });
  { const c = new THREE.Shape(); c.absarc(0, 0, rr * .82, -.5, .5, false); c.absarc(0, 0, rr * .5, .42, -.42, true); g.add(new THREE.ExtrudeGeometry(c, { depth: .06, bevelEnabled: true, bevelSize: .008, bevelThickness: .01, bevelSegments: 2, curveSegments: 14 }), { m: new THREE.Matrix4().makeTranslation(0, h * .1, 0).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2)), color: 0x8a100b, rough: .4 }); }
  const n = R.n, sp = (a, l0, l1, w0, w1, off) => { // tapered spoke from hub to rim
    const s = new THREE.Shape([V(-w0, l0), V(w0, l0), V(w1 + off, l1), V(-w1 + off, l1)]), e = new THREE.ExtrudeGeometry(s, { depth: .022, bevelEnabled: true, bevelSize: .006, bevelThickness: .008, bevelSegments: 1, steps: 1 });
    const m = new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2)).multiply(new THREE.Matrix4().makeTranslation(0, 0, h * .56)); g.add(e, { m, color: R.c, rough: .3, metal: .85 });
  };
  for (let i = 0; i < n; i++) { const a = i / n * TAU; if (R.style === 'y') { const wd = n > 6 ? .6 : 1; sp(a, .03, rr * .95, .026 * wd, .014 * wd, rr * .3 * wd); sp(a, .03, rr * .95, .026 * wd, .014 * wd, -rr * .3 * wd); } else sp(a, .03, rr * .95, .03, .038, 0); }
  g.cyl(.045, .06, .05, 16, { at: [0, h * .68, 0], color: R.c2, rough: .3, metal: .5 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.cyl(.009, .009, .03, 6, { at: [Math.cos(a) * .075, h * .7, Math.sin(a) * .075], color: 0xc8ccd0, rough: .25, metal: 1 }); }
  const b = g.build(); b.rotateZ(-Math.PI / 2); return b; // axle along +x, face outward
}

// ---- bolt-on parts ----
function carTrim(id, S, C, skin) {
  // how far out the body reaches: skinAt(0, y, z) is its half width there, skinAt(1, x, z) the height of its top
  const skinAt = (ax, a, z) => { const P = skin.attributes.position.array, I = skin.index ? skin.index.array : null, n = I ? I.length : P.length / 3, o = 1 - ax; let best = 0; for (let k = 0; k < n; k += 3) { const i = (I ? I[k] : k) * 3, j = (I ? I[k + 1] : k + 1) * 3, m = (I ? I[k + 2] : k + 2) * 3, z0 = P[i + 2] - z, z1 = P[j + 2] - z, z2 = P[m + 2] - z; if ((z0 > 0 && z1 > 0 && z2 > 0) || (z0 < 0 && z1 < 0 && z2 < 0)) continue; const a0 = P[i + o] - a, a1 = P[j + o] - a, a2 = P[m + o] - a, w0 = a1 * z2 - a2 * z1, w1 = a2 * z0 - a0 * z2, w2 = a0 * z1 - a1 * z0, w = w0 + w1 + w2; if (!w || w0 * w < 0 || w1 * w < 0 || w2 * w < 0) continue; best = Math.max(best, (w0 * P[i + ax] + w1 * P[j + ax] + w2 * P[m + ax]) / w); } return best; };
  const g = new Geo(), L = S.L, H = L / 2, Z = t => H - t * L, BK = { color: 0x0b0c0d, rough: .5 }, CF = { color: 0x0e0f11, rough: .22 }, top = Math.max(...S.h.map(q => q[1]));
  // flat panel that follows the car's outline in plan; from/to are 0..1 along the length
  const plan = (from, to, k, y, th, o) => { const s = new THREE.Shape(), P = []; for (let i = 0; i <= 28; i++) { const t = lerp(from, to, .5 - .5 * Math.cos(Math.PI * i / 28)), z = Z(t), q = z > 0 ? 0 : 1, e = Math.max(0, Math.abs(z) - (H - S.end[q])) / S.end[q]; P.push([C.w(t) * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, e), S.n)), 1 / S.n) * k, z * (k > .92 ? .997 : .985)]); } P.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); P.reverse().forEach(p => s.lineTo(-p[0], p[1])); g.add(new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }), { m: new THREE.Matrix4().makeTranslation(0, y + th, 0).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)), ...o }); };
  plan(.06, .88, .9, C.yb(.5) + .01, .02, { color: 0x050505, rough: .9 }); // floor
  for (const t of [S.zf, S.zr]) for (const s of [1, -1]) { // wheel wells
    const lo = S.block ? -.12 : .25, a = new THREE.CylinderGeometry(S.arch + .015, S.arch + .015, C.w(t) - .5, 28, 1, true, -lo, Math.PI + 2 * lo); const I = a.index.array; for (let k = 0; k < I.length; k += 3) { const q = I[k]; I[k] = I[k + 1]; I[k + 1] = q; }
    g.add(a, { m: new THREE.Matrix4().makeTranslation(s * (.44 + (C.w(t) - .5) / 2), S.r, Z(t)).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)), color: 0x040404, rough: 1 });
    for (let k = g.p.length - a.attributes.position.count * 3; k < g.p.length; k += 3) if (Math.abs(g.p[k]) > .46) g.p[k] = s * Math.max(.44, Math.min(Math.abs(g.p[k]), skinAt(0, g.p[k + 1], g.p[k + 2]) - .012)); // the lining ends at the skin, it never pokes out
    g.add(new THREE.CircleGeometry(S.arch + .01, 24, -lo, Math.PI + 2 * lo), { m: new THREE.Matrix4().makeTranslation(s * .45, S.r, Z(t)).multiply(new THREE.Matrix4().makeRotationY(s * Math.PI / 2)), color: 0x030303, rough: 1 });
    if (S.block) { // chunky bolt-on flares
      const o = S.arch + .1, i = S.arch - .01, sh = new THREE.Shape(); sh.absarc(0, 0, o, -.12, Math.PI + .12, false); sh.absarc(0, 0, i, Math.PI + .1, -.1, true); const d = id === 'jeep' ? .3 : .09, x = id === 'jeep' ? .66 : C.w(t) - .05;
      g.add(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelSize: .015, bevelThickness: .02, bevelSegments: 2, curveSegments: 20 }), { m: new THREE.Matrix4().makeTranslation(s > 0 ? x : -x - d, S.r, Z(t)).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)), color: 0x141517, rough: .65 });
    }
  }
  const mt = S.win[0] + .035, my = C.ys(mt) + .1, mx = S.block ? S.gw + .13 : C.w(mt) * .96 + .015; // mirrors
  const shell = (w, h, d) => { const q = new THREE.SphereGeometry(1, 28, 18), p = q.attributes.position, f = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e); for (let i = 0; i < p.count; i++) { const x = f(p.getX(i), .62), y = f(p.getY(i), .62), z = p.getZ(i), k = 1 - .2 * Math.max(0, z); p.setXYZ(i, x * w * k, y * h * k * (1 - .14 * x), z > 0 ? z * d : f(z, .3) * d * .35); } q.computeVertexNormals(); return q; }; // rounded housing, flat at the back
  for (const s of [1, -1]) { const w = S.block ? .1 : .105, h = S.block ? .115 : .058, d = S.block ? .09 : .13, z = Z(mt); g.add(shell(w, h, d), { m: new THREE.Matrix4().makeTranslation(s * mx, my, z).multiply(new THREE.Matrix4().makeRotationY(s * .12)).multiply(new THREE.Matrix4().makeScale(s, 1, 1)), ...(S.block ? BK : CF) }); g.add(new THREE.CylinderGeometry(.012, .026, .26, 12), { at: [s * (mx - .15), my - .078, z - .01], rot: [0, 0, s * -1.02], scale: [1, 1, 2], ...BK }); g.rbox(w * 1.72, h * 1.62, .006, .003, { at: [s * mx, my, z - d * .35], color: 0xaab4c0, rough: .05, metal: 1 }); }
  const wing = (y, z, span, ch, ends = 1) => { const s = new THREE.Shape(); s.moveTo(-ch / 2, 0); s.quadraticCurveTo(0, -.035, ch / 2, -.012); s.quadraticCurveTo(0, .012, -ch / 2, .02); g.add(new THREE.ExtrudeGeometry(s, { depth: span, bevelEnabled: false, curveSegments: 8 }), { m: new THREE.Matrix4().makeTranslation(-span / 2, y, z).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)).multiply(new THREE.Matrix4().makeRotationZ(-.08)), ...CF }); if (ends) for (const q of [1, -1]) g.box(.014, .15, ch * 1.12, { at: [q * span / 2, y - .02, z], ...CF }); };
  const split = (w, z, y = .1) => plan(0, .1, .93, y, .014, { color: 0x08090a, rough: .75 });
  if (id === 'porsche') { wing(1.36, Z(.955), 1.74, .36); wing(1.42, Z(1.0), 1.7, .13, 0); for (const s of [1, -1]) g.box(.03, .52, .13, { at: [s * .42, 1.13, Z(.92)], rot: [.35, 0, 0], ...CF }); split(1.7, H - .2); }
  if (id === 'lambo') { wing(1.16, Z(.965), 1.62, .3); for (const s of [1, -1]) g.box(.03, .28, .16, { at: [s * .36, 1.02, Z(.945)], rot: [.4, 0, 0], ...CF }); split(1.85, H - .24, .085); for (const s of [1, -1]) g.box(.02, .12, .34, { at: [s * .93, .15, H - .5], rot: [0, s * .3, 0], ...CF }); }
  if (id === 'mclaren') { wing(1.0, Z(.945), 1.5, .28, 0); split(1.6, H - .3); }
  if (id === 'bugatti') { wing(1.1, Z(.94), 1.56, .3, 0); for (const s of [1, -1]) g.box(.05, .18, .1, { at: [s * .4, 1.0, Z(.93)], ...CF }); split(1.7, H - .3); }
  if (id === 'maserati') { g.box(1.3, .02, .16, { at: [0, .965, Z(.965)], rot: [.12, 0, 0], ...CF }); split(1.6, H - .32); }
  if (id === 'maxima') { g.rbox(1.25, .025, .14, .012, { at: [0, 1.115, Z(.965)], rot: [.12, 0, 0], ...CF }); }
  // exhaust tips [x, y, radius] and diffuser fins
  const EX = { maxima: [[.56, .36, .05]], porsche: [[.075, .3, .062]], maserati: [[.13, .56, .066]], mclaren: [[.24, .68, .08]], lambo: [[.12, .7, .076]], bugatti: [[.1, .3, .062], [.24, .3, .062]] }[id] || [], ze = -H + S.tuck[1] * .5;
  for (const [x, y, r] of EX) for (const s of [1, -1]) { const zt = ze + .02 + S.end[1] * .06 * (x / .5); g.add(new THREE.CylinderGeometry(r, r * .95, .2, 20, 1, true), { at: [s * x, y, zt], rot: [Math.PI / 2, 0, 0], color: 0xb9bdc2, rough: .18, metal: 1 }); g.add(new THREE.TorusGeometry(r, .009, 8, 24), { at: [s * x, y, zt - .1], color: 0xd6dade, rough: .12, metal: 1 }); g.add(new THREE.CircleGeometry(r * .93, 20), { at: [s * x, y, zt - .03], rot: [0, Math.PI, 0], color: 0x020202, rough: 1 }); }
  if (!S.block && id !== 'maxima') for (let i = -3; i <= 3; i++) g.box(.014, .1, .3, { at: [i * .2, .25, -H + .3], rot: [.2, 0, 0], ...CF });
  if (id === 'jeep') {
    g.rbox(1.72, .2, .26, .05, { at: [0, .6, H + .1], ...BK }); g.rbox(1.0, .1, .1, .03, { at: [0, .74, H + .12], ...BK }); g.rbox(1.66, .19, .2, .05, { at: [0, .62, -H - .06], ...BK });
    for (const s of [1, -1]) { g.cyl(.05, .05, .05, 16, { at: [s * .55, .62, H + .215], rot: [Math.PI / 2, 0, 0], color: 0xf2f6ff, rough: .1, glow: 1.2 }); g.box(.1, .06, .3, { at: [s * .82, .98, Z(.09)], color: 0xff7a10, rough: .3, glow: .4 }); g.box(.1, .07, 1.5, { at: [s * .84, .5, Z(.5)], ...BK }); g.cyl(.03, .03, .08, 12, { at: [s * .4, .56, H + .25], rot: [1.57, 0, 0], color: 0xb01010, rough: .4 }); }
    const sp = wheelGeometry(S); sp.rotateY(Math.PI / 2); const P = sp.attributes, b = g.p.length / 3; for (let i = 0; i < P.position.count; i++) { g.p.push(P.position.getX(i) + .05, P.position.getY(i) + 1.05, P.position.getZ(i) - H - .19); g.n.push(P.normal.getX(i), P.normal.getY(i), P.normal.getZ(i)); g.c.push(P.color.getX(i), P.color.getY(i), P.color.getZ(i)); g.r.push(P.rm.getX(i), P.rm.getY(i), P.rm.getZ(i)); } for (const i of sp.index.array) g.i.push(b + i);
    g.box(.2, .1, .02, { at: [-.6, .62, -H - .17], color: 0xe9ebe6, rough: .4 });
  }
  if (id === 'ram') {
    g.box(1.62, .02, L * .3, { at: [0, 1.372, Z(.835)], color: 0x0a0b0c, rough: .85 }); for (const s of [1, -1]) { g.rbox(.09, .05, L * .32, .02, { at: [s * .87, 1.385, Z(.83)], ...BK }); g.box(.16, .07, 2.2, { at: [s * .97, .53, Z(.47)], ...BK }); g.box(.1, .07, .02, { at: [s * .6, .7, H + .02], color: 0xffffff, rough: .2, glow: 1 }); g.cyl(.06, .06, .22, 16, { at: [s * .62, .54, -H - .02], rot: [1.57, 0, 0], color: 0x222222, rough: .3, metal: .8 }); }
    g.rbox(1.78, .2, .16, .05, { at: [0, .66, -H - .05], color: 0x141517, rough: .5 }); g.box(.34, .11, .01, { at: [0, .68, -H - .135], color: 0xe9ebe6, rough: .4 }); g.rbox(.8, .07, .5, .03, { at: [0, 1.36, Z(.13)], ...BK }); g.box(.62, .035, .02, { at: [0, 1.375, Z(.085)], color: 0x000000, rough: 1 });
    for (const x of [-.12, 0, .12, -.4, .4]) g.box(.05, .025, .02, { at: [x, skinAt(1, x, Z(.41)) + .008, Z(.41)], color: 0xffa020, rough: .3, glow: 1 });
  }
  return g.build();
}

const _models = {};
function carModel(id) {
  if (_models[id]) return _models[id];
  const S = SHAPES[id], as = S.base || id, { g, C } = bodyGeometry(S), kit = KITS[id] && new Geo(); if (kit) KITS[id](kit, S); S.num = lerp(C.yb(.5), C.ys(.5), .55);
  return _models[id] = { S, C, body: g, atlas: carAtlas(as, S, C), wheel: wheelGeometry(S), trim: carTrim(as, S, C, g), kit: kit && kit.build() };
}
let _vm, _blob; const vmat = () => _vm || (_vm = makeVMat());
function numberTex(n, bg = '#fff', fg = '#111') { return canvasTex(256, 256, c => { c.fillStyle = bg; c.beginPath(); c.arc(128, 128, 120, 0, TAU); c.fill(); c.fillStyle = fg; c.font = 'italic 900 170px "Saira Condensed",Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 120, 138); }); }
// A ready-to-drive car: group with .wheels, .steer and .mat
function makeCar(id, paint, num) {
  const M = carModel(id), S = M.S, G = new THREE.Group(), chassis = new THREE.Group(), body = new THREE.Group(), mat = bodyMaterial(M, paint, num != null ? numberTex(num) : null);
  const b = new THREE.Mesh(M.body, mat), t = new THREE.Mesh(M.trim, vmat()); b.castShadow = t.castShadow = b.receiveShadow = true; body.add(b, t); if (M.kit) { const k = new THREE.Mesh(M.kit, vmat()); k.castShadow = k.receiveShadow = true; body.add(k); if (S.only) { b.visible = t.visible = false; k.material = makeVMat({ color: paint }); } } chassis.add(body); G.add(chassis); // chassis: body and wheels together, body: only what leans on the springs
  const wheels = []; for (const [tz, front] of [[S.zf, 1], [S.zr, 0]]) for (const s of [1, -1]) { const h = new THREE.Group(), w = new THREE.Mesh(M.wheel, vmat()), sp = new THREE.Group(); h.position.set(s * S.track, S.r, S.L * (.5 - tz)); if (s < 0) w.rotation.y = Math.PI; w.castShadow = true; sp.add(w); h.add(sp); chassis.add(h); if (S.only) h.visible = false; wheels.push({ h, sp, front }); }
  if (!_blob) _blob = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, color: 0, map: canvasTex(128, 256, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = Math.abs(x / w * 2 - 1), q = Math.abs(y / h * 2 - 1), d = Math.hypot(Math.max(0, a - .45) / .55, Math.max(0, q - .68) / .32); im.data[(y * w + x) * 4 + 3] = 235 * smooth(1, 0, d); } c.putImageData(im, 0, 0); }) });
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.7, S.L * 1.18), _blob); sh.rotation.x = -Math.PI / 2; sh.position.y = .025; sh.renderOrder = 1; G.add(sh);
  return { id, G, blob: sh, chassis, body, wheels, mat, S, len: S.L, wid: M.C.w(.5) * 2, top: Math.max(...S.h.map(q => q[1])) };
}
