/* Squeaky-clean plastic: the studio lighting, the material and the eight shapes shared by versions D and E.
   Every shape is built here in code, so there are no model files or outside licences. */
import * as THREE from "./lib/three.module.js";
import { RoundedBoxGeometry } from "./lib/RoundedBoxGeometry.js";
export { THREE, RoundedBoxGeometry };

/* ---------- geometry ---------- */
function join(list) {
  const pos = [], nor = [], idx = [];
  let base = 0;
  for (let [g, m] of list) {
    if (m) g = g.clone().applyMatrix4(m);
    const p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + base);
    else for (let i = 0; i < p.count; i++) idx.push(i + base);
    base += p.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  out.setIndex(idx);
  return out;
}
const at = (x, y, z = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rz)), new THREE.Vector3(s, s, s));

/* An inflated cushion from any outline r(angle). Lower `edge` = flatter face with a tighter rim. */
function puff(r, depth, edge = .5, N = 200, M = 48) {
  const pos = [], idx = [];
  for (let j = 0; j <= M; j++) {
    const f = -Math.PI / 2 + Math.PI * j / M, ring = Math.pow(Math.max(0, Math.cos(f)), edge), z = depth * Math.sign(f) * Math.pow(Math.abs(Math.sin(f)), .85);
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, q = r(a) * ring; pos.push(Math.cos(a) * q, Math.sin(a) * q, z); }
  }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
    const a = j * N + i, b = j * N + (i + 1) % N, c = a + N, d = b + N;
    idx.push(a, b, d, a, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const box = (w, h, n = 6) => a => Math.pow(Math.pow(Math.abs(Math.cos(a) / w), n) + Math.pow(Math.abs(Math.sin(a) / h), n), -1 / n);

/* A fat tube with ball ends */
function noodle(points, rad, closed = false, seg = 160) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], p[1], p[2] || 0)), closed, "centripetal");
  const tube = new THREE.TubeGeometry(curve, seg, rad, 28, closed);
  if (closed) return tube;
  const cap = new THREE.SphereGeometry(rad, 28, 20), a = curve.getPoint(0), b = curve.getPoint(1);
  return join([[tube], [cap, at(a.x, a.y, a.z)], [cap, at(b.x, b.y, b.z)]]);
}
const arch = (R, foot) => { const p = [[-R, foot]]; for (let i = 0; i <= 16; i++) { const a = Math.PI - i / 16 * Math.PI; p.push([Math.cos(a) * R, Math.sin(a) * R]); } p.push([R, foot]); return p; };

/* Eight kinds of work, eight shapes. Each fits a radius of about 1. */
const BUILD = {
  brand: () => puff(a => .52 + .54 * Math.pow(Math.abs(Math.cos(2 * a)), .62), .4, .46, 320),               /* a flower: one idea, four petals */
  elearning: () => join([[noodle(arch(.8, -.62), .19)], [noodle(arch(.4, -.62), .19)]].map(([g]) => [g, at(0, -.08)])),  /* an arch to walk through */
  decks: () => join([[puff(box(.86, .56, 5), .2, .3), at(-.12, .4, -.42, .16)], [puff(box(.86, .56, 5), .2, .3), at(.02, 0, 0, 0)], [puff(box(.86, .56, 5), .2, .3), at(.14, -.4, .42, -.16)]]),  /* a stack of slides */
  websites: () => { const p = [], r = box(.74, .74, 4); for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; p.push([Math.cos(a) * r(a), Math.sin(a) * r(a)]); } return noodle(p, .27, true, 200); },  /* a window */
  reports: () => join([[.5, -.66], [.95, 0], [1.45, .66]].map(([h, x]) => [new THREE.CapsuleGeometry(.27, h, 14, 32), at(x, h / 2 - .72)])),  /* a chart, going up */
  animation: () => { const p = []; for (let i = 0; i <= 40; i++) { const t = i / 40; p.push([-.86 + 1.72 * t, .5 * Math.sin(t * Math.PI * 3)]); } return noodle(p, .24); },  /* a wave */
  "3d": () => {                                                                                                /* a cube, blown up a little so its faces curve */
    const g = new THREE.BoxGeometry(1, 1, 1, 40, 40, 40), p = g.attributes.position, n = [];
    for (let i = 0; i < p.count; i++) {
      const v = [p.getX(i), p.getY(i), p.getZ(i)].map(q => q * 2), L = Math.pow(v.reduce((a, q) => a + Math.pow(Math.abs(q), 4.6), 0), 1 / 4.6);
      const u = v.map(q => q / L * .8); p.setXYZ(i, ...u);
      const m = new THREE.Vector3(...u.map(q => Math.sign(q) * Math.pow(Math.abs(q), 3.6))).normalize(); n.push(m.x, m.y, m.z);
    }
    g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); return g;
  },                                             /* a cube */
  ai: () => puff(a => .7 + .32 * Math.pow(.5 + .5 * Math.cos(8 * a), .9), .42, .5, 400)                      /* a spark */
};
const made = {};
export const shapeGeo = id => made[id] ||= BUILD[id]();

export function plastic(color, extra = {}) {
  return new THREE.MeshPhysicalMaterial({ color, roughness: .24, metalness: 0, clearcoat: 1, clearcoatRoughness: .035, ior: 1.5, ...extra });
}

/* ---------- the studio ---------- */
export function softboxes(renderer) {
  const s = new THREE.Scene();
  const card = (w, h, x, y, z, v, c = "#fff") => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(v), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff").multiplyScalar(.4), side: THREE.BackSide })));
  card(9, 5, -7, 10, 8, 9);          /* big key, top left */
  card(1.6, 13, 12, 2, 5, 8);        /* tall strip, right */
  card(14, 2, 0, -11, 7, 2.4);       /* low bounce */
  card(3, 3, 3, 9, 11, 7);           /* small square window */
  card(12, 12, 14, -3, -9, .12);     /* dark flags give the edges something to end on */
  card(12, 12, -14, -4, -8, .12);
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(s, .012).texture;
  pm.dispose();
  return t;
}

export const VIEW = 10;   /* world height that fills the screen at z = 0 */
export function studio(canvas, { shadow = .2, wall = -1.25 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  const scene = new THREE.Scene(), fov = 24, dist = VIEW / 2 / Math.tan(fov * Math.PI / 360);
  const camera = new THREE.PerspectiveCamera(fov, 1, 1, 100);
  camera.position.z = dist;
  scene.environment = softboxes(renderer);
  scene.environmentIntensity = .95;
  const sun = new THREE.DirectionalLight("#fff", 2.1);
  sun.position.set(-5, 9, 12); sun.castShadow = true;
  const small = Math.min(innerWidth, innerHeight) < 600;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  sun.shadow.radius = small ? 8 : 14; sun.shadow.blurSamples = small ? 10 : 18; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
  scene.add(sun);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.ShadowMaterial({ opacity: shadow, depthWrite: false }));
  back.position.z = wall; back.receiveShadow = true; scene.add(back);
  const S = { renderer, scene, camera, sun, back, w: 0, h: 0, px: 1 };
  /* always drawn at two pixels per point or more, so edges stay sharp on any screen.
     slower computers step down by themselves: shadows go first, and the drawing never drops below the screen's own sharpness */
  let level = 0, slow = 0;
  S.pace = ms => {
    slow = ms > 40 ? slow + 1 : Math.max(0, slow - .5);
    if (slow < 14 || level === 3) return;
    slow = 0; level++; if (level === 1) sun.castShadow = back.visible = false;
    S.w = 0;
  };
  S.size = () => {
    const w = document.documentElement.clientWidth, h = canvas.clientHeight || innerHeight;
    if (w === S.w && h === S.h) return;
    S.w = w; S.h = h; S.px = VIEW / h;
    renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio || 1, [2, 2, 1.5, 1][level]), [small ? 2.5 : 2, 2, 1.5, 1.25][level]));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const c = sun.shadow.camera, a = Math.max(6, VIEW * w / h / 2 + 1);
    c.left = -a; c.right = a; c.top = 7.5; c.bottom = -7.5; c.near = 1; c.far = 40; c.updateProjectionMatrix();
  };
  S.x = px => (px - S.w / 2) * S.px;
  S.y = py => (S.h / 2 - py) * S.px;
  S.size();
  return S;
}

export function hasGL() {
  try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; }
}

/* ---------- stills, used for project cards and when 3D is unavailable ---------- */
export function sprite(make, size = 640, bg = null) {
  const c = document.createElement("canvas"); c.width = c.height = size;
  const keep = window.devicePixelRatio;
  const r = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(size, size, false); r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.VSMShadowMap;
  const s = new THREE.Scene(); s.environment = softboxes(r); s.environmentIntensity = .95;
  const cam = new THREE.PerspectiveCamera(24, 1, 1, 60); cam.position.z = 1.25 / Math.tan(12 * Math.PI / 180);
  const l = new THREE.DirectionalLight("#fff", 2.1); l.position.set(-3, 5, 7); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.radius = 22; l.shadow.blurSamples = 24; l.shadow.normalBias = .02;
  Object.assign(l.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 }); s.add(l);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: .1 })); w.position.z = -.75; w.receiveShadow = true; s.add(w);
  if (bg) s.background = new THREE.Color(bg);
  s.add(make()); r.render(s, cam);
  const url = c.toDataURL(bg ? "image/jpeg" : "image/png", .92); r.dispose();
  return url;
}
