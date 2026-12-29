/* Pick a type of work and the grid shows that work. All work is the list of projects. Every other type shows
   its own pieces (PIECES in data.js), and each one opens in the player without leaving the page. */
import { hasGL } from "./glossy.js";
import { clovers } from "./shapes.js";
import { openPiece } from "./viewer.js";
import { demo } from "./demos.js";
import * as rayban from "./rb/story.js";
import * as motion from "./motion.js";
import * as factory from "./story-elearning.js";
import * as feline from "./hof/story.js";
import * as bright from "./bright/story.js";
import { STEP, animate } from "./how-icons.js";
import { swirl } from "./swirl.js";
import "./roll.js";
/* long case studies: each file knows which project it tells */
const LONG = [rayban, factory, feline, bright], storyOf = id => LONG.find(s => s.hasStory(id));
const hasStory = id => !!storyOf(id), closeStory = () => LONG.forEach(s => s.closeStory()), tickStory = dt => LONG.forEach(s => s.tickStory(dt));
const openStory = (el, p, ...rest) => { closeStory(); storyOf(p.id).openStory(el, p, ...rest); };

const css = getComputedStyle(document.documentElement);
/* every project brings its own colour: --p-<id> behind, and the colour of the words on it */
WORK.forEach(p => document.documentElement.style.setProperty(`--p-${p.id}`, p.hero[0]));
const ON = k => k.startsWith("p-") ? byId[k.slice(2)].hero[1] : k === "pair" ? css.getPropertyValue("--pair-on").trim() : k === "elearning" || k === "3d" ? "#fff" : "#111";
const BLURB = {
  brand: "One clear idea, then the type, colour and packaging that carry it.",
  elearning: "Four short courses, and the activities inside them.",
  decks: "Slides that make one point each.",
  websites: "Scrolling stories, 3D product pages and campaign sites.",
  animation: "Every film in one place. Press play and watch it here.",
  "3d": "Characters, products and props, one card for each model."
};
byId["the-factory-itself"] = byId["elearning-factory"];   /* old links */
byId["house-of-feline-film"] = byId["house-of-feline"];
const picked = new Set();      /* the types this visitor has shown interest in */

/* ---------- page ---------- */

/* the filter: under the headline on tablets and phones, and a bar that stays with the grid everywhere */
const pills = `<button type="button" class="pill" data-type="all" aria-pressed="true">All work</button>` + TYPES.map(t => `<button type="button" class="pill" data-type="${t.id}" aria-pressed="false">${svg(t.id)}${t.name}</button>`).join("");
$("#types").innerHTML = pills; $("#pick").innerHTML = pills;
/* on phones the same choice is one drop-down, in the same two places */
const CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg>', TICK = '<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l5 5 9-11"/></svg>';
["#pick", "#types"].forEach((at, k) => $(at).insertAdjacentHTML("afterend", `<div class="drop"><button type="button" class="drop-now" aria-expanded="false" aria-controls="drop-${k}"><span>Type of work</span><b></b>${CHEV}</button><ul id="drop-${k}" hidden>${[{ id: "all", name: "All work" }, ...TYPES].map(t => `<li><button type="button" data-type="${t.id}">${t.id === "all" ? "<i></i>" : svg(t.id)}${t.name}${TICK}</button></li>`).join("")}</ul></div>`));
const shut = back => document.querySelectorAll(".drop").forEach(d => {
  const b = d.querySelector(".drop-now");
  if (b.getAttribute("aria-expanded") === "false") return;
  b.setAttribute("aria-expanded", "false"); d.querySelector("ul").hidden = true;
  if (back) b.focus({ preventScroll: true });
});
document.addEventListener("click", e => {
  const now = e.target.closest(".drop-now"), pick = e.target.closest(".drop li button"), open = now?.getAttribute("aria-expanded") === "true";
  shut(!!pick);
  if (pick) { show(pick.dataset.type, true); return; }
  if (!now || open) return;
  const list = now.nextElementSibling;
  now.setAttribute("aria-expanded", "true"); list.hidden = false;
  const over = list.getBoundingClientRect().bottom + 16 - innerHeight;      /* bring the whole list into view */
  if (over > 0 && now.closest(".hero")) lenis ? lenis.scrollTo(scrollY + over, { duration: .5 }) : scrollBy(0, over);
});
document.addEventListener("keydown", e => {
  const d = e.target.closest?.(".drop"); if (!d) return;
  if (e.key === "Escape") return shut(true);
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  e.preventDefault();
  if (d.querySelector("ul").hidden) d.querySelector(".drop-now").click();
  const all = [...d.querySelectorAll("li button")], at = all.indexOf(document.activeElement);
  all[at < 0 ? Math.max(0, all.findIndex(b => b.getAttribute("aria-current"))) : (at + (e.key === "ArrowDown" ? 1 : -1) + all.length) % all.length].focus();
});
document.addEventListener("focusout", e => { const d = e.target.closest?.(".drop"); if (d && e.relatedTarget && !d.contains(e.relatedTarget)) shut(); });
$("#f-types").innerHTML = TYPES.map(t => `<li><a href="#type-${t.id}">${t.name}</a></li>`).join("");

const PLAY = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>';
$("#grid").innerHTML = WORK.map((p, n) => `<li data-id="${p.id}"><a href="${link(p)}"><span class="pic" data-clip="g/${p.card.file}.mp4"><img src="g/${p.card.file}.webp" alt="" width="1280" height="720" ${n < 2 ? "" : 'loading="lazy"'} decoding="async"><i class="kind" title="${typeName[p.card.icon]}">${svg(p.card.icon)}</i></span><b>${p.name}</b><small><strong>${p.card.skill}.</strong> ${p.tag}</small></a></li>`).join("")
  + PIECES.map((p, n) => `<li class="piece" data-t="${p.type}" hidden><button type="button" class="open" data-n="${n}" aria-label="${p.say}: ${p.name}"><span class="pic" ${p.clip ? `data-clip="${p.clip}"` : ""}><img src="${p.img}" alt="" width="1280" height="720" loading="lazy" decoding="async"><span class="go">${p.say === "Play" ? PLAY : ""}${p.say}${p.time ? ` <em>${p.time}</em>` : ""}</span></span></button><b>${p.name}</b><small>${p.line}</small><a class="more" href="${link(byId[p.of])}" aria-label="View full project: ${byId[p.of].name}">View full project</a></li>`).join("")
  + `<li class="soon piece" data-t="decks" hidden><p>Work coming soon</p></li>`;
$("#grid").addEventListener("click", e => { const b = e.target.closest(".open"); if (b) openPiece(PIECES[b.dataset.n], b); });
startClips($("#grid"));

/* The three icons live in how-icons.js. To use a film instead, put it in m/ and add anim: "m/<file>" to the point in data.js. */
$("#how").insertAdjacentHTML("beforeend", HOW.map(([h, t, anim], k) => `<div class="step"><span class="moving" data-placeholder="${k + 1}">${!anim ? `<svg viewBox="0 0 100 100" aria-hidden="true">${STEP[k]}</svg>` : /\.(mp4|webm)$/.test(anim) ? `<video data-auto src="${anim}" muted loop playsinline aria-hidden="true"></video>` : `<img src="${anim}" alt="">`}</span><h3>${h}</h3><p>${t}</p></div>`).join(""));
animate($("#how"));
startForm();
motion.wordmark($(".wordmark"), "Vincent & Vincent");

let type = "all", touched = false;
$("#f-what").addEventListener("input", () => { touched = true; });
function stack() {
  const mine = [...picked].slice(innerWidth < 600 ? -1 : -2).map(id => TYPES.find(t => t.id === id));   /* the latest, so the sentence stays a sentence */
  const words = mine.map(t => t.name).join(", ").replace(/, ([^,]*)$/, " and $1");
  $("#stackline").textContent = mine.length
    ? `You were just looking at ${words}, so ${mine.length > 1 ? "they’re" : "it’s"} already in the message. Change it if you like.`
    : "Not sure where your project fits? Write it down anyway and I’ll work it out.";
  if (!touched) $("#f-what").value = words;
}
function show(t, move) {
  type = t;
  if (t !== "all") { picked.delete(t); picked.add(t); }
  $$(".pills button").forEach(b => { const on = b.dataset.type === t; b.setAttribute("aria-pressed", on); if (on && b.closest("#types")) { const bar = $("#types"); bar.scrollTo({ left: b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2, behavior: "instant" }); } });
  $$(".drop li button").forEach(b => b.dataset.type === t ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
  $$(".drop-now b").forEach(b => { b.textContent = t === "all" ? "All work" : typeName[t]; });
  playClip(null);
  $$("#grid li").forEach(li => { li.hidden = t === "all" ? !!li.dataset.t : li.dataset.t !== t; });
  $("#shelf-h").textContent = t === "all" ? "All work" : typeName[t];
  $("#shelf-p").textContent = t === "all" ? `${WORK.length} projects. Pick a type above to see the pieces on their own.` : BLURB[t];
  motion.filtered();
  if (move) go(workTop());
  stack();
}
document.addEventListener("click", e => { const b = e.target.closest(".pills button"); if (b) show(b.dataset.type === type ? "all" : b.dataset.type, true); });

function renderCase(p, prev, next) {
  picked.add(p.types[0]);
  /* on a project page the hovers use that project's own colours */
  root.style.setProperty("--hv", `var(--p-${p.id})`); root.style.setProperty("--hv-on", ON(`p-${p.id}`));
  $("#case").classList.toggle("long", hasStory(p.id));
  if (hasStory(p.id)) { openStory($("#case"), p, prev, next, { link, tint: () => { head.dataset.now = ""; tint(); } }); stack(); motion.story($("#case")); return; }
  closeStory();
  const own = `p-${p.id}`, m = p.film || p.cover, n = `p-${next.id}`, visit = p.links ? p.links.map(l => visitTag(l)).join("") : "";
  $("#case").innerHTML = `
    <div class="top g" data-ground="${own}" style="--c:var(--${own});--on:${ON(own)}">
      <div><h1 tabindex="-1">${p.name}</h1><p>${p.desc}</p>${usedTag(p.tools)}${visit}</div>
    </div>
    <div class="body g" data-ground="paper">
      ${m ? `<div class="big ${m.w / m.h > 1.5 ? "wide" : ""}">${mediaTag(m, { eager: true })}</div>` : ""}
      ${p.demo ? `<div class="live"></div>` : ""}
      <div class="story">
        ${p.parts.map(([h, t]) => `<div><h2>${h}</h2><p>${t}</p></div>`).join("")}
        <div><h2>Made with</h2><p>${p.tools.join(", ")}</p></div>
      </div>
      ${p.stages ? `<div class="made-in-stages"></div>` : ""}
      ${(p.gallery || []).map(([h, list]) => `<section class="shots"><h2>${h}</h2><ul>${list.map(([f, still, name]) => `<li><video data-auto src="${f}.mp4" poster="${f}.${still}" muted loop playsinline preload="none" aria-label="${name}"></video><b>${name}</b></li>`).join("")}</ul></section>`).join("")}
      ${(p.media || []).map((x, k, all) => `<figure class="${k === all.length - 1 && k % 2 === 0 ? "last" : ""}"><div class="pic ${x.w / x.h < 1.5 ? "sq" : ""}">${mediaTag(x)}</div><figcaption>${x.cap}</figcaption></figure>`).join("")}
      ${visit ? `<div class="again">${visit}</div>` : ""}
      ${p.note ? `<p class="note">${p.note}</p>` : ""}
    </div>
    <nav class="turn g" aria-label="More projects" data-ground="${n}" style="--c:var(--${n});--on:${ON(n)}">
      <a href="#work"><span>Back to</span>All work</a><a href="${link(prev)}"><span>Previous</span>${prev.name}</a><a href="${link(next)}"><span>Next</span>${next.name}</a>
    </nav>`;
  if (p.demo) demo(p.demo, $("#case .live"));
  if (p.stages) import("./robots/stages.js").then(m => { const box = $("#case .made-in-stages"); if (box) m.stages(box); });
  stack(); motion.project($("#case"));
}

/* ---------- the menu on phones ---------- */
const burger = $(".burger"), behind = [$("main"), $("footer"), $(".skip"), $("header .mark")], phone = matchMedia("(max-width: 599px)");
function menu(open, back) {
  if (open === (burger.getAttribute("aria-expanded") === "true")) return;
  burger.setAttribute("aria-expanded", open); burger.setAttribute("aria-label", open ? "Close menu" : "Menu");
  document.documentElement.classList.toggle("menu-open", open);
  behind.forEach(e => { e.inert = open; });
  open ? lenis?.stop() : lenis?.start();
  if (back) burger.focus({ preventScroll: true });
}
burger.addEventListener("click", () => menu(burger.getAttribute("aria-expanded") !== "true"));
$("#menu").addEventListener("click", e => { if (e.target.closest("a")) menu(false); });
addEventListener("keydown", e => { if (e.key === "Escape") menu(false, burger.getAttribute("aria-expanded") === "true"); });
phone.addEventListener("change", () => menu(false));

/* ---------- header takes the colour of the section under it ---------- */
const head = $("header"), headH = () => head.getBoundingClientRect().bottom, root = document.documentElement;
const stuck = () => parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
const workTop = () => $("#work").offsetTop - stuck() - (parseFloat(getComputedStyle($("#work")).scrollMarginTop) || 0);
/* the grid is measured from the real page width, so a scrollbar never pushes it off centre */
const measure = () => root.style.setProperty("--page", root.clientWidth + "px");
measure();
/* on small screens the filter bar arrives once the one under the headline has gone */
function dock() {
  root.classList.toggle("slim-head", scrollY > 24);
  const work = $("#work").getBoundingClientRect(), bar = $(".bar").offsetHeight;
  root.classList.toggle("docked", !$("#home").hidden && Math.max($("#pick").getBoundingClientRect().bottom, $(".hero .drop").getBoundingClientRect().bottom) < stuck() + bar && work.bottom > stuck() + bar + 40);
}
function tint() {
  const g = $$("[data-ground]:not(.slot)").filter(e => e.offsetParent !== null).findLast(e => e.getBoundingClientRect().top <= headH() / 2)?.dataset.ground || "paper";
  if (head.dataset.now === g) return;
  head.dataset.now = g;
  head.style.setProperty("--gr", `var(--${g})`); head.style.setProperty("--on", g === "paper" ? "#111" : ON(g));
}

let lenis = null;
if (!calm.matches) { lenis = window.lenis = new Lenis({ lerp: .16, autoRaf: false }); motion.follow(lenis); }
const go = y => { lenis ? (lenis.resize(), lenis.scrollTo(y, { immediate: true, force: true })) : scrollTo({ top: y, behavior: "instant" }); dock(); tint(); };

/* ---------- the shapes ---------- */
let pair = null;
if (hasGL()) {
  try { pair = clovers($(".stage"), calm.matches); } catch (e) { console.warn(e); }
}
if (!pair) document.documentElement.classList.add("flat");
else swirl($("#ink"), $(".hero"));
let near = false;
new IntersectionObserver(es => { near = es.at(-1).isIntersecting; }).observe($("#about"));

/* the introduction plays by itself the first time you reach it, then follows your scrolling */
const about = $("#about"), next = $("#how"), says = $(".stage .words");
const lines = motion.lines(says);
let told = calm.matches;
if (told) says.classList.add("told");
function intro(r) {
  if (!told && r.top < innerHeight * .45 && r.bottom > innerHeight * .5) { told = true; pair?.drop(); lines(); says.classList.add("told"); }
  const s = -r.top / innerHeight;
  if (!calm.matches) {
    const gone = Math.min(1, Math.max(0, (s - .16) / .24));
    says.style.opacity = 1 - gone; says.style.transform = gone ? `scale(${1 - gone * .06})` : ""; says.style.visibility = gone === 1 ? "hidden" : "";
  }
  return s;
}
let last = 0, clock = 0, once = 0;
function draw(dt) {
  clock += dt;
  if (calm.matches && once > 30) return;
  if (calm.matches) once++;
  if (near) {
    const s = intro(about.getBoundingClientRect()), rise = Math.min(1, Math.max(0, 1 - next.getBoundingClientRect().top / innerHeight));
    if (!calm.matches) next.style.setProperty("--arc", `${(innerHeight * .13 * (1 - rise * rise)).toFixed(1)}px`);
    pair?.draw(dt, clock, s, rise);
  }
}
function frame(now) { const dt = Math.min(.1, (now - last) / 1000 || .016); last = now; lenis?.raf(now); if (!window.__manual) { draw(dt); tickStory(Math.min(.05, dt)); } requestAnimationFrame(frame); }
window.__story = tickStory;
window.__draw = (n, step = 16) => { for (let i = 0; i < n; i++) draw(step / 1000); };
addEventListener("scroll", () => { dock(); tint(); once = 0; }, { passive: true });
addEventListener("resize", () => { measure(); dock(); tint(); once = 0; });

startRouter({ swap: motion.swap, renderCase, go, onType: t => show(t, view === "home" && !came), onHome(back) { came = back; root.style.removeProperty("--hv"); root.style.removeProperty("--hv-on"); stack(); watchVideos(); requestAnimationFrame(() => { dock(); tint(); motion.home(); }); } });
var came;
show(type, false);
dock(); tint(); setPaused(paused);
requestAnimationFrame(frame);
