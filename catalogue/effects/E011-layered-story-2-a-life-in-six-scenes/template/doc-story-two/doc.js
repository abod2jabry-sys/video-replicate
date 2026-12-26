const KV = window.Kit.V, tx = (id) => KV[id];
const $ = (id) => document.getElementById(id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, p) => a + (b - a) * p;
const pr = (t, s, d) => clamp((t - s) / d), out = (p) => 1 - Math.pow(1 - clamp(p), 3), io = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const mark = (s) => esc(s).replace(/\[([^\]]+)\]/g, "<u>$1</u>").replace(/\|/g, "<br><br>");
let filled = null;
function frame(f, part, fill, draw) { const s = JSON.stringify(KV); if (s !== filled) { filled = s; const r = $("root"); r.style.setProperty("--mark", KV.glow); r.style.setProperty("--line", KV.edge); r.style.setProperty("--ink", KV.pale); fill(); document.querySelectorAll("[data-section]").forEach((e) => window.Kit.place(e, e.dataset.section)); }
  draw(window.DOC.at(part, f) / 30); const g = Math.floor(f); $("grain").style.transform = `translate(${rnd(g, 7) * 40 - 20}px, ${rnd(g, 8) * 40 - 20}px)`; }
const EASE = { o: (p) => 1 - Math.pow(1 - p, 4), o3: (p) => 1 - Math.pow(1 - p, 3), o2: (p) => 1 - (1 - p) * (1 - p), io, lin: (p) => p, i: (p) => p * p * p };
const DEF = { x: 0, y: 0, s: 1, o: 1, b: 0, r: 0, c: 1 }; let NODES = [];
const RIM = "drop-shadow(0 0 22px #ffd9a052)";                       // the soft light around every cut-out, so it sits in the scene
const G = (id, keys, kids, more) => ({ id, kind: "box", w: 1920, h: 1080, a: [0.5, 0.5], keys, kids, ...more });
const P = (src, w, keys, more) => ({ kind: "img", src, w, a: [0.5, 1], keys, fx: RIM, ...more });
const PLATE = (src, keys, more) => ({ kind: "img", src, w: 1920, h: 1080, a: [0.5, 0.5], keys: keys.map((k, i) => [k[0], i ? k[1] : { x: 960, y: 540, ...k[1] }, k[2]]), cls: "plate", ...more });
function build(parent, list) { list.forEach((n) => { const el = document.createElement(n.kind === "img" ? "img" : "div"); el.className = "nd " + (n.cls || ""); if (n.id) el.id = n.id; if (n.w) el.style.width = n.w + "px"; if (n.h) el.style.height = n.h + "px";
    if (n.kind === "img") { el.alt = ""; el.src = tx(n.src); } if (n.html) el.innerHTML = n.html(); const a = n.a || [0.5, 0.5]; el.style.transformOrigin = `${a[0] * 100}% ${a[1] * 100}%`;
    let prev = { ...DEF }; n.K = n.keys.map((k) => { prev = { ...prev, ...k[1] }; return [k[0], prev, k[2] || "o"]; }); n.el = el; n.from = n.from ?? n.K[0][0]; n.to = n.to ?? 1e9; parent.appendChild(el); NODES.push(n); if (n.kids) build(el, n.kids); }); }
function val(K, t) { if (t <= K[0][0]) return { ...K[0][1] }; const L = K[K.length - 1]; if (t >= L[0]) return { ...L[1] }; let i = 0; while (K[i + 1][0] <= t) i++; const a = K[i], b = K[i + 1], p = EASE[b[2]](clamp((t - a[0]) / (b[0] - a[0]))), r = {}; for (const k in b[1]) r[k] = lerp(a[1][k], b[1][k], p); return r; }
function play(t) { NODES.forEach((n) => { const on = t >= n.from && t < n.to; n.el.style.display = on ? "" : "none"; if (!on) return; const v = val(n.K, t), a = n.a || [0.5, 0.5]; if (n.pre) n.pre(t, v, n.el);
    n.el.style.transform = `translate(${v.x.toFixed(2)}px, ${v.y.toFixed(2)}px) translate(${-a[0] * 100}%, ${-a[1] * 100}%) rotate(${v.r}deg) scale(${v.s.toFixed(4)})`; n.el.style.opacity = v.o.toFixed(3);
    const f = (n.fx || "") + (v.b > 0.05 ? ` blur(${v.b.toFixed(1)}px)` : ""); n.el.style.filter = f || "none"; if (n.clip) n.el.style.clipPath = `inset(-60px ${((1 - v.c) * 100).toFixed(2)}% -60px -60px)`; if (n.draw) n.draw(n.el, t, v); }); }
// The year: each digit tips up into place (it starts leaning back and lower), and the whole number is turned a little in space with a thick edge.
const digits = (id, t0, step) => ({ html: () => `<div class="yr3">${[...String(tx(id))].map((d) => `<span>${esc(d)}</span>`).join("")}</div>`, draw: (el, t) => { [...el.firstChild.children].forEach((d, i) => { const p = pr(t, t0 + i * step, step * 2.2), e = EASE.o3(p); d.style.opacity = Math.min(1, p * 2.5); d.style.transform = `perspective(700px) translate3d(0, ${((1 - e) * 70).toFixed(1)}px, ${((1 - e) * -260).toFixed(0)}px) rotateX(${((1 - e) * -62).toFixed(1)}deg)`; }); } });
// A word that is typed: letters arrive one after the other, each growing into place.
const typed = (id, t0, step) => ({ html: () => [...String(tx(id))].map((d) => `<span>${esc(d)}</span>`).join(""), draw: (el, t) => { [...el.children].forEach((d, i) => { const p = pr(t, t0 + i * step, step * 1.6); d.style.opacity = p; d.style.transform = `scale(${(0.55 + 0.45 * EASE.o3(p)).toFixed(3)})`; }); } });
// A sweep: something tall crosses the frame and the scene changes behind it. sweep(t) gives the x of its centre.
// The old scene is clipped to its own box and rides with the sweeper; the new scene slides in underneath at its own, slower pace.
const sweeper = (t0, len, from, to) => (t) => { const p = pr(t, t0, len); return lerp(from, to, 0.6 * p + 0.4 * EASE.o2(p)) * 1920; };
function fill() { const root = $("stage"); root.innerHTML = ""; NODES = []; build(root, STORY()); }
// Times are Vivek's recording. No cuts: scene 1 lives inside the TV screen of scene 2, then pans, a dissolve and a tilt.
const SCR = [669.1, 280.7, 581.9, 440.1], TVB = [605.2, 215.7, 900, 614.3], BIG = 3.2998, CX = SCR[0] + SCR[2] / 2, CY = SCR[1] + SCR[3] / 2;
const cam = (t, s) => [t, { s, y: CY + (540 - CY) * (s - 0.8) / (BIG - 0.8) }, "lin"];   // pull-back sizes read off the recording
const sweep2 = sweeper(9.3, 1.3, 1.25, -0.25);                       // the plant crosses right to left
const bully = (t) => t < 17.62 ? lerp(2500, 1700, EASE.o3(pr(t, 16.9, 0.72))) : lerp(1700, -420, 0.7 * pr(t, 17.62, 0.95) + 0.3 * EASE.i(pr(t, 17.62, 0.95)));   // he pushes in, then carries the scene away
const seam3 = (t) => t < 17.62 ? 1920 : lerp(1920, bully(t) - 130, pr(t, 17.62, 0.22));
const game = () => `<div class="game"><span class="g1">SCORE<br>012750</span><span class="g2">LIVES<br>02</span><i class="pl p1"></i><i class="pl p2"></i><i class="sp s1"></i><i class="sp s2"></i><i class="br"></i></div>`;
const code = (k) => () => Array.from({ length: 14 }, (_, i) => `<div style="margin-left:${Math.round(rnd(i, k) * 120)}px; width:${Math.round(150 + rnd(i, k + 3) * 260)}px">${["for (i = 0; i &lt; n; i++) {", "poke 53280, 0", "if (x &gt; 319) then goto 40", "let score = score + 10", "draw ship at x, y", "return", "sprite 1 on", "print \"game over\"", "gosub 900"][(i + k) % 9]}</div>`).join("");
const HEAD = () => [
  G("lib", [[9.3, { x: 1920, y: 540 }], [10.6, { x: 960 }, "o3"]], LIB(), { to: 14.95 }),   // it never fades or zooms: the boy and the room change in place
  G("room2", [[0, { x: 960, y: 540, s: BIG }], [5.95, {}], cam(6.27, 3.04), cam(6.53, 2.38), cam(6.93, 1.65), cam(7.33, 1.1), cam(7.7, 0.92), cam(8.4, 0.82), cam(10.7, 0.8)], [
    PLATE("s2Study", [[0, { s: 1.42 }]]),
    P("s2Tv", 900, [[0, { x: TVB[0] + TVB[2] / 2, y: 830 }]], { fx: "" }),
    { kind: "box", cls: "screen", w: TVB[2], h: TVB[3], a: [0, 0], keys: [[0, { x: TVB[0], y: TVB[1] }]], kids: [
      G("room1", [[0, { x: SCR[0] - TVB[0], y: SCR[1] - TVB[1] + (SCR[3] - 1080 * SCR[2] / 1920) / 2, s: SCR[2] / 1920 }]], [
        PLATE("s2Room", [[0, { s: 1.4 }], [2.9, { s: 1.12 }, "o2"], [6.95, { s: 1.06 }, "lin"]]),
        { kind: "box", cls: "year it", a: [0.5, 0.5], ...digits("s2Year", 0.03, 0.13), keys: [[0.03, { x: 560, y: 560, s: 0.55 }], [0.62, { x: 960, y: 330, s: 0.9 }, "o2"], [1.2, { y: 210, s: 0.7 }, "lin"], [2.0, { y: 140, s: 0.46 }, "lin"], [2.7, { y: 105, s: 0.38, o: 1 }, "lin"], [3.1, { y: 95, s: 0.36, o: 0 }, "lin"]], to: 3.12 },
        { kind: "box", cls: "crt", w: 400, a: [0.5, 0.5], html: () => `<img class="bench" src="${tx("s2Bench")}" alt=""><img src="${tx("s2Crt")}" alt="">${game()}`, keys: [[0.3, { x: 960, y: 1560, s: 3.6 }], [0.67, { y: 1250, s: 3 }, "o2"], [1.2, { y: 900, s: 2.4 }, "lin"], [2.0, { y: 520, s: 1.5 }, "lin"], [2.9, { y: 430, s: 1 }, "o2"], [6.95, { y: 410, s: 0.85 }, "lin"]] },
        P("s2KidL", 520, [[1.8, { x: 330, y: 1800, s: 1.25 }], [2.9, { x: 430, y: 1190, s: 1.1 }, "o2"], [6.95, { x: 545, y: 1120, s: 0.86 }, "lin"]], { fx: "brightness(0.62) " + RIM }),
        P("s2KidR", 540, [[1.8, { x: 1590, y: 1830, s: 1.25 }], [2.9, { x: 1500, y: 1210, s: 1.1 }, "o2"], [6.95, { x: 1385, y: 1135, s: 0.86 }, "lin"]], { fx: "brightness(0.62) " + RIM }),
        P("s2Boy", 700, [[4.3, { x: 960, y: 2700, s: 1.65 }], [4.85, { y: 2100, s: 1.6 }, "o2"], [5.6, { y: 1200, s: 1 }, "io"], [6.95, { s: 1.03 }, "lin"]]),
      ], { a: [0, 0] }),
      { kind: "box", cls: "codescr", w: SCR[2], h: SCR[3], a: [0, 0], html: code(2), keys: [[6.5, { x: SCR[0] - TVB[0], y: SCR[1] - TVB[1], o: 0 }], [6.95, { o: 1 }, "io"]] },
    ] },
    { kind: "box", cls: "glowcode", a: [0, 0], html: code(0), keys: [[7.1, { x: 150, y: 250, o: 0 }], [7.9, { x: 60, y: 240, o: 1 }, "o"], [10.05, { x: 10 }, "lin"]] },
    { kind: "box", cls: "glowcode", a: [0, 0], html: code(5), keys: [[7.3, { x: 1330, y: 300, o: 0 }], [8.1, { x: 1420, y: 290, o: 1 }, "o"], [10.05, { x: 1470 }, "lin"]] },
    { kind: "box", cls: "holo", w: 270, a: [0.5, 1], html: game, keys: [[7.7, { x: 960, y: 300, s: 0.5, o: 0 }], [8.15, { x: 960, y: 232, s: 1, o: 0.95 }, "o"], [10.05, { y: 224 }, "lin"]] },
        P("s2BoyBack", 640, [[7.0, { x: 960, y: 3700, s: 2.3 }], [7.33, { y: 2600, s: 2.2 }, "o2"], [7.7, { y: 1870, s: 1.45 }, "lin"], [8.4, { y: 1330, s: 0.85 }, "o2"], [10.7, { s: 0.88 }, "lin"]]),
  ], { a: [CX / 1920, CY / 1080], to: 10.65, pre: (t, v, el) => { el.style.clipPath = `inset(-3000px ${(1920 - CX - (1920 - CX) / v.s).toFixed(1)}px -3000px -3000px)`; v.x += Math.min(0, sweep2(t) - 1920); } }),   // cut exactly at the frame edge, whatever the zoom
];
const LIB = () => [
    PLATE("s2Library", [[9.25, { s: 1.3 }], [11.2, { s: 1.08 }, "io"], [14.6, { s: 1.16 }, "lin"]]),
    { kind: "img", src: "s2Formulas", w: 560, a: [0.5, 0.5], cls: "chalk", keys: [[11.1, { x: 330, y: 830, o: 0, s: 0.9 }], [11.7, { o: 1, s: 1 }, "o"], [14.6, { x: 290 }, "lin"]] },
    { kind: "img", src: "s2Formulas", w: 560, a: [0.5, 0.5], cls: "chalk", keys: [[11.2, { x: 1590, y: 830, o: 0, s: 0.9, r: 180 }], [11.8, { o: 1, s: 1 }, "o"], [14.6, { x: 1630 }, "lin"]] },
    { kind: "box", cls: "halo", w: 1300, h: 1300, a: [0.5, 0.5], keys: [[10.6, { x: 960, y: 560, o: 0 }], [11.3, { o: 1 }, "io"], [13.7, { o: 1 }], [14.3, { o: 0 }, "lin"]] },
    P("s2Reader", 1000, [[9.3, { x: 1000, y: 2250, s: 2.3 }], [10.45, {}], [11.25, { x: 960, y: 1095, s: 1 }, "io"], [13.55, { s: 1.035, o: 1 }, "lin"], [14.2, { s: 1.05, o: 0 }, "lin"]]),
    { kind: "box", cls: "word", a: [1, 0.5], html: () => esc(tx("s2Word1")), keys: [[10.4, { x: -60, y: 440 }], [11.05, { x: 760, y: 400 }, "o"], [14.3, { x: 660, o: 1 }, "lin"], [14.9, { x: 640, o: 0 }, "lin"]] },
    { kind: "box", cls: "word", a: [0, 0.5], ...typed("s2Word2", 11.08, 0.058), keys: [[11.05, { x: 1150, y: 400 }], [14.3, { x: 1250, o: 1 }, "lin"], [14.9, { x: 1270, o: 0 }, "lin"]] },
];
const REST = () => [
  G("sun", [[17.62, { x: 1920, y: 540 }], [18.6, { x: 960 }, "o3"], [19.25, { s: 1.07 }, "lin"], [20.55, { y: 540 - 1380 }, "io"]], [
    PLATE("s2Sunset", [[17.62, { s: 1.04 }]], { fx: "brightness(1.12) saturate(1.1)" }),
    P("s2Stand", 215, [[17.62, { x: 960, y: 892 }]]),
  ], { to: 20.8 }),
  G("dark", [[13.5, { x: 960, y: 540 }]], [
    PLATE("s2Wall", [[13.5, { s: 1.05, o: 0 }], [14.1, { s: 1.06, o: 0 }, "lin"], [14.85, { o: 1 }, "lin"], [18.4, { s: 1.14 }, "lin"]]),
    P("s2Bully1", 520, [[15.75, { x: -360, y: 1470 }], [16.5, { x: 70, y: 1470 }, "o"], [18.4, { x: 95 }, "lin"]]),
    P("s2Bully2", 760, [[15.85, { x: -480, y: 1165 }], [16.6, { x: 420, y: 1165 }, "o"], [18.4, { x: 445 }, "lin"]]),
    P("s2Sad", 780, [[13.55, { x: 960, y: 1110, s: 0.96, o: 0 }], [14.2, { o: 1, s: 0.98 }, "lin"], [17.65, { s: 1.1 }, "lin"]]),
  ], { cls: "cut", to: 18.65, pre: (t, v) => { v.x += Math.min(0, seam3(t) - 1920); } }),
  { kind: "img", src: "s2Bully3", w: 1250, a: [0.84, 1], fx: RIM, keys: [[16.9, { x: 2500, y: 1160 }]], to: 18.65, pre: (t, v) => { v.x = bully(t); } },
  G("end", [[19.25, { x: 960, y: 540 + 1380 }], [20.55, { y: 540 }, "io"], [26, { s: 1.05 }, "lin"]], [
    { kind: "box", cls: "under", w: 2200, h: 330, a: [0.5, 1], keys: [[19.25, { x: 960, y: 0 }]] },
    PLATE("s2Sky", [[19.25, { s: 1.05 }]]),
    { kind: "box", cls: "rocket", w: 250, a: [0.5, 1], html: () => `<img src="${tx("s2Rocket")}" alt=""><i></i>`, draw: (el, t) => { el.lastChild.style.opacity = pr(t, 22.35, 0.3); el.lastChild.style.transform = `scaleY(${1 + pr(t, 22.4, 1.5) * 2.2})`; }, keys: [[19.25, { x: 590, y: 1010 }], [22.4, {}], [24.5, { y: -700 }, "i"]] },
    P("s2Sign", 1100, [[20.5, { x: -800, y: 1050 }], [21.2, { x: 300, y: 1050 }, "o"], [26, { x: 280 }, "lin"]]),
    P("s2Tower", 620, [[21.6, { x: 2500, y: 1085 }], [22.25, { x: 1640, y: 1085 }, "o"], [26, { x: 1655 }, "lin"]]),
    P("s2Man", 900, [[21.2, { x: 2700, y: 1470 }], [22.0, { x: 1090, y: 1470 }, "o"], [26, { s: 1.03 }, "lin"]]),
    P("s2Car", 640, [[21.9, { x: 2700, y: 1078 }], [22.65, { x: 1640, y: 1078 }, "o"], [26, { x: 1650 }, "lin"]]),
  ]),
  { kind: "img", src: "s2Plant", w: 1250, a: [0.5, 0.5], fx: "blur(8px) brightness(0.7)", keys: [[9.3, { x: 2500, y: 560 }]], to: 10.65, pre: (t, v) => { v.x = sweep2(t); } },
];
const STORY = () => [...HEAD(), ...REST()];
window.DOC = { render: (f) => frame(f, "story", fill, play) };
