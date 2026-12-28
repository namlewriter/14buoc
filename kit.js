// Dụng cụ dựng hình dùng chung
const T = THREE;
T.ColorManagement.legacyMode = false;
const TAU = Math.PI * 2;
const matCache = {};
function M(color, o = {}) {
  const k = color + JSON.stringify(o);
  return matCache[k] || (matCache[k] = new T.MeshStandardMaterial({ color, roughness: .82, ...o }));
}
const glow = (c, i = 1) => M(c, { emissive: c, emissiveIntensity: i });
function put(geo, mat, x = 0, y = 0, z = 0, parent, shadow = true) {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
function grp(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group(); g.position.set(x, y, z);
  if (parent) parent.add(g);
  return g;
}
const geoCache = {};
const memo = (k, f) => geoCache[k] || (geoCache[k] = f());
function rbox(w, h, d, r = .03) {
  return memo(`b${w},${h},${d},${r}`, () => {
    r = Math.min(r, w / 2.05, h / 2.05, d / 2.05);
    const s = new T.Shape(), a = w / 2 - r, b = h / 2 - r, c = Math.min(r, a, b);
    s.moveTo(-a + c, -b); s.lineTo(a - c, -b); s.quadraticCurveTo(a, -b, a, -b + c);
    s.lineTo(a, b - c); s.quadraticCurveTo(a, b, a - c, b);
    s.lineTo(-a + c, b); s.quadraticCurveTo(-a, b, -a, b - c);
    s.lineTo(-a, -b + c); s.quadraticCurveTo(-a, -b, -a + c, -b);
    const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelSize: r, bevelThickness: r, bevelSegments: 3, curveSegments: 4 });
    g.translate(0, 0, -d / 2 + r);
    return g;
  });
}
const ball = (r, w = 22, h = 16) => memo(`s${r},${w}`, () => new T.SphereGeometry(r, w, h));
const cyl = (a, b, h, n = 24, open = false) => memo(`c${a},${b},${h},${n},${open}`, () => new T.CylinderGeometry(a, b, h, n, 1, open));
const cap = (r, l) => memo(`p${r},${l}`, () => new T.CapsuleGeometry(r, l, 6, 14));
const ring = (r, t, arc = TAU) => memo(`t${r},${t},${arc}`, () => new T.TorusGeometry(r, t, 10, 48, arc));
function tube(pts, r, n = 40) {
  return new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), n, r, 8);
}
function lathe(pts, a = 0, len = TAU, su = 1, n = 36) {
  const g = new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n, a, len);
  const uv = g.attributes.uv, py = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, py.getY(i) * 1.9);
  return g;
}
function flat(pts, depth, bevel = .01) {
  const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p));
  return new T.ExtrudeGeometry(s, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 });
}
const starPts = (r, q = .5, n = 5) => Array.from({ length: n * 2 }, (_, i) => {
  const a = i * Math.PI / n + Math.PI / 2, k = i % 2 ? r * q : r; return [Math.cos(a) * k, Math.sin(a) * k];
});
function many(geo, mat, list, parent) { // [x,y,z,scale,rx,ry,rz]
  const m = new T.InstancedMesh(geo, mat, list.length), o = new T.Object3D();
  list.forEach((p, i) => {
    o.position.set(p[0], p[1], p[2]); o.scale.setScalar(p[3] || 1); o.rotation.set(p[4] || 0, p[5] || 0, p[6] || 0);
    o.updateMatrix(); m.setMatrixAt(i, o.matrix);
  });
  m.castShadow = true; m.frustumCulled = false; parent.add(m); return m;
}
let seed = 7;
const rnd = (a = 1, b = 0) => { seed = (seed * 16807) % 2147483647; return b + (a - b) * (seed / 2147483647); };

// Vải và hoạ tiết
function canvasTex(w, h, draw, repeat = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.redraw = () => draw(c.getContext('2d'), w, h); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
const texCache = {};
function pat(kind, a, b) {
  const k = kind + a + b;
  return texCache[k] || (texCache[k] = canvasTex(256, 256, (g, S) => {
    g.fillStyle = a; g.fillRect(0, 0, S, S); g.fillStyle = b; g.strokeStyle = b;
    const dot = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
    if (kind === 'stripe') for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 9, S);
    if (kind === 'dot') for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) dot(i * 64 + (j % 2 ? 48 : 16), j * 64 + 32, 10);
    if (kind === 'plaid') { g.globalAlpha = .45; for (let i = 0; i < 4; i++) { g.fillRect(i * 64, 0, 26, S); g.fillRect(0, i * 64, S, 26); } }
    if (kind === 'star') for (const [x, y, r] of [[50, 60, 22], [170, 40, 13], [120, 150, 18], [220, 190, 22], [40, 210, 12]]) {
      g.beginPath(); starPts(r).forEach(p => g.lineTo(x + p[0], y - p[1])); g.fill();
    }
    if (kind === 'flower') for (const [x, y, r] of [[52, 56, 18], [180, 40, 13], [122, 142, 20], [222, 176, 15], [36, 206, 14], [150, 226, 11]]) {
      g.fillStyle = b; for (let i = 0; i < 5; i++) dot(x + Math.cos(i * TAU / 5) * r * .75, y + Math.sin(i * TAU / 5) * r * .75, r * .55);
      g.fillStyle = '#ffcf3f'; dot(x, y, r * .38);
      g.fillStyle = '#2f8f5b'; g.beginPath(); g.ellipse(x + r * 1.5, y + r * .9, r * .6, r * .26, .6, 0, TAU); g.fill();
    }
    if (kind === 'wave') { g.lineWidth = 4; for (let j = 0; j < 9; j++) for (let i = -1; i < 5; i++) for (const r of [30, 19, 8]) {
      g.fillStyle = a; g.beginPath(); g.arc(i * 64 + (j % 2 ? 32 : 0), j * 32, r, Math.PI, 0); g.fill(); g.stroke(); } }
  }));
}
const cloth = (kind, a, b, o = {}) => kind === 'plain' ? M(a, o)
  : (matCache['f' + kind + a + b + JSON.stringify(o)] ||= new T.MeshStandardMaterial({ map: pat(kind, a, b), roughness: .88, ...o }));
