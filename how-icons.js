/* How I work: the three icons act out their line, quietly, one after another while the section is on screen, and again when pointed at.
   Clock: the hand runs on far too long. Blocks: they drop into a stack. Arrow: it comes back round and the tick is drawn. */
export const STEP = [
  '<circle class="face" cx="50" cy="50" r="38"/><path class="hour" d="M50 50l15 10"/><path class="hand" d="M50 50V28"/>',
  '<rect class="b1" x="14" y="52" width="32" height="32" rx="7"/><rect class="b2" x="54" y="52" width="32" height="32" rx="7"/><rect class="b3" x="34" y="13" width="32" height="32" rx="7"/>',
  '<path class="arc" d="M84 50a34 34 0 1 1-11-25"/><path class="tick" pathLength="1" stroke-dasharray="1" d="M34 48l14 14 36-38"/>'
];
export function animate(section) {
  const { gsap } = window; if (!gsap || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const steps = [...section.querySelectorAll(".step")], q = (n, s) => n.querySelector(s);
  const make = [
    n => gsap.timeline({ paused: true }).to(q(n, ".hand"), { rotation: "+=720", svgOrigin: "50 50", duration: 2.2, ease: "power2.inOut" }, 0).to(q(n, ".hour"), { rotation: "+=360", svgOrigin: "50 50", duration: 2.2, ease: "power2.inOut" }, 0),
    n => gsap.timeline({ paused: true }).to(n.querySelectorAll("rect"), { y: -70, opacity: 0, duration: .3, ease: "power2.in", stagger: { each: .06, from: "end" } }).to([".b1", ".b2", ".b3"].map(s => q(n, s)), { y: 0, opacity: 1, duration: .75, ease: "bounce.out", stagger: .2 }),
    n => gsap.timeline({ paused: true }).to(q(n, ".tick"), { strokeDashoffset: 1, opacity: 0, duration: .25, ease: "power1.in" }).to(q(n, ".arc"), { rotation: "+=360", svgOrigin: "50 50", duration: 1.1, ease: "power3.inOut" }, .1).set(q(n, ".tick"), { opacity: 1 }, 1).to(q(n, ".tick"), { strokeDashoffset: 0, duration: .5, ease: "power2.out" }, 1)
  ];
  const tl = steps.map((n, k) => make[k](n)), play = k => { if (!tl[k].isActive()) { tl[k].invalidate().restart(); } };
  let timer = 0, k = 0;
  new IntersectionObserver(([e]) => { clearInterval(timer); if (!e.isIntersecting) return; k = 0; const next = () => { if (!document.hidden && !paused) play(k++ % 3); }; setTimeout(next, 900); timer = setInterval(next, 2600); }, { threshold: .35 }).observe(section);
  steps.forEach((n, i) => n.addEventListener("pointerenter", () => play(i)));
}
