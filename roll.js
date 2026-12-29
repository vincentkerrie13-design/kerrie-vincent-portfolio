/* Every button's words roll over under the pointer, the same way the menu does. The words are wrapped the first time a
   button is pointed at, so nothing changes for touch, keyboards, screen readers or visitors who want less motion. */
const CSS = `.rl{display:inline-block;position:relative;overflow:clip;vertical-align:top}
.rl>span{display:inline-block;transition:transform .4s cubic-bezier(.23,1,.32,1)}
.rl::after{content:attr(data-t);content:attr(data-t) / "";position:absolute;left:0;top:100%;width:100%;transition:transform .4s cubic-bezier(.23,1,.32,1)}
.rl.up>span,.rl.up::after{transform:translateY(-100%)}`;
const can = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"), styled = new WeakSet();
function wrap(b) {
  const root = b.getRootNode();
  if (!styled.has(root)) { styled.add(root); (root.head || root).append(Object.assign(document.createElement("style"), { textContent: CSS })); }
  const from = b.matches(".visit") ? b.querySelector(":scope > span") || b : b.querySelector(".pic .go") || b;
  [...from.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim().length > 1).forEach(n => {
    const t = n.textContent.trim(), s = Object.assign(document.createElement("span"), { className: "rl" });
    s.dataset.t = t; s.append(Object.assign(document.createElement("span"), { textContent: t })); n.replaceWith(s);
  });
  return [...b.querySelectorAll(".rl")];
}
const hit = e => e.composedPath().find(n => n.matches?.("button, .pill, .btn, .visit"));
const hooked = new WeakSet();
function over(e) {
  if (!can.matches || e.pointerType === "touch") return;
  /* two case studies keep their styles sealed off, and moves inside them never reach the document, so listen in there too */
  e.composedPath().forEach(n => { if (n instanceof ShadowRoot && !hooked.has(n)) { hooked.add(n); n.addEventListener("pointerover", over); } });
  const b = hit(e); if (!b || b.disabled) return;
  const all = wrap(b); if (!all.length || all[0].classList.contains("up")) return;
  void b.offsetWidth;                              /* start from rest, so the first roll shows too */
  all.forEach(s => s.classList.add("up"));
  b.addEventListener("pointerleave", () => all.forEach(s => s.classList.remove("up")), { once: true });
}
document.addEventListener("pointerover", over);
