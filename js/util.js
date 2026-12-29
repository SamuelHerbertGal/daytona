// Shared helpers. THREE is put on window by index.html before anything here runs.
const TAU = Math.PI * 2;
// The page address picks the track. The simpler original game lives in training/.
const ROADLIST = [{ id: 'highway', name: 'Highway' }, { id: 'city', name: 'City streets' }, { id: 'dirt', name: 'Dirt road' }, { id: 'pass', name: 'Himalayan pass' }];
const TRACK = (t => t === 'eight' || ROADLIST.some(r => r.id === t) ? t : 'oval')(new URLSearchParams(location.search).get('track')), ROAD = ROADLIST.some(r => r.id === TRACK); // ROAD: one of the four open roads in roads.js
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// How much 'up' leans along with a banked road, e metres from its lower edge, on a road w wide. Scenery stands straight as soon as it is beside the road (that places it, so keep it). The camera passes that edge while you drive or fly, so for the camera (soft) the lean fades away over a few metres.
const leanAt = (e, w, soft) => soft ? smooth(-8, 0, e) * smooth(w + 8, w, e) : e >= 0 && e <= w ? 1 : 0;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Smooth curve through [x,y] keys that never overshoots (monotone cubic)
function curve(keys) {
  const n = keys.length, x = keys.map(k => k[0]), y = keys.map(k => k[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  return v => {
    if (v <= x[0]) return y[0]; if (v >= x[n - 1]) return y[n - 1];
    let i = 0; while (v > x[i + 1]) i++;
    const h = x[i + 1] - x[i], t = (v - x[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * y[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

// Collects many shapes into one mesh. Each vertex carries colour plus (roughness, metalness, glow).
class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.r = []; this.i = []; }
  add(g, o = {}) {
    const m = o.m || new THREE.Matrix4().compose(new THREE.Vector3(...(o.at || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.rot || [0, 0, 0]))), new THREE.Vector3(...(o.scale || [1, 1, 1])));
    const nm = new THREE.Matrix3().getNormalMatrix(m), P = g.attributes.position, N = g.attributes.normal, b = this.p.length / 3, v = new THREE.Vector3();
    const col = new THREE.Color(o.color ?? 0xffffff), flip = m.determinant() < 0;
    for (let k = 0; k < P.count; k++) {
      v.fromBufferAttribute(P, k).applyMatrix4(m); this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, k).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
      this.c.push(col.r, col.g, col.b); this.r.push(o.rough ?? .6, o.metal ?? 0, o.glow ?? 0);
    }
    const I = g.index ? g.index.array : [...Array(P.count).keys()];
    for (let k = 0; k < I.length; k += 3) flip ? this.i.push(b + I[k], b + I[k + 2], b + I[k + 1]) : this.i.push(b + I[k], b + I[k + 1], b + I[k + 2]);
    return this;
  }
  box(w, h, d, o) { return this.add(new THREE.BoxGeometry(w, h, d), o); }
  rbox(w, h, d, r, o) { return this.add(new RoundedBoxGeometry(w, h, d, 2, r), o); }
  cyl(r1, r2, h, seg, o) { return this.add(new THREE.CylinderGeometry(r1, r2, h, seg), o); }
  // Flat four-sided face from corner points
  quad(a, b, c, d, o) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...d], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); return this.add(g, o);
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('rm', new THREE.Float32BufferAttribute(this.r, 3)); g.setIndex(this.i);
    return g;
  }
}
// The one material used by every Geo mesh
function makeVMat(extra = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, ...extra });
  m.userData.glow = { value: 1 };
  m.onBeforeCompile = s => {
    s.uniforms.uGlow = m.userData.glow;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 rm; varying vec3 vRm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRm=rm;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRm; uniform float uGlow;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vRm.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vRm.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vColor.rgb*vRm.z*uGlow;');
  };
  return m;
}
function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = o.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 8;
  if (o.repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
// Tiling grey noise with several octaves, used for asphalt, grass, clouds and water
let _noise; function noiseTex() {
  if (_noise) return _noise;
  const S = 512, d = new Uint8Array(S * S * 4), R = rng(7), grids = [8, 16, 32, 64, 128, 256].map(n => ({ n, a: Float32Array.from({ length: n * n * 4 }, R) }));
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) for (let ch = 0; ch < 4; ch++) {
    let v = 0, w = .5, t = 0;
    for (let q = ch === 1 ? 3 : 0; q < 6; q++) {
      const { n, a } = grids[q], fx = x / S * n, fy = y / S * n, ix = fx | 0, iy = fy | 0; let u = fx - ix, k = fy - iy; u = u * u * (3 - 2 * u); k = k * k * (3 - 2 * k);
      const at = (i, j) => a[(((j + n) % n) * n + (i + n) % n) * 4 + ch];
      v += w * lerp(lerp(at(ix, iy), at(ix + 1, iy), u), lerp(at(ix, iy + 1), at(ix + 1, iy + 1), u), k); t += w; w *= .55;
    }
    d[(y * S + x) * 4 + ch] = clamp((v / t - .5) * 1.7 + .5, 0, 1) * 255;
  }
  _noise = new THREE.DataTexture(d, S, S); _noise.wrapS = _noise.wrapT = THREE.RepeatWrapping; _noise.magFilter = THREE.LinearFilter; _noise.minFilter = THREE.LinearMipmapLinearFilter; _noise.generateMipmaps = true; _noise.anisotropy = 8; _noise.needsUpdate = true;
  return _noise;
}
const trick = n => n < 3 ? n * n : 3 * n - 2; // what a multiple flip or roll is worth
