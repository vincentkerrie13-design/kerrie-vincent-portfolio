/* The Wayfarers in the opening. They float until the visitor presses the button, then they turn, fly up to the
   face and let the visitor look through.
   The red of the lens is measured from a photograph taken through real red lenses (Pexels 7565548). */
import * as M from "./shades.js";
import { clamp, seg, mix } from "./story-scenes.js";
const T = M.T, PI = Math.PI, near = (v, step, at = 0) => Math.round((v - at) / step) * step + at;
const ease = x => x < .5 ? 4 * x ** 3 : 1 - Math.pow(-2 * x + 2, 3) / 2;
const HOME = { y: -.6, x: .16 };
const COVER = `uniform sampler2D uView;uniform vec2 uRes,uOff;uniform float uZoom;
vec2 cover(vec2 p){float a=uRes.x/uRes.y,b=16./9.;vec2 k=a>b?vec2(1.,b/a):vec2(a/b,1.);return(p-.5)*k/uZoom+.5+uOff;}`;

export function tryOn(box, spot, canvas, { still, say, pic, colour = "red" }) {
  const R = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" }); R.toneMapping = T.NoToneMapping;
  const S = new T.Scene, cam = new T.PerspectiveCamera(20, 1, 4, 30000), pair = M.pair(M.COLOURS.findIndex(c => c.id === colour));
  S.environment = M.studio(R); M.lights(S); S.traverse(o => { if (o.isHemisphereLight) o.intensity = 1; }); S.add(pair.g); pair.fold(0);
  const U = { uView: { value: null }, uRes: { value: new T.Vector2(1, 1) }, uOff: { value: new T.Vector2 }, uZoom: { value: 1.12 }, uSee: { value: 0 }, uA: { value: 0 }, uGl: { value: 0 } };
  let ready = false; const tex = new T.TextureLoader().load(pic, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; ready = true; api.dirty = true; }); tex.colorSpace = T.SRGBColorSpace; U.uView.value = tex;

  /* the lens: first dark and shiny, then a real filter. It keeps 50 to 90 % of the red light and only 4 to 20 % of the green and blue, clearer towards the bottom. */
  const lens = pair.lens; lens.opacity = .95; lens.side = T.DoubleSide; lens.forceSinglePass = true;
  lens.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvAt=position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt;uniform float uSee,uGl;${COVER}`).replace("#include <dithering_fragment>", `#include <dithering_fragment>
      vec2 sp=gl_FragCoord.xy/uRes,d=(vAt.xy-vec2(sign(vAt.x)*158.,2.))/vec2(121.,84.);float rr=dot(d,d);
      vec2 q=cover(sp);q.x+=d.x*rr*.004;q.y-=d.y*rr*.006;
      vec3 world=texture2D(uView,q).rgb;float low=smoothstep(.5,-1.05,d.y);
      vec3 tint=mix(vec3(.56,.046,.05),vec3(.84,.12,.12),low);
      vec3 seen=world*tint+vec3(.012,0.,.001);
      seen*=mix(1.,.62,smoothstep(.72,1.06,rr));
      float s1=sp.x*.9+sp.y*.55-uGl;float glare=smoothstep(.0,.05,fract(s1))*(1.-smoothstep(.13,.2,fract(s1)));
      seen+=vec3(1.,.55,.5)*(glare*.022*smoothstep(-.3,.9,d.y));
      gl_FragColor=mix(gl_FragColor,vec4(sRGBTransferOETF(vec4(seen,1.)).rgb,1.),uSee);`);
  };
  const full = new T.BufferGeometry; full.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const quad = (frag, order, un) => { const m = new T.Mesh(full, new T.ShaderMaterial({ blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false, uniforms: un, vertexShader: "varying vec2 p;void main(){p=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}", fragmentShader: "varying vec2 p;" + frag })); m.frustumCulled = false; m.renderOrder = order; S.add(m); return m; };
  const world = quad(COVER + "uniform float uA;void main(){gl_FragColor=vec4(sRGBTransferOETF(texture2D(uView,cover(p),1.1)).rgb,uA);}", -9, U);
  /* a soft shadow on the wall behind them, drawn small and blurred */
  const shot = new T.WebGLRenderTarget(320, 180), SU = { t: { value: shot.texture }, a: { value: 0 }, asp: { value: 1 } }, black = new T.MeshBasicMaterial({ color: 0, side: T.DoubleSide });
  const shade = quad("uniform sampler2D t;uniform float a,asp;void main(){float s=0.;for(int i=0;i<28;i++){float f=float(i),r=sqrt((f+.5)/28.)*.045,h=f*2.39996;s+=texture2D(t,p+vec2(-.018/asp*1.8,.05)+vec2(cos(h)/asp,sin(h))*r).a;}gl_FragColor=vec4(.25,0.,0.,s/28.*a);}", -8, SU);

  /* ---------- state ---------- */
  const p = { y: HOME.y, x: HOME.x }; let mode = "free", at = 0, from = null, to = 0, long = 1.6, drag = null, clock = 0, w = 0, h = 0; const eye = { x: 0, y: 0, tx: 0, ty: 0 };
  const tell = s => { if (api.state !== s) { api.state = s; say(s); } };
  function wear() {
    if (mode === "on" || mode === "going") return; if (!ready) { api.want = true; return; }
    drag = null; from = { ...p }; to = near(p.y, 2 * PI, PI); long = 1.25 + Math.abs(to - p.y) / PI * .75; at = 0; mode = "going"; tell("going"); api.dirty = true; if (still()) at = 1;
  }
  function off_(now) { if (mode === "free" || mode === "back") return; from = { ...p, k: at }; to = near(p.y, 2 * PI, HOME.y); at = 0; mode = "back"; drag = null; tell("free"); api.dirty = true; if (now || still()) at = 1; }
  const on = (n, t, f, o) => n.addEventListener(t, f, { signal: api.signal, ...o });
  const api = {
    state: "free", dirty: true, wear, takeOff: off_, get worn() { return mode === "on"; }, get mode() { return mode; }, get pose() { return { ...p, at }; }, get ready() { return ready; },
    listen(signal) {
      api.signal = signal;
      /* only while they are on: the mouse, or a thumb, looks around */
      on(box, "pointerdown", e => { if (mode === "on" && e.pointerType !== "mouse" && !e.target.closest("a,button")) drag = { x: e.clientX }; });
      on(window, "pointermove", e => {
        if (mode !== "on") return;
        if (e.pointerType === "mouse") { eye.tx = clamp(e.clientX / innerWidth * 2 - 1, -1, 1); eye.ty = clamp(e.clientY / innerHeight * 2 - 1, -1, 1); api.dirty = true; }
        else if (drag) { eye.tx = clamp(eye.tx - (e.clientX - drag.x) / 160, -1, 1); drag.x = e.clientX; api.dirty = true; }
      });
      for (const n of ["pointerup", "pointercancel"]) on(window, n, () => { drag = null; });
      on(window, "keydown", e => { if (e.key === "Escape" && mode !== "free") off_(); });
    },
    tick(dt) {
      w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h) return; const dpr = Math.min(w > 1600 ? 1.25 : 1.75, devicePixelRatio || 1);
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) { R.setPixelRatio(dpr); R.setSize(w, h, false); U.uRes.value.set(canvas.width, canvas.height); SU.asp.value = w / h; }
      if (api.want && ready) { api.want = false; wear(); }
      const S_ = still(); if (!S_) clock += dt; let k = 0;
      if (mode === "going") { at = Math.min(1, at + dt / long); const e = ease(at), t = ease(seg(at, 0, .72)); p.y = mix(from.y, to, t); p.x = mix(from.x, 0, t); k = e; if (at >= 1) { mode = "on"; eye.tx = eye.ty = 0; tell("on"); } }
      else if (mode === "on") k = 1;
      else if (mode === "back") { at = Math.min(1, at + dt / 1.15); const e = ease(at); p.y = mix(from.y, to, e); p.x = mix(from.x, HOME.x, e); k = (from.k ?? 1) * (1 - e); if (at >= 1) { mode = "free"; p.y = HOME.y; } }
      /* camera: from an object on a wall to something on your nose */
      const b = box.getBoundingClientRect(), r = spot.getBoundingClientRect(), slim = w < h, sw = r.width / (w < 600 ? 700 : 620), big = w * (slim ? 1.9 : 1.2) / 636, ppu = Math.exp(mix(Math.log(sw), Math.log(big), k)), fov = mix(20, 36, k);
      const cx = mix(r.left - b.left + r.width / 2 - w / 2, 0, k), cy = mix(r.top - b.top + r.height / 2 - h / 2, h * .01, k);
      cam.fov = fov; cam.aspect = w / h; cam.position.z = h / ppu / 2 / Math.tan(fov * PI / 360); cam.updateProjectionMatrix();
      const e1 = S_ ? 1 : 1 - Math.exp(-dt * 5); eye.x += (eye.tx - eye.x) * e1; eye.y += (eye.ty - eye.y) * e1; const c = S_ ? 0 : clock, lz = 1 - k;
      pair.g.position.set(cx / ppu + eye.x * 5 * k, -cy / ppu - eye.y * 4 * k + (Math.sin(c * 1.1) * 7 * lz + Math.sin(c * 1.6) * .8 * k), 0);
      pair.g.rotation.set(p.x + (Math.sin(c * .9) * .04 * lz + eye.y * .02 * k), p.y + (Math.sin(c * .5) * .1 * lz + eye.x * .035 * k), Math.sin(c * .7) * .02 * lz + eye.x * -.008 * k, "YXZ");
      U.uSee.value = seg(k, .28, .72); U.uA.value = ready ? seg(k, .6, .98) : 0; world.visible = U.uA.value > 0;
      U.uZoom.value = mix(1.3, 1.12, k); U.uOff.value.set(eye.x * .045 + Math.sin(c * .35) * .004, -eye.y * .035 + Math.sin(c * .5) * .003); U.uGl.value = .3 + eye.x * .12 + c * .004;
      SU.a.value = .34 * (1 - seg(k, 0, .5)); shade.visible = SU.a.value > 0;
      if (shade.visible && !window.__nodraw) { shade.visible = world.visible = false; S.overrideMaterial = black; R.setRenderTarget(shot); R.setClearColor(0, 0); R.clear(); R.render(S, cam); R.setRenderTarget(null); S.overrideMaterial = null; shade.visible = true; world.visible = U.uA.value > 0; }
      pair.tick(1); if (!window.__nodraw) R.render(S, cam); api.busy = mode === "going" || mode === "back"; if (api.busy) api.dirty = true;
    },
    dispose() { shot.dispose(); R.dispose(); R.forceContextLoss(); }
  };
  return api;
}
