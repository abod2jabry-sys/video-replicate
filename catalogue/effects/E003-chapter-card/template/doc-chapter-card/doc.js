const KV = window.Kit.V, tx = (id) => KV[id];
const $ = (id) => document.getElementById(id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, p) => a + (b - a) * p;
const pr = (t, s, d) => clamp((t - s) / d), out = (p) => 1 - Math.pow(1 - clamp(p), 3), io = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const mark = (s) => esc(s).replace(/\[([^\]]+)\]/g, "<u>$1</u>").replace(/\|/g, "<br><br>");
let filled = null;
function frame(f, part, fill, draw) { const s = JSON.stringify(KV); if (s !== filled) { filled = s; const r = $("root"); r.style.setProperty("--mark", KV.glow); r.style.setProperty("--line", KV.edge); r.style.setProperty("--ink", KV.pale); fill(); document.querySelectorAll("[data-section]").forEach((e) => window.Kit.place(e, e.dataset.section)); }
  draw(window.DOC.at(part, f) / 30); const g = Math.floor(f); $("grain").style.transform = `translate(${rnd(g, 7) * 40 - 20}px, ${rnd(g, 8) * 40 - 20}px)`; }
function fill() { $("cp_n").textContent = tx("chapNo"); $("cp_t").textContent = tx("chapTitle"); $("cp_s").textContent = tx("chapNote"); }
function draw(u) { const n = tx("chapNo") || "", shown = Math.ceil(pr(u, 0.15, 0.2) * n.length); $("cp_n").textContent = n.slice(0, shown) + (shown < n.length ? "_" : ""); $("cp_n").style.opacity = u < 0.15 ? 0 : 1;
  $("cp_l").style.transform = `scaleX(${io(pr(u, 0.3, 0.7))})`; $("cp_t").style.clipPath = `inset(0 ${(1 - out(pr(u, 0.5, 0.6))) * 100}% -20px 0)`; $("cp_t").style.transform = `translateX(${(1 - out(pr(u, 0.5, 0.6))) * -30}px)`;
  $("cp_s").style.opacity = pr(u, 1.2, 0.25); $("cp").style.transform = `scale(${1 + u * 0.008})`; $("cp").style.opacity = 0.94 + 0.06 * Math.sin(u * 53); }
window.DOC = { render: (f) => frame(f, "chapter", fill, draw) };
