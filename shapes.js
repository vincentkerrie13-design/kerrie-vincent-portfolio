/* The black 3D clovers beside the introduction, drawn at up to two pixels per point so they stay sharp on a large screen.
   They drop in, meet as you scroll and become one, which spins and shrinks until the next section covers it. */
import { THREE, shapeGeo, plastic, softboxes } from "./glossy.js";

function studio(canvas, sharp) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(0, 1, 0, -1, -4000, 4000);
  scene.environment = softboxes(renderer); scene.environmentIntensity = .95;
  const sun = new THREE.DirectionalLight("#fff", 2.1); sun.position.set(-5, 9, 12); scene.add(sun);
  const S = { w: 0, h: 0, scene,
    size() {
      const w = canvas.clientWidth, h = canvas.clientHeight, r = sharp();
      if (!w || !h || (w === S.w && h === S.h && r === S.r)) return;
      Object.assign(S, { w, h, r });
      renderer.setPixelRatio(r); renderer.setSize(w, h, false);
      camera.right = w; camera.bottom = -h; camera.updateProjectionMatrix();
    },
    draw() { renderer.render(scene, camera); } };
  return S;
}
const shape = (S, id) => { const m = new THREE.Mesh(shapeGeo(id), plastic("#0d0d0d")); m.visible = false; S.scene.add(m); return m; };
const TURN = Math.PI * 2, ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

/* s = how many screens you have scrolled past the top of the introduction.
   under .2 they wait; by .75 they have met; then one clover keeps spinning.
   rise = how much of the screen the next section has covered, 0 to 1: the clover shrinks ahead of it and is gone when it lands. */
export function clovers(stage, still) {
  const canvas = stage.querySelector("canvas"), words = stage.querySelector(".words"), S = studio(canvas, () => Math.min(2, Math.max(1.5, devicePixelRatio || 1)));
  const L = shape(S, "brand"), R = shape(S, "brand");
  let fell = still ? 9 : -1, spin = 0;
  const drop = x => { const t = Math.min(1, Math.max(0, x)); return 1 - Math.pow(2, -9 * t) * Math.cos(t * 9.5) * (1 - t); };   /* lands, dips, settles */
  return {
    drop() { if (fell < 0) fell = 0; },
    draw(dt, t, s, rise = 0) {
      S.size(); if (!S.w) return;
      if (fell >= 0) fell += dt;
      const { w, h } = S, tall = w < 900, top = words.offsetTop, end = top + words.offsetHeight;
      const size = tall ? Math.min(w * .34, h * .2, top - 72, h - end - 24) : Math.min(w * .19, h * .42);
      const a = tall ? { x: w / 2, y: (56 + top) / 2 } : { x: Math.max(size * .62, w * .125), y: h * .52 }, b = tall ? { x: w / 2, y: (end + h) / 2 } : { x: w - a.x, y: h * .52 };
      const mid = { x: w / 2, y: h * .52 }, m = still ? 0 : ease(.2, .75, s), one = still ? 0 : ease(.55, .75, s), roll = still ? 0 : Math.max(0, s - .75), up = still ? 0 : ease(0, .9, rise);
      spin = one ? spin + dt * .9 * one : 0;   /* it goes on turning when the scrolling stops */
      const grown = size * mix(1, tall ? 1.7 : 1.3, one) * mix(1, .16, up), y1 = mix(mid.y, h * .17, up);
      [[L, a, -1, 0], [R, b, 1, .16]].forEach(([M, p, way, late]) => {
        const d = fell < 0 ? 0 : drop((fell - late) / 1.25);
        M.visible = d > 0 && !(way > 0 && m >= .995);
        M.scale.setScalar(grown / 2.12 * (way > 0 ? 1 - one * .15 : 1));
        const y = m < 1 ? mix(mix(-size, p.y, d), mid.y, m) : y1;
        M.position.set(mix(p.x, mid.x, m), -y - (still ? 0 : Math.sin(t * .9 + way) * size * .015 * (1 - m)), way * 40);
        M.rotation.set(-.22 + (still ? 0 : Math.sin(t * .7 + way) * .06), way * -.34 * (1 - one) + (still ? 0 : Math.sin(t * .5) * .08), way * .16 * (1 - m) + (1 - d) * way * 1.6 + way * -m * 1.57 - (roll * 4.2 + spin) * (way < 0 ? 1 : 0));
      });
      S.draw();
    }
  };
}
