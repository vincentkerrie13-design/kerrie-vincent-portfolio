/* Routing, media tags, video playback and the message form.
   Nothing in here decides how anything looks. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const byId = Object.fromEntries(WORK.map(p => [p.id, p]));
const typeName = Object.fromEntries(TYPES.map(t => [t.id, t.name]));
const inType = (p, t) => t === "all" || p.types.includes(t);
const countOf = t => WORK.filter(p => inType(p, t)).length;
const link = p => `#p-${p.id}`;
const kindOf = p => p.types.map(t => typeName[t]).join(", ");
const calm = matchMedia("(prefers-reduced-motion: reduce)");

/* The way to the real website: big, in the opening of every case study and again at the end.
   The published site opens it in the same tab, where a button on the website brings you back. */
const visitTag = ([label, url]) => `<a class="visit" href="${url}" ${url[0] === "#" || (NEAR && url.startsWith("sites/")) ? "" : 'target="_blank" rel="noopener"'}><span>${label}</span><svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M6 18 18 6M8 6h10v10"/></svg></a>`;

function mediaTag(m, { eager = false, alt = m.cap } = {}) {
  if (m.kind === "f") return `<video src="${m.src}" poster="${m.poster}" width="${m.w}" height="${m.h}" controls playsinline preload="metadata" aria-label="${alt}">${m.subs ? `<track kind="captions" srclang="en" label="English" src="${m.subs}">` : ""}</video>`;
  return m.kind === "v"
    ? `<video data-auto src="${m.src}" poster="${m.poster}" width="${m.w}" height="${m.h}" muted loop playsinline preload="${eager ? "metadata" : "none"}" aria-label="${alt}"></video>`
    : `<img src="${m.src}" width="${m.w}" height="${m.h}" alt="${alt}" ${eager ? "" : 'loading="lazy"'} decoding="async">`;
}

/* Films play only while on screen, and never when the viewer has paused motion. */
let paused = calm.matches;
function sync(v) {
  if (v.dataset.on && !paused) v.play().catch(() => {});
  else v.pause();
}
const seen = new IntersectionObserver(es => es.forEach(e => {
  e.target.dataset.on = e.isIntersecting ? "1" : "";
  sync(e.target);
}), { threshold: 0.2 });
function watchVideos(root = document) {
  $$("video[data-auto]", root).forEach(v => { if (!v.dataset.w) { v.dataset.w = 1; seen.observe(v); } });
}
function setPaused(p) {
  paused = p; dispatchEvent(new Event("paused"));
  $$("[data-pause]").forEach(b => { b.textContent = p ? "Play films" : "Pause films"; });
  $$("video[data-auto]").forEach(sync);
  if (p) playClip(null);
}
/* Pictures in the grid stay still. A five-second clip fades in over one while you point at it or reach it with the keyboard.
   Touch screens can't hover, so there the picture nearest the middle plays. One clip at a time, and none while films are paused. */
let clip = null;
function playClip(pic) {
  if (clip === pic) return;
  if (clip) { const old = clip; old.classList.remove("on"); setTimeout(() => { if (clip !== old) old.querySelector("video")?.pause(); }, 220); }
  clip = pic && !paused ? pic : null;
  if (!clip || !clip.dataset.clip) return;
  let v = clip.querySelector("video");
  if (!v) {
    v = Object.assign(document.createElement("video"), { muted: true, loop: true, playsInline: true, preload: "auto", src: clip.dataset.clip });
    v.setAttribute("aria-hidden", "true"); v.tabIndex = -1;
    clip.querySelector("img").after(v);
  }
  const mine = clip;
  try { v.currentTime = 0; } catch {}
  v.play().then(() => { if (clip === mine) mine.classList.add("on"); else v.pause(); }).catch(() => {});
}
function startClips(grid) {
  const picOf = t => t.closest?.("#grid :is(a, .open)")?.querySelector(".pic");
  grid.addEventListener("pointerover", e => { if (e.pointerType === "mouse") playClip(picOf(e.target)); });
  grid.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") playClip(null); });
  grid.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) playClip(picOf(e.target)); });
  grid.addEventListener("focusout", () => playClip(null));
  addEventListener("hashchange", () => playClip(null));
  if (matchMedia("(hover: hover)").matches) return;
  let wait = 0;
  addEventListener("scroll", () => {
    clearTimeout(wait);
    wait = setTimeout(() => {
      const mid = innerHeight * .5;
      const near = $$(".pic", grid).map(p => { const r = p.getBoundingClientRect(); return { p, d: r.height ? Math.abs(r.top + r.height / 2 - mid) : 1e9 }; }).sort((a, b) => a.d - b.d)[0];
      playClip(near && near.d < innerHeight * .3 ? near.p : null);
    }, 160);
  }, { passive: true });
}
document.addEventListener("click", e => { if (e.target.closest("[data-pause]")) setPaused(!paused); });

/* Routes are plain hashes so every project has its own link: #p-umbra, #type-ai, #about, #message */
let lastY = 0, view = null;
function startRouter({ renderCase, onHome, onType, go, swap = f => f() }) {
  const home = $("#home"), kase = $("#case");
  const jump = go || (y => scrollTo({ top: y, behavior: "instant" }));
  let homeY = 0;
  addEventListener("scroll", () => { if (view === "home" && !home.hidden && !location.hash.startsWith("#p-")) homeY = scrollY; }, { passive: true });
  function route(first) {
    const h = location.hash.slice(1);
    const p = h.startsWith("p-") && byId[h.slice(2)];
    if (p) {
      if (view === "home") lastY = homeY;
      view = "case";
      home.hidden = true; kase.hidden = false;
      const n = WORK.indexOf(p);
      renderCase(p, WORK[(n + WORK.length - 1) % WORK.length], WORK[(n + 1) % WORK.length]);
      document.title = `${p.name}, Kerrie Vincent`;
      watchVideos(kase); jump(0);
      if (first !== true) $("h1", kase)?.focus({ preventScroll: true });
    } else {
      const back = view === "case";
      view = "home";
      $$("video", kase).forEach(v => seen.unobserve(v));
      kase.hidden = true; kase.innerHTML = ""; home.hidden = false;
      document.title = document.documentElement.dataset.title;
      onHome?.(back);
      if (h.startsWith("type-") && (typeName[h.slice(5)] || h === "type-all")) { onType(h.slice(5)); if (back) jump(lastY); }
      else if (h === "about" || h === "message" || h === "work") {
        const el = document.getElementById(h);
        jump(el.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0) - (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0));
      } else if (back && h !== "home") jump(lastY);
      else if (first !== true) jump(0);
    }
    $$("[data-nav]").forEach(a => {
      const on = a.getAttribute("href") === "#" + (h || "home") || (a.dataset.nav === "work" && (!h || h === "home" || !!p || h.startsWith("type-")));
      on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    });
  }
  history.scrollRestoration = "manual";
  addEventListener("hashchange", () => swap(() => route()));
  /* a second click on the same link should still take you there */
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute("href") === location.hash) { e.preventDefault(); route(); }
  });
  route(true);
}

/* The form opens the visitor’s own email app with the message already written. If nothing opens, they can copy it. */
const MAIL = "kerrielouisedesign@outlook.com";
const FORM = `
<form id="form">
  <p class="madlib">
    Hi, my name is <label><span class="vh">Your name</span><input id="f-who" autocomplete="name" placeholder="your name" required></label>
    and I would love to talk about <span class="nb"><label><span class="vh">What you want to talk about</span><input id="f-what" placeholder="your project" required></label>.</span>
    You can contact me at <span class="nb"><label><span class="vh">Your email address</span><input id="f-mail" type="email" autocomplete="email" placeholder="your email" required></label>.</span> Thanks!
  </p>
  <label class="ok"><input id="f-ok" type="checkbox" required> <span>I’m happy for Kerrie to use these details to reply to my message.</span></label>
  <button class="btn">Send my message</button>
  <div id="sent" tabindex="-1" hidden><p></p><small>Your email app should open with this ready to send. If it doesn’t, copy the message and email <a href="mailto:${MAIL}">${MAIL}</a>.</small><button type="button" class="btn">Copy message</button></div>
</form>`;
function startForm() {
  $("#formhere").innerHTML = FORM;
  const f = $("#form"), out = $("#sent");
  f.addEventListener("submit", e => {
    e.preventDefault();
    const text = `Hi, my name is ${$("#f-who").value.trim()} and I would love to talk about ${$("#f-what").value.trim()}. You can contact me at ${$("#f-mail").value.trim()}. Thanks!`;
    out.hidden = false;
    $("p", out).textContent = text;
    $("button", out).onclick = async ev => {
      try { await navigator.clipboard.writeText(text); ev.target.textContent = "Copied"; }
      catch { ev.target.textContent = "Select the text to copy it"; }
    };
    out.focus();
    const go = document.createElement("a");
    go.href = `mailto:${MAIL}?subject=${encodeURIComponent("Hello from " + $("#f-who").value.trim())}&body=${encodeURIComponent(text)}`;
    go.click();
  });
}
