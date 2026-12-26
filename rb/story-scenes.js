/* The campaign's motion, drawn live. Every scene is a finished picture at any moment t (0 to 5 seconds),
   sizes itself to its own canvas, and places letters from their measured ink edges, so the glasses
   always sit exactly halfway between the letters either side of them. */
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const mix = (a, b, t) => a + (b - a) * t;
export const out = x => 1 - Math.pow(1 - x, 4), io = x => x < .5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2;
const land = x => x >= 1 ? 1 : 1 - Math.pow(2, -9 * x) * Math.cos(x * 11);      /* arrives, goes a touch past, settles */
export const COL = { red: "#e1000e", black: "#0a0a0a", yellow: "#f5b700", teal: "#009e8c", pink: "#ff5298", white: "#f4f4f2" };
const ORDER = ["black", "red", "yellow", "teal", "pink"], WHITE = "#fff", INK = "#0a0a0a";
export const FONT = '800 100px "Barlow Condensed"';
const cache = {};
export const scenePic = (src, done) => cache[src] ||= Object.assign(new Image(), { src, onload: done });
const pic = src => scenePic(src), ok = i => i.complete && i.naturalWidth;
const front = c => pic(`rb/rb-front-${c}.webp`);

const font = (x, s) => { x.font = `800 ${s}px "Barlow Condensed"`; };
let ruler, inks = {};
export const forget = () => { inks = {}; };                    /* measure again once the font has arrived */
function ink(t) {                                              /* left and right ink edge for a 1px letter size */
  if (inks[t]) return inks[t];
  ruler ||= document.createElement("canvas").getContext("2d"); font(ruler, 200); ruler.textAlign = "left";
  const m = ruler.measureText(t); return inks[t] = [-m.actualBoundingBoxLeft / 200, m.actualBoundingBoxRight / 200];
}
const wide = t => ink(t)[1] - ink(t)[0], fit = (t, w) => w / wide(t);
function put(x, t, left, base, s, stretch = 1) { font(x, s); x.textAlign = "left"; if (stretch === 1) return x.fillText(t, left - ink(t)[0] * s, base); x.save(); x.translate(left - ink(t)[0] * s, base); x.scale(1, stretch); x.fillText(t, 0, 0); x.restore(); }
const mid = (x, t, cx, base, s, k) => put(x, t, cx - wide(t) * s / 2, base, s, k);
function specs(x, c, cx, cy, w, rot = 0, sy = 1) { const i = front(c); if (!ok(i)) return; const h = w * i.naturalHeight / i.naturalWidth; x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(1, sy); x.drawImage(i, -w / 2, -h / 2, w, h); x.restore(); }
function sheet(x, i, cx, cy, w, rot) { if (!ok(i)) return; const h = w * 1.4; x.save(); x.translate(cx, cy); x.rotate(rot); x.fillStyle = "#0000000d"; for (let k = 1; k < 5; k++) x.fillRect(-w / 2 - w * .012 * k, -h / 2 - w * .004 * k, w + w * .024 * k, h + w * .03 * k); x.drawImage(i, -w / 2, -h / 2, w, h); x.restore(); }

/* ROCK ON!: the glasses are 636 long and lie from -97 to 96.5 once turned. 26 units of air each side. */
const EM = 331, GAP = 26, Y1 = -44, Y2 = 276;
export function lock(x, W, H, { p = 1, colour = "black", fg = INK, fill = .9 }) {
  const e = { R: ink("R"), CK: ink("CK"), N: ink("N!") }, left = -97 - GAP - wide("R") * EM, right = 96.5 + GAP + wide("CK") * EM, cx = (left + right) / 2;
  const s = Math.min(W / (right - left), H / 650) * fill, turn = io(seg(p, 0, .6)), slide = out(seg(p, .4, .85)), i = front(colour);
  x.save(); x.translate(W / 2, H / 2); x.scale(s, s); x.translate(-cx * turn, 0); x.fillStyle = fg;
  if (slide > 0) { x.globalAlpha = clamp(slide * 1.6); const d = (1 - slide) * 260; put(x, "R", left - d, Y1, EM); put(x, "CK", 96.5 + GAP + d, Y1, EM); put(x, "N!", 96.5 + GAP + d * 1.5, Y2, EM); x.globalAlpha = 1; }
  if (ok(i)) { x.rotate(-Math.PI / 2 * turn); x.drawImage(i, -i.naturalWidth / 4, -i.naturalHeight / 4, i.naturalWidth / 2, i.naturalHeight / 2); }
  x.restore();
}
const ground = (x, W, H, c) => { x.fillStyle = c; x.fillRect(0, 0, W, H); };
const posters = ["rock-white", "line-red", "made-yellow", "hide-red", "line-teal", "rock-black", "made-pink", "line-yellow", "hide-teal", "rock-red", "line-pink", "made-black", "hide-black", "line-black"].map(n => `rb/rb-${n}.webp`);

export const SCENES = {
  /* LOUD, since 1952: twelve pairs make the O */
  loud: { pics: ORDER.map(c => `rb/rb-front-${c}.webp`), label: "The word Loud, with a turning ring of twelve pairs of Wayfarers as its O, and the line Since 1952",
    draw(x, W, H, t) {
      ground(x, W, H, "#0b0b0c"); const g = x.createRadialGradient(W * .5, H * .4, 0, W * .5, H * .4, Math.max(W, H) * .7); g.addColorStop(0, "#38393d"); g.addColorStop(1, "#0b0b0c00"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      const o = io(seg(t, 4.55, 5)), k = .92, w1 = wide("L"), w2 = wide("UD"), ring = .68, air = .05, tot = w1 + ring + w2 + air * 2, s = Math.min(W * .84 / tot, H * .86), x0 = (W - tot * s) / 2, base = H * .5 + s * .24, cy = base - s * .35;
      const a = out(seg(t, .1, .8)), b = out(seg(t, .25, .95)); x.fillStyle = WHITE;
      x.globalAlpha = clamp(a * 2) * (1 - o); put(x, "L", x0 - (1 - a) * W * .3, base, s); x.globalAlpha = clamp(b * 2) * (1 - o); put(x, "UD", x0 + (w1 + ring + air * 2) * s + (1 - b) * W * .3, base, s); x.globalAlpha = 1;
      const cx = x0 + (w1 + air + ring / 2) * s, R = s * .306, n = 12;
      for (let i = 0; i < n; i++) { const q = land(seg(t, .5 + i * .05, 1.3 + i * .05)), r = R * mix(3.2, 1, q), th = i / n * Math.PI * 2 + t * Math.PI * 2 / n / 5 * 2 - Math.PI / 2; x.globalAlpha = clamp(q * 3) * (1 - o); specs(x, "red", cx + Math.cos(th) * r * .92, cy + Math.sin(th) * r, R * .7 * k, th + Math.PI / 2); }
      x.globalAlpha = 1; const u = out(seg(t, 1.3, 2)) * (1 - o), f = s * .235; x.save(); x.beginPath(); x.rect(0, base + s * .07, W, f * .86); x.clip(); x.fillStyle = WHITE; mid(x, "SINCE 1952.", W / 2, base + s * .1 + f * .7 + (1 - u) * f, f); x.restore();
    } },
  look: { name: "The glasses drop in as the O’s", pics: ["rb/rb-front-black.webp"], draw(x, W, H, t) {
      ground(x, W, H, COL.yellow); const o = io(seg(t, 4.5, 5)), rows = W / H > .9 ? ["MADE YOU"] : ["MADE", "YOU"], n = rows.length + 1, L = wide("L"), K = wide("K"), gw = 1.722, air = .07, tot = L + K + gw + air * 2;
      const unit = rows.reduce((a, r) => a + .7 / wide(r), 0) + .7 / tot, w = Math.min(W * .84, H * .84 / (unit + (n - 1) * .035)), air2 = w * .035, z = w / tot; let y = (H - w * unit - air2 * (n - 1)) / 2; x.fillStyle = INK;
      rows.forEach((r, i) => { const s = w / wide(r), q = out(seg(t, .1 + i * .15, .75 + i * .15)); x.save(); x.beginPath(); x.rect(0, y - .02 * s, W, .74 * s); x.clip(); mid(x, r, W / 2, y + .7 * s + (1 - q + o) * s * .8, s); x.restore(); y += .7 * s + air2; });
      const base = y + z * .7, x0 = (W - w) / 2, q = out(seg(t, .5, 1.1)) * (1 - o); x.save(); x.beginPath(); x.rect(0, base - z * .73, W, z * .77); x.clip(); put(x, "L", x0, base + (1 - q) * z * .8, z); put(x, "K", x0 + (L + gw + air * 2) * z, base + (1 - q) * z * .8, z); x.restore();
      const d = land(seg(t, 1, 1.9)), blink = seg(t, 2.9, 3) * (1 - seg(t, 3.02, 3.16)); specs(x, "black", W / 2 + (L - K) * z / 2, base - z * .35 - (1 - d) * H * 1.1 - o * H * 1.2, gw * z, (1 - d) * -.5 + Math.sin(t * 2.2) * .008 * seg(t, 2, 2.6), 1 - blink * .8);
    } },
  hide: { name: "The words open up and there they are", pics: ["rb/rb-front-pink.webp"], draw(x, W, H, t) {
      ground(x, W, H, "#ffb3d0"); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#fff0"); g.addColorStop(.5, "#ffffff38"); g.addColorStop(1, "#0000001a"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      const o = io(seg(t, 4.5, 5)), w = Math.min(W * .84, H * .88 / (.7 / wide("NEVER") + .7 / wide("HIDE") + .36)), s1 = fit("NEVER", w), s2 = fit("HIDE", w), gh = w * .88 * .307, open = land(seg(t, 1.2, 2)) * (1 - io(seg(t, 3.6, 4.1))), gap = mix(s1 * .1, w * .36, open), y = (H - .7 * (s1 + s2) - gap) / 2, q1 = out(seg(t, .1, .8)), q2 = out(seg(t, .25, .95));
      const top = y + s1 * .7, low = top + gap; if (open > .02) { x.save(); x.beginPath(); x.rect(0, top, W, Math.max(0, gap)); x.clip(); specs(x, "pink", W / 2, top + gap / 2, gh / .307, Math.sin(t * 2.4) * .015); x.restore(); }
      x.fillStyle = "#2a0216"; mid(x, "NEVER", W / 2 - (1 - q1 + o) * W, top, s1); mid(x, "HIDE", W / 2 + (1 - q2 + o) * W, low + s2 * .7, s2);
    } },
  pop: { name: "Every colour, on repeat", pics: ORDER.map(c => `rb/rb-front-${c}.webp`), draw(x, W, H, t) {
      const c = W > H * 1.2 ? 4 : 2, r = W > H * 1.2 ? 2 : W > H * .8 ? 3 : 5, gs = ["red", "yellow", "black", "teal", "pink", "white"], o = io(seg(t, 4.5, 5)); ground(x, W, H, COL.white);
      for (let i = 0; i < c * r; i++) { const k = (i * 3) % (c * r), q = out(seg(t, .05 + k * .07, .55 + k * .07)) * (1 - o), a = i % c, b = Math.floor(i / c), bg = gs[(a + b * (c === 4 ? 3 : 2)) % 6], step = Math.floor(clamp((t - 1.2 - k * .05) / .8, 0, 4)), w = W / c, h = H / r; let f = ORDER[(i + step) % 5]; if (f === bg) f = bg === "black" ? "yellow" : "black";
        x.fillStyle = COL[bg]; x.fillRect((a + .5 - q / 2) * w, (b + .5 - q / 2) * h, w * q + .5, h * q + .5); const u = clamp((t - 1.2 - k * .05) / .8 - step), hop = step > 0 && t < 4.4 ? Math.sin(Math.min(1, u * 2.4) * Math.PI) : 0; if (q > .3) specs(x, f, (a + .5) * w, (b + .5) * h - hop * h * .06, w * .74 * q, hop * -.12); }
    } },
  pattern: { name: "Cool, on repeat", pics: ["rb/rb-front-teal.webp"], draw(x, W, H, t) {
      ground(x, W, H, "#d3f3ee"); const g = x.createRadialGradient(W * .5, H * .46, 0, W * .5, H * .46, Math.max(W, H) * .62); g.addColorStop(0, "#f4fffd"); g.addColorStop(1, "#a9e3db"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      const o = io(seg(t, 4.5, 5)), s = Math.min(fit("COOL", W * .92), H * .3), lh = s * .86, w = wide("COOL ") * s + s * .2, n = Math.ceil(H / lh / 2) + 1, cy = H / 2 + s * .35, gw = Math.min(W * .84, H * .9), f = Math.min(fit("COOL RUNS IN THE FAMILY.", W * .62), H * .07), cb = H - Math.min(W, H) * .1;
      font(x, s); x.textAlign = "left"; x.strokeStyle = "#04211e"; x.lineWidth = Math.max(1, s * .0085); x.lineJoin = "round";
      for (let r = -n; r <= n; r++) { const a = out(seg(t, .1 + Math.abs(r) * .07, .7 + Math.abs(r) * .07)) * (1 - o); if (!a || cy + r * lh > cb - f * 1.3 && cy + (r - .82) * lh < cb + f) continue; const dir = r % 2 ? 1 : -1, off = ((t * w / 5 * dir + r * w * .37 + (1 - a) * w * dir) % w + w) % w; x.globalAlpha = .46 * a; for (let l = off - w; l < W; l += w) x.strokeText("COOL", l, cy + r * lh); }
      x.globalAlpha = 1; const q = land(seg(t, .45, 1.4)); specs(x, "teal", W / 2, H / 2 - (1 - q) * H * .7 + Math.sin(t * Math.PI * .8) * H * .006 + o * H, gw, (1 - q) * -.5 + Math.sin(t * Math.PI * .8) * .02);
      const u = out(seg(t, 1.2, 1.9)) * (1 - o); x.save(); x.beginPath(); x.rect(0, cb - f, W, f * 1.2); x.clip(); x.fillStyle = "#04211e"; mid(x, "COOL RUNS IN THE FAMILY.", W / 2, cb + (1 - u) * f * 1.3, f); x.restore();
    } },
  lineup: { name: "The line-up", pics: ORDER.map(c => `rb/rb-front-${c}.webp`), draw(x, W, H, t) {
      ground(x, W, H, "#e4e6ec"); const g = x.createRadialGradient(W * .5, H * .45, 0, W * .5, H * .45, Math.max(W, H) * .6); g.addColorStop(0, "#fff"); g.addColorStop(1, "#fff0"); x.fillStyle = g; x.fillRect(0, 0, W, H); const o = io(seg(t, 4.5, 5)), tall = H > W * 1.2, s = Math.min(fit("ROCK ON.", W * .8), H * .4); x.fillStyle = INK; const q = out(seg(t, .1, .8)) * (1 - o), y = tall ? H * .24 : H * .42;
      x.save(); x.beginPath(); x.rect(0, y - s * .73, W, s * .78); x.clip(); mid(x, "ROCK ON.", W / 2, y + (1 - q) * s * .8, s); x.restore();
      const cs = ["black", "red", "yellow", "teal"]; cs.forEach((c, i) => { const d = land(seg(t, .6 + i * .16, 1.4 + i * .16)), hop = Math.sin(seg(t, 2.6 + i * .14, 3 + i * .14) * Math.PI) * H * .06, w = tall ? W * .62 : W * .215; specs(x, c, tall ? W / 2 : W * (.14 + .24 * i), (tall ? H * (.4 + i * .14) : H * .7) + (1 - d) * H * .8 - hop + o * H, w, (1 - d) * .4); });
    } },
  scatter: { name: "A stack becomes a fan", pics: posters, draw(x, W, H, t) {
      ground(x, W, H, "#dfe2e8"); const q = io(seg(t, .7, 1.8)) * (1 - io(seg(t, 4.1, 4.9))), w = Math.min(W * .25, H * .5) * (W < H ? 1.9 : 1); [1, 6, 4, 7, 5].forEach((p, i) => { const a = i - 2; sheet(x, pic(posters[p]), W / 2 + (a * .17 * q + a * .005) * Math.min(W, H * 2.1), H / 2 + (Math.abs(a) * .05 * q - a * .006) * H, w, (a * 9 * q + a * 1.5) * Math.PI / 180); });
    } },
  cards: { name: "Posters rise, the line climbs", pics: posters, draw(x, W, H, t) {
      ground(x, W, H, COL.red); const o = io(seg(t, 4.4, 5)), s = Math.min(fit("ROCK ON!", H * .84), W * .24), u = out(seg(t, .5, 1.5)); x.save(); x.translate(W * .055 + s * .7, H * .92); x.rotate(-Math.PI / 2); x.fillStyle = WHITE; x.beginPath(); x.rect(0, -s, H, s * 1.2); x.clip(); put(x, "ROCK ON!", (u - 1 - o * 1.2) * H, 0, s); x.restore();
      const l = W * .055 + s * .7 + W * .04, room = W - l, w = Math.min(room * .36, H * .58) * (W < H ? 1.9 : 1); [0, 2, 6].forEach((p, i) => { const q = out(seg(t, .15 + i * .18, 1.1 + i * .18)); sheet(x, pic(posters[p]), l + room * (W < H ? .5 : [.19, .5, .81][i]), H * (W < H ? .2 + i * .3 : .5 + (i % 2 ? .05 : -.04)) + mix(1.2, 0, q) * H - o * H * 1.3, w * (W < H ? .62 : 1), mix(9, [-3, 2, -2][i], q) * Math.PI / 180); });
    } },
  collage: { name: "The wall drifts past", pics: posters, draw(x, W, H, t) {
      ground(x, W, H, "#141414"); const w = Math.max(W * .2, H * .3), g = w * .08, n = 5, step = w + g; x.save(); x.translate(W / 2, H / 2); x.rotate(-.157); for (let r = -1; r <= 1 + (W < H ? 1 : 0); r++) { const d = r % 2 ? 1 : -1, off = (d * t / 5 * n * step) % (n * step); for (let k = -n * 2; k < n * 2; k++) { const l = k * step + off; if (l > Math.hypot(W, H) * .62 || l < -Math.hypot(W, H) * .62 - w) continue; const i = pic(posters[(((k % n) + n) % n + (r + 1) * 5) % 14]); if (ok(i)) x.drawImage(i, l, (r - .5 - (W < H ? .5 : 0)) * (w * 1.4 + g), w, w * 1.4); } } x.restore();
    } },
  /* the campaign website, on the desktop and on the phone */
  site: { pics: ORDER.map(c => `rb/rb-front-${c}.webp`), draw(x, W, H, t) {
      ground(x, W, H, "#dfe2ea"); const g = x.createRadialGradient(W * .5, H * .45, 0, W * .5, H * .45, Math.max(W, H) * .62); g.addColorStop(0, "#fff"); g.addColorStop(1, "#dfe2ea00"); x.fillStyle = g; x.fillRect(0, 0, W, H); const tall = H > W, m = Math.min(W, H) * .05, f = tall ? W * .07 : W * .02, cs = ["black", "red", "yellow", "teal", "pink"], i = Math.floor(t) % 5, u = t - Math.floor(t); x.fillStyle = INK;
      put(x, "#LEGENDSNEVERDIE", m, m + f * .7, f); if (!tall) put(x, "WATCH THE FILM", W - m - wide("WATCH THE FILM") * f, m + f * .7, f);
      const top = m + f * 1.6, r = tall ? W * .042 : W * .013, foot = H - m - r * 2, line = tall ? W * .105 : W * .034, low = foot - line * 1.3; x.save(); x.translate(0, top); lock(x, W, low - top - line * .2, { p: i === 0 ? mix(.25, 1, seg(u, .1, .8)) : 1, colour: cs[i], fg: INK, fill: tall ? .86 : .9 }); x.restore(); x.fillStyle = INK; mid(x, "TWO O’S. ONE PAIR.", W / 2, low + line * .7, line);
      cs.forEach((c, k) => { const cx = W / 2 + (k - 2) * r * 3.4, cy = foot + r; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = COL[c]; x.fill(); if (k === i) { x.beginPath(); x.arc(cx, cy, r * 1.34, 0, 7); x.strokeStyle = INK; x.lineWidth = r * .2; x.stroke(); } });
    } }
};
export function paint(cv, id, t) {
  const d = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight, w = Math.round(W * d), h = Math.round(H * d); if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const x = cv.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0); x.globalAlpha = 1; SCENES[id].draw(x, W, H, t);
}
