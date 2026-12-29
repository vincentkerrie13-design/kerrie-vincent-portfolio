/* Soft swirls of lilac behind the headline, stirred by the cursor, from the first Vincent & Vincent site.
   A slow drift starts them off so there is something to stir. Off on touch screens, on small windows and for visitors
   who want less motion, and asleep whenever the headline is off screen. */
const COLOURS = ["#c9b6ff", "#b79cff", "#d9cdfb", "#a98bf5", "#e3dafd"];
export async function swirl(layer, area) {
  if (!layer || !matchMedia("(pointer: fine)").matches || innerWidth < 768 || calm.matches) return layer?.remove();
  let sim;
  try {
    const { default: Fluid } = await import("./lib/fluid.js");
    sim = new Fluid(layer);
    sim.setConfig({ hover: false, transparent: true, backgroundColor: "#ffffff", colorPalette: COLOURS, colorful: false, shading: false, sunrays: false, bloom: false,
      densityDissipation: .75, velocityDissipation: .55, pressure: .85, curl: 22, splatRadius: .2, brightness: .1 });
  } catch (e) { console.warn(e); return layer.remove(); }
  layer.removeAttribute("style");                 /* the library lays its own box out; ours is set in style.css */
  let at = null, x = 0, y = 0, has = false, moved = -1e9, seen = false, on = false, id = 0;
  addEventListener("pointermove", e => { if (e.pointerType === "mouse" || e.pointerType === "pen") { at = [e.clientX, e.clientY]; moved = performance.now(); } }, { passive: true });
  const loop = now => {
    id = requestAnimationFrame(loop);
    const r = layer.getBoundingClientRect(), idle = now - moved > 1800, t = now / 1000;
    /* left alone, a slow figure of eight keeps the colour turning */
    const to = idle || !at ? [r.width * (.5 + .4 * Math.sin(t * .5)), r.height * (.5 + .3 * Math.sin(t * 1.03))] : [at[0] - r.left, at[1] - r.top];
    if (!has) { [x, y] = to; has = true; return; }
    const dx = (to[0] - x) * .085, dy = (to[1] - y) * .085;     /* a heavy lag turns quick flicks into long arcs */
    x += dx; y += dy;
    if (Math.hypot(dx, dy) > .25) sim.splatAtLocation(x, y, dx * 26, -dy * 26);
  };
  const wake = () => {
    const go = seen && !document.hidden && !paused;
    if (go === on) return;
    on = go; cancelAnimationFrame(id);
    if (go) { sim.start(); has = false; id = requestAnimationFrame(loop); } else sim.stop();
    layer.classList.toggle("on", go);
  };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(area);
  document.addEventListener("visibilitychange", wake);
  addEventListener("paused", wake);
}
