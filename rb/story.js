/* The Ray-Ban case study, laid out like every other project page, with the campaign's own scenes set between the pictures.
   Words and pictures live in story-rayban.js, the moving scenes in story-scenes.js, the glasses in story-tryon.js. */
import rayban from "./story-rayban.js";
import { SCENES, FONT, paint, forget, scenePic, clamp, seg, mix, out, io } from "./story-scenes.js";
const STORIES = { "ray-ban-rock-on": rayban };
export const hasStory = id => !!STORIES[id];
const root = document.documentElement;
let st = null;                                                  /* the open story */
const still = () => calm.matches || paused;

const canvas = (id, label) => `<canvas data-sc="${id}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}></canvas>`;
const figure = (m, cls = "") => `<figure class="${cls}"><div class="pic">${mediaTag(m)}</div><figcaption>${m.cap}</figcaption></figure>`;

export function openStory(el, p, prev, next, { link }) {
  closeStory();
  const d = STORIES[p.id], ac = new AbortController(), shot = n => p.media.find(m => m.src.includes(`/${n}.`)), row = a => a.map(n => figure(n.src ? n : shot(n))).join("");
  st = { el, d, p, ac, dirty: true, t: 0, vis: new Set() };
  const mark = `<svg viewBox="0 0 84 44" aria-hidden="true"><path d="${d.signature}" pathLength="1"/></svg>`;
  el.innerHTML = `<div class="story-page">
  <section class="rb-top" data-ground="brand">
    <canvas class="live" aria-hidden="true"></canvas>
    <div class="g words"><div><h1 tabindex="-1">${p.name}</h1><p>${p.desc}</p>${usedTag(p.tools)}${visitTag(p.links[0])}</div></div>
    <div class="hint"><p aria-live="polite"><span></span></p></div>
    <div class="g stage"><div class="spot"><img src="rb/rb-cut-red.webp" alt="A pair of red Wayfarers" draggable="false"></div></div>
    <div class="g do"><button type="button" class="btn try" hidden>Try them on</button></div>
  </section>

  <div class="body g" data-ground="paper">
    <div class="big wide">${mediaTag(p.film, { eager: true })}</div>
    <div class="story">${p.parts.map(([h, t]) => `<div><h2>${h}</h2><p>${t}</p></div>`).join("")}
      <div><h2>Made with</h2><p>${p.tools.join(", ")}</p></div></div>
    ${row(d.first)}
  </div>

  <section class="s-move" data-ground="3d"><div class="stick">
    <h2 class="vh">${d.merch.h}</h2>
    <span class="mv m1" aria-hidden="true">${d.moving[0]}</span><span class="mv m2" aria-hidden="true">${d.moving[1]}</span>
    <div class="shrink"><img src="${d.shrink}" alt="A frame from the film: red Wayfarers on dark red, Red hot. Zero apologies."></div>
    <div class="merch"><div class="fit"><img src="${d.merch.src}" width="2000" height="1125" alt="${d.merch.alt}"><img class="print" src="${d.merch.print}" alt=""></div></div>
    <div class="sign" aria-hidden="true">${mark.repeat(7)}</div>
  </div></section>

  <section class="s-web" data-ground="brand">
    <div class="loop" aria-hidden="true"><span>${(d.web.loop + "&ensp;").repeat(8)}</span></div>
    <div class="g devices"><div class="browser">${canvas("site")}</div><div class="phone">${canvas("site")}</div></div>
    <div class="g say"><h2>${d.web.h}</h2><div><p>${d.web.p}</p>${visitTag(p.links[0])}</div></div>
  </section>

  <section class="s-colour" data-ground="paper"><div class="g"><h2>${d.colourH}</h2><ul class="bars">${d.colours.map(c => `<li style="background:${c.bg};color:${c.ink}"><img src="rb/rb-front-${c.on}.webp" alt="" width="1266" height="389" loading="lazy"><b>${c.line}</b><span>${c.name}<br>${c.hex}</span></li>`).join("")}</ul></div></section>

  <section class="s-world" data-ground="paper"><div class="g"><h2>${d.world.h}</h2>${d.world.items.map(([n, cap, w, h]) => `<figure class="w-${n}"><div class="clip"><img src="rb/rb-mock-${n}.webp" width="${w}" height="${h}" alt="${cap}" loading="lazy"></div><figcaption>${cap}</figcaption></figure>`).join("")}</div></section>

  <section class="s-kit" data-ground="paper"><div class="g"><h2>${d.kitH}</h2><ul class="kit">${d.kit.map(([k, w]) => `<li class="w${w}">${canvas(k)}<p>${SCENES[k].name}</p></li>`).join("")}</ul></div></section>
  <div class="body g more" data-ground="paper">${row(d.more)}</div>

  <section class="s-phones" data-ground="3d"><div class="g"><h2>${d.phonesH}</h2></div><div class="phones" aria-hidden="true">${d.phones.map(k => `<div class="phone">${canvas(k)}</div>`).join("")}</div></section>

  <div class="body g end" data-ground="paper">${row(d.last)}<div class="again">${visitTag(p.links[0])}</div>${p.note ? `<p class="note">${p.note}</p>` : ""}</div>
  <nav class="turn g" aria-label="More projects" data-ground="p-${next.id}" style="--c:${next.hero[0]};--on:${next.hero[1]}"><a href="#work"><span>Back to</span>All work</a><a href="${link(prev)}"><span>Previous</span>${prev.name}</a><a href="${link(next)}"><span>Next</span>${next.name}</a></nav></div>`;

  const q = s => el.querySelector(s), qa = s => [...el.querySelectorAll(s)], on = (n, t, f, o) => n.addEventListener(t, f, { signal: ac.signal, ...o }), wake = () => { if (st) st.dirty = true; };
  Object.assign(st, { q, qa, hero: q(".rb-top"), move: q(".s-move"), pic: q(".shrink"), m1: q(".m1"), m2: q(".m2"), sign: q(".sign"), merch: q(".merch"), fit: q(".fit"), print: q(".print"), loop: q(".loop span"), web: q(".s-web"), browser: q(".browser"), phone: q(".devices .phone"), clips: qa(".clip") });
  st.scenes = qa("canvas[data-sc]").map(c => ({ el: c, id: c.dataset.sc, vis: false }));
  const load = s => { if (!s.load) { s.load = 1; (SCENES[s.id].pics || []).forEach(f => scenePic(f, wake)); } };
  st.io = new IntersectionObserver(es => es.forEach(e => { const s = st?.scenes.find(x => x.el === e.target); if (s) { s.vis = e.isIntersecting; if (s.vis) { load(s); st.dirty = true; } } else e.isIntersecting ? st?.vis.add(e.target) : st?.vis.delete(e.target); }), { rootMargin: "25% 0px" });
  [...st.scenes.map(s => s.el), st.hero, st.move, st.web, ...st.clips].forEach(e => st.io.observe(e));
  on(window, "resize", wake);
  const mine = st; document.fonts.load(FONT, "ROCK ON!").then(() => { forget(); mine.dirty = true; });

  const line = q(".hint span"), btn = q(".try");
  const say = s => { if (!mine.hero.isConnected) return; mine.hero.dataset.state = s; line.textContent = d.say[s] || ""; btn.textContent = s === "on" || s === "going" ? "Take them off" : "Try them on"; };
  on(btn, "click", () => { const g = mine.glasses; if (!g) return; g.mode === "on" || g.mode === "going" ? g.takeOff() : g.wear(); wake(); });
  import("./story-tryon.js").then(m => { if (mine !== st) return; mine.glasses = window.__glasses = m.tryOn(mine.hero, q(".spot"), q(".live"), { still, say, pic: d.view }); mine.glasses.listen(ac.signal); mine.hero.classList.add("gl"); btn.hidden = false; wake(); }).catch(() => {});
}
export function closeStory() {
  if (!st) return;
  st.ac.abort(); st.io?.disconnect(); st.glasses?.dispose(); st = null;
}

const prog = e => { const r = e.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
const enter = (e, a, b) => clamp((innerHeight * a - e.getBoundingClientRect().top) / (innerHeight * (a - b)));
/* where the signature sits on the T-shirt, as parts of the merch picture: centre x, centre y, width */
const TEE = [.4998, .4273, .1549];

export function tickStory(dt) {
  if (!st) return;
  if (!st.el.isConnected || st.el.hidden) return closeStory();
  const S = still(); if (S !== st.was) { st.was = S; st.el.firstElementChild.classList.toggle("still", S); st.dirty = true; }
  const g = st.glasses, dirty = st.dirty || g?.dirty, moved = st.y !== scrollY; st.dirty = false; if (g) g.dirty = false;
  if (S && !dirty && !moved) return;
  st.y = scrollY; if (!S) st.t += dt;
  const W = root.clientWidth, H = innerHeight, slim = W < 600, V = e => S || dirty || st.vis.has(e);

  if (g) { const b = st.hero.getBoundingClientRect(); if (g.mode === "on" && b.bottom < H * .5) g.takeOff(); if (b.bottom > 0) g.tick(dt); else if (g.mode !== "free") g.takeOff(true), g.tick(1); }

  if (V(st.move)) {
    /* the picture shrinks, the signature draws itself as the picture leaves, then it spins down onto the T-shirt */
    const p = S ? 1 : prog(st.move), q = io(seg(p, .02, .36)), tw = slim ? W * .7 : Math.min(W * (W < 1200 ? .52 : .34), H * .68), th = tw * (slim ? .8 : .66), F = W * (slim ? .15 : .125), k = mix(2.4, 1, q), gone = io(seg(p, .4, .53)), dx = 1 - q;
    st.pic.style.width = `${mix(W, tw, q)}px`; st.pic.style.height = `${mix(H, th, q)}px`; st.pic.style.opacity = 1 - gone; st.pic.style.transform = `translate(-50%,-50%) scale(${1 - gone * .12})`; st.pic.style.visibility = gone >= 1 ? "hidden" : "visible";
    const y = th / 2 + F * .46, leave = io(seg(p, .4, .56)) * W;
    for (const [m, s] of [[st.m1, 1], [st.m2, -1]]) { m.style.fontSize = `${F}px`; m.style.transform = `translate(-50%,-50%) translate(${s * dx * W * 1.5 - s * leave * 1.3}px,${-s * y * mix(.7, 1, q)}px) scale(${k})`; m.style.visibility = leave >= W ? "hidden" : "visible"; }
    const line = seg(p, .35, .5), fill = seg(p, .48, .55), up = io(seg(p, .56, .8)), fly = io(seg(p, .58, .86)), hit = seg(p, .86, .93);
    st.merch.style.transform = `translateY(${(1 - up) * 100}%)`;
    const fw = Math.max(W, H * 16 / 9), fh = fw * 9 / 16; st.fit.style.width = `${fw}px`; st.fit.style.height = `${fh}px`;
    const w0 = tw * .9, w1 = fw * TEE[2], x1 = W / 2 - fw / 2 + fw * TEE[0], y1 = H / 2 - fh / 2 + fh * TEE[1] + (1 - up) * H, x = mix(W / 2, x1, fly), yy = mix(H / 2, y1, fly) - Math.sin(fly * Math.PI) * H * .13, press = Math.sin(hit * Math.PI);
    Object.assign(st.sign.style, { width: `${w0}px`, opacity: line > 0 ? 1 - seg(p, .87, .91) : 0, transform: `translate(${x}px,${yy}px) translate(-50%,-50%) perspective(${W}px) rotateY(${fly * 720}deg) rotateZ(${mix(-4, 0, fly)}deg) scale(${mix(1, w1 / w0, fly) * (1 - press * .07)})` });
    st.sign.style.setProperty("--d", 1 - line); st.sign.style.setProperty("--f", fill); st.sign.classList.toggle("solid", fly > 0 && fly < 1);
    st.print.style.opacity = S ? 1 : seg(p, .855, .885);
  }
  if (V(st.web)) { const q = S ? 1 : out(enter(st.browser, 1.05, .3)), q2 = S ? 1 : out(enter(st.browser, .8, .15)); st.browser.style.transform = `translateX(${(1 - q) * -30}%) rotate(${(1 - q) * -4}deg)`; st.phone.style.transform = `translateY(${(1 - q2) * 90}%) rotate(${(1 - q2) * 12}deg)`; st.loop.style.transform = `translateX(${-(st.t * 2.4 % 12.5)}%)`; }
  for (const c of st.clips) if (V(c)) { const r = c.getBoundingClientRect(), v = clamp((H - r.top) / (H + r.height)); c.firstElementChild.style.transform = S ? "none" : `scale(1.1) translateY(${mix(-4, 4, v)}%)`; }
  st.scenes.forEach((s, i) => { if (s.vis && (!S || dirty || moved)) paint(s.el, s.id, S ? (s.id === "site" ? 0.95 : 3.8) : window.__scene ?? (st.t + (s.id === "loud" || s.id === "site" ? 0 : i * .7)) % 5); });
}
