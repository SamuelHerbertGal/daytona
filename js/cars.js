// Car catalogue + 3D models. Every body is lofted from side and plan curves,
// and windows, lights, grilles and shut lines are drawn on and projected from five sides.
// Curves run from 0 (nose) to 1 (tail); heights and half-widths are metres.
// REAL is the one switch between the two versions: true = real names and lettering (GitHub), false = the invented cars written here (itch, set by zip.sh). Everything else is the same; the pictures are taken twice (img/real and img).
const REAL = true;
const CARS = [
  { id: 'maxima', pic: 'minima', name: "Mishap Minima", price: 0, top: 84, acc: 1.0, grip: 1.0, hp: 100, blurb: 'Your trusty starter sedan.', paint: 0x0b0c10, colors: [0x0b0c10, 0x9aa3ad, 0x7a1418, 0x1d3d73] },
  { id: 'jeep', pic: 'mangler', name: "Heap Mangler", price: 9000, top: 85.5, acc: 1.06, grip: .98, hp: 145, blurb: 'Tall, tough and hard to wreck.', paint: 0x8fe01c, colors: [0x8fe01c, 0xe8e8e4, 0xc22a18, 0x2c3b2c] },
  { id: 'ram', pic: 'goat', name: "Goat 1500 T-Wrex", price: 18000, top: 87.5, acc: 1.14, grip: .99, hp: 165, blurb: '700 hp and a very hard head.', paint: 0xf0c400, colors: [0xf0c400, 0xa01218, 0x23262b, 0xe6e6e6] },
  { id: 'maserati', pic: 'mozzarati', name: "Mozzarati Speciale", price: 34000, top: 91.5, acc: 1.25, grip: 1.1, hp: 105, blurb: 'Italian, fast, and a little cheesy.', paint: 0x0b3f9e, colors: [0x0b3f9e, 0xeceff2, 0xd67a10, 0x3c4046] },
  { id: 'porsche', pic: 'porch', name: "Porch 119 GT-ish", price: 48000, top: 92.5, acc: 1.28, grip: 1.24, hp: 105, blurb: 'Sticks to the banking like glue. Looks nice in front of a house.', paint: 0xf4d210, colors: [0xf4d210, 0x8e969d, 0xf2f2f0, 0x1f7a3a] },
  { id: 'mclaren', pic: 'mclouden', name: "McLouden 702", price: 65000, top: 95.5, acc: 1.38, grip: 1.17, hp: 105, blurb: 'Light as a feather, loud as a rocket.', paint: 0x48545f, colors: [0x48545f, 0xff6a00, 0xe9edf0, 0x14308c] },
  { id: 'lambo', pic: 'lambchop', name: "Lambchoppini Adventurer", price: 90000, top: 98, acc: 1.45, grip: 1.2, hp: 115, blurb: 'A V12 with wings, and extra sauce.', paint: 0xf0e206, colors: [0xf0e206, 0xe86a00, 0x2f9e2a, 0x9c7a5a] },
  { id: 'bugatti', pic: 'bugatoni', name: "Bugatoni Titan", price: 140000, top: 102, acc: 1.6, grip: 1.22, hp: 130, blurb: '1,500 hp, al dente. The final boss of cars.', paint: 0x1784dc, colors: [0x1784dc, 0x16181c, 0xb01020, 0xe8e8e8] },
];
if (REAL) for (const c of CARS) Object.assign(c, REALCARS[c.id]);
const FLOATS = { tide: 1 }; // cars that can drive on water
const KITS = {}; // extra bodywork, filled in by unlocks.js
const SHAPES = {
  maxima: {
    L: 4.9, zf: .2, zr: .768, r: .345, tw: .235, arch: .39, end: [.5, .36], n: 2.7, rake: [.12, .1], tuck: [.06, .06], track: .8,
    yc: [[0, .76], [.04, .81], [.15, .9], [.28, .99], [.5, 1], [.8, 1.05], [.93, 1.09], [.98, 1.08], [1, 1.03]], ys: [[0, .7], [.06, .76], [.2, .87], [.35, .9], [.6, .93], [.8, 1.0], [.93, 1.0], [1, .95]],
    yb: [[0, .2], [.12, .17], [.85, .19], [1, .32]], ym: .52, w: [[0, .9], [.2, .925], [.5, .915], [.78, .94], [1, .86]], crease: .3, tumble: .05, shoulder: .28,
    h: [[.26, .9], [.3, 1.0], [.42, 1.32], [.5, 1.43], [.6, 1.44], [.72, 1.37], [.84, 1.16], [.9, 1.02]], gw: .8, rw: .56, glass: [.3, .445, .735, .875], win: [.345, .83], pillars: [.555, .755], roof: null, rim: { n: 5, style: 'duo', c: 0xc9b48c, c2: 0x1b1b1d, cal: 0 },
  },
  jeep: {
    L: 4.45, zf: .175, zr: .84, r: .43, tw: .29, arch: .5, end: [.08, .06], n: 5, rake: [.03, .0], tuck: [0, 0], track: .8, boxy: 1,
    yc: [[0, 1.19], [.05, 1.22], [.33, 1.27], [.36, 1.22], [1, 1.22]], ys: [[0, 1.14], [.33, 1.2], [.37, 1.19], [1, 1.19]], yb: [[0, .62], [.3, .55], [.7, .55], [1, .62]], ym: .85,
    w: [[0, .635], [.12, .655], [.31, .73], [.35, .79], [1, .79]], crease: .15, tumble: .0, shoulder: .15,
    h: [[.33, 1.2], [.36, 1.4], [.405, 1.79], [.43, 1.85], [.7, 1.88], [.975, 1.86], [.985, 1.82], [1, 1.2]], gw: .775, rw: .72, glass: [.337, .4, .986, .998], win: [.4, .965], pillars: [.565, .74], roof: 0x141517, rim: { n: 5, style: 'star', c: 0x17181a, c2: 0x141414, edge: 0xc4c8cc, cal: 0 }, block: 1,
  },
  ram: {
    L: 5.6, zf: .178, zr: .8, r: .455, tw: .32, arch: .52, end: [.17, .06], n: 4, rake: [.05, .02], tuck: [.03, 0], track: .87, boxy: 1,
    yc: [[0, 1.28], [.03, 1.33], [.15, 1.39], [.27, 1.41], [.6, 1.38], [.67, 1.345], [1, 1.345]], ys: [[0, 1.2], [.06, 1.24], [.27, 1.29], [.66, 1.3], [1, 1.33]], yb: [[0, .55], [.1, .5], [.9, .55], [1, .62]], ym: .95,
    w: [[0, .96], [.18, 1.0], [.4, .97], [.64, .97], [.8, 1.0], [1, .97]], crease: .2, tumble: .03, shoulder: .2,
    h: [[.255, 1.3], [.28, 1.42], [.37, 1.86], [.42, 1.96], [.52, 1.98], [.625, 1.95], [.645, 1.8], [.66, 1.3]], gw: .9, rw: .755, glass: [.27, .385, .635, .655], win: [.315, .625], pillars: [.485], roof: null, rim: { n: 6, style: 'lock', c: 0x25282c, c2: 0x111111, cal: 0 }, block: 1,
  },
  porsche: {
    L: 4.57, zf: .215, zr: .752, r: .35, tw: .29, arch: .385, end: [.46, .42], n: 2.5, rake: [.16, .14], tuck: [.05, .08], track: .8, mir: 1, numZ: -.38,
    yc: [[0, .6], [.05, .67], [.15, .78], [.27, .91], [.5, .94], [.75, 1.0], [.9, .97], [1, .88]], ys: [[0, .57], [.05, .68], [.1, .795], [.17, .885], [.24, .9], [.36, .85], [.55, .88], [.74, .97], [.88, .95], [1, .84]],
    yb: [[0, .13], [.5, .13], [.9, .16], [1, .3]], ym: .5, w: [[0, .87], [.2, .935], [.36, .87], [.55, .88], [.76, .97], [1, .87]], crease: .4, tumble: .09, shoulder: .42,
    h: [[.25, .84], [.295, .95], [.415, 1.24], [.475, 1.305], [.55, 1.31], [.68, 1.205], [.8, 1.07], [.92, .93]], gw: .72, rw: .5, glass: [.285, .435, .655, .83], win: [.335, .765], pillars: [.585], roof: null, rim: { n: 5, style: 'y', c: 0x303338, c2: 0x4a4d52, cal: 0 },
  },
  maserati: {
    L: 4.67, zf: .215, zr: .79, r: .35, tw: .28, arch: .385, end: [.6, .4], n: 2.4, rake: [.12, .1], tuck: [.12, .08], track: .83, mir: 1,
    yc: [[0, .47], [.05, .56], [.15, .69], [.28, .83], [.5, .86], [.75, .93], [.92, .95], [1, .88]], ys: [[0, .44], [.08, .62], [.17, .82], [.24, .84], [.4, .74], [.6, .8], [.78, .96], [.93, .92], [1, .84]],
    yb: [[0, .13], [.9, .15], [1, .3]], ym: .46, w: [[0, .86], [.2, .97], [.42, .89], [.6, .92], [.8, .985], [1, .88]], crease: .4, tumble: .09, shoulder: .42,
    h: [[.23, .74], [.28, .85], [.4, 1.12], [.49, 1.215], [.57, 1.21], [.7, 1.12], [.86, .96], [.94, .85]], gw: .7, rw: .48, glass: [.26, .435, .68, .84], win: [.325, .7], pillars: [], roof: null, rim: { n: 5, style: 'y', c: 0x303338, c2: 0x3c4148, cal: 0 },
  },
  mclaren: {
    L: 4.54, zf: .222, zr: .81, r: .345, tw: .28, arch: .38, end: [.62, .45], n: 2.3, rake: [.16, .12], tuck: [.1, .1], track: .82,
    yc: [[0, .44], [.05, .52], [.15, .64], [.27, .78], [.5, .84], [.75, .92], [.9, .93], [1, .86]], ys: [[0, .42], [.08, .58], [.18, .8], [.26, .8], [.42, .68], [.62, .78], [.8, .94], [.93, .9], [1, .8]],
    yb: [[0, .12], [.9, .14], [1, .3]], ym: .44, w: [[0, .84], [.2, .955], [.42, .86], [.62, .91], [.81, .97], [1, .86]], crease: .4, tumble: .1, shoulder: .45,
    h: [[.21, .68], [.27, .82], [.4, 1.12], [.49, 1.195], [.57, 1.18], [.72, 1.05], [.88, .92], [.95, .82]], gw: .72, rw: .45, glass: [.245, .43, .62, .82], win: [.3, .7], pillars: [.565], roof: 0x0d0f11, mir: 1, rim: { n: 5, style: 'y', c: 0x8d8578, c2: 0x151515, cal: 0 },
  },
  lambo: {
    L: 4.94, zf: .225, zr: .775, r: .355, tw: .32, arch: .395, end: [.4, .3], n: 2.3, rake: [.2, .16], tuck: [.06, .12], track: .86,
    yc: [[0, .42], [.05, .5], [.15, .67], [.225, .775], [.28, .8], [.5, .82], [.75, .9], [.9, .94], [1, .9]], ys: [[0, .4], [.08, .55], [.17, .755], [.24, .8], [.4, .7], [.6, .8], [.78, .93], [.93, .92], [1, .86]],
    yb: [[0, .11], [.9, .14], [1, .32]], ym: .42, w: [[0, .9], [.2, 1.01], [.4, .92], [.58, .96], [.78, 1.04], [1, .94]], crease: .14, tumble: .12, shoulder: .16,
    h: [[.2, .68], [.26, .81], [.42, 1.07], [.5, 1.135], [.56, 1.13], [.7, 1.04], [.88, .94], [.95, .86]], gw: .74, rw: .45, glass: [.235, .44, .62, .84], win: [.31, .66], pillars: [], roof: null, rim: { n: 5, style: 'y', c: 0x1c1e21, c2: 0x101010 },
  },
  bugatti: {
    L: 4.54, zf: .21, zr: .807, r: .365, tw: .33, arch: .4, end: [.56, .45], n: 2.5, rake: [.08, .1], tuck: [.1, .1], track: .84,
    yc: [[0, .62], [.05, .68], [.15, .77], [.28, .9], [.5, .94], [.75, .98], [.9, .97], [1, .9]], ys: [[0, .58], [.07, .68], [.18, .85], [.27, .86], [.42, .8], [.6, .86], [.8, .98], [.93, .95], [1, .85]],
    yb: [[0, .13], [.9, .15], [1, .32]], ym: .5, w: [[0, .9], [.2, 1.0], [.42, .93], [.6, .95], [.81, 1.02], [1, .92]], crease: .42, tumble: .09, shoulder: .42,
    h: [[.22, .78], [.27, .9], [.4, 1.14], [.49, 1.215], [.58, 1.205], [.72, 1.1], [.88, .97], [.95, .86]], gw: .74, rw: .5, glass: [.25, .43, .66, .8], win: [.315, .66], pillars: [], roof: 0x0b1020, rim: { n: 5, style: 'y', c: 0x6d7480, c2: 0x0e0e0e, cal: 0 },
  },
};

// the big C on the side of the last car [along the car, height], and half of its horseshoe [sideways, up]
const CLINE = [[.315, .93], [.35, 1.0], [.4, 1.08], [.46, 1.135], [.53, 1.15], [.59, 1.125], [.64, 1.03], [.678, .87], [.694, .68], [.684, .47], [.65, .31], [.59, .21], [.49, .165], [.36, .155]];
const SHOE = [[0, .2], [.1, .18], [.165, .11], [.186, 0], [.172, -.13], [.142, -.215], [0, -.225]];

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
  const text = (s, x, y, h, font = '700', wx = 1, ol = 0) => (c) => { c.save(); c.translate(x, y); const t = c.getTransform(); c.scale(Math.sign(t.a) * (side ? -1 : 1), t.d < 0 ? -1 : 1); c.font = `${font} 100px "Saira Condensed",Arial,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.scale(h / 100 * wx, h / 100); ol ? (c.lineJoin = 'round', c.lineWidth = ol / h * 100, c.strokeText(REAL && BADGES[s] || s, 0, 0)) : c.fillText(REAL && BADGES[s] || s, 0, 0); c.restore(); };
  const cut = (v, fn) => paint(v, c => { if (c === A) c.globalCompositeOperation = 'destination-out'; fn(c); }, '#000', { r: .322, m: .353 }); // takes away what was drawn, down to the paint
  const sides = (fn, col, m) => { paint('R', fn, col, m); paint('L', fn, col, m); };
  // a name with a thin edge, light around dark letters and dark around chrome ones, so it can be read on every paint
  const LT = '#9aa0a6', DK = '#15171a', name = (v, a, col, m, ed, w = .009) => { for (const q of v === 'S' ? ['R', 'L'] : [v]) { paint(q, text(...a, w), ed, { r: .4 }); paint(q, text(...a), col, m); } };
  const mir = pts => pts.map(p => [-p[0], p[1]]), both = (v, pts, r, col, m) => { paint(v, poly(pts, r), col, m); paint(v, poly(mir(pts), r), col, m); };
  const GL = '#07090c', gl = { r: .04, m: .0 }, BK = '#0c0d0e', bk = { r: .55 }, GB = '#08090a', gb = { r: .16 }, SEAM = 'rgba(0,0,0,.72)', CH = '#d4d8dc', ch = { r: .14, m: 1 }, WH = '#f4f8ff', RD = '#ff1206';
  const mesh = (v, pts, r, s = .035, bg = '#020203', fg = '#3c4046') => { paint(v, poly(pts, r), bg, { r: .8 }); paint(v, c => { c.globalAlpha = 0; poly(pts, r)(c); c.globalAlpha = 1; c.clip(); const q = s * 1.05, w = q * Math.sqrt(3); c.lineWidth = q * .2; c.beginPath(); for (let j = -1; j * q * 1.5 < 1.4; j++) for (let i = -Math.ceil(1 / w); i * w <= 1; i++) { const x = (i + (j & 1) / 2) * w, y = j * q * 1.5; for (let k = 0; k <= 6; k++) { const a = (k + .5) * Math.PI / 3; c[k ? 'lineTo' : 'moveTo'](x + q * Math.cos(a), y + q * Math.sin(a)); } } c.stroke(); }, fg, { r: .35 }); };
  const wh = C.w, X = (t, f) => C.w(t) * f;

  // common: sills, roof colour, glass, doors, plate
  sides(c => { c.beginPath(); c.moveTo(-3, 0); for (let i = 0; i <= 40; i++) { const t = 1 - i / 40; c.lineTo(Z(t), C.yb(t) + (S.boxy ? .05 : .085)); } c.lineTo(3, 0); c.fill(); }, BK, bk);
  const rc = S.roof != null ? '#' + new THREE.Color(S.roof).getHexString() : null, g = S.glass, h = C.h;
  if (rc) { const rm = { r: S.block ? .5 : .18 }; if (S.block) paint('T', poly([[Z(g[0]), -1], [Z(g[3]), -1], [Z(g[3]), 1], [Z(g[0]), 1]], .01), rc, rm); if (S.block) sides(c => { c.beginPath(); c.rect(Z(1.02), 1.23, L * .278, 1); c.rect(Z(1.02), 1.775, L * .63, 1); c.fill(); }, rc, rm); if (S.block) paint('B', c => c.fillRect(-1, 1.23, 2, 1), rc, rm); }
  const gwAt = t => { const a = S.h[0][0], b = S.h[S.h.length - 1][0], k = (t - a) / (b - a); return S.gw * (S.block ? 1 : lerp(.8, 1, Math.sqrt(Math.max(0, 4 * k * (1 - k))))); };
  const rwAt = t => { const belt = Math.min(C.ys(t), h(t)) - .06, full = Ht - .06; return lerp(gwAt(t) * .96, S.rw, clamp((h(t) - belt) / (full - belt), 0, 1)); };
  const pane = (t0, t1, k) => { const p = []; for (let i = 0; i <= 10; i++) { const t = lerp(t0, t1, i / 10); p.push([Z(t), rwAt(t) * k]); } return p.concat(p.map(q => [q[0], -q[1]]).reverse()); };
  const fillPts = p => c => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.fill(); };
  if (rc && !S.block) { paint('T', fillPts(pane(g[0], g[2] + .02, 1.06)), rc, { r: .18 }); const q = []; for (let i = 0; i <= 20; i++) { const t = lerp(g[0], S.win[1] + .01, i / 20); q.push([Z(t), Math.max(C.ys(t) + .035, h(t) - .09)]); } sides(fillPts(q.concat(q.map(p => [p[0], p[1] + .3]).reverse())), rc, { r: .18 }); }
  paint('T', fillPts(pane(g[0], g[1], .93)), '#050608', gb); paint('T', fillPts(pane(g[0] + .008, g[1] - .006, .89)), GL, gl);
  paint('T', fillPts(pane(g[2], g[3], .84)), GL, gl);
  paint('T', line([[Z(g[0]) - .06, .02], [Z(g[0]) - .02, .5]], .014), '#000', bk); paint('T', line([[Z(g[0]) - .06, -.5], [Z(g[0]) - .02, -.02]], .014), '#000', bk);
  if (S.block) { { const q = []; for (let i = 0; i <= 10; i++) { const t = lerp(g[0] + .004, g[1] - .006, i / 10); q.push([rwAt(t) * .9, h(t)]); } paint('F', fillPts(q.concat(q.map(p => [-p[0], p[1]]).reverse())), GL, gl); } paint('B', poly([[-S.rw * .8, C.yc(.9) + .12], [S.rw * .8, C.yc(.9) + .12], [S.rw * .78, Ht - .16], [-S.rw * .78, Ht - .16]], .05), GL, gl); }
  const [wa, wb] = S.win, up = [], dn = [], inset = S.block ? .11 : .062;
  for (let i = 0; i <= 24; i++) { const t = lerp(wa, wb, i / 24), b = C.ys(t) + (S.block ? .06 : .035); up.push([Z(t), Math.max(b, h(t) - inset)]); dn.push([Z(t), b]); }
  dn.reverse();
  if (id === 'jeep') for (const q of [[[.392, 1.27], [.424, 1.72], [.553, 1.72], [.553, 1.27]], [[.585, 1.27], [.585, 1.72], [.722, 1.72], [.722, 1.27]], [[.768, 1.3], [.768, 1.73], [.955, 1.73], [.965, 1.3]]]) { const w = q.map(p => [Z(p[0]), p[1]]), x = w.reduce((a, p) => a + p[0], 0) / 4; sides(poly(w.map(p => [x + (p[0] - x) * 1.07, 1.5 + (p[1] - 1.5) * 1.08]), .06), '#050506', gb); sides(poly(w, .05), GL, gl); } // framed doors and a separate rear window
  else { sides(c => { c.lineWidth = .03; fillPts(up.concat(dn))(c); c.stroke(); }, '#050506', gb); sides(fillPts(up.concat(dn)), GL, gl); }
  if (id !== 'jeep') for (const p of S.pillars) sides(line([[Z(p) + .02, 0 + C.ys(p) + .02], [Z(p) - .03, h(p) - inset]], S.block ? .075 : .045), S.block && id === 'ram' ? '#050506' : '#060607', gb);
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
      const AM = '#ff8a10', roofEnd = [[.8, 1.04], [.825, 1.2], [.872, 1.1], [.9, 1.03]].map(p => [Z(p[0]), p[1]]);
      door(.36, .57); door(.572, .745); handle(.53, .86, CH); handle(.72, .9, CH); hoodSeam(.055, .29, .72); for (const s of [1, -1]) paint('T', spl([[Z(.28), .5 * s], [Z(.16), .42 * s], [Z(.05), .3 * s]], .01), 'rgba(0,0,0,.35)', { r: .3 });
      // black rear pillar ("floating" roof) and the chrome line that kicks up behind the back door
      sides(fillPts(roofEnd), '#060607', gb); sides(line([[Z(.335), C.ys(.335) + .03], [Z(.45), C.ys(.45) + .022], [Z(.6), C.ys(.6) + .022], [Z(.745), C.ys(.745) + .025], [Z(.79), C.ys(.79) + .05], [Z(.835), C.ys(.835) + .13]], .02), CH, ch);
      // grille: mesh, the big chrome V and the badge
      paint('F', poly([[-.5, .765], [.5, .765], [.42, .5], [.5, .27], [-.5, .27], [-.42, .5]], .03), '#050506', bk); mesh('F', [[-.6, .72], [-.48, .765], [.48, .765], [.6, .72], [.55, .63], [.4, .57], [.3, .5], [-.3, .5], [-.4, .57], [-.55, .63]], .01, .013, '#020203', '#2c2f34'); mesh('F', [[-.36, .44], [.36, .44], [.44, .29], [-.44, .29]], .02, .013, '#020203', '#26292d');
      for (const s of [1, -1]) paint('F', poly([[s * .535, .765], [s * .465, .765], [s * .315, .525], [s * .2, .5], [0, .495], [0, .462], [s * .24, .465], [s * .37, .495]], .008), CH, ch);
      paint('F', ell(0, .635, .082), CH, ch); paint('F', ell(0, .635, .06), '#0a0a0a', bk); paint('F', poly([[-.1, .615], [.1, .615], [.1, .655], [-.1, .655]], .005), CH, ch); paint('F', text('MISHAP', 0, .634, .036, '800', 1.2), '#111', bk);
      // lamps: a bright hook around clear lenses, amber below and at the corner
      lamp('F', [[.56, .665], [.64, .6], [.88, .665], [.93, .8], [.74, .79]]); both('F', [[.62, .665], [.66, .635], [.86, .69], [.89, .77], [.75, .755]], .01, '#a9b3bf', { r: .1, m: .5 }); for (const x of [.69, .75, .81]) for (const s of [1, -1]) paint('F', line([[s * x, .66 + (x - .69) * .25], [s * (x + .02), .735 + (x - .69) * .2]], .012), '#1a1d21', bk);
      beam('F', [[.88, .795], [.74, .768], [.59, .672], [.65, .625], [.74, .645]], .02); beam('F', [[.7, .618], [.87, .665]], .016, AM, .7);
      topLamp([[.03, .55], [.16, .84], [.17, .9], [.06, .62]], [[.05, .62], [.13, .84]]); sides(poly([[Z(.0), .68], [Z(.06), .69], [Z(.165), .83], [Z(.17), .8], [Z(.1), .7], [Z(.02), .64]], .02), '#0b0d10', { r: .06 }); sides(poly([[Z(.04), .69], [Z(.12), .775], [Z(.115), .735], [Z(.05), .66]], .01), '#a9b3bf', { r: .1, m: .5 }); sides(line([[Z(.03), .69], [Z(.13), .795]], .016), WH, { r: .3, e: .9 }); sides(line([[Z(.04), .655], [Z(.095), .7]], .014), AM, { r: .3, e: .6 }); sides(poly([[Z(.125), .755], [Z(.125), .79], [Z(.158), .815], [Z(.15), .78]], .006), '#d8480c', { r: .2, e: .25 });
      // corner intakes and the chrome lip
      both('F', [[.6, .27], [.84, .29], [.85, .5], [.74, .455]], .03, '#050506', bk); for (const s of [1, -1]) mesh('F', [[s * .65, .295], [s * .82, .31], [s * .825, .47], [s * .75, .435]], .02, .016); paint('F', spl([[-.84, .275], [-.6, .225], [0, .222], [.6, .225], [.84, .275]], .024), CH, ch);
      both('B', [[.42, .84], [.9, .8], [.92, .95], [.62, .97], [.42, .92]], .03, '#5a0505', { r: .1 }); beam('B', [[.46, .88], [.72, .9], [.88, .91]], .03, RD); beam('B', [[.86, .9], [.87, .83]], .025, RD); sides(poly([[Z(.9), .93], [Z(.995), .95], [Z(.995), .82], [Z(.95), .84]], .02), '#8a0a06', { r: .1, e: .35 });
      paint('B', line([[-.4, .855], [.4, .855]], .028), CH, ch); paint('B', ell(0, .92, .05), CH, ch); paint('B', ell(0, .92, .036), '#0a0a0a', bk); paint('B', line([[-.056, .92], [.056, .92]], .02), CH, ch); name('B', ['MINIMA', -.62, .74, .07, '700', 1], CH, ch, DK); plate(.74); paint('B', poly([[-.72, .3], [.72, .3], [.62, .46], [-.62, .46]], .03), BK, bk); both('B', [[.42, .34], [.66, .34], [.66, .42], [.42, .42]], .03, CH, ch); both('B', [[.45, .355], [.63, .355], [.63, .405], [.45, .405]], .02, '#050505', bk); paint('B', line([[-.55, 1.0], [-.5, .62], [.5, .62], [.55, 1.0]], .008), SEAM, bk);
      sides(line([[Z(.12), .74], [Z(.4), .74], [Z(.92), .84]], .008), 'rgba(255,255,255,.10)', { r: .3, m: .3 });
    },
    jeep() {
      const GR = '#2a2d31', HB = 'rgba(0,0,0,.45)';
      door(.37, .565, .06); door(.57, .74, .06); for (const t of [.54, .72]) { sides(poly([[Z(t) - .12, 1.045], [Z(t) + .1, 1.045], [Z(t) + .1, 1.1], [Z(t) - .12, 1.1]], .02), 'rgba(0,0,0,.3)', { r: .4 }); handle(t, 1.075, '#0a0a0a'); }
      sides(line([[Z(.335), 1.16], [Z(1), 1.16]], .007), 'rgba(0,0,0,.28)', { r: .4 });
      name('S', ['MANGLER', Z(.225), 1.105, .1, '800', 1.55], '#1c2b45', bk, LT); name('S', ['Heap', Z(.3475), .9, .085, '800', REAL ? 1.2 : 1], '#101214', bk, LT); sides(poly([[Z(.31), .98], [Z(.33), 1.06], [Z(.345), 1.05], [Z(.325), .97]], .008), '#08090a', bk);
      paint('T', poly([[Z(.12), -.34], [Z(.33), -.47], [Z(.33), .47], [Z(.12), .34]], .05), '#1f4a9a', bk); paint('T', poly([[Z(.13), -.315], [Z(.33), -.445], [Z(.33), .445], [Z(.13), .315]], .05), '#0c0d0f', bk); for (const s of [1, -1]) paint('T', poly([[Z(.22), .5 * s], [Z(.29), .53 * s], [Z(.29), .6 * s], [Z(.23), .56 * s]], .02), '#000', bk);
      // the face: seven slots between two round lamps, on one painted panel
      paint('F', line([[-.6, 1.135], [.6, 1.135]], .009), SEAM, bk);
      for (let i = -3; i <= 3; i++) { const x = i * .1, a = Math.abs(i) === 3 ? .8 : .765, q = w => [[x - w, a - w * .4], [x + w, a - w * .4], [x + w, 1.08 + w * .4], [x - w, 1.08 + w * .4]]; paint('F', poly(q(.04), .035), GR, { r: .4 }); mesh('F', q(.029), .026, .013, '#020203', '#34383d'); }
      for (const s of [1, -1]) { const x = s * .495, y = .97; paint('F', ell(x, y, .118), '#0b0b0c', bk); paint('F', ell(x, y, .092), '#8d99a8', { r: .06, m: .7 }); paint('F', ell(x, y, .07), '#2a3038', { r: .08, m: .5 }); paint('F', ell(x, y + .022, .042, .026), WH, { r: .3, e: .55 }); paint('F', ell(x, y - .026, .036, .02), '#cfd8e2', { r: .1, m: .5 }); paint('F', c => { c.lineWidth = .013; c.beginPath(); c.arc(x, y, .083, 0, TAU); c.stroke(); }, WH, { r: .3, e: 1 }); }
      paint('B', line([[-.72, .68], [-.72, 1.2], [.72, 1.2], [.72, .68], [-.72, .68]], .01), SEAM, bk); both('B', [[.6, .86], [.77, .86], [.77, 1.1], [.6, 1.1]], .02, '#1a0202', { r: .2 }); for (const s of [1, -1]) paint('B', line([[s * .63, .9], [s * .74, .9], [s * .74, 1.06], [s * .63, 1.06], [s * .63, .9]], .026), RD, { r: .3, e: 1 }); sides(poly([[Z(.965), .86], [Z(1), .86], [Z(1), 1.1], [Z(.965), 1.1]], .01), '#7a0705', { r: .2, e: .3 });
      for (const y of [.8, 1.08]) paint('B', poly([[-.77, y - .03], [-.62, y - .03], [-.62, y + .03], [-.77, y + .03]], .01), HB, bk);
    },
    ram() {
      const TR = '#262a30', tr = { r: .5 };
      door(.315, .48, .08); door(.485, .635, .08); handle(.455, 1.17, '#0a0a0a'); handle(.61, 1.17, '#0a0a0a'); sides(line([[Z(.655), 1.36], [Z(.66), .62]], .012), SEAM, bk); name('S', ['GOAT', Z(.375), .86, .085, '900', 1.8], '#0a0a0a', bk, LT); name('S', ['T-WREX', Z(.915), 1.17, .17, '800 italic', 1.35], '#0a0a0a', bk, LT, .012); sides(c => { c.lineWidth = .007; c.beginPath(); c.arc(Z(.705), 1.13, .085, 0, TAU); c.stroke(); }, SEAM, bk); sides(line([[Z(.3), .72], [Z(.66), .72]], .008), 'rgba(0,0,0,.35)', { r: .4 }); sides(line([[Z(.3), 1.22], [Z(.65), 1.24]], .007), 'rgba(0,0,0,.22)', { r: .4 });
      // black hood: middle with the scoop, and a long patch with a vent on each side
      hoodSeam(.035, .275, .84); paint('T', poly([[Z(.065), -.3], [Z(.12), -.36], [Z(.272), -.2], [Z(.272), .2], [Z(.12), .36], [Z(.065), .3]], .05), '#0b0c0d', bk); for (const s of [1, -1]) { paint('T', poly([[Z(.15), .46 * s], [Z(.2), .4 * s], [Z(.272), .3 * s], [Z(.272), .7 * s], [Z(.2), .66 * s]], .04), '#0b0c0d', bk); paint('T', poly([[Z(.19), .5 * s], [Z(.235), .47 * s], [Z(.235), .6 * s], [Z(.2), .6 * s]], .02), '#000', { r: .8 }); }
      // the face: a dark frame from lamp to lamp, mesh, letters, and a loop below them
      paint('F', poly([[-1, 1.19], [-.62, 1.2], [-.52, 1.27], [.52, 1.27], [.62, 1.2], [1, 1.19], [1, .99], [.68, .94], [.54, .78], [-.54, .78], [-.68, .94], [-1, .99]], .03), TR, tr);
      mesh('F', [[-.55, 1.19], [.55, 1.19], [.61, 1.07], [.5, .87], [.4, .87], [.3, .985], [-.3, .985], [-.4, .87], [-.5, .87], [-.61, 1.07]], .03, .017); mesh('F', [[-.32, .82], [.32, .82], [.24, .935], [-.24, .935]], .03, .017);
      paint('F', text('GOAT', 0, 1.092, .175, '900', 1.75), '#050506', bk); paint('F', text('GOAT', 0, 1.092, .155, '900', 1.85), '#8b929a', { r: .3, m: .6 });
      lamp('F', [[.63, 1.02], [.8, .995], [.985, 1.005], [.985, 1.165], [.65, 1.165]]); both('F', [[.69, 1.04], [.93, 1.035], [.93, 1.1], [.67, 1.1]], .01, '#7d8894', { r: .1, m: .5 }); beam('F', [[.67, 1.14], [.95, 1.14]], .018); beam('F', [[.72, 1.07], [.88, 1.067]], .03, WH, .7); both('F', [[.9, 1.04], [.96, 1.04], [.96, 1.115], [.9, 1.115]], .008, '#ff8410', { r: .2, e: .35 });
      sides(poly([[Z(0), .99], [Z(.045), 1.01], [Z(.052), 1.16], [Z(0), 1.17]], .02), '#0b0d10', { r: .06 }); sides(poly([[Z(.012), 1.04], [Z(.036), 1.045], [Z(.036), 1.11], [Z(.012), 1.115]], .008), '#ff8410', { r: .2, e: .35 });
      paint('F', poly([[-1.02, .4], [1.02, .4], [1.02, .75], [.56, .77], [-.56, .77], [-1.02, .75]], .02), '#15171a', { r: .6 }); sides(poly([[Z(-.02), .4], [Z(.08), .4], [Z(.055), .75], [Z(-.02), .76]], .01), '#15171a', { r: .6 });
      paint('B', line([[-.78, .68], [-.78, 1.33], [.78, 1.33], [.78, .68]], .012), SEAM, bk); name('B', ['GOAT', 0, 1.06, .25, '900', 1.6], '#101112', { r: .4 }, LT, .012); both('B', [[.81, .92], [.97, .92], [.97, 1.27], [.81, 1.27]], .03, '#250303', { r: .12 }); for (const s of [1, -1]) paint('B', line([[s * .84, 1.23], [s * .84, .96], [s * .94, .96]], .035), RD, { r: .3, e: 1 }); sides(poly([[Z(.975), .92], [Z(1), .92], [Z(1), 1.27], [Z(.98), 1.27]], .01), '#7a0705', { r: .2, e: .3 });
    },
    porsche() {
      sides(line([[Z(.375), C.ys(.375)], [Z(.366), .62], [Z(.372), .3], [Z(.38), .2], [Z(.57), .2], [Z(.592), .4], [Z(.602), .62], [Z(.588), C.ys(.588)]], .009), SEAM, { r: .6 }); handle(.555, .77); hoodSeam(.055, .275, .6);
      // carbon: roof between painted rails, middle of the hood with two nostrils, a stripe along each fender, slats over the front wheels
      paint('T', fillPts(pane(g[1] + .004, g[2] - .004, .8)), '#0d0e10', { r: .2 }); for (const s of [1, -1]) paint('T', line([[Z(g[1] + .01), .2 * s], [Z(g[2] - .01), .2 * s]], .012), '#1d2024', { r: .3 });
      paint('T', poly([[Z(.05), -.33], [Z(.17), -.43], [Z(.284), -.46], [Z(.284), .46], [Z(.17), .43], [Z(.05), .33]], .05), '#14161a', { r: .24 });
      for (const s of [1, -1]) { paint('T', poly([[Z(.15), .07 * s], [Z(.2), .07 * s], [Z(.225), .1 * s], [Z(.225), .36 * s], [Z(.185), .4 * s], [Z(.15), .36 * s]], .03), '#010101', { r: .9 }); paint('T', line([[Z(.226), .1 * s], [Z(.226), .37 * s]], .014), '#3a3e44', { r: .25 }); paint('T', line([[Z(.17), .57 * s], [Z(.285), .6 * s]], .045), '#101215', { r: .24 });
        for (const t of [.2, .218, .236]) paint('T', line([[Z(t), .7 * s], [Z(t + .006), .82 * s]], .034), '#050506', bk); }
      paint('T', ell(Z(.035), 0, .03, .024), CH, ch);
      // bumper: black band in the middle, a slot with a thin lamp on each side, the wide mouth below
      paint('F', poly([[-.46, .4], [.46, .4], [.5, .5], [-.5, .5]], .02), '#0b0c0d', bk); both('F', [[.6, .435], [.83, .45], [.85, .485], [.6, .475]], .012, '#070708', bk); beam('F', [[.64, .456], [.8, .466]], .012, WH, .45);
      paint('F', poly([[-.96, .04], [.96, .04], [.9, .19], [.79, .33], [.62, .365], [-.62, .365], [-.79, .33], [-.9, .19]], .03), '#0b0c0d', bk); mesh('F', [[-.7, .16], [.7, .16], [.66, .325], [-.66, .325]], .02, .013, '#020203', '#2b2e33');
      // sides: black blades around the front wheel, a band with big letters that stand out of it, the scoop before the back wheel
      sides(poly([[Z(.075), .1], [Z(.135), .1], [Z(.135), .36], [Z(.118), .53], [Z(.1), .5], [Z(.108), .3]], .015), '#0d0e10', { r: .35 }); sides(poly([[Z(.29), .1], [Z(.34), .1], [Z(.334), .5], [Z(.322), .56], [Z(.297), .56], [Z(.303), .36]], .015), '#0d0e10', { r: .35 }); sides(poly([[Z(.33), .1], [Z(.68), .1], [Z(.675), .235], [Z(.335), .215]], .01), '#0b0c0d', { r: .4 });
      sides(poly([[Z(.342), .335], [Z(.655), .335], [Z(.648), .455], [Z(.342), .455]], .008), '#0c0d0e', { r: .3 }); const nm = text('GT-ISH', Z(.43), .415, .22, '800 italic', 1.12, .035); cut('R', nm); cut('L', nm); sides(text('GT-ISH', Z(.43), .415, .22, '800 italic', 1.12), '#0c0d0e', { r: .3 });
      sides(poly([[Z(.63), .58], [Z(.652), .57], [Z(.668), .8], [Z(.664), .87], [Z(.64), .84]], .035), '#020202', { r: .8 }); sides(poly([[Z(.29), .87], [Z(.3), .74], [Z(.322), .7], [Z(.312), .8], [Z(.308), .87]], .01), '#0a0a0b', bk);
      // tail: one thin light from side to side with the letters under it
      paint('B', poly([[-.86, .735], [.86, .735], [.87, .8], [-.87, .8]], .02), '#0a0304', { r: .15 }); paint('B', line([[-.85, .782], [0, .79], [.85, .782]], .02), RD, { r: .25, e: 1.1 }); sides(poly([[Z(.945), .765], [Z(1.01), .755], [Z(1.01), .8], [Z(.945), .795]], .008), '#8a0a06', { r: .15, e: .5 }); name('B', ['PORCH', 0, .672, .07, '800', 1.75], '#0a0a0a', bk, LT);
      paint('B', poly([[-.92, .06], [.92, .06], [.88, .36], [.6, .44], [-.6, .44], [-.88, .36]], .04), BK, bk); both('B', [[.7, .46], [.84, .44], [.85, .62], [.8, .64]], .02, '#050505', bk); plate(.525); for (const s of [1, -1]) { paint('B', ell(s * .075, .31, .066), CH, ch); paint('B', ell(s * .075, .31, .052), '#020202', bk); } for (let i = -4; i <= 4; i++) if (i) paint('B', line([[i * .18, .1], [i * .18, .3]], .02), '#000', bk);
      paint('T', c => { for (let i = 0; i < 5; i++) c.fillRect(Z(.862 + i * .013), -.4, .026, .8); }, '#050505', bk);
    },
    maserati() {
      door(.37, .6); handle(.58, .7); hood([[.27, .62], [.12, .5], [.05, .25], [.04, 0]]);
      paint('T', fillPts(pane(g[1] - .006, g[1] + .012, .93)), '#050608', gb); paint('T', fillPts(pane(g[2] - .012, g[2], .84)), '#050608', gb);
      // one wide low mouth with a fork standing in it, two dark corners, the round badge on the nose
      const fork = (v, x, y, h) => paint(v, c => { const w = h * .3; c.lineWidth = h * .085; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + h * (REAL ? .82 : .9)); for (const s of [1, -1]) { c.moveTo(x, y + h * .32); c.quadraticCurveTo(x + s * w * 1.1, y + h * .34, x + s * w, y + h * .6); c.lineTo(x + s * w * (REAL ? 1.05 : 1), y + h * (REAL ? .74 : .9)); } c.stroke(); if (REAL) { for (const [q, b, e] of [[0, .74, 1], [w * 1.05, .66, .88], [-w * 1.05, .66, .88]]) { c.beginPath(); c.moveTo(x + q, y + h * e); c.lineTo(x + q + h * .085, y + h * b); c.lineTo(x + q - h * .085, y + h * b); c.fill(); } c.lineWidth = h * .06; c.beginPath(); c.moveTo(x - w * .5, y + h * .17); c.lineTo(x + w * .5, y + h * .17); c.stroke(); } }, CH, ch);
      paint('F', poly([[-.96, .04], [.96, .04], [.95, .17], [-.95, .17]], .01), BK, bk); const mouth = [[-.62, .3], [-.5, .4], [-.2, .43], [.2, .43], [.5, .4], [.62, .3], [.46, .165], [-.46, .165]]; paint('F', poly(mouth.map(p => [p[0] * 1.03, .3 + (p[1] - .3) * 1.1]), .05), '#07080a', { r: .25 }); mesh('F', mouth, .05, .014, '#020203', '#33373d'); fork('F', 0, .185, .215);
      both('F', [[.6, .13], [.93, .13], [.93, .37], [.84, .36], [.72, .24]], .02, '#050506', bk); for (const s of [1, -1]) mesh('F', [[s * .68, .15], [s * .87, .15], [s * .87, .31], [s * .75, .23]], .02, .016, '#020203', '#2a2d32');
      paint('F', ell(0, .505, .034, .026), CH, ch); paint('F', ell(0, .505, .027, .02), '#10131a', { r: .2 });
      // glossy black blade along the sill that climbs to the scoop before the back wheel
      sides(poly([[Z(.3), .1], [Z(.71), .1], [Z(.705), .5], [Z(.69), .53], [Z(.655), .4], [Z(.6), .37], [Z(.47), .33], [Z(.42), .23], [Z(.3), .2]], .015), '#060709', { r: .14 }); sides(line([[Z(.42), .19], [Z(.68), .21]], .012), '#2a2e34', { r: .25 }); sides(poly([[Z(.655), .84], [Z(.71), .82], [Z(.722), .94], [Z(.69), .955]], .02), '#040404', bk);
      name('S', ['Speciale', Z(.332), .665, .055, '700', 1.3], CH, ch, DK); for (const v of ['R', 'L']) fork(v, Z(.765), .985, .075);
      for (const s of [1, -1]) { paint('B', poly([[s * .32, .725], [s * .88, .705], [s * .885, .77], [s * .4, .78]], .02), '#160304', { r: .12 }); paint('B', line([[s * .36, .75], [s * .7, .756], [s * .86, .74]], .02), RD, { r: .25, e: 1.1 }); } sides(poly([[Z(.95), .725], [Z(1.01), .715], [Z(1.01), .77], [Z(.95), .765]], .01), '#8a0a06', { r: .15, e: .4 });
      name('B', ['Mozzarati', 0, .745, .085, '600 italic', 1.1], CH, ch, DK); paint('B', poly([[-.46, .47], [.46, .47], [.4, .66], [-.4, .66]], .05), '#060708', bk); mesh('B', [[-.42, .49], [.42, .49], [.37, .64], [-.37, .64]], .04, .014, '#020203', '#2a2d32'); for (const s of [1, -1]) { paint('B', ell(s * .13, .56, .07), CH, ch); paint('B', ell(s * .13, .56, .055), '#020202', bk); }
      paint('B', poly([[-.95, .06], [.95, .06], [.88, .4], [.76, .5], [.62, .36], [-.62, .36], [-.76, .5], [-.88, .4]], .03), BK, bk); plate(.405); for (let i = -4; i <= 4; i++) paint('B', line([[i * .17, .08], [i * .17, .3]], .018), '#000', bk);
      paint('T', c => { for (let i = 0; i < 6; i++) { const x = Z(.735 + i * .018); c.fillRect(x, -.3 + i * .02, .024, .22); c.fillRect(x, .08 - i * 0, .024, .22 - i * .02); } }, '#020202', bk);
    },
    mclaren() {
      sides(spl([[Z(.33), C.ys(.33)], [Z(.345), .42], [Z(.4), .23], [Z(.58), .25], [Z(.655), .5], [Z(.69), .84]], .009), SEAM, bk); for (const s of [1, -1]) paint('T', spl([[Z(.27), .6 * s], [Z(.17), .46 * s], [Z(.06), .3 * s]], .009), SEAM, bk); paint('T', spl([[Z(.055), -.34], [Z(.04), 0], [Z(.055), .34]], .008), SEAM, bk);
      // nose: a wide dark mouth with a blade in it, and a tall slit in front of each wheel
      paint('F', poly([[-.5, .345], [.5, .345], [.7, .25], [.8, .08], [-.8, .08], [-.7, .25]], .04), '#050506', bk); mesh('F', [[-.46, .32], [.46, .32], [.6, .25], [-.6, .25]], .02, .014, '#020203', '#2b2e33'); paint('F', line([[-.66, .205], [-.4, .225], [.4, .225], [.66, .205]], .024), '#25282c', { r: .25 }); paint('F', poly([[-1, .02], [1, .02], [1, .1], [-1, .1]], .01), BK, bk);
      sides(poly([[Z(.096), .17], [Z(.13), .15], [Z(.134), .36], [Z(.12), .54], [Z(.108), .5], [Z(.112), .34]], .012), '#040405', bk);
      // sides: the channel that runs from the front wheel down to the sill, and the dark sill
      sides(poly([[Z(.335), .6], [Z(.4), .47], [Z(.52), .4], [Z(.64), .44], [Z(.7), .58], [Z(.62), .36], [Z(.5), .3], [Z(.39), .35]], .04), 'rgba(0,0,0,.3)', { r: .3, m: .3 }); sides(spl([[Z(.33), .62], [Z(.4), .485], [Z(.53), .41], [Z(.65), .455], [Z(.705), .6]], .008), 'rgba(255,255,255,.28)', { r: .25, m: .3 });
      sides(poly([[Z(.36), .1], [Z(.725), .1], [Z(.715), .27], [Z(.66), .25], [Z(.58), .185], [Z(.36), .16]], .01), '#060607', bk); name('S', ['702', Z(.315), .56, .055, '700 italic', 1], CH, ch, DK);
      // tail: mesh from side to side with a thin light around its edge, two pipes high in the middle
      paint('B', poly([[-.87, .8], [.87, .8], [.9, .66], [.8, .5], [-.8, .5], [-.9, .66]], .05), '#050506', bk); mesh('B', [[-.84, .77], [.84, .77], [.87, .66], [.78, .52], [-.78, .52], [-.87, .66]], .05, .016, '#020203', '#26292d');
      for (const s of [1, -1]) { paint('B', spl([[s * .36, .75], [s * .7, .752], [s * .875, .735], [s * .88, .65], [s * .8, .55]], .022), RD, { r: .25, e: 1.1 }); paint('B', ell(s * .17, .665, .095), '#0a0b0c', bk); }
      paint('B', text('McLouden', 0, .772, .04), CH, ch); plate(.44); paint('B', poly([[-.95, .06], [.95, .06], [.9, .32], [.76, .42], [.6, .35], [-.6, .35], [-.76, .42], [-.9, .32]], .03), BK, bk); for (let i = -4; i <= 4; i++) paint('B', line([[i * .17, .08], [i * .17, .28]], .018), '#000', bk);
      paint('T', c => { for (let i = 0; i < 4; i++) for (const s of [1, -1]) c.fillRect(Z(.79 + i * .02), s > 0 ? .3 : -.52, .03, .22); }, '#020202', bk);
    },
    lambo() {
      sides(line([[Z(.33), .72], [Z(.35), .3], [Z(.4), .22], [Z(.55), .26], [Z(.6), .8]], .009), SEAM, bk);
      // hood: two folds from the slots to the windscreen, the slots, a small shield
      for (const s of [1, -1]) { paint('T', line([[Z(.06), .3 * s], [Z(.235), .56 * s]], .012), 'rgba(0,0,0,.4)', { r: .3, m: .3 }); paint('T', line([[Z(.06), .284 * s], [Z(.235), .544 * s]], .012), 'rgba(255,255,255,.3)', { r: .3, m: .3 }); paint('T', poly([[Z(.062), .13 * s], [Z(.07), .42 * s], [Z(.08), .41 * s], [Z(.074), .14 * s]], .006), '#050505', bk); }
      paint('T', line([[Z(.045), -.5], [Z(.034), 0], [Z(.045), .5]], .008), SEAM, bk); paint('T', ell(Z(.056), 0, .046, .036), '#c9a030', { r: .3, m: 1 }); paint('T', ell(Z(.056), 0, .034, .025), '#0a0a0a', bk);
      // face: a wide black mouth, high at the corners, with painted blocks below it
      paint('F', poly([[-.97, .4], [-.62, .335], [0, .3], [.62, .335], [.97, .4], [1, .06], [-1, .06]], .01), '#050506', bk); mesh('F', [[-.86, .345], [-.6, .3], [0, .27], [.6, .3], [.86, .345], [.8, .25], [.3, .15], [-.3, .15], [-.8, .25]], .01, .017, '#020203', '#2a2d32');
      for (const s of [1, -1]) cut('F', poly([[s * .3, .27], [s * .36, .28], [s * .56, .195], [s * .93, .24], [s * .95, .12], [s * .48, .115]], .008)); paint('F', line([[-.98, .07], [.98, .07]], .05), '#0a0a0b', { r: .3 });
      // sides: the big opening behind the door, a black sill
      sides(poly([[Z(.578), .4], [Z(.594), .72], [Z(.655), .87], [Z(.685), .84], [Z(.688), .42], [Z(.64), .33]], .012), '#0a0b0c', { r: .25 }); sides(poly([[Z(.592), .43], [Z(.606), .7], [Z(.656), .835], [Z(.676), .81], [Z(.678), .44], [Z(.638), .365]], .01), '#010101', { r: .9 }); for (const y of [.5, .6, .7]) sides(line([[Z(.61), y - .01], [Z(.674), y + .03]], .008), '#24272b', { r: .4 });
      sides(poly([[Z(.33), .1], [Z(.72), .1], [Z(.71), .3], [Z(.68), .3], [Z(.63), .22], [Z(.33), .18]], .01), '#050505', bk); name('S', ['XL', Z(.92), .7, .13, '800 italic', 1], '#0a0a0a', bk, LT);
      for (const s of [1, -1]) paint('T', poly([[Z(.66), .66 * s], [Z(.735), .6 * s], [Z(.755), .74 * s], [Z(.69), .8 * s]], .01), '#040404', bk);
      // tail: black panel, three lights shaped like a Y on each side, two pipes high in the middle
      paint('B', poly([[-.93, .82], [-.4, .79], [.4, .79], [.93, .82], [.96, .6], [.7, .5], [-.7, .5], [-.96, .6]], .01), '#060607', bk); mesh('B', [[-.9, .8], [.9, .8], [.93, .61], [.68, .52], [-.68, .52], [-.93, .61]], .01, .02, '#020203', '#26292d');
      for (const s of [1, -1]) for (const x of [.42, .6, .78]) { paint('B', line([[s * (x - .045), .685], [s * (x + .02), .7]], .024), RD, { r: .25, e: 1.1 }); paint('B', line([[s * (x + .09), .77], [s * (x + .02), .7], [s * (x + .08), .635]], .024), RD, { r: .25, e: 1.1 }); }
      paint('B', poly([[-.27, .59], [.27, .59], [.24, .8], [-.24, .8]], .02), '#08090a', bk); name('B', ['Lambchoppini', 0, .865, .065, '600 italic', 1], '#0a0a0a', bk, LT); plate(.43);
      paint('B', poly([[-1, .06], [1, .06], [.95, .4], [.8, .47], [.6, .34], [-.6, .34], [-.8, .47], [-.95, .4]], .02), BK, bk); for (let i = -4; i <= 4; i++) paint('B', line([[i * .19, .08], [i * .19, .3]], .022), '#000', bk);
      paint('T', c => { for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(Z(.66 + i * .035), -.4); c.lineTo(Z(.69 + i * .035), 0); c.lineTo(Z(.66 + i * .035), .4); c.lineTo(Z(.675 + i * .035), .4); c.lineTo(Z(.705 + i * .035), 0); c.lineTo(Z(.675 + i * .035), -.4); c.fill(); } }, '#020202', bk);
    },
    bugatti() {
      // blue in front, dark behind the big C (its bright edge is a solid strip, see carTrim)
      const dark = '#0a0f1e', dk = { r: .3, m: .3 }, arc = CLINE.map(p => [Z(p[0]), p[1]]);
      sides(fillPts(arc.concat([[Z(.36), 0], [Z(1.05), 0], [Z(1.05), 1.5], [Z(.315), 1.5]])), dark, dk); paint('T', poly([[Z(.668), -1.2], [Z(1.05), -1.2], [Z(1.05), 1.2], [Z(.668), 1.2]], .005), dark, dk); paint('T', line([[Z(.05), 0], [Z(.245), 0]], .034), 'rgba(0,0,0,.35)', { r: .3, m: .3 }); paint('T', line([[Z(.05), 0], [Z(.245), 0]], .018), 'rgba(255,255,255,.3)', { r: .25, m: .3 }); paint('T', fillPts(pane(g[2], g[3], .7)), GL, gl); paint('B', c => c.fillRect(-1.2, 0, 2.4, 1.3), dark, dk);
      sides(poly([[Z(.24), .87], [Z(.335), .865], [Z(.335), 1.03], [Z(.24), 1.0]], .005), dark, dk); sides(fillPts(up.concat(dn)), GL, gl); sides(poly([[Z(.63), .86], [Z(.68), .84], [Z(.686), .65], [Z(.672), .45], [Z(.635), .3], [Z(.585), .22], [Z(.612), .42], [Z(.625), .64]], .02), '#030304', { r: .7 });
      sides(line([[Z(.355), C.ys(.355)], [Z(.35), .6], [Z(.375), .3], [Z(.4), .2]], .009), SEAM, bk); hood([[.25, .6], [.14, .52], [.06, .34], [.03, .2]]);
      // the horseshoe, two dark lamps, two corner openings, a bright line along the lip
      const shoe = SHOE.map(p => [p[0], p[1] + .38]); mesh('F', shoe.concat(mir(shoe).reverse()), .02, .013, '#020203', '#3a3e44'); paint('F', ell(0, .515, .062, .03), '#e8e8ea', { r: .3 }); paint('F', ell(0, .515, .056, .025), '#b00c1c', { r: .25 }); paint('F', text('BUGATONI', 0, .513, .02, '700'), '#fff', bk);
      both('F', [[.3, .19], [.86, .19], [.82, .33], [.7, .375], [.33, .345]], .02, '#050506', bk); for (const s of [1, -1]) mesh('F', [[s * .34, .205], [s * .82, .205], [s * .78, .32], [s * .69, .35], [s * .36, .325]], .02, .016, '#020203', '#2a2d32');
      paint('F', poly([[-1, .02], [1, .02], [1, .13], [-1, .13]], .01), BK, bk); for (const s of [1, -1]) paint('F', line([[s * .2, .145], [s * .93, .15]], .014), CH, ch);
      // tail: one line of light from side to side over a dark cave
      paint('B', poly([[-.9, .7], [.9, .7], [.86, .46], [-.86, .46]], .05), '#040405', bk); mesh('B', [[-.86, .69], [.86, .69], [.82, .48], [-.82, .48]], .04, .016, '#020203', '#23262a'); paint('B', line([[-.9, .74], [0, .757], [.9, .74]], .024), RD, { r: .25, e: 1.2 }); paint('B', text('BUGATONI', 0, .806, .045, '700', 1.3), CH, ch); plate(.56);
      paint('B', poly([[-.9, .06], [.9, .06], [.84, .4], [-.84, .4]], .04), BK, bk); paint('B', poly([[-.34, .2], [.34, .2], [.29, .385], [-.29, .385]], .04), CH, ch); paint('B', poly([[-.32, .215], [.32, .215], [.275, .37], [-.275, .37]], .03), '#020202', bk);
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
    Object.assign(s.uniforms, M.atlas.uv, u, { tA: { value: M.atlas.map }, tM: { value: M.atlas.mat }, uW: { value: new THREE.Vector4(S.L * (.5 - S.zf), S.L * (.5 - S.zr), S.r, S.arch) }, uE: { value: new THREE.Vector4(S.L / 2, S.block || 0, S.num || 0, S.numZ ?? -.05) }, tN: { value: noiseTex() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float part; varying vec3 vO,vON; varying float vPart;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vON=normal;vPart=part;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vO,vON; varying float vPart; uniform sampler2D tA,tM,tN,uNum; uniform vec4 uR,uL,uT,uF,uB,uW; uniform vec4 uE; uniform vec4 uMud; uniform float uBrake,uHead,uDmg,uHasNum; vec4 gM; float gS;`)
      .replace('#include <color_fragment>', `
      vec2 wf=vec2(vO.z-uW.x,vO.y-uW.z), wr=vec2(vO.z-uW.y,vO.y-uW.z);
      if(vPart<1.5&&abs(vO.x)>.42&&min(length(wf),length(wr))<uW.w+(vPart>.5||uE.y>.5?.02:0.)) discard; // a little wider for the cabin and behind bolt-on flares, or paint shows in front of the lining
      vec3 an=normalize(vON); vec4 k; vec2 q,qx,qy; vec3 dx=dFdx(vO),dy=dFdy(vO); bool sd=false;
      bool endy=(vPart<.5&&abs(an.z)>.52&&abs(vO.z)>uE.x-1.0)||(vPart>.5&&uE.y>.5&&abs(an.z)>.5);
      if(endy){ k=vO.z>0.?uF:uB; if(vPart>.5&&uE.y>.5) k=an.z<0.?uF:uB; q=vO.xy;qx=dx.xy;qy=dy.xy; }
      else if(abs(an.x)>(vPart>.5?.5:.62)){ k=vO.x>0.?uR:uL; q=vO.zy;qx=dx.zy;qy=dy.zy; sd=true; }
      else { k=uT; q=vO.zx;qx=dx.zx;qy=dy.zx; }
      vec2 uvA=q*k.xy+k.zw; vec4 tx=textureGrad(tA,uvA,qx*k.xy,qy*k.xy); gM=textureGrad(tM,uvA,qx*k.xy,qy*k.xy); if(gl_FrontFacing){ tx=vec4(.004,.004,.004,1.); gM=vec4(.95,0.,0.,1.); }
      if(vPart>1.5){ tx=vec4(0.); gM=vec4(.32,.35,0.,1.); }
      diffuseColor.rgb=diffuseColor.rgb*(1.-tx.a)+tx.rgb; gS=1.-tx.a;
      if(uHasNum>.5&&vPart<.5&&sd){ vec2 nq=(q-vec2(uE.w,uE.z))/.5+.5; if(vO.x<0.) nq.x=1.-nq.x; nq.x=1.-nq.x; if(all(greaterThan(nq,vec2(0.)))&&all(lessThan(nq,vec2(1.)))){ vec4 n=textureGrad(uNum,nq,qx*2.,qy*2.); diffuseColor.rgb=mix(diffuseColor.rgb,n.rgb,n.a);} }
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
  if (S.block) for (let i = 0; i < 34; i++) for (const s of [-1, 1]) { const a = (i + (s > 0 ? .5 : 0)) / 34 * TAU; g.box(.052, w * .4, .022, { m: new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0, s * w * .33, r)).multiply(new THREE.Matrix4().makeRotationZ(s * .3)), color: 0x0a0a0a, rough: .9 }); }
  g.add(new THREE.LatheGeometry([V(rr * .93, -h * .9), V(rr * .9, 0), V(rr * .93, h * .78), V(rr * .985, h * .95), V(rr * 1.01, h * .93), V(rr * 1.0, h * .84)], 64), { color: R.c, rough: .28, metal: .85 });
  g.cyl(rr * .92, rr * .92, .02, 24, { at: [0, -h * .2, 0], color: 0x050505, rough: .9 });
  g.cyl(rr * .74, rr * .74, .03, 40, { at: [0, h * .12, 0], color: R.cal === 0 ? 0x33363a : 0x85888c, rough: .32, metal: .9 }); g.cyl(rr * .36, rr * .36, .05, 24, { at: [0, h * .14, 0], color: 0x1a1b1d, rough: .5, metal: .5 });
  if (R.cal !== 0) { const c = new THREE.Shape(); c.absarc(0, 0, rr * .82, -.5, .5, false); c.absarc(0, 0, rr * .5, .42, -.42, true); g.add(new THREE.ExtrudeGeometry(c, { depth: .06, bevelEnabled: true, bevelSize: .008, bevelThickness: .01, bevelSegments: 2, curveSegments: 14 }), { m: new THREE.Matrix4().makeTranslation(0, h * .1, 0).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2)), color: 0x8a100b, rough: .4 }); }
  const n = R.n, sp = (a, l0, l1, w0, w1, off, k = {}) => { // tapered spoke from hub to rim
    const s = new THREE.Shape([V(-w0, l0), V(w0, l0), V(w1 + off, l1), V(-w1 + off, l1)]), e = new THREE.ExtrudeGeometry(s, { depth: .022, bevelEnabled: true, bevelSize: .006, bevelThickness: .008, bevelSegments: 1, steps: 1 });
    const m = new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2)).multiply(new THREE.Matrix4().makeTranslation(0, 0, h * (k.up || .56))); g.add(e, { m, color: k.c ?? R.c, rough: .3, metal: k.c === undefined ? .85 : k.metal ?? .85 });
  };
  const strip = (P, w, o) => { for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y), nx = -y / l * w / 2, ny = x / l * w / 2, s = new THREE.Shape([V(a[0] + nx, a[1] + ny), V(a[0] - nx, a[1] - ny), V(b[0] - nx, b[1] - ny), V(b[0] + nx, b[1] + ny)]); g.add(new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: false }), { m: new THREE.Matrix4().makeRotationX(-Math.PI / 2).multiply(new THREE.Matrix4().makeTranslation(0, 0, h * .7)), ...o }); } }, pol = (a, q) => [Math.sin(a) * q * rr, Math.cos(a) * q * rr]; // flat bars laid on the face of the wheel
  if (R.style === 'lock') { g.add(new THREE.TorusGeometry(rr * .93, .022, 8, 48), { rot: [Math.PI / 2, 0, 0], at: [0, h * .82, 0], color: R.c, rough: .45, metal: .6 }); for (let i = 0; i < 18; i++) { const q = pol(i / 18 * TAU, .93); g.cyl(.008, .008, .02, 6, { at: [q[0], h * .82 + .022, q[1]], color: 0x8d9298, rough: .3, metal: 1 }); } }
  for (let i = 0; i < n; i++) { const a = i / n * TAU, st = TAU / n; if (R.style === 'duo') { sp(a, .03, rr * .95, .014, .03, .012); sp(a + st * .5, .03, rr * .95, .007, .011, -.012); }
    else if (R.style === 'star') { sp(a, .03, rr * .66, .032, .036, 0); for (const s of [1, -1]) strip([pol(a, .56), pol(a + s * st * .24, .9)], .045, { color: R.c, rough: .4, metal: .6 }); strip([pol(a - st * .5, .9), pol(a - st * .24, .92), pol(a, .64), pol(a + st * .24, .92), pol(a + st * .5, .9)].map(q => q), .02, { color: R.edge, rough: .25, metal: .9, m: new THREE.Matrix4().makeRotationX(-Math.PI / 2).multiply(new THREE.Matrix4().makeTranslation(0, 0, h * .7 + .003)) }); }
    else if (R.style === 'lock') { sp(a, .03, rr * .62, .03, .02, 0); for (const s of [1, -1]) strip([pol(a, .56), pol(a + s * st * .27, .92)], .024, { color: R.c, rough: .45, metal: .6 }); strip([pol(a + st * .27, .9), pol(a + st * .5, .62), pol(a + st * .73, .9)], .012, { color: R.c, rough: .45, metal: .6 }); }
    else if (R.style === 'y') { const wd = n > 6 ? .6 : 1; sp(a, .03, rr * .95, .026 * wd, .014 * wd, rr * .3 * wd); sp(a, .03, rr * .95, .026 * wd, .014 * wd, -rr * .3 * wd); } else sp(a, .03, rr * .95, .03, .038, 0); }
  g.cyl(.045, .06, .05, 16, { at: [0, h * .68, 0], color: R.c2, rough: .3, metal: .5 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.cyl(.009, .009, .03, 6, { at: [Math.cos(a) * .075, h * .7, Math.sin(a) * .075], color: 0xc8ccd0, rough: .25, metal: 1 }); }
  const b = g.build(); b.rotateZ(-Math.PI / 2); return b; // axle along +x, face outward
}

// ---- bolt-on parts ----
function carTrim(id, S, C, skin, own) { // own: solid parts in the colour of the car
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
      const jp = id === 'jeep', fr = t === S.zf, sh = new THREE.Shape(), o = S.arch + .1, q = S.arch - .01;
      if (jp) { (fr ? [[.7, .16], [.7, .46], [.67, .54], [.58, .59], [-.26, .6], [-.38, .57], [-.58, .36], [-.68, .06], [-.56, .06], [-.46, .27], [-.25, .49], [.27, .49], [.45, .28], [.52, .16]] : [[.68, .06], [.58, .36], [.4, .55], [.28, .6], [-.28, .6], [-.4, .56], [-.57, .38], [-.67, .06], [-.55, .06], [-.46, .28], [-.26, .49], [.26, .49], [.45, .27], [.55, .06]]).forEach((p, k) => k ? sh.lineTo(-p[0], p[1]) : sh.moveTo(-p[0], p[1])); sh.closePath(); }
      else { sh.absarc(0, 0, o, -.12, Math.PI + .12, false); sh.absarc(0, 0, q, Math.PI + .1, -.1, true); }
      const d = jp ? fr ? .31 : .16 : .09, x = jp ? fr ? .62 : .77 : C.w(t) - .05;
      g.add(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelSize: .015, bevelThickness: .02, bevelSegments: 2, curveSegments: 20 }), { m: new THREE.Matrix4().makeTranslation(s > 0 ? x : -x - d, S.r, Z(t)).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)), color: jp ? 0x1d1f22 : 0x1f2226, rough: .6 });
    }

  }
  const mt = S.win[0] + .035, my = C.ys(mt) + .1, mx = S.block ? S.gw + .13 : C.w(mt) * .96 + .015; // mirrors
  const shell = (w, h, d) => { const q = new THREE.SphereGeometry(1, 28, 18), p = q.attributes.position, f = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e * (S.block ? .5 : 1)); for (let i = 0; i < p.count; i++) { const x = f(p.getX(i), .62), y = f(p.getY(i), .62), z = p.getZ(i), k = 1 - .2 * Math.max(0, z); p.setXYZ(i, x * w * k, y * h * k * (1 - .14 * x), z > 0 ? z * d : f(z, .3) * d * .35); } q.computeVertexNormals(); return q; }; // rounded housing, flat at the back
  for (const s of [1, -1]) { const w = S.block ? .125 : .105, h = S.block ? .115 : .058, d = S.block ? .09 : .13, z = Z(mt); (S.mir ? own : g).add(shell(w, h, d), { m: new THREE.Matrix4().makeTranslation(s * mx, my, z).multiply(new THREE.Matrix4().makeRotationY(s * .12)).multiply(new THREE.Matrix4().makeScale(s, 1, 1)), ...(S.block ? BK : CF) }); g.add(new THREE.CylinderGeometry(.012, .026, .26, 12), { at: [s * (mx - .15), my - .078, z + (S.block ? .02 : -.01)], rot: [0, 0, s * -1.02], scale: [1, 1, S.block ? 1 : 2], ...BK }); g.rbox(w * 1.72, h * 1.62, .006, .003, { at: [s * mx, my, z - d * .35], color: 0xaab4c0, rough: .05, metal: 1 }); }
  const wing = (y, z, span, ch, ends = 1) => { const s = new THREE.Shape(); s.moveTo(-ch / 2, 0); s.quadraticCurveTo(0, -.035, ch / 2, -.012); s.quadraticCurveTo(0, .012, -ch / 2, .02); g.add(new THREE.ExtrudeGeometry(s, { depth: span, bevelEnabled: false, curveSegments: 8 }), { m: new THREE.Matrix4().makeTranslation(-span / 2, y, z).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)).multiply(new THREE.Matrix4().makeRotationZ(-.08)), ...CF }); if (ends) for (const q of [1, -1]) g.box(.014, .15, ch * 1.12, { at: [q * span / 2, y - .02, z], ...CF }); };
  const split = (w, z, y = .1) => plan(0, .1, .93, y, .014, { color: 0x08090a, rough: .75 });
  if (id === 'porsche') { const zw = Z(.965); wing(1.33, zw, 1.76, .36, 0); wing(1.405, zw - .17, 1.74, .15, 0); for (const s of [1, -1]) { const e = new THREE.Shape(); [[.2, 1.36], [-.27, 1.45], [-.29, 1.2], [-.1, 1.14], [.16, 1.22]].forEach((p, i) => i ? e.lineTo(-p[0], p[1]) : e.moveTo(-p[0], p[1])); g.add(new THREE.ExtrudeGeometry(e, { depth: .014, bevelEnabled: false }), { m: new THREE.Matrix4().makeTranslation(s * .88 - .007, 0, zw).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)), ...CF });
      const n = new THREE.Shape(); n.moveTo(-.4, .9); n.quadraticCurveTo(-.36, 1.36, -.12, 1.425); n.lineTo(.1, 1.4); n.lineTo(.1, 1.345); n.lineTo(-.08, 1.36); n.quadraticCurveTo(-.24, 1.3, -.22, .9); g.add(new THREE.ExtrudeGeometry(n, { depth: .026, bevelEnabled: false, curveSegments: 12 }), { m: new THREE.Matrix4().makeTranslation(s * .4 - .013, 0, zw).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)), ...CF }); } split(1.7, H - .2); }
  if (id === 'lambo') { // wing: flat in the middle, bent down at the ends, on two leaning arms
    const zw = Z(.955), W = [[.9, -.13, -.05], [.8, -.05, -.02], [.62, 0, 0], [0, .012, 0], [-.62, 0, 0], [-.8, -.05, -.02], [-.9, -.13, -.05]].map(p => [p[0], 1.13 + p[1], zw + p[2]]), c = .15, th = .022;
    for (let i = 0; i < 6; i++) { const [a, b] = [W[i], W[i + 1]], q = (p, z, y) => [p[0], p[1] + y, p[2] + z]; g.quad(q(a, c, -.02), q(a, -c, .02), q(b, -c, .02), q(b, c, -.02), CF); g.quad(q(b, c, -.02), q(b, -c, .02 - th), q(a, -c, .02 - th), q(a, c, -.02), CF); g.quad(q(a, -c, .02), q(a, -c, .02 - th), q(b, -c, .02 - th), q(b, -c, .02), CF); }
    for (const s of [1, -1]) { g.box(.014, .1, .32, { at: [s * .9, .985, zw - .05], rot: [.1, 0, 0], ...CF }); const n = new THREE.Shape(); [[-.3, .87], [-.02, 1.125], [.12, 1.13], [.02, .87]].forEach((p, i) => i ? n.lineTo(...p) : n.moveTo(...p)); g.add(new THREE.ExtrudeGeometry(n, { depth: .024, bevelEnabled: false }), { m: new THREE.Matrix4().makeTranslation(s * .3 - .012, 0, zw).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)), ...CF }); }
    split(1.85, H - .24, .085); for (const s of [1, -1]) g.box(.02, .1, .3, { at: [s * .93, .15, H - .5], rot: [0, s * .3, 0], ...CF }); }
  // a spoiler lying on the edge of the tail: x1 half its width, ch how deep, u0 how high
  const deck = (x1, ch, u0, to, o) => { const P = []; for (let i = -12; i <= 12; i++) { const x = i / 12 * x1, z = -H + S.end[1] * (1 - Math.pow(1 - Math.pow(Math.abs(x) / C.w(1), S.n), 1 / S.n)) + .07, y = skinAt(1, x, z); if (y > .6) P.push([x, y, z, skinAt(1, x, z + ch), u0 * (1 - Math.abs(i / 12) ** 8)]); } P.reverse(); for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]]; to.quad([a[0], a[3] - .004, a[2] + ch], [a[0], a[1] + a[4], a[2]], [b[0], b[1] + b[4], b[2]], [b[0], b[3] - .004, b[2] + ch], o); to.quad([a[0], a[1] + a[4], a[2]], [a[0], a[1] - .02, a[2] + .012], [b[0], b[1] - .02, b[2] + .012], [b[0], b[1] + b[4], b[2]], o); } };
  if (id === 'mclaren') { deck(.74, .24, .05, own, CF); split(1.6, H - .3); }
  if (id === 'bugatti') { deck(.76, .26, .045, g, CF); split(1.7, H - .3); }
  if (id === 'maserati') split(1.6, H - .32);
  if (id === 'maxima' || id === 'maserati') { const P = []; for (let i = -8; i <= 8; i++) { const x = i * .08, z = -H + S.end[1] * (1 - Math.pow(1 - Math.pow(Math.abs(x) / C.w(1), S.n), 1 / S.n)) + .07; if (skinAt(1, x, z) > .8) P.push([x, skinAt(1, x, z), z, skinAt(1, x, z + .12)]); } P.reverse(); for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]], u = .022; g.quad([a[0], a[3] - .004, a[2] + .12], [a[0], a[1] + u, a[2]], [b[0], b[1] + u, b[2]], [b[0], b[3] - .004, b[2] + .12], CF); g.quad([a[0], a[1] + u, a[2]], [a[0], a[1] - .02, a[2] + .006], [b[0], b[1] - .02, b[2] + .006], [b[0], b[1] + u, b[2]], CF); } /* a lip on the edge of the boot */ }
  // things that lie on the skin of the car, on both sides: seen from direction d, around point o, u to the car's left and v up
  const lay = (o, d, nu, nv, f, k) => {
    const D = new THREE.Vector3(...d).normalize(), U = new THREE.Vector3(0, 1, 0).cross(D).normalize(), W = D.clone().cross(U), O = new THREE.Vector3(...o), P = skin.attributes.position, I = skin.index.array, q = new THREE.Vector3(), Q = lay.q[d] = lay.q[d] || (() => { const a = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { q.fromBufferAttribute(P, i); a[i * 3] = q.dot(U); a[i * 3 + 1] = q.dot(W); a[i * 3 + 2] = q.dot(D); } return a; })();
    const ou = O.dot(U), ov = O.dot(W), pts = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const e = f(i / nu, j / nv); pts.push([e[0] + ou, e[1] + ov, e[2]]); }
    const lo = [0, 1].map(m => Math.min(...pts.map(p => p[m]))), hi = [0, 1].map(m => Math.max(...pts.map(p => p[m]))), T = [];
    for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3; if (Math.min(Q[a], Q[b], Q[c]) > hi[0] || Math.max(Q[a], Q[b], Q[c]) < lo[0] || Math.min(Q[a + 1], Q[b + 1], Q[c + 1]) > hi[1] || Math.max(Q[a + 1], Q[b + 1], Q[c + 1]) < lo[1]) continue; T.push(a, b, c); }
    let last = O.dot(D); const X = pts.map(p => { let h = -1e9; for (let i = 0; i < T.length; i += 3) { const a = T[i], b = T[i + 1], c = T[i + 2], x0 = Q[a] - p[0], y0 = Q[a + 1] - p[1], x1 = Q[b] - p[0], y1 = Q[b + 1] - p[1], x2 = Q[c] - p[0], y2 = Q[c + 1] - p[1], w0 = x1 * y2 - x2 * y1, w1 = x2 * y0 - x0 * y2, w2 = x0 * y1 - x1 * y0, w = w0 + w1 + w2; if (!w || w0 * w < 0 || w1 * w < 0 || w2 * w < 0) continue; h = Math.max(h, (w0 * Q[a + 2] + w1 * Q[b + 2] + w2 * Q[c + 2]) / w); } if (h > -1e8) last = h; return U.clone().multiplyScalar(p[0]).addScaledVector(W, p[1]).addScaledVector(D, last + p[2]); });
    for (const s of [1, -1]) { const e = new THREE.BufferGeometry(), J = []; e.setAttribute('position', new THREE.Float32BufferAttribute(X.flatMap(p => [p.x * s, p.y, p.z]), 3)); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; J.push(a, b, a + 1, b, b + 1, a + 1); } e.setIndex(J); e.computeVertexNormals(); { const N = e.attributes.normal; let u = 0; for (let i = 0; i < N.count; i++) u += N.getX(i) * D.x * s + N.getY(i) * D.y + N.getZ(i) * D.z; if (u < 0) { for (let i = 0; i < J.length; i += 3) [J[i], J[i + 1]] = [J[i + 1], J[i]]; e.setIndex(J); e.computeVertexNormals(); } } (k.own ? own : g).add(e, k); }
  }; lay.q = {};
  const round = (pts, n = 48) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], 0)), true, 'catmullrom', .35), a = c.getPoints(n); return t => { const p = a[Math.round(t * n) % n]; return [p.x, p.y]; }; };
  const patch = (o, d, out, r0, r1, lift, dome, k) => lay(o, d, 6, 48, (r, a) => { const e = out(1 - a), q = lerp(r0, r1, r); return [e[0] * q, e[1] * q, lift + dome * (1 - q * q)]; }, k); // from r0 to r1 of an outline, domed like glass
  const bar = (o, d, P, w, lift, k) => { const c = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(p[0], p[1], 0))); lay(o, d, 24, 2, (t, j) => { const p = c.getPoint(t), v = c.getTangent(t); return [p.x + v.y * w * (j - .5), p.y - v.x * w * (j - .5), lift]; }, k); }; // a strip along a line
  const LED = { color: 0xf4f8ff, rough: .3, glow: 2.2 }, LENS = { color: 0x5b6570, rough: .06, metal: .75 }, DARK = { color: 0x08090b, rough: .12 };
  const oval = (a, b, x = 0, y = 0) => t => [x + a * Math.cos(t * TAU), y + b * Math.sin(t * TAU)];
  if (id === 'porsche') { const o = [.655, .74, 1.95], d = [.3, .5, .81]; // round lamps with four points of light
    patch(o, d, oval(.135, .165), .9, 1, .003, 0, DARK); patch(o, d, oval(.135, .165), 0, .92, .004, .03, LENS); patch(o, d, oval(.135, .165), .78, .84, .006, .03, { ...LED, glow: 1 }); for (const [x, y] of [[.045, .055], [-.045, .055], [.045, -.055], [-.045, -.055]]) { lay(o, d, 3, 16, (r, a) => [x + .034 * r * Math.cos(-a * TAU), y + .038 * r * Math.sin(-a * TAU), .032], DARK); lay(o, d, 3, 16, (r, a) => [x + .022 * r * Math.cos(-a * TAU), y + .025 * r * Math.sin(-a * TAU), .035], LED); } }
  if (id === 'maserati') { const o = [.72, .72, 1.75], d = [.22, .72, .66], out = round([[-.17, -.2], [0, -.215], [.13, -.19], [.15, -.04], [.125, .16], [.09, .29], [.03, .2], [-.08, 0]]); // long lamps, pointed at the back
    patch(o, d, out, 0, 1, .003, 0, DARK); patch(o, d, out, 0, .82, .004, .012, { ...LENS, color: 0x2a3038 }); bar(o, d, [[.105, -.165], [0, -.185], [-.125, -.17], [-.06, -.01], [.04, .17]], .02, .012, LED); lay(o, d, 3, 16, (r, a) => [.045 + .045 * r * Math.cos(-a * TAU), -.03 + .055 * r * Math.sin(-a * TAU), .02], { color: 0xaab6c2, rough: .05, metal: .8 }); for (const y of [-.12, -.09]) bar(o, d, [[-.07, y], [.02, y - .004], [.1, y]], .008, .018, { color: 0x9aa4ae, rough: .2, metal: .8 }); }
  const angled = pts => { const n = pts.length, d = pts.map((p, i) => Math.hypot(pts[(i + 1) % n][0] - p[0], pts[(i + 1) % n][1] - p[1])), all = d.reduce((a, b) => a + b); return t => { let q = (((t % 1) + 1) % 1) * all, i = 0; while (i < n - 1 && q > d[i]) q -= d[i++]; const a = pts[i], b = pts[(i + 1) % n], k = Math.min(1, q / d[i]); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; }; }; // an outline with corners
  if (id === 'mclaren') { const o = [.66, .6, 1.93], d = [.32, .55, .77], out = round([[-.3, -.13], [-.12, .0], [.06, .115], [.18, .17], [.235, .09], [.19, -.03], [.06, -.1], [-.14, -.14]]); // deep dark hollows with the lamp in them
    patch(o, d, out, 0, 1, .003, 0, DARK); lay(o, d, 4, 24, (r, a) => { const q = r, x = .075 * q * Math.cos(-a * TAU), y = .024 * q * Math.sin(-a * TAU); return [.1 + x * .9 - y * .45, .06 + y + x * .55, .008 + .006 * (1 - q * q)]; }, { ...LENS, color: 0x3a424b }); bar(o, d, [[-.24, -.115], [-.1, -.105], [.06, -.065], [.17, -.005], [.2, .07]], .018, .014, LED); }
  if (id === 'lambo') { const o = [.74, .64, 1.9], d = [.25, .7, .67], out = angled([[-.17, -.17], [.1, -.15], [.17, -.03], [.1, .27], [.03, .17], [-.12, -.03]]); // lamps with corners, a Y of light in each
    patch(o, d, out, 0, 1, .003, 0, DARK); patch(o, d, out, 0, .86, .005, .008, { ...LENS, color: 0x3a424b }); bar(o, d, [[-.1, -.12], [.03, -.02], [.075, .16]], .02, .017, LED); bar(o, d, [[.03, -.02], [.075, -.06], [.12, -.09]], .02, .017, LED); }
  if (id === 'bugatti') { const o = [.62, .6, 1.95], d = [.3, .35, .89], CR = { color: 0xd4d8dc, rough: .14, metal: 1 }; // four square lamps in a dark frame
    patch(o, d, angled([[-.21, -.06], [.2, -.03], [.27, .06], [.24, .1], [-.2, .045]]), 0, 1, .003, 0, DARK); for (let i = 0; i < 4; i++) lay(o, d, 1, 1, (a, b) => [-.175 + i * .1 + a * .072, -.035 + i * .017 + a * .012 + b * .06, .012], LED);
    bar([0, .38, 2.2], [0, .1, 1], SHOE, .026, .014, CR); { const c = new THREE.CatmullRomCurve3(CLINE.map(p => new THREE.Vector3(-Z(p[0]), p[1], 0))); lay([0, 0, 0], [1, 0, 0], 72, 2, (t, j) => { const p = c.getPoint(t), v = c.getTangent(t); return [p.x + v.y * .03 * (j - .5), p.y - v.x * .03 * (j - .5), .008]; }, CR); } }
  // exhaust tips [x, y, radius] and diffuser fins
  const EX = { maxima: [[.56, .36, .05]], porsche: [[.075, .3, .062]], maserati: [[.13, .56, .066]], mclaren: [[.17, .665, .078]], lambo: [[.12, .7, .076]], bugatti: [[.075, .292, .055], [.2, .292, .055]] }[id] || [], ze = -H + S.tuck[1] * .5;
  for (const [x, y, r] of EX) for (const s of [1, -1]) { const zt = ze + .02 + S.end[1] * .06 * (x / .5) + (id === 'maxima' ? .11 : 0); g.add(new THREE.CylinderGeometry(r, r * .95, .2, 20, 1, true), { at: [s * x, y, zt], rot: [Math.PI / 2, 0, 0], color: 0xb9bdc2, rough: .18, metal: 1 }); g.add(new THREE.TorusGeometry(r, .009, 8, 24), { at: [s * x, y, zt - .1], color: 0xd6dade, rough: .12, metal: 1 }); g.add(new THREE.CircleGeometry(r * .93, 20), { at: [s * x, y, zt - .03], rot: [0, Math.PI, 0], color: 0x020202, rough: 1 }); }
  if (!S.block && id !== 'maxima') for (let i = -3; i <= 3; i++) g.box(.014, .1, .3, { at: [i * .2, .25, -H + .3], rot: [.2, 0, 0], ...CF });
  if (id === 'jeep') {
    const FB = { color: 0x1d1f22, rough: .6 };
    g.rbox(1.16, .2, .24, .05, { at: [0, .62, H + .11], ...FB }); g.rbox(1.0, .16, .2, .05, { at: [0, .47, H + .02], ...BK }); g.rbox(1.66, .19, .2, .05, { at: [0, .62, -H - .06], ...FB });
    for (const s of [1, -1]) { const q = { rot: [0, s * .3, 0], ...FB }; g.rbox(.44, .2, .24, .05, { at: [s * .74, .62, H + .055], ...q }); g.rbox(.24, .1, .02, .01, { at: [s * .7, .625, H + .185], rot: [0, s * .3, 0], color: 0x060607, rough: .5 }); g.cyl(.036, .036, .03, 18, { at: [s * .69, .625, H + .196], rot: [Math.PI / 2, 0, -s * .3], color: 0xf2f6ff, rough: .1, glow: .7 });
      const zf = Z(S.zf) + .715; g.rbox(.2, .055, .04, .012, { at: [s * .76, .79, zf], color: 0xe6ebf0, rough: .1, glow: .35 }); g.rbox(.07, .055, .09, .012, { at: [s * .915, .79, zf - .025], color: 0xff7a10, rough: .2, glow: .4 });
      g.box(.1, .07, 1.5, { at: [s * .84, .5, Z(.5)], ...FB }); g.cyl(.022, .022, .09, 12, { at: [s * .38, .7, H + .19], rot: [1.57, 0, 0], color: 0xb01010, rough: .4 });
      g.rbox(.03, .1, .05, .01, { at: [s * (skinAt(0, 1.1, Z(.07)) + .012), 1.12, Z(.07)], ...BK }); for (const t of [.4, .59]) for (const y of [.78, 1.06]) g.rbox(.025, .055, .1, .008, { at: [s * (skinAt(0, y, Z(t)) + .008), y, Z(t) + .06], ...BK }); // hood catches and door hinges
      g.rbox(.03, .13, .14, .02, { at: [s * (skinAt(0, 1.1, Z(.352)) + .01), 1.12, Z(.352)], ...BK }); }
    g.cyl(S.r * .9, S.r * .9, .03, 24, { at: [.05, 1.05, -H - .17], rot: [Math.PI / 2, 0, 0], color: 0x0a0b0c, rough: .8 });
    const sp = wheelGeometry(S); sp.rotateY(Math.PI / 2); const P = sp.attributes, b = g.p.length / 3; for (let i = 0; i < P.position.count; i++) { g.p.push(P.position.getX(i) + .05, P.position.getY(i) + 1.05, P.position.getZ(i) - H - .19); g.n.push(P.normal.getX(i), P.normal.getY(i), P.normal.getZ(i)); g.c.push(P.color.getX(i), P.color.getY(i), P.color.getZ(i)); g.r.push(P.rm.getX(i), P.rm.getY(i), P.rm.getZ(i)); } for (const i of sp.index.array) g.i.push(b + i);
    g.box(.2, .1, .02, { at: [-.6, .62, -H - .17], color: 0xe9ebe6, rough: .4 });
  }
  if (id === 'ram') {
    const FB = { color: 0x1f2226, rough: .55 };
    g.box(1.6, .02, L * .3, { at: [0, 1.352, Z(.833)], color: 0x0a0b0c, rough: .85 }); for (const s of [1, -1]) { g.rbox(.09, .04, L * .315, .015, { at: [s * .81, 1.35, Z(.829)], ...BK }); g.box(.16, .07, 2.2, { at: [s * .97, .53, Z(.47)], ...BK }); g.cyl(.06, .06, .22, 16, { at: [s * .62, .54, -H - .02], rot: [1.57, 0, 0], color: 0x222222, rough: .3, metal: .8 });
      g.rbox(.42, .27, .2, .05, { at: [s * .775, .62, H - .05], rot: [0, s * .3, 0], ...FB }); g.rbox(.22, .085, .02, .01, { at: [s * .73, .655, H + .068], rot: [0, s * .3, 0], color: 0x050506, rough: .5 }); g.rbox(.13, .035, .02, .01, { at: [s * .73, .658, H + .075], rot: [0, s * .3, 0], color: 0xe8eef4, rough: .15, glow: .7 }); g.rbox(.15, .06, .02, .02, { at: [s * .46, .5, H + .085], color: 0x030303, rough: .8 }); }
    g.rbox(1.34, .11, .2, .04, { at: [0, .715, H], ...FB }); g.rbox(1.0, .1, .1, .02, { at: [0, .62, H + .02], color: 0x050506, rough: .8 }); g.rbox(1.34, .17, .2, .05, { at: [0, .5, H - .01], ...FB }); // bumper: beam, dark slot, skid plate
    g.rbox(1.78, .2, .16, .05, { at: [0, .66, -H - .05], color: 0x141517, rough: .5 }); g.box(.34, .11, .01, { at: [0, .68, -H - .135], color: 0xe9ebe6, rough: .4 });
    { const zs = [Z(.085), Z(.115), Z(.19), Z(.26)], hs = [.05, .058, .032, -.004], ws = [.25, .27, .22, .12], P = zs.map((z, i) => [ws[i], skinAt(1, 0, z) + hs[i], z, skinAt(1, ws[i] + .05, z) - .01]); // scoop: a low hump, open at the front
      for (let i = 0; i < 3; i++) { const [a, b] = [P[i], P[i + 1]]; g.quad([-a[0], a[1], a[2]], [a[0], a[1], a[2]], [b[0], b[1], b[2]], [-b[0], b[1], b[2]], BK); g.quad([a[0], a[1], a[2]], [a[0] + .05, a[3], a[2]], [b[0] + .05, b[3], b[2]], [b[0], b[1], b[2]], BK); g.quad([-a[0], a[1], a[2]], [-b[0], b[1], b[2]], [-b[0] - .05, b[3], b[2]], [-a[0] - .05, a[3], a[2]], BK); }
      const [w, y, z, y0] = P[0]; g.quad([-w - .05, y0, z], [w + .05, y0, z], [w, y, z], [-w, y, z], { color: 0x000000, rough: 1 }); g.rbox(w * 2 + .02, .018, .03, .008, { at: [0, y, z], ...FB }); for (const x of [-.13, 0, .13]) g.box(.07, .014, .012, { at: [x, y - .026, z + .008], color: 0xffa020, rough: .3, glow: 1 }); }
  }
  return g.build();
}

const _models = {};
function carModel(id) {
  if (_models[id]) return _models[id];
  const S = SHAPES[id], as = S.base || id, { g, C } = bodyGeometry(S), kit = KITS[id] && new Geo(); if (kit) KITS[id](kit, S); S.num = lerp(C.yb(.5), C.ys(.5), .55);
  const atlas = carAtlas(as, S, C), own = new Geo(), trim = carTrim(as, S, C, g, own);
  if (own.p.length) { const P = g.attributes, n = P.part.count, F = THREE.Float32BufferAttribute; g.setAttribute('position', new F([...P.position.array, ...own.p], 3)); g.setAttribute('normal', new F([...P.normal.array, ...own.n.map(v => -v)], 3)); g.setAttribute('part', new F([...P.part.array, ...Array(own.p.length / 3).fill(2)], 1)); const I = [...g.index.array]; for (let k = 0; k < own.i.length; k += 3) I.push(n + own.i[k], n + own.i[k + 2], n + own.i[k + 1]); g.setIndex(I); } // the skin is seen from its back, so these are turned round too
  return _models[id] = { S, C, body: g, atlas, wheel: wheelGeometry(S), trim, kit: kit && kit.build() };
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
