/* The player on the home page. A card opens here, plays all the way through, and leaves you two clear ways on:
   Close, back to where you were in the grid, or View full project. */
import { demo } from "./demos.js";
const TICK = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>', CROSS = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>', AGAIN = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.2-5.1M5 4v4h4"/></svg>';
const box = document.createElement("dialog");
box.id = "viewer"; box.setAttribute("aria-labelledby", "v-name");
document.body.append(box);
let from = null;

export function openPiece(p, card) {
  const w = byId[p.of], [bg, on] = w.hero, site = p.visit && w.links?.[0];
  from = card; playClip(null);
  box.style.cssText = `--c:${bg};--on:${on}`;
  box.className = p.kind;
  const ways = `${site ? `<a class="pill" href="${site[1]}" ${NEAR && site[1].startsWith("sites/") ? "" : 'target="_blank" rel="noopener"'}>${p.type === "elearning" ? "Take the course" : "Visit the website"}</a>` : ""}<a class="pill full" href="${link(w)}">View full project${TICK}</a>`;
  box.innerHTML = `<div class="v-stage"></div>
    <div class="v-bar"><div><h2 id="v-name">${p.name}</h2><p>${p.line}${p.note ? ` <small>${p.note}</small>` : ""}</p></div><div class="v-go">${ways}<button type="button" class="pill" data-close>Close${CROSS}</button></div></div>`;
  const stage = box.querySelector(".v-stage");
  if (p.kind === "film" || p.kind === "loop") {
    stage.innerHTML = `<div class="v-film"><video src="${p.src}" poster="${p.poster}" controls playsinline ${p.kind === "loop" ? "loop muted" : ""} aria-label="${p.name}">${p.subs ? `<track kind="captions" srclang="en" label="English" src="${p.subs}">` : ""}</video></div>`;
    const v = stage.querySelector("video");
    if (p.kind === "film") {
      const end = Object.assign(document.createElement("div"), { className: "v-end", hidden: true, innerHTML: `<p>${p.name}</p><div>${ways.replace('class="pill full"', 'class="pill full main"')}<button type="button" class="pill" data-again>Play again${AGAIN}</button><button type="button" class="pill" data-close>Close${CROSS}</button></div>` });
      v.after(end);
      v.addEventListener("ended", () => { if (document.fullscreenElement) document.exitFullscreen?.(); end.hidden = false; end.querySelector(".main").focus({ preventScroll: true }); });
      v.addEventListener("play", () => { end.hidden = true; });
      end.querySelector("[data-again]").onclick = () => { v.currentTime = 0; v.play(); v.focus(); };
    }
    v.play().catch(() => {});
  } else if (p.kind === "slides") {
    stage.innerHTML = `<div class="v-strip" tabindex="0" aria-label="Pictures">${p.pics.map(([s, c], k) => `<figure><img src="${s}" alt="${c}" ${k > 1 ? 'loading="lazy"' : ""}></figure>`).join("")}</div>
      <div class="v-step"><button type="button" class="pill" data-step="-1">Previous</button><p aria-live="polite"></p><button type="button" class="pill" data-step="1">Next</button></div>`;
    const strip = stage.querySelector(".v-strip"), say = stage.querySelector(".v-step p"), [back, on2] = stage.querySelectorAll("[data-step]");
    const at = () => Math.round(strip.scrollLeft / (strip.clientWidth || 1)), tell = () => { const k = at(); say.textContent = p.pics[k]?.[1].startsWith("Slide") ? p.pics[k][1] : `${p.pics[k]?.[1]}, ${k + 1} of ${p.pics.length}`; back.disabled = k === 0; on2.disabled = k === p.pics.length - 1; };
    const step = d => strip.scrollTo({ left: (at() + d) * strip.clientWidth, behavior: calm.matches ? "instant" : "smooth" });
    strip.addEventListener("scroll", tell, { passive: true });
    stage.querySelector(".v-step").onclick = e => { const b = e.target.closest("[data-step]"); if (b) step(+b.dataset.step); };
    strip.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); step(d); } };
    box.ready = tell;
  } else demo(p.demo, stage);
  document.documentElement.classList.add("viewing"); window.lenis?.stop();
  box.showModal(); box.scrollTop = 0; box.ready?.(); box.ready = null;
  box.querySelector(".v-bar [data-close]").focus({ preventScroll: true });
}
box.addEventListener("click", e => { if (e.target.closest("[data-close]")) box.close(); });
box.addEventListener("close", () => {
  box.querySelector("video")?.pause(); box.innerHTML = "";
  document.documentElement.classList.remove("viewing"); window.lenis?.start();
  if (from?.isConnected && from.offsetParent) from.focus({ preventScroll: true });
  from = null;
});
addEventListener("hashchange", () => { if (box.open) { from = null; box.close(); } });
