/* The E-Learning Factory case study. One idea: the page is a road, and the person you pick walks it.
   The usual way is long and piles boxes on them. Then it folds up and the four courses are standing on it.
   Words are in the HTML, so the page reads without the drawing. */
import { people, whenDrawn, hx3, mix as mixc, str, TAU } from "./people.js";
const ID = "elearning-factory";
export const hasStory = id => id === ID;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), seg = (t, a, b) => clamp((t - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t;
const out = x => 1 - Math.pow(1 - x, 3), io = x => x < .5 ? 4 * x ** 3 : 1 - Math.pow(-2 * x + 2, 3) / 2;
const spr = (t, s = .5, z = .7) => { if (t <= 0) return 0; const w = 4.6 / (s * z), d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t)); };
const still = () => calm.matches || paused;
let st = null;

/* ---------- colours: accent, ink, light, soft, ground. The four courses use their own ---------- */
const PAL = {
  start: ["#ffc400", "#111111", "#fff3c4", "#1238c9", "#1a49f2"],
  blue: ["#2a56c0", "#16213a", "#ecf3fe", "#c9dbf8", "#dce6f6"],
  green: ["#136a45", "#12302a", "#ebf7f0", "#c2e6d2", "#d8eee2"],
  purple: ["#7b3fae", "#2a1838", "#f7eefb", "#e0cdef", "#ecdff4"],
  indigo: ["#4a4dbb", "#1c1d44", "#eeeffd", "#cbcdf3", "#dfe0f7"],
  grey: ["#7f8ba3", "#2b3242", "#f4f5f8", "#d3d8e2", "#e3e6ed"],
  sun: ["#1a49f2", "#111111", "#fff6d6", "#f0b400", "#ffc400"]
};
const cast = {}, person = k => cast[k] ||= people(PAL[k][0], PAL[k][1], PAL[k][2], k === "start" ? "#ffe07a" : PAL[k][3]);
const fade = (a, b, t) => PAL[a].map((c, i) => str(mixc(hx3(c), hx3(PAL[b][i]), t)));
const WHO = [["amara", "Amara"], ["tomas", "Tomas"], ["priya", "Priya"], ["kwame", "Kwame"], ["lena", "Lena"], ["yusuf", "Yusuf"], ["mei", "Mei"], ["rosa", "Rosa"], ["ade", "Ade"], ["nadia", "Nadia"], ["eli", "Eli"], ["grace", "Grace"]];

/* ---------- drawing. One unit is one film pixel; every canvas is scaled to fit ---------- */
const rgba = (h, a) => { const q = hx3(h); return `rgba(${q[0]},${q[1]},${q[2]},${a})`; };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const B = []; { let s = 11, x = -3000; const R = () => (s = s * 16807 % 2147483647) / 2147483647; while (x < 9000) { const w = 110 + R() * 190; B.push([x, w, 130 + R() * 250, R()]); x += w + (R() < .3 ? 110 + R() * 160 : 14); } }
function fit(cv, cap = 1.75) {
  const d = Math.min(cap, devicePixelRatio || 1), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d);
  if (!w || !h) return null;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const g = cv.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
  return { g, w, h };
}
/* town behind, road in front. The filled part of the road is the course progress bar */
function road(g, C, W, GY, H, cx, done, tall = 1) {
  const [a, , , soft, bg] = C, p = cx * .35;
  for (const [x, w, h0, q] of B) {
    const X = x - p, h = h0 * tall; if (X > W + 50 || X + w < -50) continue;
    g.fillStyle = rgba(soft, .62); rr(g, X, GY - h, w, h + 4, [10, 10, 0, 0]); g.fill();
    g.fillStyle = rgba(bg, .75); const n = Math.floor(w / 52);
    for (let i = 0; i < n; i++) for (let j = 0; j < Math.floor((h - 40) / 64); j++) if ((i * 7 + j * 13 + (q * 50 | 0)) % 5 < 3) { rr(g, X + (w - n * 52) / 2 + i * 52 + 13, GY - h + 28 + j * 64, 26, 32, 5); g.fill(); }
  }
  g.fillStyle = soft; g.fillRect(0, GY, W, 14);
  g.fillStyle = a; g.fillRect(0, GY, W * 0 + clamp(done, 0, W), 14);
  g.fillStyle = rgba(soft, .9); if (H - GY > 60) for (let i = Math.floor(cx / 160) - 1; i < cx / 160 + W / 160 + 1; i++) g.fillRect(i * 160 - cx, GY + 44, 70, 8);
}
const BOX = ["", "#f2c14e", "#e07a5f", "#81a4cd", "#f4f1ea", "#9bc1a3", "#d9a5b3", "#c9ced8"], S = 4.3, HS = S * .9;
function walker(g, pal, x, y, o) {
  const run = o.pose === "run", wob = run ? Math.abs(Math.sin(o.p)) * 9 : 0, lift = o.lift || 0;
  g.fillStyle = "rgba(15,20,40,.18)"; g.beginPath(); g.ellipse(x, y + 7, 72 - lift * .1, 10, 0, 0, TAU); g.fill();
  y -= 4 + lift;
  if (o.carry) {
    const n = o.boxes || 0, top = y - HS * ({ amara: 82, ade: 80, rosa: 84 }[o.who || st.who] || 78) - wob;
    for (let q = Math.ceil(n); q > 0; q--) { const e = out(clamp(n - q + 1)); g.save(); g.globalAlpha = clamp(e * 2); g.translate(x + Math.sin(o.t * 6 - q * .5) * q * 1.6 * (run ? 1 : .3), top - 8 - q * 34 - (1 - e) * 130); g.rotate(Math.sin(o.t * 5 + q) * .016 * q * (run ? 1 : .3)); g.fillStyle = BOX[q]; rr(g, -82, -16, 164, 33, 7); g.fill(); g.fillStyle = "rgba(20,26,44,.24)"; rr(g, -62, -4, 70, 7, 3); g.fill(); g.restore(); }
    g.fillStyle = "#fff"; rr(g, x - 92, top - 15, 184, 30, 6); g.fill(); g.fillStyle = "#111"; g.font = "700 20px 'Host Grotesk'"; g.textAlign = "center"; g.fillText("Script", x, top + 7);
  }
  g.save(); g.translate(x, y); g.rotate(o.lean || 0); g.scale(S * (o.flip || 1), S);
  person(pal)(g, o.who || st.who, { pose: o.pose || "idle", carry: o.carry, p: o.p || 0, t: o.t + .8, mood: o.mood || 0, turn: run ? 1.6 : .6, rh: o.rh }); g.restore();
}
function sign(g, C, x, GY, label, icon, t, sx = 1, rot = 0) {
  const w = 372, h = 236, y = GY - h - 116; g.save(); g.translate(x, GY); g.rotate(rot); g.scale(sx, 1); g.translate(-x, -GY);
  g.fillStyle = C[1]; g.fillRect(x - 120, GY - 124, 12, 124); g.fillRect(x + 108, GY - 124, 12, 124);
  g.save(); g.shadowColor = rgba(C[1], .22); g.shadowBlur = 40; g.shadowOffsetY = 18; g.fillStyle = "#fff"; rr(g, x - w / 2, y, w, h, 6); g.fill(); g.restore();
  glyph(g, C[0], icon, x, y + 90, t); g.font = "700 35px 'Host Grotesk'"; g.textAlign = "center"; g.fillStyle = C[1]; g.fillText(label, x, y + 200); g.restore();
}
function glyph(g, c, k, x, y, t) {
  g.save(); g.translate(x, y); g.scale(1.12, 1.12); g.lineWidth = 7; g.lineJoin = g.lineCap = "round"; g.strokeStyle = g.fillStyle = c;
  const L = (...p) => { g.beginPath(); p.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke(); }, O = (a, b, r) => { g.beginPath(); g.arc(a, b, r, 0, TAU); g.stroke(); };
  if (k === "board") for (let i = 0; i < 6; i++) { g.globalAlpha = t * 3 % 6 > i ? 1 : .35; rr(g, -66 + i % 3 * 46, -40 + (i / 3 | 0) * 42, 38, 34, 4); g.fill(); }
  if (k === "key") { O(-34, 0, 24); L([-10, 0], [58, 0], [58, 22]); L([34, 0], [34, 18]); }
  if (k === "mic") { rr(g, -18, -48, 36, 62, 18); g.fill(); g.beginPath(); g.arc(0, -6, 34, .15, Math.PI - .15); g.stroke(); L([0, 30], [0, 46]); L([-22, 46], [22, 46]); }
  if (k === "icon") { rr(g, -60, -38, 50, 50, 6); g.fill(); O(38, -13, 26); L([-60, 44], [62, 44]); }
  if (k === "tape") { for (const q of [-32, 32]) { g.save(); g.translate(q, -4); g.rotate(-t * 4); O(0, 0, 27); for (let i = 0; i < 3; i++) { g.rotate(TAU / 3); L([0, 0], [0, -20]); } g.restore(); } L([-44, 40], [44, 40]); }
  if (k === "stamp") { const d = Math.max(0, Math.sin(t * 5)) * 20; g.translate(0, -d); rr(g, -15, -46, 30, 40, 8); g.fill(); rr(g, -38, -10, 76, 22, 6); g.fill(); g.translate(0, d); g.globalAlpha = .45; rr(g, -50, 26, 100, 14, 4); g.fill(); }
  if (k === "in") { rr(g, -34, -46, 68, 88, 6); g.stroke(); for (let i = 0; i < 4; i++) L([-16, -24 + i * 16], [[16, 8, 16, 0][i], -24 + i * 16]); }
  if (k === "plan") { rr(g, -58, -40, 48, 34, 4); g.stroke(); rr(g, 10, -40, 48, 34, 4); g.stroke(); rr(g, -24, 14, 48, 34, 4); g.stroke(); L([-34, -6], [-34, 4], [0, 4], [0, 14]); L([34, -6], [34, 4], [0, 4]); }
  if (k === "wave") for (let i = 0; i < 9; i++) { const h = 14 + 60 * Math.abs(Math.sin(i * 1.7 + t * 3)); rr(g, -60 + i * 14, -h / 2, 8, h, 4); g.fill(); }
  if (k === "fit") { rr(g, -52, -42, 48, 40, 4); g.fill(); rr(g, 4, -42, 48, 40, 4); g.fill(); rr(g, -52, 6, 48, 40, 4); g.fill(); const q = Math.abs(Math.sin(t * 1.5)) * 14; rr(g, 4 + q, 6 + q, 48, 40, 4); g.fill(); }
  if (k === "tick") { O(0, 0, 44); L([-20, 2], [-4, 18], [22, -14]); }
  g.restore();
}
function confetti(g, u, W, H, n = 90) {
  if (u < 0 || u > 4) return; const cs = ["#2a56c0", "#136a45", "#7b3fae", "#ffc400", "#f52e23", "#ff86c0"];
  for (let i = 0; i < n; i++) { const r = k => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return s - Math.floor(s); }; const x = r(1) * W + (r(2) - .5) * 260 * u, y = mix(-60, -600, r(3)) + u * (420 + r(4) * 260); if (y > H - 80 || y < -30) continue; g.save(); g.translate(x, y); g.rotate(u * 4 * (r(5) - .5) + i); g.scale(1, Math.cos(u * 7 + i)); g.fillStyle = cs[i % 6]; g.fillRect(-9, -6, 18, 12); g.restore(); }
}

/* ---------- the long road, driven by the scroll ---------- */
const LONG = [["Storyboards", "board"], ["Authoring licence", "key"], ["Voice studio", "mic"], ["Icon subscription", "icon"], ["Re-records", "tape"], ["Final sign-off", "stamp"], ["More sign-off", "stamp"]];
const SHORT = [["Script in", "in"], ["Blueprint", "plan"], ["Voice and pictures", "wave"], ["Assembly", "fit"], ["Quality check", "tick"]];
const END = 6200, FOLD = .6, NEWX = END + 500;
function longRoad(cv, p, t, v) {
  const f = fit(cv, 1.5); if (!f) return; const { g } = f, k = Math.max(f.h / 1080 * (f.w < f.h ? .7 : .86), .1), W = f.w / k, H = f.h / k, GY = H - (f.w < f.h ? 190 : 165); g.scale(k, k);
  const walk = seg(p, .05, .56), fold = seg(p, FOLD, .66), go = seg(p, .74, .98), C = fade("grey", "blue", io(seg(p, .605, .66)));
  g.fillStyle = C[4]; g.fillRect(0, 0, W, H);
  const at = f.w < f.h ? W * .4 : W * .66, hx = p < FOLD ? 300 + walk * (END - 300) : END + io(go) * 3300, cx = Math.max(0, hx - at), X = hx - cx;
  road(g, C, W, GY, H, cx, X);
  const n = LONG.filter((_, i) => hx > 1300 + i * 760).length, frac = LONG.reduce((s, _, i) => s + clamp((hx - (1300 + i * 760)) / 160), 0);
  if (fold < 1) LONG.forEach(([l, ic], i) => {
    let x = 1300 + i * 760 - cx, sx = 1, r = 0; g.save();
    if (fold > 0) { const a = io(seg(fold, 0, .45)), b = seg(fold, .45, 1); x = mix(x, X - 200 + i * 46, a); sx = mix(1, .12, a); r = (i - 3) * .22 * b; g.translate((i - 3) * 230 * b, b * b * 900 - Math.sin(b * Math.PI) * 170); }
    if (x > -260 && x < W + 260) sign(g, C, x, GY, l, ic, t + i, sx, r); g.restore();
  });
  if (p > .66) SHORT.forEach(([l, ic], i) => { const x = NEWX + 160 + i * 620 - cx; if (x < -260 || x > W + 260) return; sign(g, C, x, GY, l, ic, t + i); });
  if (fold > 0 && fold < 1) for (let q = 1; q < 8; q++) { const a = (q - 4) * .33, u = fold * 1.1; g.save(); g.translate(X - 380 * out(fold) + Math.sin(a) * 1150 * u, GY - HS * 49 - q * 34 - (820 + q * 50) * u + 1250 * u * u); g.rotate(a * 7 * u); g.fillStyle = BOX[q]; rr(g, -82, -16, 164, 33, 7); g.fill(); g.restore(); }
  const moving = Math.abs(v) > .00002 && ((walk > 0 && walk < 1) || (go > 0 && go < 1)), light = p >= FOLD;
  walker(g, light ? "blue" : "grey", X, GY, { t, p: hx / HS / 10.5, pose: moving ? "run" : light && p < .73 ? "cheer" : "idle", carry: !(light && p < .73), boxes: light ? 0 : frac, mood: light ? "glad" : n > 4 ? "sad" : 0, lean: !light && moving ? .012 * frac : 0, lift: light && p < .73 && !still() ? Math.abs(Math.sin(t * 5)) * 26 : 0 });
}
/* ---------- the bills, one block at a time ---------- */
const BLK = ["Voice studio day", "Syncing audio", "Weeks of design", "Seat licences", "Icon subscription"];
function bills(cv, p, t, v) {
  const f = fit(cv, 1.5); if (!f) return; const { g } = f, k = f.h / 640, W = f.w / k, H = 640, GY = 560; g.scale(k, k); const C = PAL.green;
  const gap = 420, x0 = 700, hx = 200 + p * (x0 + 4 * gap + 260), at = Math.min(W * .4, 640), cx = Math.max(0, hx - at), X = hx - cx;
  road(g, C, W, GY, H, cx, X, .8);
  let lift = 0;
  BLK.forEach((b, i) => {
    const x = x0 + i * gap, d = hx - x, w = 350, h = 104, y = GY - HS * 66 - 150; if (Math.abs(d) < 150) lift = Math.max(lift, 150 * Math.cos(d / 150 * Math.PI / 2));
    if (d < 0) { const yy = y + Math.sin(t * 3 + i) * 5; g.save(); g.shadowColor = rgba(C[1], .25); g.shadowBlur = 30; g.shadowOffsetY = 16; g.fillStyle = C[0]; rr(g, x - cx - w / 2, yy - h / 2, w, h, 6); g.fill(); g.restore(); g.fillStyle = "#fff"; g.font = "700 38px 'Host Grotesk'"; g.textAlign = "center"; g.fillText(b, x - cx, yy + 13); return; }
    const u = d / 300; if (u > 1.2) return;
    for (let c = 0; c < 4; c++) for (let r = 0; r < 2; r++) { g.save(); g.translate(x - cx + (c - 1.5) * w / 4 + (c - 1.5) * 300 * u, y + (r - .5) * h / 2 + (-150 + r * 90) * u + 1200 * u * u); g.rotate((c - 1.5 + r * .5) * 3 * u); g.globalAlpha = 1 - seg(u, .7, 1.2); g.fillStyle = C[0]; g.fillRect(-w / 8, -h / 4, w / 4, h / 2); g.restore(); }
  });
  walker(g, "green", X, GY, { t, p: hx / HS / 10.5, pose: lift > 8 ? "air" : Math.abs(v) > .00002 && p > 0 && p < 1 ? "run" : p >= 1 ? "cheer" : "idle", mood: lift > 60 || p >= 1 ? "glad" : 0, lift });
}
/* ---------- a strip of road: the walker comes in, stands by the work, and leaves as you scroll on ---------- */
function strip(cv, pal, t) {
  const f = fit(cv); if (!f) return; const { g } = f, k = f.h / 400, W = f.w / k, GY = 345; g.scale(k, k);
  const s = still(), r = cv.getBoundingClientRect(), H = innerHeight, mode = cv.dataset.strip, home = Math.min(W * .5, Math.max(+cv.dataset.x * W, 130));
  const inn = s ? 1 : out(seg(H - r.bottom, -r.height * .4, H * .28)), go = s || mode === "end" ? 0 : io(seg(H - r.bottom, H * .62, H * 1.02)), x = mode === "start" ? mix(home, W + 150, go) : mix(-140, home, inn) + (W + 150 - home) * go;
  const last = cv._x ?? x, v = x - last; cv._x = x; const run = !s && Math.abs(v) > .4;
  road(g, PAL[pal], W, GY, 400, 0, mode === "end" ? W * (s ? 1 : inn) : x, .62);
  const act = st.act[mode], u = act ? t - act.at : 99, glad = act?.ok;
  if (mode === "end") {
    const others = WHO.map(w => w[0]).filter(w => w !== st.who), n = Math.min(11, Math.floor((W - 260) / 128)), gap = 128, x0 = W / 2 - n * gap / 2;
    others.slice(0, n).forEach((id, i) => { const e = s ? 1 : spr(t - (st.party ?? 1e9) - i * .07, .5, .6); if (e <= .01) return; g.save(); g.beginPath(); g.rect(0, 0, W, GY + 1); g.clip(); g.translate(x0 + (i + 1) * gap, GY - 4 + (1 - e) * 300 - (s ? 0 : Math.abs(Math.sin(t * 4.6 + i * .7)) * 22 * clamp(e))); g.scale(3.6, 3.6); person(["blue", "green", "purple", "start"][i % 4])(g, id, { pose: "cheer", t: t + i, mood: "glad" }); g.restore(); });
    walker(g, pal, mix(-140, x0, inn), GY, { t, p: x / HS / 10.5, pose: run ? "run" : "cheer", mood: "glad", lift: run || s ? 0 : Math.abs(Math.sin(t * 4.6)) * 26 });
    confetti(g, t - (st.party ?? 1e9), W, 400); return;
  }
  const point = !run && inn > .98 && !act ? [24, -36 + (s ? 0 : Math.sin(t * 5))] : undefined;
  walker(g, pal, x, GY, { t, p: x / HS / 10.5, pose: run ? "run" : glad && u < 2.6 && !s ? "cheer" : "idle", carry: mode === "start", mood: act ? glad ? "glad" : "sad" : 0, lift: glad && u < 2.6 && !s ? Math.abs(Math.sin(u * 5)) * 26 : 0, rh: mode === "start" ? undefined : point });
}

/* ---------- the page ---------- */
const COURSES = [
  { pal: "blue", id: "inclusive-practice-at-work", clip: "elf-sort", h: "Drag it. <br>Sort it. <br><em>Say why.</em>", p: "Learners sort real situations and hear the reasoning behind each one.", alt: "Situation cards being sorted into Inclusive and Worth flagging" },
  { pal: "green", id: "before-the-meeting", clip: "elf-tnt", h: "Answer, <br>then <em>see why.</em>", p: "A quick call on each statement. Then the course tells you why.", alt: "A statement is marked Not true and an explanation appears" },
  { pal: "purple", id: "when-it-isnt-small", clip: "elf-scale", h: "Where is <br><em>the line?</em>", p: "Situations sit on a scale from banter to harassment. The closer you are, the better you score.", alt: "Situations being placed on a five-point scale from Banter to Harassment" },
  { pal: "indigo", id: "what-you-walk-past", clip: "elf-call", h: "It’s a game. <br><em>Go and play.</em>", p: "The rules become a game. You walk to the answer you would stand behind.", alt: "A small character jumps to answer A in the course’s own game" }
];
const canvas = (mode, pal, x) => `<canvas class="ef-strip" data-strip="${mode}" data-pal="${pal}" data-x="${x}" aria-hidden="true"></canvas>`;
const OLD = "Friday", NEW = "Monday";

export function openStory(el, p, prev, next, { link, tint }) {
  closeStory();
  const ac = new AbortController(); let who = "amara";
  st = { el, ac, who, act: {}, t: 0, tries: 0, right: 0, dirty: true, vis: new Set(), party: null };
  el.innerHTML = `<div class="ef">
  <section class="ef-top" data-ground="elearning"><div class="g">
    <div class="ttl"><h1 tabindex="-1">E-Learning Factory</h1><p class="lead">${p.desc}</p>${usedTag(p.tools)}${visitTag(["Take a finished course", byId[COURSES[0].id].links[0][1]])}</div>
    <span class="slot" data-shape="elearning" data-ground="elearning" data-rot="-.25,-.4,.05" style="--img:${svgUrl("elearning")}"></span></div>
    ${canvas("start", "start", .2)}
    <div class="ef-who"><div class="g"><fieldset><legend>Pick who walks the road with you</legend><div>${WHO.map(([id, n]) => `<label><input type="radio" name="ef-who" value="${id}"${id === who ? " checked" : ""}><span><canvas width="176" height="208" data-who="${id}"></canvas><b>${n}</b></span></label>`).join("")}</div></fieldset></div></div>
  </section>

  <section class="body g ef-film" data-ground="paper">
    <div class="big wide">${mediaTag(p.film, { eager: true })}</div>
    <div class="story">${p.parts.map(([h, t]) => `<div><h2>${h}</h2><p>${t}</p></div>`).join("")}<div><h2>Made with</h2><p>${p.tools.join(", ")}</p></div></div>
  </section>

  <section class="ef-road" data-ground="ef-grey"><div class="stick"><canvas aria-hidden="true"></canvas>
    <div class="g t1"><div><h2>The usual way</h2><p class="num"><strong>184</strong> hours</p><p class="lead">to build one hour of interactive <span style="white-space:nowrap">e-learning</span>, past storyboards, licences, studio days and <span style="white-space:nowrap">sign-offs</span>. <a href="#ef-sources">Source</a></p></div></div>
    <div class="g t2"><div><h2>My way <br>takes days.</h2><p class="lead">The same script, and a person signs off every course.</p></div></div>
  </div></section>

  ${COURSES.map((c, i) => { const w = byId[c.id]; return `<section class="ef-course" data-ground="ef-${c.pal}" style="--a:${PAL[c.pal][0]};--k:${PAL[c.pal][1]}"><div class="g">
    <div class="txt"><h2>${c.h}</h2><p>${c.p}</p>${visitTag(["Take the course", w.links[0][1]])}</div>
    <div class="shot">${mediaTag({ kind: "v", src: `m/${c.clip}.mp4`, poster: `m/${c.clip}.jpg`, w: 1600, h: 900, cap: c.alt })}</div></div>
    ${canvas("c" + i, c.pal, .16)}</section>`; }).join("")}

  <section class="ef-try" data-ground="decks" style="--a:#1a49f2;--k:#111"><div class="g">
    <h2>Your turn</h2>
    <p class="q">“A criterion the panel agrees on halfway through the discussion still counts as a criterion.”</p>
    <div class="ans" role="group" aria-label="Your answer"><button type="button" class="btn" data-a="0">True</button><button type="button" class="btn" data-a="1">Not true</button></div>
    <p class="verdict lead" aria-live="polite">One real question, from Before the Meeting.</p></div>
    ${canvas("try", "sun", .2)}</section>

  <section class="ef-line" data-ground="ef-purple" style="--a:${PAL.purple[0]};--k:${PAL.purple[1]}"><div class="g">
    <div class="txt"><h2>One word changed. <br><em>Fixed in minutes.</em></h2><p class="lead">Say the deadline moves after your course is finished. I type the new day and the same AI voice reads the line again, so nobody has to book a studio.</p></div>
    <div class="card"><p class="old">Your course says</p><p class="new">“Please finish this course by <span>${OLD}</span>.”</p><div class="wave" aria-hidden="true">${Array.from({ length: 64 }, (_, i) => `<i style="--h:${(.12 + .88 * Math.abs(Math.sin(i * 1.93) * Math.sin(i * .37 + .6))).toFixed(2)};--j:${(.12 + .88 * Math.abs(Math.sin(i * 1.31 + 1) * Math.cos(i * .21))).toFixed(2)};--d:${i}"></i>`).join("")}</div>
      <div class="two"><button type="button" class="btn" data-say="old">Hear the line</button><button type="button" class="btn" data-say="new">Change it to Monday</button></div></div></div>
    <audio preload="none"></audio></section>

  <section class="ef-bills" data-ground="ef-green" style="--a:${PAL.green[0]};--k:${PAL.green[1]}"><div class="stick"><div class="g"><h2>Lower cost, because <em>these are gone.</em></h2><p class="vh">${BLK.join(", ")}.</p></div><canvas aria-hidden="true"></canvas><p class="g bills-still">${BLK.join(", ")}.</p></div></section>

  <section class="ef-end" data-ground="elearning"><div class="g"><h2>Course complete</h2><p class="lead sum" aria-live="polite"></p>
    <div class="go"><a class="btn" href="#message">Ask me about your script</a><button type="button" class="btn alt" data-again>Walk it again</button></div></div>
    ${canvas("end", "start", .5)}</section>
  <section class="ef-notes g" id="ef-sources" data-ground="paper"><h2 class="vh">Sources and credits</h2>${p.notes.map(n => `<p>${n}</p>`).join("")}</section>
  <nav class="turn g" aria-label="More projects" data-ground="p-${next.id}" style="--c:${next.hero[0]};--on:${next.hero[1]}"><a href="#work"><span>Back to</span>All work</a><a href="${link(prev)}"><span>Previous</span>${prev.name}</a><a href="${link(next)}"><span>Next</span>${next.name}</a></nav></div>`;
  const q = s => el.querySelector(s), qa = s => [...el.querySelectorAll(s)], on = (n, t, f) => n.addEventListener(t, f, { signal: ac.signal });
  Object.assign(st, { root: el.firstElementChild, strips: qa(".ef-strip"), road: q(".ef-road"), roadc: q(".ef-road canvas"), t1: q(".t1"), t2: q(".t2"), num: q(".num strong"), bills: q(".ef-bills"), billc: q(".ef-bills canvas"), sum: q(".sum"), faces: qa("[data-who]"), shots: qa(".shot") });
  st.io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? st?.vis.add(e.target) : st?.vis.delete(e.target)), { rootMargin: "10% 0px" });
  [...st.strips, st.road, st.bills, q(".ef-who")].forEach(e => st.io.observe(e)); st.whoBox = q(".ef-who");
  whenDrawn(() => { if (st) st.dirty = true; });

  on(el, "change", e => { if (e.target.name === "ef-who") { st.who = e.target.value; st.act.start = { at: st.t, ok: true }; st.dirty = true; summary(); } });
  on(q(".ans"), "click", e => {
    const b = e.target.closest("button"); if (!b) return; const ok = b.dataset.a === "1"; st.tries++; if (ok && !st.right) st.right = st.tries;
    qa(".ans button").forEach(x => x.setAttribute("aria-pressed", x === b)); st.act.try = { at: st.t, ok }; st.dirty = true;
    q(".verdict").innerHTML = ok ? "<strong>That’s it.</strong> A criterion invented mid-discussion is a description of whoever is already in front of you, written down after the fact." : "<strong>Not quite.</strong> Would it have been on the list before anyone walked in? Have another go."; summary();
  });
  /* the line as first recorded, then with one word retyped and read again by the same voice */
  const au = q(".ef-line audio"), card = q(".card"), span = q(".new span");
  const speak = day => { au.src = `m/elf-${day.toLowerCase()}.mp3`; card.classList.toggle("done", day === NEW); card.classList.remove("play"); void card.offsetWidth; card.classList.add("play"); au.play().catch(() => {}); };
  on(card, "click", e => {
    const b = e.target.closest("[data-say]"); if (!b) return;
    clearInterval(st.typing); au.pause(); const day = b.dataset.say === "new" ? NEW : OLD;
    if (still() || span.textContent === day) { span.textContent = day; return speak(day); }
    span.textContent = "\u200b"; let n = 0; st.typing = setInterval(() => { span.textContent = day.slice(0, ++n); if (n >= day.length) { clearInterval(st.typing); speak(day); } }, 70);
  });
  on(q("[data-again]"), "click", () => { const h = q("h1"); window.lenis ? window.lenis.scrollTo(0, { duration: 1.6 }) : scrollTo(0, 0); h.focus({ preventScroll: true }); });
  on(q(".t1 a"), "click", e => { e.preventDefault(); const y = q("#ef-sources").getBoundingClientRect().top + scrollY - 90; window.lenis ? window.lenis.scrollTo(y, { duration: 1.2 }) : scrollTo(0, y); });
  on(window, "resize", () => { if (st) st.dirty = true; });
  document.fonts.ready.then(() => { if (st) st.dirty = true; });
  summary();
}
function summary() {
  const n = WHO.find(w => w[0] === st.who)[1];
  st.sum.textContent = `${n} walked the whole road with you. ` + (st.right === 1 ? "You got the question right first time." : st.right ? `You got the question right on go ${st.right}.` : st.tries ? "The question is still waiting for its right answer." : "You left the question for later, and that’s fine too.");
}
export function closeStory() { if (!st) return; st.ac.abort(); st.io.disconnect(); clearInterval(st.typing); whenDrawn(null); st = null; }

const prog = e => { const r = e.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
export function tickStory(dt) {
  if (!st) return; if (!st.el.isConnected || st.el.hidden) return closeStory();
  const s = still(); if (s !== st.was) { st.was = s; st.root.classList.toggle("still", s); st.dirty = true; }
  if (s && !st.dirty && st.y === scrollY) return;
  const d = st.dirty; st.dirty = false; st.y = scrollY; if (!s) st.t += dt; const t = st.t, V = e => d || s || st.vis.has(e);
  if (V(st.whoBox)) st.faces.forEach(cv => {
    const id = cv.dataset.who, me = id === st.who, g = cv.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 176, 208); g.translate(88, 196 - (me && !s ? Math.abs(Math.sin(t * 4.5)) * 8 : 0)); g.scale(2.7, 2.7); person("start")(g, id, { pose: me ? "cheer" : "idle", t: t + id.length, mood: me ? "glad" : 0 });
  });
  if (V(st.road)) {
    const p = s ? .5 : prog(st.road), v = p - (st.rp ?? p); st.rp = p; st.rv = mix(st.rv || 0, v, .35); longRoad(st.roadc, p, t, st.rv);
    const hrs = Math.round(184 * out(seg(p, .02, .16))), a = 1 - seg(p, .55, .6), b = seg(p, .655, .7);
    st.num.textContent = s ? 184 : hrs; if (!s) { st.t1.style.opacity = a; st.t1.style.transform = `translateY(${-50 * (1 - a)}px)`; st.t1.style.visibility = a ? "" : "hidden"; st.t2.style.opacity = b; st.t2.style.transform = `translateY(${50 * (1 - out(b))}px)`; } else st.t1.style.cssText = st.t2.style.cssText = "";
    const gr = p > .63 ? "ef-blue" : "ef-grey"; if (st.road.dataset.ground !== gr) { st.road.dataset.ground = gr; dispatchEvent(new Event("scroll")); }
  }
  if (V(st.bills)) { const p = s ? 0 : seg(prog(st.bills), .06, .92), v = p - (st.bp ?? p); st.bp = p; st.bv = mix(st.bv || 0, v, .35); bills(st.billc, p, t, st.bv); }
  st.strips.forEach(cv => { if (!V(cv)) return; if (cv.dataset.strip === "end" && !s && st.party == null && cv.getBoundingClientRect().bottom < innerHeight + 60) st.party = t; strip(cv, cv.dataset.pal, t); });
}
