/* Brightside case study: five characters, from the idea to the drawing to the model. A page module for the portfolio.
   Everything it needs is in this folder. Styles stay inside a shadow root, so nothing leaks into the rest of the site. */
export const hasStory = id => id === "fuse-and-juno";
const D = "bright/";
const CSS = `
.pg{--ink:#25364B;--teal:#087F83;--turq:#55C8BD;--coral:#F17F70;--plum:#59416F;--lime:#B7D95A;--cream:#FFF0D8;--gap:clamp(12px,1.8vw,34px);--ease:cubic-bezier(.2,.8,.2,1);overflow-x:clip;touch-action:manipulation;color:#111;font:500 clamp(19px,1.55vw,30px)/1.38 BG,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%}
*{box-sizing:border-box}a{color:inherit}button{font:inherit;color:inherit;touch-action:manipulation}
h1,h2,p,figure{margin:0;font-weight:500;font-size:inherit}h1,h2,.x{font:400 clamp(44px,6vw,118px)/.94 BX;letter-spacing:-.01em;text-wrap:balance}h1,h2{color:var(--ink)}
h1:focus{outline:none}:focus-visible{outline:3px solid var(--ink);outline-offset:4px}
main{padding:calc(var(--head,72px) + 24px) calc((100% - var(--content,94vw))/2) 0;display:flex;flex-direction:column;gap:var(--gap)}
.tile{position:relative;overflow:hidden;background:#e8efed}.tile>img,.tile>video,picture img{display:block;width:100%;height:100%;object-fit:cover}picture{display:block;height:100%}
.hero{background:var(--turq);aspect-ratio:2}
.intro{display:grid;grid-template-columns:1fr 1.25fr;gap:var(--gap);padding:clamp(30px,4.4vw,86px) 0 clamp(36px,5.4vw,104px)}.intro p{max-width:33em;text-wrap:pretty}.intro details p{margin-top:.8em}
summary{cursor:pointer;list-style:none;display:inline-flex;align-items:center;min-height:44px;margin-top:.7em;text-decoration:underline;text-underline-offset:.16em;text-decoration-thickness:.06em}summary::-webkit-details-marker{display:none}
.g{display:grid;grid-template-columns:1fr 1fr;gap:var(--gap)}.w{aspect-ratio:16/9}section{display:grid;gap:var(--gap)}
.mid{text-align:center;max-width:42em;margin:0 auto;padding:clamp(40px,5.4vw,108px) 0 clamp(10px,1.4vw,30px);text-wrap:balance}.mid h2+p{margin-top:.8em}
.btn{border:0;border-radius:99px;background:var(--ink);color:#fff;font-weight:700;min-height:60px;padding:0 1.3em;cursor:pointer;transition:transform .2s var(--ease),background-color .4s,color .4s}@media(hover:hover){.btn:hover{transform:scale(1.04)}}.btn:active{transform:scale(.97)}
/* lights */
.dark{aspect-ratio:2.45;background:var(--turq);transition:background-color .7s,opacity .6s,transform .9s var(--ease)!important}.dark .row{position:absolute;inset:3% 2.5% 23%;display:flex;align-items:flex-end;justify-content:space-between}
.dark figure{flex:1.1 1 0;min-width:0;height:100%;position:relative}.dark figure img{position:absolute;left:-7%;bottom:0;width:114%;height:100%;object-fit:contain;object-position:50% 100%;transition:filter .7s}
.dark figcaption{position:absolute;left:0;right:0;top:100%;margin-top:.5em;text-align:center;font:400 clamp(18px,2vw,40px)/1 BX;color:var(--ink);transition:opacity .4s}
.dark.off{background:var(--cream)}.dark.off figure img{filter:brightness(0) invert(18%) sepia(17%) saturate(1450%) hue-rotate(173deg) brightness(93%) contrast(91%)}.dark.off figcaption{opacity:0}
.dark .btn{position:absolute;left:50%;translate:-50% 0;bottom:3.4%}
/* eyes and colours */
.cap{position:absolute;left:clamp(18px,2.2vw,42px);right:clamp(18px,2.2vw,42px);z-index:2}.cap .x{font-size:clamp(28px,2.9vw,56px);line-height:1;color:inherit}.cap p+p{margin-top:.5em;max-width:24em}
.eyes{aspect-ratio:4/5;background:var(--ink);color:#fff;display:flex;flex-direction:column}.eyes img{flex:1 1 0;min-height:0;width:100%;height:auto!important;object-fit:cover}.eyes .cap{position:static;padding:clamp(18px,2.2vw,42px)}
.cols{aspect-ratio:4/5;display:flex;flex-direction:column;background:var(--cream);color:var(--ink)}.cols .cap{position:static;padding:clamp(18px,2.2vw,42px)}
.sw{flex:1;min-height:0;display:flex;flex-direction:column}.sw button{flex:1 1 0;min-height:44px;border:0;padding:0 clamp(18px,2.2vw,42px);background:var(--c);color:var(--t);font-weight:600;display:flex;align-items:center;justify-content:space-between;cursor:pointer;transition:flex-grow .5s var(--ease);text-align:left}.sw button[aria-pressed=true]{flex-grow:2.6}
.sw span{display:flex;height:100%;align-items:flex-end}.sw img{height:min(100%,7.4vw);width:auto;opacity:0;transform:translateY(30%) scale(.8);transition:opacity .3s,transform .5s var(--ease);margin-left:-.4em}.sw button[aria-pressed=true] img{opacity:1;transform:none}
/* wipes: one handle, three pictures */
.wipe{touch-action:pan-y;user-select:none;--a:0%;--b:0%;--at:0%}.wipe picture,.wipe .lay{position:absolute;inset:0}.wipe picture img,.wipe .lay{-webkit-user-drag:none}.wipe>:nth-child(2){clip-path:inset(0 calc(100% - var(--a)) 0 0)}.wipe>:nth-child(3){clip-path:inset(0 calc(100% - var(--b)) 0 0)}
.wipe i{position:absolute;top:0;bottom:0;left:clamp(36px,var(--at),calc(100% - 36px));width:4px;margin-left:-2px;background:var(--ink);pointer-events:none}.wipe i:after{content:"";position:absolute;left:50%;top:50%;width:64px;height:64px;translate:-50% -50%;border-radius:50%;background:var(--ink) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64' fill='none' stroke='%23fff' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M24 22 14 32l10 10M40 22l10 10-10 10'/%3E%3C/svg%3E")}
.wipe input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize;touch-action:pan-y}.wipe:has(input:focus-visible){outline:3px solid var(--ink);outline-offset:4px}
.draw{aspect-ratio:2200/860;background:#FFF8EC}
.steps{display:flex;justify-content:center;gap:clamp(8px,1vw,18px);flex-wrap:wrap}.steps button,.pick button{border:0;border-radius:99px;min-height:56px;padding:0 1.15em;background:#e6ecea;color:var(--ink);font-weight:600;cursor:pointer;transition:background-color .2s,color .2s}.pick button{background:var(--c);color:var(--t)}.steps button[aria-pressed=true],.pick button[aria-pressed=true]{background:var(--ink);color:#fff}
.boom{aspect-ratio:1.72;background:var(--cream)}.boom img{object-fit:contain!important;padding:2.5% 0}
.made{aspect-ratio:1/1.12;background:var(--c);transition:background-color .5s}.made .lay{background:var(--c);transition:background-color .5s}.made .lay img{width:100%;height:100%;object-fit:contain;object-position:50% 60%;padding:3% 0 9%}.made .lay:nth-child(1){background:#EADFD0}.made .lay:nth-child(2){background:#D5E9E5}
.tag{position:absolute;left:4%;top:3.4%;z-index:2;font:400 clamp(28px,2.9vw,56px)/1 BX;color:var(--ink);pointer-events:none}
.turnr{aspect-ratio:1/1.12;background:var(--c);transition:background-color .5s;touch-action:pan-y;cursor:grab;user-select:none}.turnr:active{cursor:grabbing}.turnr canvas{position:absolute;left:50%;top:4%;translate:-50% 0;height:91%;aspect-ratio:440/540}
/* cast */
.cast{display:grid;grid-template-columns:repeat(6,1fr);gap:var(--gap)}
.who{position:relative;grid-column:span 2;aspect-ratio:4/5;overflow:hidden;border:0;padding:0;background:var(--c);color:var(--t);text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}.who:nth-child(-n+2){grid-column:span 3}
.who:after{content:"";position:absolute;inset:80% 0 0;background:var(--b)}
.who>img{position:absolute;z-index:1;left:4%;width:92%;top:5%;height:82%;object-fit:contain;object-position:50% 100%;transform-origin:50% 100%;transition:transform .7s var(--ease);filter:drop-shadow(0 .5vw .4vw #25364b33)}
@media(hover:hover){.who:hover>img{transform:scale(1.03) rotate(-1deg)}}.who:active>img{transform:scale(.985)}
.flat{position:absolute;inset:0;z-index:2;background:var(--b);clip-path:circle(0% at var(--x,50%) var(--y,40%));transition:clip-path .65s var(--ease)}.who[aria-pressed=true] .flat{clip-path:circle(150% at var(--x,50%) var(--y,40%))}
.flat b{position:absolute;left:7%;right:7%;top:7%;color:var(--n);text-wrap:balance;font:400 clamp(28px,3.1vw,62px)/.98 BX}.who:nth-child(-n+2) .flat b{font-size:clamp(28px,4.6vw,92px)}.flat em{position:absolute;left:7%;right:7%;bottom:6%;font-style:normal;color:var(--n);text-wrap:pretty}
.name{position:absolute;z-index:1;left:5%;right:5%;bottom:0;height:12%;display:flex;justify-content:space-between;align-items:center;gap:1em;color:var(--n)}.name b{white-space:nowrap;font:400 clamp(22px,2.1vw,42px)/1 BX}.name i{font:600 clamp(17px,1.1vw,21px)/1 BG}.who:nth-child(-n+2) .name b{font-size:clamp(24px,2.9vw,56px)}
/* night */
.plan{background:var(--lime);color:var(--ink);display:flex;flex-direction:column;justify-content:space-between;gap:1em;padding:clamp(20px,2.6vw,50px)}.plan b{font-weight:600}.plan .x{font-size:clamp(28px,2.75vw,56px);line-height:1}.plan .btn{align-self:flex-start}.lair{grid-template-columns:2fr 1fr}.x.in{animation:pop .5s var(--ease)}@keyframes pop{from{transform:translateY(8%) scale(.94)}}
.shop{margin-top:1.1em}.visit{display:inline-flex;align-items:center;justify-content:space-between;gap:24px;padding:16px 20px 16px 28px;min-height:72px;border-radius:999px;background:var(--ink);color:var(--lime);font-weight:700;font-size:22px;line-height:28px;text-decoration:none}.used{--used:var(--ink);--used-on:var(--lime)} .visit svg{flex:none;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
footer{padding:clamp(40px,6vw,110px) calc((100% - var(--content,94vw))/2) clamp(40px,5vw,90px);font-size:13px;line-height:1.5;color:#5b606a}footer>*{max-width:46em}footer .visit{font-size:22px;color:var(--lime)}footer .shop{margin:0 0 2.4em;max-width:none;display:flex;justify-content:flex-end}
.pg.js .tile,.pg.js .who,.pg.js .mid,.pg.js .intro>*{opacity:0;transform:translateY(28px)}.pg.js .seen{opacity:1!important;transform:none!important;transition:opacity .6s,transform .9s var(--ease),background-color .5s}.pg.js .hero{opacity:1;transform:none}
@media(max-width:700px){
 .intro,.g,.lair{grid-template-columns:1fr}.intro{gap:12px}.hero{aspect-ratio:1400/1800}
 .dark{aspect-ratio:.6}.dark .row{inset:2% 3% 15%;flex-wrap:wrap;align-content:space-between;justify-content:center;align-items:stretch}.dark figure{flex:0 0 48%;height:30%}.dark figcaption{margin-top:.15em;font-size:19px}.dark figure img{left:0;width:100%}.dark .btn{bottom:2.6%}
 .eyes,.cols{aspect-ratio:auto}.eyes img{flex:none;aspect-ratio:3}.sw button{flex:none;height:58px;transition:height .5s var(--ease)}.sw button[aria-pressed=true]{height:104px}.sw img{height:min(100%,19vw);margin-left:-1em}
 .draw{aspect-ratio:1200/1720}.wipe i:after{width:52px;height:52px}.steps button,.pick button{min-height:48px;padding:0 1em}.pick,.steps{gap:8px}
 .boom{aspect-ratio:1.1}.boom img{padding:4%}
 .cast{grid-template-columns:1fr 1fr}.who,.who:nth-child(-n+2){grid-column:span 1}.who:nth-child(1){grid-column:span 2}.who:nth-child(n+2) .name i{display:none}.name b,.who:nth-child(-n+2) .name b{font-size:clamp(17px,4.9vw,26px)}.who:nth-child(1) .name b{font-size:34px}
 .flat b,.who:nth-child(-n+2) .flat b{font-size:clamp(21px,5.6vw,30px)}.flat em{font-size:17px;line-height:1.25;display:none}.who:nth-child(1) .flat b{font-size:44px}.who:nth-child(1) .flat em{display:block}
 .plan{gap:1.6em}.plan .x{font-size:32px;min-height:5em}
}
@media(min-width:701px) and (max-width:1050px){.who:nth-child(n+3) .name i{display:none}.who:nth-child(n+3) .flat em{font-size:16px}.eyes .cap p+p,.cols .cap p+p{font-size:17px}}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}}`;
const C = { teal: "#087F83", turq: "#55C8BD", coral: "#F17F70", plum: "#59416F", lime: "#B7D95A", cream: "#FFF0D8", navy: "#25364B", blush: "#FBD0C4", lilac: "#C9B3DB" };
const on = c => ["teal", "plum", "navy"].includes(c) ? "#fff" : C.navy;
// key, name, part, line, card colour, floor colour, description, a little more about them
const cast = [
  ["fuse", "Fuse", "The fixer", "I can fix that. I probably broke it.", "turq", "teal", "A coral robot fox balanced on one big wheel, with one tall ear, one ear folded on a hinge, and a tail of shells threaded on a glowing cord.", "Runs on one wheel and total confidence. The tail lights up when an idea arrives, good or not."],
  ["juno", "Juno", "The inventor", "It works. Stand back anyway.", "blush", "coral", "A girl with brown skin, freckles and one giant navy braid looped over her head like a handle, a pencil through it, and a coral smock with a tool pocket.", "Keeps a pencil in her braid and a spanner in her pocket. Has never once read the instructions."],
  ["bo", "Bo", "The racer", "I’m not late. I’m lapping you.", "cream", "turq", "A boy with swept navy hair, a lime hearing aid, a puffy turquoise jacket and a long coral scarf, in a round teal hover pod with a bumper ring.", "The scarf is there so you know which way he went."],
  ["blip", "Blip", "The tourist", "I came for the weekend. What is a week?", "lilac", "plum", "A lime alien whose head opens into seven soft teal-tipped petals, with one big eye, one small one, three legs in socks and sandals, and a camera.", "Three legs, six socks packed, four hundred photos of the same bench."],
  ["doc", "Dr Overthink", "The villain", "I have a plan. I have ninety plans.", "lime", "navy", "A tiny villain in a plum coat with a curly moustache, a very long list, and thought bubbles piled up where his hair should be.", "His thoughts outgrew his head years ago. Now they just float about, disagreeing."]];
const wears = { teal: ["fuse", "juno", "bo", "blip"], turq: ["fuse", "bo"], coral: ["fuse", "juno", "bo"], plum: ["blip", "doc"], lime: ["blip", "doc"], cream: ["fuse", "juno", "doc"], navy: ["bo", "juno"] };
const colours = [["teal", "Deep teal"], ["turq", "Soft turquoise"], ["coral", "Warm coral"], ["plum", "Deep plum"], ["lime", "Soft lime"], ["cream", "Warm cream"], ["navy", "Midnight navy"]];
const two = line => line.replace(". ", ".<br>");   // the two halves of a line start on their own rows
const skin = c => `--c:${C[c[4]]};--b:${C[c[5]]};--t:${on(c[4])};--n:${on(c[5])}`;
const plans = ["Move everyone’s phone charger to the other room. Just out of reach.", "Reply all. To everyone. Forever.", "Hide one sock from every pair. Keep them. Feel nothing.", "Tell the whole city “we need to talk”. Then go to bed.", "Put an empty milk carton back in every fridge.", "Start a group chat with everyone in Brightside. Never let anyone leave.", "Make every meeting an email. Then make every email a meeting.", "Say “you too” when the waiter says enjoy your meal. Think about it for nine years.", "Unmute everybody. At once. Without warning.", "Change the wifi password to “ask me nicely”. Nobody will.", "Take over the world by Tuesday. Is Tuesday good for everyone?", "Peel one corner off every sticky label. Leave the rest."];
const HTML = `<main id="top">
  <figure class="tile hero"><picture><source media="(max-width:700px)" srcset="${D}img/cast-s.webp"><img src="${D}img/cast.webp" width="2600" height="1300" fetchpriority="high" alt="The five Brightside characters in front of a big cream half sun: Dr Overthink with a head piled with thought bubbles, Juno with one giant braid looped over her head, Fuse the one-wheeled robot fox, Blip the petal-headed alien, and Bo in a hovering bumper pod."></picture></figure>
  <section class="intro"><h1 tabindex="-1">Brightside</h1><div>
    <p>A city above the clouds, and the five who live there. A fox robot who fixes things. The girl who built half of them. A boy nobody has beaten in a race. An alien on a very long weekend. And a villain who thinks so hard that his thoughts won’t fit in his head.</p>
    <p class="shop"></p>
    <details><summary>More information</summary>
      <p>Character design, art direction, 3D modelling, lighting, animation and copy. Brightside is my own project.</p>
      <p>Every character was drawn first, then built in Blender from the measurements of the drawing.</p>
    </details></div></section>
  <div class="cast" id="cast"></div>
  <section aria-labelledby="b-idea"><div class="mid"><h2 id="b-idea">Five strangers. One toy box.</h2><p>They have nothing in common, and they still have to look like a family. So I set the rules before I drew a single face. Rule one: you should know who it is in the dark.</p></div>
    <div class="tile dark off" id="dark"><div class="row"><figure><img src="${D}img/doc.webp" loading="lazy" alt="Dr Overthink"><figcaption>Dr Overthink</figcaption></figure><figure><img src="${D}img/juno.webp" loading="lazy" alt="Juno"><figcaption>Juno</figcaption></figure><figure><img src="${D}img/fuse.webp" loading="lazy" alt="Fuse"><figcaption>Fuse</figcaption></figure><figure><img src="${D}img/blip.webp" loading="lazy" alt="Blip"><figcaption>Blip</figcaption></figure><figure><img src="${D}img/bo.webp" loading="lazy" alt="Bo"><figcaption>Bo</figcaption></figure></div><button type="button" class="btn" id="lamp" aria-pressed="false">Lights on</button></div>
    <div class="g"><div class="tile eyes"><img src="${D}img/eyes-fuse.webp" width="1200" height="300" loading="lazy" alt="Fuse’s eyes, close up."><img src="${D}img/eyes-juno.webp" width="1200" height="300" loading="lazy" alt="Juno’s eyes, close up."><img src="${D}img/eyes-blip.webp" width="1200" height="300" loading="lazy" alt="Blip’s eyes, close up."><img src="${D}img/eyes-doc.webp" width="1200" height="300" loading="lazy" alt="Dr Overthink’s eyes, close up."><img src="${D}img/eyes-bo.webp" width="1200" height="300" loading="lazy" alt="Bo’s eyes, close up."><div class="cap"><p class="x">One eye, shared by five.</p><p>Same shape, same lid. The highlight in every eye is a sun coming up.</p></div></div>
      <div class="tile cols"><div class="cap"><p class="x">Seven colours, shared out.</p><p>Everyone leads with three. Press a colour to see who wears it.</p></div><div class="sw" id="sw"></div></div></div></section>
  <section aria-labelledby="b-draw"><div class="mid"><h2 id="b-draw">First, a pencil.</h2><p>Circles, a centre line, and a lot of rubbing out. Drag across the page to go from sketch to ink to colour.</p></div>
    <div class="tile wipe draw" id="draw"><picture><source media="(max-width:700px)" srcset="${D}d/sketch-s.webp"><img src="${D}d/sketch.webp" width="2200" height="860" loading="lazy" draggable="false" alt="Pencil sketches of all five characters, with construction circles and centre lines."></picture><picture><source media="(max-width:700px)" srcset="${D}d/ink-s.webp"><img src="${D}d/ink.webp" width="2200" height="860" loading="lazy" draggable="false" alt="The same five drawings in clean ink."></picture><picture><source media="(max-width:700px)" srcset="${D}d/colour-s.webp"><img src="${D}d/colour.webp" width="2200" height="860" loading="lazy" draggable="false" alt="The same five drawings in full colour."></picture><i></i><input type="range" min="0" max="200" value="0" aria-label="From sketch to ink to colour"></div><div class="steps" id="dsteps" role="group" aria-label="Drawing stages"><button type="button">Sketch</button><button type="button">Ink</button><button type="button">Colour</button></div></section>
  <section aria-labelledby="b-build"><div class="mid"><h2 id="b-build">Then, make it round.</h2><p>Each drawing became the plan for a model in Blender. Everything that moves is its own part, from the hinge in Fuse’s folded ear to the eight pieces of tail threaded on a glowing cord.</p></div>
    <figure class="tile boom"><img src="${D}img/parts.webp" width="1450" height="1540" loading="lazy" alt="Fuse taken apart in mid-air: ears, mask, neck spring, chest dial, arms, wheel and tail all floating apart."></figure>
    <div class="g"><div class="tile wipe made" id="made"><div class="lay"><img alt="" loading="lazy"></div><div class="lay"><img alt="" loading="lazy"></div><div class="lay"><img alt="" loading="lazy"></div><i></i><input type="range" min="0" max="200" value="0" aria-label="From clay to mesh to finished model"><span class="tag" aria-live="polite">Clay</span></div>
      <div class="tile turnr" id="spin" role="slider" tabindex="0" aria-label="Turn the character" aria-valuemin="0" aria-valuemax="348" aria-valuenow="0"><canvas width="660" height="810"></canvas><span class="tag">Spin me</span></div></div>
    <div class="steps pick" id="pick" role="group" aria-label="Choose a character"></div></section>
  <section aria-labelledby="b-out"><div class="mid"><h2 id="b-out">Then let them out.</h2><p>Fuse and Bo race to the end of the road. Fuse has one wheel. Bo has none. Nobody has worked out who is cheating.</p></div>
    <div class="tile w"><video src="${D}img/race.mp4" poster="${D}img/race.webp" muted loop playsinline preload="none" aria-label="Fuse on one wheel and Bo in the hover pod racing side by side past turquoise hills."></video></div>
    <div class="g lair"><div class="tile w"><video src="${D}img/night.mp4" poster="${D}img/night.webp" muted loop playsinline preload="none" aria-label="Dr Overthink at night in front of a full moon, thoughts spiralling up out of his head and a list of plans curling round the floor."></video></div>
      <div class="tile plan"><b id="no">Plan 91</b><p class="x" id="plan" aria-live="polite"></p><button type="button" class="btn" id="think">Overthink it again</button></div></div></section>
</main><footer><p class="shop"></p><p>Brightside, Fuse, Juno, Bo, Blip and Dr Overthink are original characters. Type: Bagel Fat One and Familjen Grotesk, both open source.</p></footer>`;
let st = null;
export function openStory(el, p, prev, next, { link }) {
  closeStory();
  if (!document.querySelector("link[data-bright]")) { const l = Object.assign(document.createElement("link"), { rel: "stylesheet", href: D + "fonts.css" }); l.dataset.bright = ""; document.head.append(l); }
  el.innerHTML = `<div class="bright" data-ground="paper"></div>
  <nav class="turn g" aria-label="More projects" data-ground="p-${next.id}" style="--c:${next.hero[0]};--on:${next.hero[1]}"><a href="#work"><span>Back to</span>All work</a><a href="${link(prev)}"><span>Previous</span>${prev.name}</a><a href="${link(next)}"><span>Next</span>${next.name}</a></nav>`;
  const root = el.firstElementChild.attachShadow({ mode: "open" }), ac = new AbortController(), eyes = [];
  root.innerHTML = `<style>${CSS}${USED_CSS}</style><div class="pg">${HTML}</div>`;
  root.querySelector(".shop").insertAdjacentHTML("beforebegin", usedTag(p.tools)); root.querySelectorAll(".shop").forEach(s => p.links && typeof visitTag === "function" ? s.innerHTML = visitTag(p.links[0]) : s.remove());
  st = { el, ac, eyes, timer: page(root, ac.signal, (f, o) => { const io = new IntersectionObserver(f, o); eyes.push(io); return io; }) };
  const h = root.querySelector("h1"); setTimeout(() => h.isConnected && h.focus({ preventScroll: true }));
}
export function closeStory() { if (!st) return; st.ac.abort(); st.eyes.forEach(o => o.disconnect()); clearInterval(st.timer); st = null; }
export function tickStory() { if (st && (st.el.hidden || !st.el.isConnected)) closeStory(); }
function page(root, signal, watch) {
  const $ = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)], calm = matchMedia("(prefers-reduced-motion:reduce)").matches, by = k => cast.find(c => c[0] === k);
  $("#cast").innerHTML = cast.map(c => `<button class="who" type="button" aria-pressed="false" aria-label="${c[1]}, ${c[2].toLowerCase()}. ${c[6]} ${c[3]}" style="${skin(c)}"><img src="${D}img/${c[0]}.webp" loading="lazy" alt=""><span class="name" aria-hidden="true"><b>${c[1]}</b><i>${c[2]}</i></span><span class="flat" aria-hidden="true"><b>${two(c[3])}</b><em>${c[7]}</em></span></button>`).join("");
  $("#cast").addEventListener("click", e => { const b = e.target.closest(".who"); if (!b) return; const r = b.getBoundingClientRect(); if (e.detail) { b.style.setProperty("--x", (e.clientX - r.left) / r.width * 100 + "%"); b.style.setProperty("--y", (e.clientY - r.top) / r.height * 100 + "%"); } b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); });
  // lights
  $("#lamp").onclick = e => { const off = $("#dark").classList.toggle("off"); e.target.textContent = off ? "Lights on" : "Lights off"; e.target.setAttribute("aria-pressed", !off); };
  // colours
  $("#sw").innerHTML = colours.map(([k, n], i) => `<button type="button" aria-pressed="${i === 2}" style="--c:${C[k]};--t:${on(k)}" aria-label="${n}, worn by ${wears[k].map(w => by(w)[1]).join(", ")}">${n}<span>${wears[k].map(w => `<img src="${D}img/head-${w}.webp" alt="" loading="lazy">`).join("")}</span></button>`).join("");
  $("#sw").onclick = e => { const b = e.target.closest("button"); if (b) all("#sw button").forEach(x => x.setAttribute("aria-pressed", x === b)); };
  // wipes: 0 to 100 brings in the second picture, 100 to 200 the third
  function wipe(box, steps, tag) {
    const input = box.querySelector("input"); let raf = 0;
    const set = v => { input.value = v; const a = Math.min(100, v), b = Math.max(0, v - 100); box.style.setProperty("--a", a + "%"); box.style.setProperty("--b", b + "%"); box.style.setProperty("--at", Math.min(98.5, Math.max(1.5, v > 100 ? b : a)) + "%"); const n = v < 50 ? 0 : v < 150 ? 1 : 2; if (steps) steps.forEach((s, i) => s.setAttribute("aria-pressed", i === n)); if (tag && tag.textContent !== tag.dataset[n]) tag.textContent = tag.dataset[n]; };
    const go = (to, ms = 1100) => { cancelAnimationFrame(raf); const from = +input.value, t0 = performance.now(); if (calm || from === to) return set(to); const f = t => { if (signal.aborted) return; const u = Math.min(1, (t - t0) / ms), e = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; set(from + (to - from) * e); if (u < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
    input.addEventListener("input", () => { cancelAnimationFrame(raf); set(+input.value); }); if (steps) steps.forEach((s, i) => s.onclick = () => go(i * 100)); set(0); let done = false;
    watch(e => { if (e[0].isIntersecting && !done) { done = true; setTimeout(() => { if (+input.value === 0) go(calm ? 200 : 60, 1300); }, 500); } }, { threshold: .45 }).observe(box); return { set, go };
  }
  wipe($("#draw"), all("#dsteps button"));
  const tag = $("#made .tag"); ["Clay", "Mesh", "Finished"].forEach((t, i) => tag.dataset[i] = t); wipe($("#made"), null, tag);
  // turntable: 30 pictures in one strip per character
  const N = 30, box = $("#spin"), cv = $("#spin canvas"), cx = cv.getContext("2d"), strips = {}; let who = "fuse", at = 0, vel = 0, held = false, lx = 0, raf = 0, near = false;
  const strip = k => { if (!strips[k]) { const m = strips[k] = new Image(); m.onload = draw; m.src = `${D}spin/${k}.webp`; } return strips[k]; };
  function draw() { const m = strip(who); if (!m.complete || !m.naturalWidth) return; const f = ((Math.round(at) % N) + N) % N, w = m.naturalWidth / 6, h = m.naturalHeight / 5; cx.clearRect(0, 0, cv.width, cv.height); cx.drawImage(m, f % 6 * w, Math.floor(f / 6) * h, w, h, 0, 0, cv.width, cv.height); box.setAttribute("aria-valuenow", f * 12); }
  const roll = () => { raf = 0; if (held || signal.aborted) return; at += vel; vel *= .95; draw(); if (Math.abs(vel) > .02) raf = requestAnimationFrame(roll); };
  const choose = (k, spin) => { who = k; const c = by(k), s = `--c:${C[c[4]]}`; box.setAttribute("style", s); $("#made").style.setProperty("--c", C[c[4]]); all("#made .lay img").forEach((m, i) => { m.src = `${D}${["b/clay-" + k, "b/mesh-" + k, "img/" + k][i]}.webp`; m.alt = `${c[1]}, ${["plain clay", "showing the mesh", "finished"][i]}`; }); all("#pick button").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === k)); draw(); if (spin && !calm) { vel = 1.15; if (!raf) raf = requestAnimationFrame(roll); } };
  $("#pick").innerHTML = cast.map(c => `<button type="button" data-k="${c[0]}" style="${skin(c)}">${c[1]}</button>`).join(""); $("#pick").onclick = e => { const b = e.target.closest("button"); if (b) choose(b.dataset.k, true); };
  watch(e => { if (e[0].isIntersecting && !near) { near = true; choose("fuse", true); } }, { rootMargin: "400px" }).observe(box); box.style.setProperty("--c", C.turq); $("#made").style.setProperty("--c", C.turq);
  box.addEventListener("pointerdown", e => { if (e.button) return; held = true; lx = e.clientX; vel = 0; box.setPointerCapture(e.pointerId); });
  box.addEventListener("pointermove", e => { if (!held) return; const d = (e.clientX - lx) / box.clientWidth * 26; lx = e.clientX; at += d; vel = d; draw(); });
  const drop = () => { if (!held) return; held = false; if (!calm && !raf) raf = requestAnimationFrame(roll); }; box.addEventListener("pointerup", drop); box.addEventListener("pointercancel", drop);
  box.addEventListener("keydown", e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); at = Math.round(at) + d; draw(); } });
  // plans
  let n = 0; const plan = () => { $("#no").textContent = `Plan ${91 + n}`; const p = $("#plan"); p.textContent = plans[n % plans.length]; p.classList.remove("in"); void p.offsetWidth; p.classList.add("in"); n++; }; plan(); $("#think").onclick = plan;
  // films only run while they are on screen
  if (!calm) { const io = watch(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()), { threshold: .2 }); all("video").forEach(v => io.observe(v)); }
  if (!calm) { $(".pg").classList.add("js"); const io = watch(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("seen"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px" }); all(".tile,.who,.mid,.intro>*").forEach(t => io.observe(t)); }
  return 0;
}
