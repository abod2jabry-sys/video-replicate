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
// Every number here was read off Vivek's recording (15 frames a second); t = recording time minus its first 0.33 s.
const sweep = sweeper(6.84, 0.78, -0.25, 1.25), MAP = window.MAPDATA, PX = (lon, lat) => [(lon - 40) * 72 * Math.cos(22.5 * Math.PI / 180), (44 - lat) * 72];
const CITIES = [[77.2, 28.6], [77.17, 31.6], [75.3, 26.6], [72.9, 19.3], [87.9, 22.9], [77.5, 13.2], [78.6, 17.6], [80.9, 26.6], [79.3, 22.4], [76.4, 10.2]];   // where the small buildings sit
const mapHtml = () => `<img src="assets/map-relief.jpg" width="${MAP.w}" height="${MAP.h}" alt=""><svg width="${MAP.w}" height="${MAP.h}" viewBox="0 0 ${MAP.w} ${MAP.h}"><path d="${MAP.india}" class="g1"/><path d="${MAP.india}" class="g2"/><path d="${MAP.india}" class="land"/></svg>` + CITIES.map((c) => { const p = PX(c[0], c[1]); return `<i class="pin" style="left:${p[0] - 75}px; top:${p[1] - 75}px">${window.KIT_ICON.Hotel || window.KIT_ICON.Building2 || ""}</i>`; }).join("");
const STORY = () => [
  G("A", [[0, { x: 960, y: 540 }]], [
    PLATE("stSky", [[0, { x: 1230, y: 610, s: 1.5 }], [1.1, { x: 1150, y: 540, s: 1.4 }, "o3"], [5.2, { x: 720, s: 1.36 }, "lin"]], { fx: "saturate(0.6) contrast(0.86) sepia(0.3) brightness(0.9)" }),
    { kind: "box", cls: "red", w: 1920, h: 1080, a: [0.5, 0.5], keys: [[3.67, { x: 960, y: 540, o: 0 }], [4.2, { o: 0.92 }, "io"]] },
    { kind: "box", cls: "year", a: [0.5, 0.5], ...digits("stYear", -0.13, 0.085), keys: [[0, { x: 920, y: 428, o: 0.9 }], [0.2, {}], [1.15, { x: 938, y: 246, s: 0.43, o: 0.88 }, "o2"], [1.3, { x: 940, y: 240, s: 0.4, o: 0.5 }, "lin"], [1.5, { o: 0 }, "lin"]], to: 1.52 },
    { kind: "box", cls: "hotel", w: 2500, a: [0.5, 0.03], fx: "saturate(0.7) hue-rotate(-14deg) brightness(0.9)", html: () => `<img src="${tx("stHotel")}" alt=""><div class="sign">${esc(tx("stSign"))}</div>`, keys: [[0.18, { x: 900, y: 1150, s: 2.5 }], [0.34, { y: 270, s: 2.45 }, "o2"], [1.12, { x: 912, y: 165, s: 1 }, "o2"], [5.2, { y: 142, s: 0.925 }, "lin"]] },
    P("stGuard", 900, [[4.24, { x: 900, y: 2200, s: 0.6 }], [4.84, { x: 868, y: 1463, s: 1 }, "o2"], [5.2, { s: 1.012 }, "lin"]]),
    P("stManBack", 800, [[0.78, { x: 2080, y: 1560 }], [1.22, { x: 1540, y: 1385 }, "o3"], [5.2, { x: 1516, y: 1380, s: 0.985 }, "lin"]]),
  ], { to: 5.17 }),
  G("C", [[6.84, { x: 0, y: 540 }], [7.6, { x: 960 }, "o3"]], [
    PLATE("stWide", [[6.84, { s: 1.5, y: 500 }], [7.6, { s: 1.4 }, "o2"], [8.84, { s: 1.37 }, "lin"], [9.4, { s: 1.31, b: 2.5 }, "o2"], [10.75, { s: 1.24 }, "lin"]], { fx: "saturate(0.8) brightness(0.9)" }),
    P("stOwner", 1040, [[8.84, { x: 960, y: 2700, s: 1.16 }], [9.4, { x: 960, y: 1440, s: 1.04 }, "o2"], [10.75, { y: 1425, s: 0.975 }, "lin"]]),   // he arrives large and keeps easing back with the background
  ], { to: 10.8 }),
  { kind: "box", cls: "map", w: MAP.w, h: MAP.h, a: [(MAP.ib[0] + MAP.ib[2]) / 2 / MAP.w, ((MAP.ib[1] + MAP.ib[3]) / 2 + 60) / MAP.h], html: mapHtml, draw: (el, t) => { el.querySelectorAll(".pin").forEach((p, i) => { const q = pr(t, 10.92 + i * 0.045, 0.28); p.style.transform = `scale(${q <= 0 ? 0 : 1 + 0.7 * Math.sin(q * Math.PI) * (1 - q) + 0}) `; p.style.opacity = Math.min(1, q * 3); }); },
    keys: [[10.74, { x: 960, y: 540, s: 0.345 }], [12.45, { s: 0.39 }, "lin"]], to: 12.45 },
  { kind: "box", cls: "smoke", w: 2600, h: 1500, a: [0.5, 0.5], fx: "grayscale(1) brightness(0.3) contrast(1.3)", keys: [[10.6, { x: 960, y: 540, o: 0, s: 1 }], [10.76, { o: 1, s: 1.12 }, "o2"], [10.82, { o: 1, s: 1.18 }, "lin"], [11.1, { o: 0, s: 1.5 }, "lin"]], to: 11.12 },
  G("D", [[12.42, { x: 960, y: 540 }]], [
    PLATE("stGrand", [[12.42, { x: 960, y: 760, s: 3.3 }], [13.05, { y: 560, s: 1.16 }, "o3"], [14.3, { s: 1.1 }, "lin"]]),
    { kind: "box", cls: "ttl", a: [0.5, 0.5], clip: true, html: () => esc(tx("stTitle")), keys: [[13.0, { x: 1010, y: 92, c: 0 }], [13.5, { c: 1 }, "o2"], [14.3, { x: 990 }, "lin"]] },
    { kind: "box", cls: "plaque", a: [0.5, 0.5], html: () => `<b>${esc(tx("stBrand"))}</b>`, keys: [[12.42, { x: 960, y: 420, s: 3.0 }], [13.05, { x: 1130, y: 430, s: 0.92 }, "o3"], [14.3, { x: 1118, s: 0.88 }, "lin"]] },
    P("stSuit", 900, [[12.95, { x: -620, y: 1440 }], [13.5, { x: 330, y: 1440 }, "o3"], [14.3, { x: 345, s: 1.012 }, "lin"]]),
    { kind: "box", cls: "dip", w: 1920, h: 1080, a: [0.5, 0.5], keys: [[12.42, { x: 960, y: 540, o: 0.96 }], [12.56, { o: 0.9 }, "lin"], [12.9, { o: 0 }, "o2"]], to: 12.92 },
  ]),
  G("B", [[5.17, { x: 960, y: 540 }]], [
    PLATE("stStreet", [[5.17, { s: 1.08 }], [7.7, { s: 1.13 }, "lin"]], { fx: "brightness(1.4) saturate(0.9)" }),
    P("stManFront", 560, [[5.17, { x: 700, y: 1125 }], [7.7, { x: 692, s: 1.045 }, "lin"]]),
    P("stGuardBack", 800, [[5.17, { x: 1150, y: 1336 }], [7.7, { x: 1162, s: 1.05 }, "lin"]], { fx: "brightness(0.8) " + RIM }),
    { kind: "box", cls: "bub", a: [0, 1], html: () => `<b>${esc(tx("stSay"))}</b><i>${esc(tx("stSay2"))}</i>`, keys: [[5.9, { x: 1290, y: 272, s: 0 }], [6.17, { x: 1330, y: 238, s: 1 }, "o3"], [7.7, { x: 1338, y: 234 }, "lin"]] },
  ], { cls: "cut", to: 7.66, pre: (t, v) => { v.x = 960 + Math.max(0, sweep(t)); } }),
  { kind: "img", src: "stTree", w: 1250, a: [0.5, 0.5], fx: "blur(7px) brightness(0.62) saturate(0.8)", keys: [[6.84, { x: -480, y: 560 }]], to: 7.66, pre: (t, v) => { v.x = sweep(t); } },
];
window.DOC = { render: (f) => frame(f, "story", fill, play) };
