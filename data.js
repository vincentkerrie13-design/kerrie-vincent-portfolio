/* The work, in the order it appears on the page.
   v = video, i = still, f = a full film with sound and controls. w and h are the real pixel sizes.
   card = the project’s picture in the grid: g/<file>.webp, and g/<file>.mp4 for the five seconds that play on hover.
   icon = the type shown in its corner.
   hero = the project’s own brand colour and the colour of the words on it. */
const TYPES = [
  { id: "brand", name: "Brand identity" },
  { id: "elearning", name: "eLearning" },
  { id: "decks", name: "Slide decks" },
  { id: "websites", name: "Websites" },
  { id: "animation", name: "Animation" },
  { id: "3d", name: "3D work" },
  { id: "ai", name: "AI tools" }
];

const v = (src, w, h, cap, still = "jpg") => ({ kind: "v", src: `m/${src}.mp4`, poster: `m/${src}.${still}`, w, h, cap });
const i = (src, w, h, cap) => ({ kind: "i", src: `m/${src}`, w, h, cap });

/* On the published site every website sits next door in sites/. Anywhere else the links go to its public copy on GitHub, or to its own page if it has none. */
const NEAR = document.documentElement.hasAttribute("data-sites");
const ONLINE = ["stop-whaling", "house-of-feline", "lagoon", "leave-the-sun", "let-it-come-back", "splodge", "umbra", "blender-library"];
const site = (folder, id, at = "") => NEAR ? `sites/view.html?${folder}${at}` : ONLINE.includes(folder) ? `https://vincentkerrie13-design.github.io/${folder}/${at.slice(at.indexOf("#")).replace(/^[^#].*/, "")}` : `sites/view.html?${folder}${at}`;
const inLibrary = (from, section) => site("blender-library", "", `&from=${from}#${section}`);

const WORK = [
  {
    id: "ray-ban-rock-on", hero: ["#f52e23", "#111"], name: "Ray-Ban Rock On", types: ["brand", "animation", "websites", "decks"],
    card: { file: "rockon", icon: "brand", skill: "Branding and film" },
    tag: "Two O’s, one pair of Wayfarers, seventy-four years of cool.",
    desc: "It began as a type challenge in my first week at Shillington design school. I turned a pair of Wayfarers on their side to make the O’s in ROCK ON, and the lock-up really impressed my teachers. So I built a campaign around it: a 50-second film, and a website where you write your own.",
    parts: [
      ["Where it started", "A challenge in my first week at Shillington. I designed and drew the ROCK ON lock-up, with the Wayfarer turned on its side as the O’s. Everything else grew from that drawing."],
      ["The film", "The cuts land on the beat and the glasses stand in for letters. Twelve red pairs snap into a ring to make an O."],
      ["The website", "The same pair, live in 3D. Pick a colour, try them on, then type any words with an O and make your own poster."]
    ],
    tools: ["Blender", "three.js", "GSAP", "PowerPoint", "FFmpeg"],
    links: [["Visit the Rock On website", site("rock-on", "V2mUn8DqpdtsoEGHLXFFBD")]],
    cover: i("posterwall.jpg", 1600, 900, "The poster wall: every colour and every line"),
    film: { kind: "f", src: "m/rockon.mp4", poster: "m/rockon.jpg", w: 1280, h: 720, cap: "Rock On, the campaign film, 50 seconds, with music" },
    media: [
      v("rb-site", 1280, 720, "The website: pick a colour, then say it your way"),
      i("rb-loud.jpg", 1600, 900, "Loud, since 1952"),
      i("rb-look.jpg", 1600, 900, "Made you look"),
      i("rb-pink.jpg", 1600, 900, "Never hide"),
      v("rb-board", 1280, 720, "The brand board, in motion"),
      i("rb-lineup.jpg", 1600, 900, "The end card"),
      i("bento.jpg", 1600, 900, "The campaign on one board")
    ],
    note: "Began as a student type challenge at Shillington. Not commissioned by or affiliated with Ray-Ban. 3D model in the rock shot and earlier pieces: “New WayFarer | Rayban” by Driss Elmeloud, Sketchfab, CC BY-NC-SA 4.0. Music: “Upbeat Stylish Indie Rock” by abydos_music, Pixabay."
  },
  {
    id: "stop-whaling", hero: ["#0f6f74", "#f2eee2"], name: "Stop Whaling", types: ["websites", "3d"],
    card: { file: "whale", icon: "3d", skill: "3D scroll story" },
    tag: "One long dive, from the surface to the dark.",
    desc: "A campaign website you scroll like a dive. The whale turns as you go down, the light fades, and at the bottom you send out a call of your own.",
    parts: [
      ["One whale, one page", "The same 3D whale swims through the whole site, with the headlines sitting behind it in the water. The deeper you go, the darker it gets."],
      ["The figures", "They wait until you’re well below the surface. I checked each one and linked it to its source."],
      ["Without the motion", "If someone has animation switched off, they still get the full story as still pictures."]
    ],
    tools: ["three.js", "WebGL", "JavaScript"],
    links: [["Visit the Stop Whaling website", site("stop-whaling", "6FbkRAVRo6G4t3RfpFLX6w")]],
    cover: { kind: "v", src: "g/whale.mp4", poster: "g/whale.webp", w: 1280, h: 720, cap: "The dive, from the surface down" },
    media: [i("w-whale-2.webp", 1280, 720, "The deeper you go, the darker it gets"), i("w-whale-7.webp", 1280, 720, "Back at the surface, for the people who added their name")],
    note: "The Sounding Trust is an invented charity. 3D model: “Blue Whale, Textured” by Bohdan Lvov, CC BY 4.0."
  },
  {
    id: "splodge", hero: ["#4cc3ff", "#25104a"], name: "Splodge", types: ["3d", "websites", "brand"],
    card: { file: "splodge", icon: "3d", skill: "3D toys you can squash" },
    tag: "Squash a capybara. Dunk it. The whole page changes colour.",
    desc: "A toy shop for soft 3D animals. Poke one and it wobbles. Pull it into the bucket and it comes out a new colour, along with the page.",
    parts: [
      ["How it feels", "You buy a squishy toy for how it feels, which is hard to get across in a photo. So the toys on this page squash, stretch and spring back."],
      ["The cast", "Seven soft characters in 3D, a bucket of paint that splashes, and a shop with filters and a basket."],
      ["For the parents", "They’re the ones paying, so every toy has its own safety passport."]
    ],
    tools: ["three.js", "GSAP", "JavaScript"],
    links: [["Visit the Splodge website", site("splodge", "Xz7vYaVNKEJ8N5JqGVa2db")]],
    cover: { kind: "v", src: "g/splodge.mp4", poster: "g/splodge.webp", w: 1280, h: 720, cap: "In it goes, and out it comes pink" },
    media: [i("w-splodge-party.webp", 1280, 720, "The whole cast, ready for a party bag"), i("w-splodge-pink.webp", 1280, 720, "The page takes the colour of the bucket")],
    note: "A made-up shop with sample products and prices. Nothing is sold."
  },
  {
    id: "house-of-feline", hero: ["#f7a8c4", "#2a0f33"], name: "House of Feline", types: ["brand", "websites", "animation", "decks", "ai"],
    card: { file: "feline", icon: "brand", skill: "Brand, art direction and packaging" },
    tag: "Eight real cats, dressed as the divas they already are.",
    desc: "A cat food brand for people who work for their cats, fronted by eight divas.",
    links: [["Visit the House of Feline shop", site("house-of-feline", "ESL2ZeaAZ492hKK7JRxFup")]]   /* the page itself is hof/story.js */
  },

  {
    id: "small-hours", hero: ["#6fc7a2", "#12231d"], name: "Have a Splendid Day", types: ["animation", "3d", "brand"],
    card: { file: "splendid", icon: "animation", skill: "Animated film and characters" },
    tag: "A perfect robot, and the three nobody wanted.",
    desc: "A six-minute film for children, starring four robots I modelled in Blender. The new one always has an answer, even when it’s wrong. The three old ones teach it that it’s OK to say “I don’t know”.",
    parts: [
      ["The story", "Rain, Moon and Hush are old robots that people sent back to the shop. The Splendid is new, shiny and costs £899.99. When a child called Dot can’t sleep, the Splendid makes up an answer and scares them, so it asks the old robots for help."],
      ["The cast", "Rain worries about everything. Moon helps people fall asleep, but always falls asleep first. Hush is very loud, and has a wheelchair built from scrap that gets up the stairs first. The Splendid thinks it knows everything."],
      ["Light does the acting", "Blue means the Splendid is pretending to be perfect. Amber means it has a real feeling. By the end its ring glows in patches of all four robots’ colours."],
      ["The moral", "Nobody is perfect, and you don’t have to be perfect to be loved. Each robot ends the film with its own lesson: it’s OK to worry, to be tired, to be loud, and not to know."],
      ["Made of scrap", "The robots’ bodies are headlamps, tape reels, paint tins and a gramophone horn. They move a little unevenly, like stop motion, across twenty-four scenes."]
    ],
    tools: ["Blender"],
    links: [["See the robots in the Blender Library", inLibrary("small-hours", "odd-machines")]],
    cover: { kind: "v", src: "g/splendid.mp4", poster: "g/splendid.webp", w: 1280, h: 720, cap: "Rain, Moon, the Splendid and Hush" },
    film: { kind: "f", src: "m/splendid.mp4", poster: "m/splendid.webp", w: 1920, h: 1080, subs: "m/splendid.vtt", cap: "Have a Splendid Day, the film, six minutes, with sound" },
    media: [
      i("hs-four.webp", 1920, 1080, "The four of them: Rain, Moon, the Splendid and Hush"),
      i("hs-shelf.webp", 1920, 1080, "Rain on the returns shelf. Reason: worries too much"), i("hs-bed.webp", 1920, 1080, "Dot can’t sleep"),
      i("hs-stairs.webp", 1920, 1080, "Hush gets up the stairs first"), i("hs-under.webp", 1920, 1080, "Shall we look together?"),
      v("t-rain", 1280, 720, "Rain, who worries about everything", "webp"), v("t-moon", 1280, 720, "Moon, nearly asleep", "webp"),
      v("t-hush", 1280, 720, "Hush, who is very, very loud", "webp"), v("t-splendid", 1280, 720, "The Splendid, with a dent, some tape and a bell", "webp"),
      i("hs-swap.webp", 1920, 1080, "The shop sends a perfect new one. Dot says no"), { kind: "f", src: "m/small-hours-film.mp4", poster: "m/small-hours-film.jpg", w: 1920, h: 1080, cap: "Where they started: Small Hours, a 24-second film of the first three" }
    ],
    note: "The voices are computer voices. With thanks to CG Loop."
  },
  {
    id: "elearning-factory", hero: ["#1a49f2", "#fff"], name: "E-Learning Factory", types: ["elearning", "animation", "ai"],
    card: { file: "factory", icon: "elearning", skill: "Course production" },
    tag: "Your script in. A finished course out, in days.",
    desc: "A production line I built that takes a finished script and turns it into a narrated, interactive course in days. Four courses have come off it so far.",
    parts: [
      ["Why I built it", "eLearning normally needs a team, a paid authoring tool and months per module. Narration alone can eat weeks."],
      ["Script in, course out", "You hand over a script. You get back an interactive course, ready for any standard learning platform."],
      ["Late changes", "You can change a line at the last minute without going back to a studio. A person signs off every course."]
    ],
    tools: ["SCORM", "HTML", "JavaScript"],
    cover: v("elf-card", 960, 720, "The end of the film: your script in, a course out"),
    film: { kind: "f", src: "m/elf-film.mp4", poster: "m/elf-film.jpg", w: 1920, h: 1080, cap: "E-Learning Factory, the product film, 73 seconds, with sound" },
    media: [],
    notes: [
      "184 hours: Chapman Alliance study of 249 organisations, 2010, <a href=\"https://christytuckerlearning.com/time-estimates-for-e-learning-development\" target=\"_blank\" rel=\"noopener\">as reported by Christy Tucker</a>.",
      "From £6,000 for a 20-minute module, in the film: <a href=\"https://assets.applytosupply.digitalmarketplace.service.gov.uk/g-cloud-15/documents/722137/306354197668392-pricing-document-2026-01-28-1458.pdf\" target=\"_blank\" rel=\"noopener\">one UK supplier’s public price list</a>, January 2026.",
      "Character faces: <a href=\"https://personas.draftbit.com/\" target=\"_blank\" rel=\"noopener\">Personas by Draftbit</a>, <a href=\"https://creativecommons.org/licenses/by/4.0/\" target=\"_blank\" rel=\"noopener\">CC BY 4.0</a>, recoloured. The bodies and the movement are from the courses."
    ]
  },
  {
    id: "fallow-180", hero: ["#ffc600", "#111"], name: "Fallow 180", types: ["3d", "animation"],
    card: { file: "tractor", icon: "3d", skill: "3D modelling and animation" },
    tag: "A game-ready tractor you can drive in the browser.",
    desc: "A tractor I designed and modelled for games. The detailed version is in Blender, and a much lighter one runs in a web page, where you can drive it.",
    parts: [
      ["The design", "It’s my own design, so there’s no real maker’s badge or shape on it. Fallow is a made-up name."],
      ["Light enough to drive", "The detailed model has 172,000 triangles. The one for games has 23,566, with two lighter versions for when it’s further away."],
      ["Moving parts", "All four wheels turn and the front pair steers, each on its own pivot. The files open in Unity, Unreal, Godot and on the web."]
    ],
    tools: ["Blender", "three.js", "FFmpeg"],
    links: [["Drive the tractor in 3D", "https://vincentkerrie13-design.github.io/fallow-180/"]],
    cover: i("fallow-front.jpg", 1600, 900, "Fallow 180"),
    film: { kind: "f", src: "m/fallow-harvest.mp4", poster: "m/fallow-harvest.jpg", w: 1920, h: 1080, cap: "At work in the harvest, rendered in Blender" },
    media: [{ kind: "f", src: "m/fallow-film.mp4", poster: "m/fallow-film.jpg", w: 1920, h: 1080, cap: "A coat of paint for every background" }, i("fallow-front.jpg", 1600, 900, "Red paint, cream roof and wheels"), i("fallow-wheel.jpg", 1600, 900, "The back wheel, with mud worked into the tread"), i("fallow-nose.jpg", 1600, 900, "Front wheels turned"), i("fallow-rear.jpg", 1600, 900, "The hitch at the back")]
  },
  {
    id: "inclusive-practice-at-work", hero: ["#2a56c0", "#fff"], name: "Inclusive Practice at Work", types: ["elearning", "decks"],
    card: { file: "inclusive", icon: "elearning", skill: "Interactive course" },
    tag: "How teams are built, how decisions get made and who gets heard.",
    desc: "A 12-minute module on how teams are built, how decisions get made and who gets heard.",
    cover: i("inclusive-practice-at-work-cover.jpg", 1600, 900, "The blue welcome screen"),
    parts: [
      ["What’s inside", "Six short scenes and two activities. You pick a character, and they go through it with you."],
      ["The series", "One of four narrated courses that came off the E-Learning Factory. This is the blue one."]
    ],
    tools: ["Instructional design", "HTML", "JavaScript", "SCORM"],
    links: [["Take the course", "https://peaceful-beignet-66910b.netlify.app"]],
    media: [i("inclusive-practice-at-work-characters.jpg", 1600, 900, "Choosing who goes with you")]
  },
  {
    id: "before-the-meeting", hero: ["#136a45", "#fff"], name: "Before the Meeting", types: ["elearning", "decks"],
    card: { file: "meeting", icon: "elearning", skill: "Interactive course" },
    tag: "Bias lives in the few minutes before the meeting.",
    desc: "A 15-minute module on shortlists, work allocation and promotion, and the few minutes when somebody decides what counts.",
    cover: i("before-the-meeting-cover.jpg", 1600, 900, "The green welcome screen"),
    parts: [
      ["What’s inside", "Three parts, three activities. You pick a character, and they go through it with you."],
      ["The series", "One of four narrated courses that came off the E-Learning Factory. This is the green one."]
    ],
    tools: ["Instructional design", "HTML", "JavaScript", "SCORM"],
    links: [["Take the course", "https://bejewelled-faun-0fe66b.netlify.app"]],
    media: [i("before-the-meeting-characters.jpg", 1600, 900, "Choosing who goes with you")]
  },
  {
    id: "when-it-isnt-small", hero: ["#7b3fae", "#fff"], name: "When It Isn’t Small", types: ["elearning", "decks"],
    card: { file: "small", icon: "elearning", skill: "Interactive course" },
    tag: "Where the line is, and what to say when someone tells you.",
    desc: "A 15-minute module on where the line is, what to do when you see it, and what to say when someone tells you something.",
    cover: i("when-it-isnt-small-cover.jpg", 1600, 900, "The purple welcome screen"),
    parts: [
      ["What’s inside", "Three parts, three activities. You pick a character, and they go through it with you."],
      ["The series", "One of four narrated courses that came off the E-Learning Factory. This is the purple one."]
    ],
    tools: ["Instructional design", "HTML", "JavaScript", "SCORM"],
    links: [["Take the course", "https://teal-duckanoo-2024cc.netlify.app"]],
    media: [i("when-it-isnt-small-characters.jpg", 1600, 900, "Choosing who goes with you")]
  },
  {
    id: "what-you-walk-past", hero: ["#4a4dbb", "#fff"], name: "What You Walk Past", types: ["elearning", "decks"],
    card: { file: "walkpast", icon: "elearning", skill: "Interactive course" },
    tag: "The days when doing the right thing costs you something.",
    desc: "A 15-minute module on the shape small moments make over a year, and the days when doing the right thing costs you something.",
    cover: i("what-you-walk-past-cover.jpg", 1600, 900, "The indigo welcome screen"),
    parts: [
      ["What’s inside", "Three parts, three activities and a certificate at the end. You pick a character, and they go through it with you."],
      ["The series", "One of four narrated courses that came off the E-Learning Factory. This is the indigo one."]
    ],
    tools: ["Instructional design", "HTML", "JavaScript", "SCORM"],
    links: [["Take the course", "https://timely-kulfi-26fcaa.netlify.app"]],
    media: [i("what-you-walk-past-characters.jpg", 1600, 900, "Choosing who goes with you")]
  },
  {
    id: "fuse-and-juno", hero: ["#55C8BD", "#25364B"], name: "Brightside", types: ["3d", "brand", "animation"],
    card: { file: "fusejuno", icon: "3d", skill: "Character design" },
    tag: "Five characters from one toy box.",
    desc: "A one-wheeled robot fox, a young inventor, a hover-pod racer, a petal-headed alien and a villain whose thoughts won’t fit in his head. Drawn first, then modelled, lit and animated in Blender.",
    parts: [["Drawn first", "Every character started as a pencil sketch, and the 3D models are built from the measurements of those drawings."]],
    tools: ["Blender"],
    links: [["Meet them in the Blender Library", inLibrary("fuse-and-juno", "fuse-and-juno")]],
    cover: { kind: "v", src: "g/fusejuno.mp4", poster: "g/fusejuno.webp", w: 1280, h: 720, cap: "The cast of Brightside" }   /* the page itself is bright/story.js */
  },
  {
    id: "leave-the-sun", hero: ["#f0862b", "#2b0d06"], name: "Leave the Sun Behind", types: ["websites", "3d", "animation", "elearning"],
    card: { file: "solar", icon: "3d", skill: "3D space flight" },
    tag: "Fly past every planet, all the way to the edge.",
    desc: "A flight through the Solar System. You leave the Sun, pass every planet and the asteroid belt, then turn round to see how far you’ve come.",
    parts: [
      ["Getting the distance across", "School diagrams line the planets up side by side. I wanted you to feel the gaps between them."],
      ["The flight", "It’s one continuous journey, driven by scrolling. Each planet brings its own colour and its name hangs in space beside it."],
      ["Looking back", "Hold a button at any point to see the Sun shrinking behind you. The facts come from NASA and are linked."]
    ],
    tools: ["three.js", "WebGL", "JavaScript"],
    links: [["Visit the Leave the Sun Behind website", site("leave-the-sun", "BktUzmFZJuYqW5KiJMTSzG")]],
    cover: { kind: "v", src: "g/solar.mp4", poster: "g/solar.webp", w: 1280, h: 720, cap: "From Venus to Earth" },
    media: [i("w-solar-3.webp", 1280, 720, "Through the asteroid belt"), i("w-solar-5.webp", 1280, 720, "Between Saturn and its rings")],
    note: "Distances and sizes are squeezed so the flight takes minutes. Planet maps by Solar System Scope, CC BY 4.0."
  },
  {
    id: "umbra", hero: ["#b7a9ff", "#0c0716"], name: "Umbra", types: ["websites", "3d", "animation"],
    card: { file: "umbralight", icon: "3d", skill: "Product modelling and lighting" },
    tag: "Black earbuds you find with your own light.",
    desc: "A launch site for a pair of black earbuds. They sit in the dark until you move, because your cursor is the light.",
    parts: [
      ["The model", "Modelled in Blender, with a case that opens and closes."],
      ["The light", "You see the outline before you see the product. Scrolling moves the film."],
      ["The site", "The words stretch and tighten as you pass, and you can hear a noisy room go quiet when the earbuds go in."]
    ],
    tools: ["Blender", "JavaScript"],
    links: [["Visit the Umbra website", site("umbra", "TUHnzdU3XhEChHWStsaJey")]],
    cover: { kind: "v", src: "g/umbralight.mp4", poster: "g/umbralight.webp", w: 1920, h: 1080, cap: "Move, and the light follows you" },
    media: [i("umbra-lit.jpg", 1300, 1300, "The earbuds with the lights up"), i("umbra-dark.jpg", 1300, 1300, "Only the edges showing"), v("umbra", 1920, 1080, "The launch film"), i("w-umbra-7.webp", 1280, 720, "Made to vanish")],
  },
  {
    id: "let-it-come-back", hero: ["#dfe6df", "#12281f"], name: "Let It Come Back", types: ["animation", "websites", "ai"],
    card: { file: "eagle", icon: "animation", skill: "Scroll-controlled film" },
    tag: "A climate film you wind back with your own choices.",
    desc: "A climate campaign where scrolling plays the film, the headline sits behind the trees, and each small promise winds the damage back.",
    parts: [
      ["Something to do", "Most climate campaigns show you what’s being lost and leave you there. Here you pick from nine everyday actions, and the film runs backwards."],
      ["The film", "It goes from forest to fog to open sea as you scroll."],
      ["Type in the trees", "The headline passes behind the eagle and the treetops, frame by frame, as if it had been filmed there."]
    ],
    tools: ["WebGL", "JavaScript"],
    links: [["Visit the Let It Come Back website", site("let-it-come-back", "3JtHDe28W23iGNnf78PePZ")]],
    cover: { kind: "v", src: "g/eagle.mp4", poster: "g/eagle.webp", w: 1280, h: 720, cap: "Scrolling plays the film" },
    media: [i("w-eagle-2.webp", 1280, 720, "The headline forms out of the fog"), i("w-eagle-7.webp", 1280, 720, "The ending changes with what you chose")],
    note: "Not a real campaign. The footage was made with AI."
  },
  {
    id: "lagoon", hero: ["#ff6f91", "#2a0a2c"], name: "Lagoon", types: ["websites", "animation"],
    card: { file: "lagoon", icon: "animation", skill: "Movement drawn in code" },
    tag: "Stand still and flamingos land. Scroll and they take off.",
    desc: "A website for an invented studio, with a flock of flamingos that reacts to you. The day turns from sunset to night as you read.",
    parts: [
      ["Stop for a second", "The studio makes websites people stop for, so stopping is what brings the birds down."],
      ["The flock", "The birds, the water and the sky are all drawn in code. You can change the colour of the flock and the way it flies."],
      ["Under the scene", "There’s a proper sales page, with prices, questions and a form that writes your brief for you."]
    ],
    tools: ["three.js", "GSAP", "JavaScript"],
    links: [["Visit the Lagoon website", site("lagoon", "Cj83JrfyTEan86USdnUn4G")]],
    cover: { kind: "v", src: "g/lagoon.mp4", poster: "g/lagoon.webp", w: 1280, h: 720, cap: "Scroll, and the flock takes off" },
    media: [i("w-lagoon-0.webp", 1280, 720, "The name stands in the water"), i("w-lagoon-5.webp", 1280, 720, "Three clear offers over the evening sky")],
    note: "An invented studio with sample prices."
  },
  {
    id: "interactive-websites", hero: ["#c6e85b", "#0b3520"], name: "rind", types: ["websites", "3d", "brand"],
    card: { file: "rindturn", icon: "websites", skill: "Product website" },
    tag: "Scroll, and the can turns into the next flavour.",
    desc: "A citrus water brand, from the can to the website. The can turns as you scroll, and comes round as the next flavour.",
    parts: [
      ["The name did the work", "It’s called rind, so the page is cut like fruit. One slanting slice clears the old flavour and brings in the next, with its own colour."],
      ["Cans and fruit", "I modelled them in Blender. About 17,000 water drops sit on each can, and they turn with it."],
      ["The website", "The turn is 144 rendered frames tied to your scrolling, so you can stop halfway or turn it back. Then you fill your own crate of 24."]
    ],
    tools: ["Blender", "GSAP", "JavaScript"],
    links: [["Visit the rind website", site("rind", "WffuiPSN8A6P1fekBSTjNZ")]],
    cover: { kind: "v", src: "g/rindturn.mp4", poster: "g/rindturn.webp", w: 1280, h: 720, cap: "Lime turns into lemon" },
    media: [i("w-peel-5.webp", 1280, 720, "What’s in the can, poured as you scroll"), i("w-peel-6.webp", 1280, 720, "The glass fills and the page fills with it")],
    note: "Peel and slice photographs from Pexels."
  },
  {
    id: "blender-library", hero: ["#5fd6ee", "#15132b"], name: "Blender Library", types: ["3d", "animation"],
    card: { file: "library", icon: "3d", skill: "3D modelling and animation" },
    tag: "Characters, cans and earbuds, all on a loop.",
    desc: "A gallery of short 3D studies: characters, products, fruit, glass and water, each one a loop.",
    parts: [
      ["What’s in it", "A tractor, robots and other characters, light, glass, water, and a pair of earbuds modelled, rigged and animated from scratch."],
      ["Where it goes", "The water drops, the pour and the earbuds all ended up in other projects on this site."]
    ],
    tools: ["Blender"],
    links: [["See the Blender gallery", site("blender-library", "")], ["Drive the tractor in 3D", "https://vincentkerrie13-design.github.io/fallow-180/"]],
    cover: { kind: "v", src: "g/library.mp4", poster: "g/library.webp", w: 1280, h: 720, cap: "Twelve of the studies" },
    media: [{ kind: "f", src: "m/fallow-harvest.mp4", poster: "m/fallow-harvest.jpg", w: 1920, h: 1080, cap: "The Fallow 180 tractor at work in the harvest" }, i("fallow-front.jpg", 1600, 900, "The tractor in red paint, with a cream roof and wheels"), { kind: "v", src: "g/buds.mp4", poster: "g/buds.webp", w: 1920, h: 1080, cap: "One move: the lid opens and the earbuds float out" }, v("w-buds-colours", 1920, 1080, "The same scene in four more colours"), v("w-library-pour", 1280, 720, "A simulated pour over floating ice")],
    note: "Luna is a study of Paul Caggegi’s character design for CG Cookie."
  }
];

/* What each type of work shows. All work is the list of projects above; every other filter shows its own pieces, once each.
   of = the project it belongs to. say = what the button says: Play for anything that moves, View for pictures, Try it for something you can use.
   film = plays with sound and ends with Close and View full project. loop = plays round. slides = pictures to step through. demo = from demos.js. */
const film = (type, of, name, line, src, poster, time, card, more = {}) => ({ type, of, name, line, kind: "film", say: "Play", src: `m/${src}.mp4`, poster, time, img: `g/${card}.webp`, clip: `g/${card}.mp4`, ...more });
const turn = (of, name, line, src, more = {}) => ({ type: "3d", of, name, line, kind: "loop", say: "Play", src: `m/${src}.mp4`, poster: `m/${src}.webp`, img: `m/${src}.webp`, clip: `m/${src}.mp4`, ...more });
const loop = (type, of, name, line, card, more = {}) => ({ type, of, name, line, kind: "loop", say: "Play", src: `g/${card}.mp4`, poster: `g/${card}.webp`, img: `g/${card}.webp`, clip: `g/${card}.mp4`, ...more });
const look = (type, of, name, line, pics, img) => ({ type, of, name, line, kind: "slides", say: "View", pics, img: img || pics[0][0] });
const act = (of, name, line, src) => ({ type: "elearning", of, name, line, kind: "loop", say: "Play", src: `m/${src}.mp4`, poster: `m/${src}.jpg`, img: `m/${src}.jpg`, clip: `m/${src}.mp4` });

const PIECES = [
  /* animation */
  film("animation", "small-hours", "Have a Splendid Day", "A children’s film with four robots.", "splendid", "m/splendid.webp", "6:23", "splendid", { subs: "m/splendid.vtt" }),
  film("animation", "ray-ban-rock-on", "Rock On", "The Ray-Ban campaign film.", "rockon", "m/rockon.jpg", "0:49", "rockon"),
  film("animation", "house-of-feline", "House of Feline", "Eight cats and one brand film.", "hof-film", "m/hof-film.jpg", "0:56", "hoffilm"),
  film("animation", "elearning-factory", "E-Learning Factory", "The product film.", "elf-film", "m/elf-film.jpg", "1:13", "factory"),
  film("animation", "small-hours", "Small Hours", "The first film with Rain, Moon and Hush.", "small-hours-film", "m/small-hours-film.jpg", "0:24", "smallhours"),
  film("animation", "fallow-180", "Fallow 180", "A tractor at work in the harvest.", "fallow-harvest", "m/fallow-harvest.jpg", "0:10", "harvest"),
  film("animation", "umbra", "Umbra", "The launch film for black earbuds.", "umbra", "m/umbra.jpg", "0:08", "umbrafilm"),
  film("animation", "ray-ban-rock-on", "The brand board", "The Ray-Ban campaign’s colours and type, in motion.", "rb-board", "m/rb-board.jpg", "0:20", "board"),
  { ...loop("animation", "fuse-and-juno", "Dr Overthink can’t sleep", "A looping scene from Brightside.", "lair"), src: "m/lair.mp4", poster: "m/lair.webp", img: "m/lair.webp", clip: "m/lair.mp4" },
  { ...loop("animation", "fuse-and-juno", "The race", "Fuse and Bo, wheel to no wheel.", "race"), src: "m/fj-race.mp4", poster: "m/fj-race.webp", img: "m/fj-race.webp", clip: "m/fj-race.mp4" },
  loop("animation", "let-it-come-back", "Let It Come Back", "A film you scroll through.", "eagle"),

  /* 3D: one card for each model */
  turn("small-hours", "The Splendid", "Thinks it knows everything.", "t-splendid"),
  turn("small-hours", "Rain", "Worries, and counts the worries.", "t-rain"),
  turn("small-hours", "Moon", "Built to help people sleep. Asleep.", "t-moon"),
  turn("small-hours", "Hush", "Named after the word people shout at it.", "t-hush"),
  turn("fuse-and-juno", "Fuse", "A robot fox on one wheel.", "t-fuse"),
  turn("fuse-and-juno", "Juno", "An inventor with a pencil in her braid.", "t-juno"),
  turn("fuse-and-juno", "Bo", "A racer in a bumper pod.", "t-bo"),
  turn("fuse-and-juno", "Blip", "An alien with petals for a head.", "t-blip"),
  turn("fuse-and-juno", "Dr Overthink", "A villain with too many thoughts.", "t-doc"),
  turn("blender-library", "Luna", "An explorer, suited up and ready to go.", "t-luna", { note: "Character design: Luna by Paul Caggegi for CG Cookie." }),
  { ...turn("fallow-180", "Fallow 180", "A game-ready tractor, in every colour.", "fallow-film"), kind: "film", time: "0:15", poster: "m/fallow-film.jpg", img: "g/fallowturn.webp", clip: "g/fallowturn.mp4" },
  loop("3d", "blender-library", "Umbra earbuds", "The lid opens and they float out.", "buds"),
  loop("3d", "interactive-websites", "The rind can", "Seventeen thousand drops of water.", "can"),
  { ...turn("blender-library", "Poured water", "A simulated pour over floating ice.", "w-library-pour"), poster: "m/w-library-pour.jpg", img: "m/w-library-pour.jpg" },
  loop("3d", "splodge", "Splodge toys", "Soft animals you can squash and dunk.", "splodge", { img: "m/w-splodge-party.webp" }),

  /* websites */
  ...[["ray-ban-rock-on", "Rock On", "Pick a pair, try them on, make a poster.", "rbsite"], ["interactive-websites", "rind", "Scroll, and the can turns into the next flavour.", "rindturn"], ["house-of-feline", "House of Feline", "A shop run by eight cats.", "feline"], ["stop-whaling", "Stop Whaling", "One long dive, from the surface to the dark.", "whale"], ["splodge", "Splodge", "A toy shop that changes colour.", "splodge"], ["leave-the-sun", "Leave the Sun Behind", "Fly past every planet.", "solar"], ["umbra", "Umbra", "Your cursor is the light.", "umbralight"], ["lagoon", "Lagoon", "Stand still and flamingos land.", "lagoon"], ["let-it-come-back", "Let It Come Back", "Wind a climate film back with your choices.", "eagle"]].map(([of, name, line, card]) => loop("websites", of, name, line, card, { visit: true })),

  /* brand identity */
  look("brand", "ray-ban-rock-on", "Rock On posters", "One idea, every colour.", [["m/posterwall.jpg", "The poster wall"], ["m/rb-loud.jpg", "Loud, since 1952"], ["m/rb-look.jpg", "Made you look"], ["m/rb-pink.jpg", "Never hide"], ["m/rb-mock-wall.webp", "Out on the street"]]),
  look("brand", "ray-ban-rock-on", "Rock On brand kit", "Colours, type, box and case.", [["rb/rb-mock-case.webp", "Leather case and teal Wayfarers"], ["m/bento.jpg", "The campaign on one board"], ["m/rb-merch.webp", "Box, case and cards"]]),
  look("brand", "house-of-feline", "House of Feline packaging", "Tins, boxes, wrap and a tote.", [["hof/img/boxes.webp", "Boxes and tins"], ["hof/img/tins.webp", "Three of the tins"], ["hof/img/wrap.webp", "Gift wrap"], ["hof/img/tote.webp", "The tote"], ["hof/img/cards.webp", "Business cards"]]),
  look("brand", "house-of-feline", "House of Feline campaign", "Eight divas, on every wall in town.", [["hof/img/group.webp", "Big Loretta and Roxy Yowl"], ["hof/img/board.webp", "The billboard"], ["hof/img/posters.webp", "Posters in the street"]]),
  look("brand", "interactive-websites", "rind", "The can, the label and the colours.", [["m/fruit-can.webp", "The label, up close"], ["m/w-peel-5.webp", "Poured"], ["m/w-peel-6.webp", "The page fills with it"], ["g/rindturn.webp", "Lime and lemon"]], "g/rindturn.webp"),
  look("brand", "splodge", "Splodge", "A toy brand with seven soft faces.", [["m/w-splodge-party.webp", "The whole cast"], ["m/w-splodge-pink.webp", "The page takes the colour of the bucket"]]),

  /* slide decks */
  look("decks", "ray-ban-rock-on", "Rock On poster deck", "Fourteen slides, all live text in PowerPoint.", Array.from({ length: 14 }, (_, k) => [`m/d-poster-${String(k + 1).padStart(2, "0")}.webp`, `Slide ${k + 1} of 14`]), "g/deckposters.webp"),
  look("decks", "ray-ban-rock-on", "Rock On billboard deck", "Six wide slides, ready to edit.", Array.from({ length: 6 }, (_, k) => [`m/d-board-${k + 1}.webp`, `Slide ${k + 1} of 6`]), "g/deckboards.webp"),
  look("decks", "house-of-feline", "House of Feline range deck", "Nine slides: the full range, then a slide per cat.", Array.from({ length: 9 }, (_, k) => [`m/d-tins-${k + 1}.webp`, `Slide ${k + 1} of 9`]), "g/decktins.webp"),

  /* eLearning */
  loop("elearning", "inclusive-practice-at-work", "Inclusive Practice at Work", "A 12-minute course.", "inclusive", { visit: true }),
  loop("elearning", "before-the-meeting", "Before the Meeting", "A 15-minute course.", "meeting", { visit: true }),
  loop("elearning", "when-it-isnt-small", "When It Isn’t Small", "A 15-minute course.", "small", { visit: true }),
  loop("elearning", "what-you-walk-past", "What You Walk Past", "A 15-minute course.", "walkpast", { visit: true }),
  act("inclusive-practice-at-work", "Sort the situations", "A drag-and-drop activity.", "elf-sort"),
  act("before-the-meeting", "True or not true", "A quick-fire activity.", "elf-tnt"),
  act("when-it-isnt-small", "Where does this sit?", "Place each situation on a scale.", "elf-scale"),
  act("what-you-walk-past", "The last call", "A question you walk your answer to.", "elf-call"),
  look("elearning", "elearning-factory", "Choose who goes with you", "Every course starts by picking a character.", [["m/what-you-walk-past-characters.jpg", "What You Walk Past"], ["m/inclusive-practice-at-work-characters.jpg", "Inclusive Practice at Work"], ["m/before-the-meeting-characters.jpg", "Before the Meeting"], ["m/when-it-isnt-small-characters.jpg", "When It Isn’t Small"]]),

  /* AI tools */
  loop("ai", "elearning-factory", "The course line", "A script goes in and a narrated course comes out.", "factory"),
  loop("ai", "let-it-come-back", "Footage made with AI", "Forest, fog and open sea.", "eagle"),
  look("ai", "house-of-feline", "The divas", "Eight cats, dressed with the help of AI.", [["hof/a/cast.webp", "The cast"], ["hof/img/group.webp", "Big Loretta and Roxy Yowl"]], "hof/img/group.webp"),

].filter(p => WORK.some(w => w.id === p.of));

/* anim = the animated icon that will replace the still one: a silent mp4 or webm, or an animated webp, on a clear or #e6e8ed background */
const HOW = [
  ["Watch it take too long", "Most of my tools start the same way. I watched something take far too long and thought there had to be a quicker way."],
  ["Build the whole thing", "I do the idea, the script, the design, the motion and the code, so there’s no handover for things to get lost in."],
  ["Stay until it’s used", "I write the training and run the sessions too, because plenty of good tools get launched and forgotten."]
];
