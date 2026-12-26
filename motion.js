/* Movement for the page: words that fade in, pictures that wipe open, a running line of type, a label on the cursor
   and a grid picture that grows into its project page. GSAP does the moving. If it is missing, or the visitor
   wants less motion, nothing here runs and the page is simply still. */
const { gsap, ScrollTrigger } = window;
const go = !!gsap && !calm.matches;
const EASE = "power4.out", shut = "inset(100% 0% 0% 0% round 14px)", open = "inset(0% 0% 0% 0% round 14px)";
if (go) { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); }

/* ---------- words ---------- */
/* One entrance for the whole site: headings fade in word by word, everything else fades in as a block.
   Both drift up a little and come into focus. */
const HEAD = { opacity: 0, y: 22, filter: "blur(8px)" }, TEXT = { opacity: 0, y: 18, filter: "blur(4px)" };
const SEEN = { opacity: 1, y: 0, filter: "blur(0px)", ease: "power2.out", overwrite: true };

/* wraps each word once, keeping line breaks and spaces as they were */
function words(el) {
  if (el.querySelector(".ln")) return [...el.querySelectorAll(".ln")];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), texts = [];
  while (walk.nextNode()) texts.push(walk.currentNode);
  texts.forEach(n => n.replaceWith(...n.textContent.split(/(\s+)/).filter(Boolean).map(t =>
    t.trim() ? Object.assign(document.createElement("span"), { className: "ln", textContent: t }) : document.createTextNode(" "))));
  return [...el.querySelectorAll(".ln")];
}
function headline(el, o = {}) {
  if (!go || !el) return;
  gsap.fromTo(words(el), HEAD, { ...SEEN, duration: .9, stagger: .07, clearProps: "opacity,transform,filter", ...o });
}
function text(els, o = {}) {
  if (go) gsap.fromTo(els, TEXT, { ...SEEN, duration: .8, stagger: .08, clearProps: "opacity,transform,filter", ...o });
}
/* hide now, fade in the first time it is seen */
function later(root, heads, texts) {
  root.querySelectorAll(heads).forEach(h => { gsap.set(words(h), HEAD); when(h, () => headline(h)); });
  root.querySelectorAll(texts).forEach(t => { gsap.set(t, TEXT); when(t, k => text(t, { delay: Math.min(k, 6) * .08 })); });
}

/* ---------- things that arrive as you reach them ---------- */
const arrive = new Map();                       /* element: what to do the first time it is seen */
const eye = go && new IntersectionObserver(es => {
  const now = es.filter(e => e.isIntersecting && arrive.has(e.target));
  now.forEach((e, k) => { const f = arrive.get(e.target); arrive.delete(e.target); eye.unobserve(e.target); f(k); });
}, { rootMargin: "0px 0px -8% 0px" });
const when = (el, f) => { arrive.set(el, f); eye.observe(el); };

function wipe(box, text) {
  const pic = box.matches(".pic, .big") ? box : box.querySelector(".pic"), img = pic.querySelector("img, video");
  gsap.set(pic, { clipPath: shut }); gsap.set(img, { transformOrigin: "50% 100%", transform: "scale(1.3)" });
  if (text.length) gsap.set(text, { autoAlpha: 0, y: 16 });
  when(box, k => {
    const delay = Math.min(k, 5) * .09;
    gsap.to(pic, { clipPath: open, duration: 1, delay, ease: EASE, clearProps: "clipPath" });
    gsap.to(img, { transform: "scale(1)", duration: 1.3, delay, ease: EASE, clearProps: "transform,transformOrigin" });
    if (text.length) gsap.to(text, { autoAlpha: 1, y: 0, duration: .7, delay: delay + .25, stagger: .05, ease: "power3.out", clearProps: "all" });
  });
}

/* ---------- home ---------- */
let started = false;
const run = $("#run div");
run.innerHTML = [0, 1].map(() => `<span>${TYPES.map(t => t.name + svg(t.id)).join("")}</span>`).join("");

export function home() {
  if (!go) return;
  if (started) { ScrollTrigger.refresh(); return; }
  started = true;
  gsap.set([words($(".hero h1")), $$("#pick .pill, #types .pill, .drop-now"), $("#shelf-p"), words($("#shelf-h"))].flat(), { opacity: 0 });
  document.fonts.ready.then(() => {
    headline($(".hero h1"), { duration: 1.1, stagger: .1 });
    [$("#pick"), $("#types")].forEach(box => text(box.children, { delay: .45, stagger: .045, duration: .6 }));
    text(".drop-now", { delay: .45, duration: .6 });
    headline($("#shelf-h"), { delay: .7 }); text($("#shelf-p"), { delay: .85 });
  });
  $$("#grid li:not(.piece)").forEach(li => wipe(li, [li.querySelector("b"), li.querySelector("small")]));
  later($("#home"), ".how h2, .message h2", "#stats li, .how .moving, .how h3, .how .step p, #stackline, .madlib, .ok, #form > .btn");
  later($("footer"), ".none", ".feet h2, .feet li, .f-hello > a");

  /* the running line drifts on its own, and hurries when you scroll */
  let x = 0, push = 0, way = -1, seen = false;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe($("#run"));
  ScrollTrigger.create({ onUpdate: s => { const v = s.getVelocity(); if (Math.abs(v) > 20) { push = gsap.utils.clamp(-14, 14, v / 160); way = v > 0 ? -1 : 1; } } });
  gsap.ticker.add((t, ms) => {
    if (!seen || paused) return;
    const f = Math.min(ms, 50) / 16.7, half = run.scrollWidth / 2;
    push *= Math.pow(.93, f);
    x = gsap.utils.wrap(-half, 0, x + (way * 1.1 - push) * f);
    run.style.transform = `translate3d(${x}px,0,0)`;
  });
  label();
}

/* the introduction arrives line by line, on its own. Returns the function that starts it. */
export function lines(box) {
  if (!go) return () => {};
  const bits = [...box.querySelectorAll("h2, p")].flatMap(el => { if (el.querySelector("a")) return [el]; el.innerHTML = el.textContent.split(/(\s+)/).map(t => t.trim() ? `<span class="w">${t}</span>` : " ").join(""); return [...el.children]; });
  gsap.set(bits, { opacity: 0 });
  return () => {
    let y = null, line = -1;
    bits.forEach(b => { const top = Math.round(b.getBoundingClientRect().top); if (y === null || Math.abs(top - y) > 6) { line++; y = top; }
      gsap.fromTo(b, TEXT, { ...SEEN, duration: .8, delay: .55 + line * .28 }); });
  };
}

/* the name across the foot of the page: letters rise as it arrives and thin out under the cursor */
export function wordmark(el, text) {
  el.innerHTML = [...text].map(c => c === " " ? '<i class="gap"></i>' : `<span>${c === "&" ? "&amp;" : c}</span>`).join("");
  if (!go) return;
  const all = [...el.querySelectorAll("span")];
  gsap.fromTo(all, { yPercent: 105 }, { yPercent: 0, ease: "none", stagger: .04, scrollTrigger: { trigger: el, start: "top 100%", end: "bottom 98%", scrub: .5 } });
  const to = all.map(s => { const o = { w: 700 }; return gsap.quickTo(o, "w", { duration: .5, ease: "power3", onUpdate: () => { s.style.fontWeight = Math.round(o.w); } }); });
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (fine) {
    el.addEventListener("pointermove", e => all.forEach((s, k) => { const r = s.getBoundingClientRect(), d = Math.abs(e.clientX - r.left - r.width / 2) / innerWidth; to[k](300 + 500 * Math.min(1, d * 4)); }));
    el.addEventListener("pointerleave", () => to.forEach(f => f(700)));
  }
}

/* pictures already open just step in again when the list changes */
export function filtered() {
  if (!go || !started) return;
  const on = $$("#grid li:not([hidden])");
  gsap.fromTo(on.slice(0, 12), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: "power3.out", stagger: .035, overwrite: "auto", clearProps: "transform,opacity" });
  headline($("#shelf-h"), { duration: .6 }); text($("#shelf-p"), { duration: .6, delay: .1 });
  requestAnimationFrame(() => ScrollTrigger.refresh());
}

function label() {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const el = Object.assign(document.createElement("div"), { id: "cursor", innerHTML: "<b>View full project</b>" });
  el.setAttribute("aria-hidden", "true"); document.body.append(el);
  const X = gsap.quickTo(el, "x", { duration: .4, ease: "power3" }), Y = gsap.quickTo(el, "y", { duration: .4, ease: "power3" });
  let at = null;
  const check = () => {
    const pic = at && document.elementFromPoint(at.x, at.y)?.closest("#grid .pic"), on = !!pic && !pic.closest(".piece");
    if (on && !el.classList.contains("on")) { X(at.x, at.x); Y(at.y, at.y); }
    el.classList.toggle("on", on);
  };
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; at = { x: e.clientX, y: e.clientY }; check(); X(at.x); Y(at.y); }, { passive: true });
  addEventListener("scroll", check, { passive: true });
  addEventListener("hashchange", () => el.classList.remove("on"));
  document.documentElement.addEventListener("pointerleave", () => { at = null; check(); });
}

/* ---------- a project page ---------- */
let growing = false;
export function project(el) {
  if (!go) return;
  arrive.forEach((f, n) => { if (!n.isConnected) { arrive.delete(n); eye.unobserve(n); } });
  headline(el.querySelector("h1"), { delay: growing ? .15 : 0 });
  text(el.querySelectorAll(".top p, .top .visit"), { delay: .25 });
  later(el, ".story h2", ".story p, .again .visit, .note, .turn a");
  const big = el.querySelector(".big");
  if (big && !growing) wipe(big, []);
  el.querySelectorAll("figure").forEach(f => wipe(f, [f.querySelector("figcaption")]));
}

/* the long case studies move in their own way, so only words that nothing else is moving fade in */
export function story(el) {
  if (!go) return;
  arrive.forEach((f, n) => { if (!n.isConnected) { arrive.delete(n); eye.unobserve(n); } });
  el.querySelectorAll(".hof, .bright").forEach(n => n.shadowRoot && story(n.shadowRoot));   /* these two keep their styles sealed off */
  requestAnimationFrame(() => {
    const free = n => { for (let e = n; e && e !== el; e = e.parentElement) { const c = getComputedStyle(e); if (c.position === "sticky" || c.position === "absolute" || c.position === "fixed" || c.opacity !== "1" || c.transform !== "none" || e.getAttribute("style")?.match(/opacity|transform/)) return false; } return true; };
    [...el.querySelectorAll("h1, h2, h3, p, figcaption, .visit")].filter(n => !n.parentElement.closest("p, a, button, label, svg") && n.textContent.trim() && (!n.children.length || n.matches(".visit, p, h1, h2")) && free(n)).forEach(n => {
      gsap.set(n, TEXT); when(n, k => text(n, { delay: Math.min(k, 6) * .08 }));
    });
  });
}

/* the picture you chose becomes the picture at the top of the page */
const tile = id => $(`#grid li[data-id="${CSS.escape(id)}"] .pic`);
const inView = n => { if (!n || !n.offsetParent) return false; const r = n.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
let last = location.hash;
export function swap(f) {
  const from = last, to = location.hash; last = to;
  const id = h => h.startsWith("#p-") ? h.slice(3) : "";
  if (!go || !document.startViewTransition || document.hidden || !(id(from) || id(to)) || (id(from) && id(to))) return f();
  const opening = !!id(to), a = opening ? tile(id(to)) : $("#case .big"), named = [];
  const name = n => { if (inView(n)) { n.style.viewTransitionName = "shot"; named.push(n); return true; } return false; };
  const had = name(a);
  const vt = document.startViewTransition(() => {
    named.forEach(n => { n.style.viewTransitionName = ""; });
    growing = opening && had;
    f();
    if (had) name(opening ? $("#case .big") : tile(id(from)));
  });
  vt.finished.finally(() => { growing = false; named.forEach(n => { n.style.viewTransitionName = ""; }); });
  vt.ready.catch(() => {});
}
export function follow(lenis) { if (go) lenis.on("scroll", ScrollTrigger.update); }
