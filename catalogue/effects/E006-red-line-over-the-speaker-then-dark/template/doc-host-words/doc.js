const KV = window.Kit.V, tx = (id) => KV[id];
const $ = (id) => document.getElementById(id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, p) => a + (b - a) * p;
const pr = (t, s, d) => clamp((t - s) / d), out = (p) => 1 - Math.pow(1 - clamp(p), 3), io = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const mark = (s) => esc(s).replace(/\[([^\]]+)\]/g, "<u>$1</u>").replace(/\|/g, "<br><br>");
let filled = null;
function frame(f, part, fill, draw) { const s = JSON.stringify(KV); if (s !== filled) { filled = s; const r = $("root"); r.style.setProperty("--mark", KV.glow); r.style.setProperty("--line", KV.edge); r.style.setProperty("--ink", KV.pale); fill(); document.querySelectorAll("[data-section]").forEach((e) => window.Kit.place(e, e.dataset.section)); }
  draw(window.DOC.at(part, f) / 30); const g = Math.floor(f); $("grain").style.transform = `translate(${rnd(g, 7) * 40 - 20}px, ${rnd(g, 8) * 40 - 20}px)`; }
const IN = 0.25, CUT = 2.0;   // read off the reference; the room drops darker the moment the line appears
function fill() { $("hw_t").innerHTML = esc(tx("hostWords")).replace(/\[([^\]]+)\]/g, "<b>$1</b>"); }
function draw(u) { const g = Math.floor(u * 30); $("hw_t").style.opacity = u >= IN ? 1 : 0; $("hw_dim").style.opacity = $("hw_band").style.opacity = u >= IN && u < CUT ? 1 : 0; $("hw_black").style.opacity = u >= CUT ? 1 : 0; $("hw_grain").style.transform = `translate(${Math.round(rnd(g, 3) * 100 - 50)}px, ${Math.round(rnd(g, 4) * 100 - 50)}px)`; }
window.DOC = { render: (f) => frame(f, "words", fill, draw) };
