/* The way in: the work shapes flick past between the two names, stop on the clover, and the lilac lifts off the page.
   Once per visit, about two seconds, and any click, key or scroll skips it. */
(() => {
  const root = document.documentElement, el = document.getElementById("splash");
  let been = false; try { been = !!sessionStorage.getItem("vv-in"); sessionStorage.setItem("vv-in", "1"); } catch {}
  if (!el) return;
  if (been || !window.gsap || matchMedia("(prefers-reduced-motion: reduce)").matches || /^#(p-|type-|about|message|work)/.test(location.hash)) { el.remove(); root.classList.remove("splashing"); return; }
  const order = ["elearning", "decks", "websites", "animation", "3d", "brand"], hold = el.querySelector(".sp-shape"), t = gsap.timeline({ onComplete: done });
  hold.innerHTML = order.map(id => svg(id)).join("");
  const shapes = [...hold.children], names = el.querySelectorAll(".sp-name span");
  let over = false;
  function done() { if (over) return; over = true; root.classList.remove("splashing"); t.kill(); el.remove(); ["pointerdown", "keydown", "wheel"].forEach(e => removeEventListener(e, skip)); }
  function skip() { if (!over && t.time() < 1.75) t.timeScale(1).seek(1.75); }
  gsap.set(shapes, { autoAlpha: 0 }); gsap.set(names, { yPercent: 110 });
  t.to(names, { yPercent: 0, duration: .55, ease: "power4.out", stagger: .06 }, .05);
  shapes.forEach((s, k) => { const at = .2 + k * .17; t.set(s, { autoAlpha: 1 }, at).fromTo(s, { scale: .72, rotation: -28 }, { scale: 1, rotation: 0, duration: k === shapes.length - 1 ? .6 : .17, ease: k === shapes.length - 1 ? "back.out(2.2)" : "power2.out" }, at); if (k < shapes.length - 1) t.set(s, { autoAlpha: 0 }, at + .17); });
  t.to(el, { yPercent: -100, duration: .75, ease: "power4.inOut" }, 1.75).to(el, { borderBottomLeftRadius: "50% 18%", borderBottomRightRadius: "50% 18%", duration: .4, ease: "power2.in" }, 1.75);
  t.call(() => root.classList.remove("splashing"), null, 1.95);
  ["pointerdown", "keydown", "wheel"].forEach(e => addEventListener(e, skip, { passive: true }));
  setTimeout(done, 4500);
})();
