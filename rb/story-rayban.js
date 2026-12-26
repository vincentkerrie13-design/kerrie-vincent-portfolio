/* The Ray-Ban case study: words, colours and pictures. story.js lays them out, story-scenes.js draws the motion. */
import { LOGO } from "./logo.js";
export default {
  signature: LOGO,
  view: "rb/rb-view.webp",
  say: { on: "You’re wearing them. Look around" },
  first: ["rb-loud", "rb-look", "rb-pink", "rb-lineup"],
  moving: ["Made you look", "Rock on!"],
  shrink: "rb/rb-redhot.webp",
  merch: { src: "rb/rb-merch.webp", print: "rb/rb-tee.webp", alt: "Mock-up: a red wall with a rail holding a Rock on tote bag, a black T-shirt with the white Ray-Ban signature and a yellow Made you look T-shirt", h: "Signed, and on the rail" },
  web: { h: "Pick a pair. Say your own.", p: "The campaign website runs on the same trick. Choose a colour, try the glasses on, then type any words with an O in them and the Wayfarers move in. Whatever you make, you can save as a poster.", loop: "LEGENDS NEVER DIE" },
  colourH: "Every colour makes a scene",
  colours: [
    { id: "red", on: "red", name: "Red", hex: "#e1000e", bg: "#f7a9a9", ink: "#111", line: "Red hot. Zero apologies." },
    { id: "black", on: "black", name: "Black", hex: "#0a0a0a", bg: "#f1ede3", ink: "#111", line: "The Wayfarer. Since 1952." },
    { id: "yellow", on: "yellow", name: "Yellow", hex: "#f5b700", bg: "#fce29a", ink: "#111", line: "Sunshine, on repeat." },
    { id: "teal", on: "teal", name: "Teal", hex: "#009e8c", bg: "#9ed8d0", ink: "#111", line: "Cool runs in the family." },
    { id: "pink", on: "pink", name: "Pink", hex: "#ff5298", bg: "#ffc6de", ink: "#111", line: "Pretty in punk." }
  ],
  world: { h: "From the street to the shelf", items: [["wall", "Mock-up: a street of posters, one line for every colour", 1600, 900], ["case", "Mock-up: the leather case, with the teal pair", 2000, 1125], ["board", "Mock-up: Made you look, in an underpass", 1600, 900]] },
  kitH: "Posters that move",
  kit: [["scatter", 8], ["look", 4], ["hide", 4], ["collage", 8], ["cards", 8], ["pop", 4], ["lineup", 12]],
  more: [{ kind: "i", src: "rb/rb-lockup.webp", w: 2000, h: 1125, cap: "The lock-up: one pair makes both O’s" }, "rb-board"],
  phonesH: "Made for thumbs, too",
  phones: ["hide", "pattern", "site", "look", "collage"],
  last: []
};
