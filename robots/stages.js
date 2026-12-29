/* Have a Splendid Day: five things to play with, from drawing to finished model.
   draw-*.webp = pencil, ink, colour side by side. model-*.webp = clay, mesh, finished side by side, on the same spots.
   spin-*.webp = 24 turns, 6 across. boom-*.webp = 19 steps apart, 5 across. */
const D = "robots/", calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const CAST = [["rain", "Rain", "#ff9d66"], ["moon", "Moon", "#93b8ff"], ["splendid", "The Splendid", "#6fc7a2"], ["hush", "Hush", "#ffc4d2"]];
const WORRIES = ["What if the clouds are tired?", "What if I need shoes? I only have wheels.", "What if the toaster is lonely?", "What if my box misses me?", "What if it rains? What if it doesn’t?", "What if someone’s cat is allergic to robots?", "What if I’m worrying about the wrong thing?", "What if I run out of worries?"];

const CSS = `
@property --r { syntax: "<percentage>"; inherits: true; initial-value: 26%; }
.stages { --night: #0d1a16; --deep: #12231d; display: grid; gap: calc(var(--sec) * .8); padding-block: 24px var(--sec); }
.stages h2 { font-size: var(--h2); line-height: var(--h2l); letter-spacing: -.03em; margin: 0 0 12px; text-wrap: balance; }
.stages section > p, .stages .say > p { max-width: 36em; }
.stages .tile { position: relative; overflow: hidden; border-radius: var(--round); margin-top: 32px; user-select: none; -webkit-user-select: none; }
.stages .tile:focus-visible, .stages .tile:has(input:focus-visible) { outline: 3px solid var(--deep); outline-offset: 4px; }
.stages .row { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); padding: 2.5% 2% 1.5%; }
.stages .row > span, .stages .one { background: var(--img, none) no-repeat 0 0 / 300% 100%; }
.stages .row > span { aspect-ratio: 968 / 1100; align-self: end; margin-inline: -4%; position: relative; }
.stages .mid { background-position-x: 50% !important; } .stages .far { background-position-x: 100% !important; }
.stages .set { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 24px; }
.stages .set .pill { min-height: 52px; padding-inline: 22px; }

/* the torch */
.stages .torch { aspect-ratio: 2.8; background: var(--night); touch-action: pan-y; cursor: none; --x: 13%; --y: 50%; --r: 26%; transition: --r .9s cubic-bezier(.23, 1, .32, 1); }
.stages .torch.lit { --r: 160%; cursor: default; }
.stages .torch .row { padding-bottom: 5.5%; }
.stages .torch .dim { filter: brightness(.04) saturate(.6); }
.stages .torch .beam { position: absolute; inset: 0; background: radial-gradient(circle at var(--x) var(--y), #48806c 0, #2c5748 calc(var(--r) * .55), transparent var(--r)); }
.stages .torch .bright { -webkit-mask-image: radial-gradient(circle at var(--x) var(--y), #000 calc(var(--r) * .7), transparent var(--r)); mask-image: radial-gradient(circle at var(--x) var(--y), #000 calc(var(--r) * .7), transparent var(--r)); }
.stages .torch b { position: absolute; left: 0; right: 0; top: 100%; text-align: center; color: #fff; font-size: var(--h4); line-height: var(--h4l); }

/* pencil, ink, colour */
.stages .draw { aspect-ratio: 3.05; background: #fbf6ea; --a: 0%; --b: 0%; --at: 0%; touch-action: pan-y; }
.stages .draw .row:nth-child(1), .stages .draw .row:nth-child(2), .stages .draw .row:nth-child(3) { background: #fbf6ea; }
.stages .draw .row:nth-child(2) { clip-path: inset(0 calc(100% - var(--a)) 0 0); }
.stages .draw .row:nth-child(3) { clip-path: inset(0 calc(100% - var(--b)) 0 0); background: #6fc7a2; }
.stages .draw i { position: absolute; top: 0; bottom: 0; left: clamp(32px, var(--at), calc(100% - 32px)); width: 4px; margin-left: -2px; background: var(--deep); pointer-events: none; }
.stages .grip::after { content: ""; position: absolute; left: 50%; top: 50%; width: 60px; height: 60px; translate: -50% -50%; border-radius: 50%; background: var(--deep) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23fff' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m8 7-5 5 5 5M16 7l5 5-5 5'/%3E%3C/svg%3E") center / 30px no-repeat; }
.stages .draw input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: ew-resize; touch-action: pan-y; }

/* the lens */
.stages .two { display: grid; gap: 32px var(--gut); }
.stages .two > * { min-width: 0; }
.stages .lens { aspect-ratio: 1.02; background: var(--c); transition: background-color .5s; touch-action: pan-y; cursor: none; --x: 50%; --y: 36%; --l: 21%; }
.stages .one { position: absolute; left: 50%; bottom: 3%; height: 94%; aspect-ratio: 968 / 1100; translate: -50% 0; }
.stages .lens .in { position: absolute; inset: 0; background: #fbf6ea; clip-path: circle(var(--l) at var(--x) var(--y)); }
.stages .lens .hoop { position: absolute; left: var(--x); top: var(--y); width: calc(var(--l) * 2); aspect-ratio: 1; translate: -50% -50%; border-radius: 50%; border: 6px solid var(--deep); box-shadow: 0 10px 30px #0003; pointer-events: none; touch-action: none; }
.stages .lens .hoop::after { content: ""; position: absolute; left: 82%; top: 88%; width: 46%; height: 16px; border-radius: 99px; background: var(--deep); transform-origin: 0 50%; rotate: 45deg; }
.stages .tag { position: absolute; left: 20px; top: 18px; z-index: 2; color: var(--deep); font-weight: 700; font-size: var(--h4); line-height: var(--h4l); pointer-events: none; }
.stages .say h3 { font-size: var(--h4); line-height: var(--h4l); margin: 28px 0 0; } .stages .say .set { margin-top: 12px; }

/* apart, and round */
.stages .bits { aspect-ratio: 1.2; background: var(--c); transition: background-color .5s; margin-top: 0; }
.stages .bits canvas { position: absolute; left: 50%; translate: -50% 0; pointer-events: none; }
.stages .apart canvas { top: 2%; height: 84%; } .stages .round canvas { top: 7%; height: 90%; }
.stages .round { cursor: grab; touch-action: pan-y; } .stages .round:active { cursor: grabbing; }
.stages .apart input { position: absolute; left: 6%; bottom: 4%; width: 88%; height: 48px; margin: 0; background: none; -webkit-appearance: none; appearance: none; cursor: ew-resize; touch-action: pan-y; outline: none; }
.stages .apart input::-webkit-slider-runnable-track { height: 6px; border-radius: 9px; background: var(--deep); } .stages .apart input::-moz-range-track { height: 6px; border-radius: 9px; background: var(--deep); }
.stages .apart input::-webkit-slider-thumb { -webkit-appearance: none; width: 48px; height: 48px; margin-top: -21px; border-radius: 50%; border: 0; background: var(--deep) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23fff' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m8 7-5 5 5 5M16 7l5 5-5 5'/%3E%3C/svg%3E") center / 24px no-repeat; }
.stages .apart input::-moz-range-thumb { width: 48px; height: 48px; border-radius: 50%; border: 0; background: var(--deep); }

/* rain worries */
.stages .worry { margin-top: 0; background: #93b8ff; color: var(--deep); display: grid; gap: 24px; padding: clamp(24px, 3.4vw, 64px); }
.stages .worry .q { font-size: var(--h2); line-height: var(--h2l); font-weight: 700; letter-spacing: -.03em; text-wrap: balance; margin-top: 12px; min-height: calc(var(--h2l) * 3); }
.stages .worry .no { font-weight: 700; font-size: var(--h4); }
.stages .worry .pill { background: var(--deep); color: #fff; min-height: 56px; padding-inline: 26px; justify-self: start; align-self: end; }
.stages .worry .face { position: relative; aspect-ratio: 968 / 1100; width: min(100%, 420px); justify-self: center; margin-bottom: calc(clamp(24px, 3.4vw, 64px) * -1 - 12%); }
.stages .worry .face .one { inset: 0; left: 0; translate: none; height: 100%; width: 100%; transform-origin: 50% 80%; }
@media (prefers-reduced-motion: no-preference) {
  .stages .worry .shake .one { animation: fret .5s; } .stages .worry .in { animation: fretin .5s cubic-bezier(.23, 1, .32, 1); }
  @keyframes fret { 20% { rotate: -2.2deg; } 45% { rotate: 2deg; } 70% { rotate: -1.2deg; } } @keyframes fretin { from { opacity: 0; transform: translateY(16px); } }
}
@media (min-width: 768px) {
  .stages .two { grid-template-columns: 1fr 1fr; } .stages .look { align-items: center; } .stages .look .tile { margin-top: 0; }
  .stages .worry { grid-template-columns: 1.25fr 1fr; grid-template-rows: 1fr auto; } .stages .worry .face { grid-column: 2; grid-row: 1 / 3; align-self: end; }
}
@media (max-width: 767px) {
  .stages .bits { aspect-ratio: 1; }
  .stages .row { grid-template-columns: 1fr 1fr; align-content: space-around; padding: 3% 2%; } .stages .row > span { margin-inline: 0; }
  .stages .torch { aspect-ratio: .78; --r: 40%; --x: 27%; --y: 26%; } .stages .torch.lit { --r: 200%; } .stages .torch .row { padding-bottom: 9%; row-gap: 5%; } .stages .draw { aspect-ratio: .86; }
  .stages .set .pill { padding-inline: 16px; flex: 1 1 auto; } .stages .lens { --l: 25%; } .stages .worry .q { min-height: calc(var(--h2l) * 4); }
}`;
if (!document.getElementById("stages-css")) document.head.append(Object.assign(document.createElement("style"), { id: "stages-css", textContent: CSS }));

const row = (cls, pos, names) => `<div class="row ${cls}">${CAST.map(c => `<span class="${pos}" data-sheet="${pos === "far" && cls !== "c" ? "model" : "draw"}-${c[0]}">${names ? `<b>${c[1]}</b>` : ""}</span>`).join("")}</div>`;
const pick = `<div class="set who" role="group" aria-label="Choose a robot">${CAST.map(c => `<button type="button" class="pill" data-who="${c[0]}">${c[1]}</button>`).join("")}</div>`;

export function stages(el) {
  const $ = s => el.querySelector(s), all = s => [...el.querySelectorAll(s)], clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  el.innerHTML = `<div class="stages">
  <section><h2>Who’s in the cupboard?</h2><p>Each robot needed a shape you’d know in the dark. Move the torch to find them.</p>
    <div class="tile torch" tabindex="0" role="group" aria-label="A dark cupboard with four robots in it: Rain, Moon, the Splendid and Hush. Arrow keys move the torch.">${row("dim", "far")}<div class="beam"></div>${row("bright", "far", true)}</div>
    <div class="set"><button type="button" class="pill lights" aria-pressed="false">Lights on</button></div></section>
  <section><h2>On the drawing table</h2><p>Pencil finds the shape, ink settles it, and colour gives each robot a character.</p>
    <div class="tile draw">${row("p", "near")}${row("k", "mid")}${row("c", "far")}<i class="grip"></i><input type="range" min="0" max="200" value="0" aria-label="From pencil to ink to colour"></div>
    <div class="set steps" role="group" aria-label="Drawing stage"><button type="button" class="pill" aria-pressed="true">Pencil</button><button type="button" class="pill" aria-pressed="false">Ink</button><button type="button" class="pill" aria-pressed="false">Colour</button></div></section>
  <section class="two look">
    <div class="tile lens" tabindex="0" role="group" aria-label="The finished robot, with a lens over it. Arrow keys move the lens."><div class="one far m"></div><div class="in"><div class="one u"></div></div><div class="hoop"></div></div>
    <div class="say"><h2>Look under the paint</h2><p>In Blender, each robot starts as plain shapes. Rust, paint and light come last. Move the lens to see what’s underneath.</p>
      <h3>Robot</h3>${pick}<h3>Under the lens</h3><div class="set under" role="group" aria-label="What the lens shows"><button type="button" class="pill" data-u="clay">Clay</button><button type="button" class="pill" data-u="mesh">Mesh</button><button type="button" class="pill" data-u="pencil">Pencil</button></div></div></section>
  <section><h2>Take one to bits</h2><p>Old headlamps, tape reels, paint tins and a gramophone horn. Slide a robot apart, or turn it round.</p>${pick}
    <div class="two" style="margin-top:24px"><div class="tile bits apart"><canvas width="640" height="700" role="img" aria-label="The robot’s parts moving apart"></canvas><input type="range" min="0" max="18" step="1" value="0" aria-label="Pull the robot apart"></div>
    <div class="tile bits round" tabindex="0" role="slider" aria-label="Turn the robot" aria-valuemin="0" aria-valuemax="345" aria-valuenow="0"><span class="tag">Turn me</span><canvas width="440" height="500"></canvas></div></div></section>
  <section><div class="tile worry"><div><p class="no"></p><p class="q" aria-live="polite"></p></div><button type="button" class="pill again-w">Worry again</button><div class="face" aria-hidden="true"><div class="one far" data-sheet="model-rain"></div></div></div></section>
  </div>`;

  /* pictures arrive shortly before they are needed */
  const url = f => `url(${D}${f}.webp)`;
  const eager = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; eager.unobserve(e.target); e.target.style.setProperty("--img", url(e.target.dataset.sheet)); }), { rootMargin: "700px" });
  all("[data-sheet]").forEach(n => eager.observe(n));
  const seen = (n, f, threshold = .4) => { const o = new IntersectionObserver(e => { if (e.at(-1).isIntersecting) { o.disconnect(); f(); } }, { threshold }); o.observe(n); };
  /* a point in a tile, moved by pointer or arrow keys */
  function point(tile, start, used = () => {}) {
    let [x, y] = start; const put = (a, b) => { x = clamp(a, 0, 100); y = clamp(b, 0, 100); tile.style.setProperty("--x", x + "%"); tile.style.setProperty("--y", y + "%"); };
    const at = e => { const r = tile.getBoundingClientRect(); used(); put((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100); };
    tile.addEventListener("pointermove", at); tile.addEventListener("pointerdown", at);
    tile.addEventListener("keydown", e => { const d = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key]; if (d) { e.preventDefault(); used(); put(x + d[0], y + d[1]); } });
    return put;
  }
  const loop = f => { let t0 = performance.now(); const g = t => { if (el.isConnected && tileOn(f, t - t0)) requestAnimationFrame(g); }; requestAnimationFrame(g); }, tileOn = (f, t) => el.querySelector(".stages") && f(t) !== false;

  /* torch */
  const torch = $(".torch"), small = matchMedia("(max-width: 767px)").matches; let mine = false;
  const shine = point(torch, small ? [27, 26] : [13, 50], () => { mine = true; });
  if (!calm) seen(torch, () => loop(t => { if (mine) return false; const s = t / 1000; small ? shine(50 + 25 * Math.sin(s * .8 - 1.2), 50 + 25 * Math.sin(s * .4 - 1.57)) : shine(50 + 38 * Math.sin(s * .55 - 1.35), 48 + 8 * Math.sin(s * 1.1)); }));
  $(".lights").onclick = e => { const on = torch.classList.toggle("lit"); e.currentTarget.setAttribute("aria-pressed", on); };

  /* drawing table */
  const draw = $(".draw"), range = draw.querySelector("input"), steps = all(".steps button"); let raf = 0;
  const set = v => { range.value = v; const a = Math.min(100, v), b = Math.max(0, v - 100); draw.style.setProperty("--a", a + "%"); draw.style.setProperty("--b", b + "%"); draw.style.setProperty("--at", (v > 100 ? b : a) + "%"); const n = v < 50 ? 0 : v < 150 ? 1 : 2; steps.forEach((s, i) => s.setAttribute("aria-pressed", i === n)); range.setAttribute("aria-valuetext", ["Pencil", "Ink", "Colour"][n]); };
  const glide = (to, ms = 1100) => { cancelAnimationFrame(raf); if (calm) return set(to); const from = +range.value, t0 = performance.now(), f = t => { const u = Math.min(1, (t - t0) / ms), k = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; set(from + (to - from) * k); if (u < 1 && draw.isConnected) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
  let own = false; range.addEventListener("input", () => { own = true; cancelAnimationFrame(raf); set(+range.value); }); steps.forEach((s, i) => { s.onclick = () => { own = true; glide(i * 100); }; }); set(0);
  seen(draw, () => setTimeout(() => { if (!own) glide(calm ? 200 : 62, 1400); }, 500));

  /* one robot for the lens, the parts and the turntable */
  const lens = $(".lens"); let used = false; const look = point(lens, [50, 36], () => { used = true; });
  if (!calm) seen(lens, () => loop(t => { if (used) return false; const s = t / 1000; look(50 + 17 * Math.sin(s * .7), 45 + 20 * Math.sin(s * .45 - 1)); }));
  let who = "rain", under = "clay", turn = 0, vel = 0, held = false, lx = 0, rolling = 0, near = false; const strips = {};
  const strip = n => { if (!strips[n]) { const m = strips[n] = new Image(); m.onload = () => { apart(); round(); }; m.src = `${D}${n}.webp`; } return strips[n]; };
  const cell = (cv, m, cols, rows, f) => { if (!m.complete || !m.naturalWidth) return; const w = m.naturalWidth / cols, h = m.naturalHeight / rows; if (cv.width !== w) { cv.width = w; cv.height = h; } const c = cv.getContext("2d"); c.clearRect(0, 0, w, h); c.drawImage(m, f % cols * w, Math.floor(f / cols) * h, w, h, 0, 0, w, h); };
  const slide = $(".apart input"), disc = $(".round");
  const apart = () => cell($(".apart canvas"), strip("boom-" + who), 5, 4, +slide.value);
  const round = () => { const f = ((Math.round(turn) % 24) + 24) % 24; cell($(".round canvas"), strip("spin-" + who), 6, 4, f); disc.setAttribute("aria-valuenow", f * 15); };
  const roll = () => { rolling = 0; if (held || !disc.isConnected) return; turn += vel; vel *= .955; round(); if (Math.abs(vel) > .02) rolling = requestAnimationFrame(roll); };
  const spin = v => { vel = v; if (!calm && !rolling) rolling = requestAnimationFrame(roll); };
  const show = () => {
    const c = CAST.find(x => x[0] === who); lens.style.setProperty("--c", c[2]); all(".bits").forEach(b => b.style.setProperty("--c", c[2]));
    all(".who button").forEach(b => b.setAttribute("aria-pressed", b.dataset.who === who)); all(".under button").forEach(b => b.setAttribute("aria-pressed", b.dataset.u === under));
    if (!near) return;
    $(".lens .m").style.setProperty("--img", url("model-" + who)); const u = $(".lens .u"); u.style.setProperty("--img", url((under === "pencil" ? "draw-" : "model-") + who)); u.classList.toggle("mid", under === "mesh"); u.classList.toggle("line", under === "pencil");
    apart(); round();
  };
  all(".who button").forEach(b => { b.onclick = () => { who = b.dataset.who; show(); spin(.9); }; }); all(".under button").forEach(b => { b.onclick = () => { under = b.dataset.u; show(); }; });
  show(); new IntersectionObserver((e, o) => { if (e.at(-1).isIntersecting) { o.disconnect(); near = true; show(); } }, { rootMargin: "700px" }).observe(lens);
  let pulled = false; slide.addEventListener("input", () => { pulled = true; apart(); });
  const pull = (to, ms, then) => { const from = +slide.value; loop(t => { if (pulled) return false; const u = Math.min(1, t / ms), k = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; slide.value = from + (to - from) * k; apart(); if (u === 1) { then?.(); return false; } }); };
  seen(slide, () => { spin(.9); if (!calm) pull(18, 1500, () => setTimeout(() => pull(5, 1200), 900)); });
  disc.addEventListener("pointerdown", e => { if (e.button) return; held = true; vel = 0; lx = e.clientX; disc.setPointerCapture(e.pointerId); });
  disc.addEventListener("pointermove", e => { if (!held) return; const d = (e.clientX - lx) / disc.clientWidth * 24; lx = e.clientX; turn += d; vel = d; round(); });
  const drop = () => { if (held) { held = false; spin(vel); } }; disc.addEventListener("pointerup", drop); disc.addEventListener("pointercancel", drop);
  disc.addEventListener("keydown", e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); turn = Math.round(turn) + d; round(); } });

  /* rain worries */
  let n = 0; const fret = () => { $(".worry .no").textContent = `Rain’s worry number ${n + 1}`; const q = $(".worry .q"), f = $(".worry .face"); q.textContent = WORRIES[n % WORRIES.length]; if (n) { q.classList.remove("in"); f.classList.remove("shake"); void q.offsetWidth; q.classList.add("in"); f.classList.add("shake"); } n++; };
  fret(); $(".again-w").onclick = fret;
}
