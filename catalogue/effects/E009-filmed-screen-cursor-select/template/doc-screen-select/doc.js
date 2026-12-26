const KV = window.Kit.V, tx = (id) => KV[id];
const $ = (id) => document.getElementById(id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, p) => a + (b - a) * p;
const pr = (t, s, d) => clamp((t - s) / d), out = (p) => 1 - Math.pow(1 - clamp(p), 3), io = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const mark = (s) => esc(s).replace(/\[([^\]]+)\]/g, "<u>$1</u>").replace(/\|/g, "<br><br>");
let filled = null;
function frame(f, part, fill, draw) { const s = JSON.stringify(KV); if (s !== filled) { filled = s; const r = $("root"); r.style.setProperty("--mark", KV.glow); r.style.setProperty("--line", KV.edge); r.style.setProperty("--ink", KV.pale); fill(); document.querySelectorAll("[data-section]").forEach((e) => window.Kit.place(e, e.dataset.section)); }
  draw(window.DOC.at(part, f) / 30); const g = Math.floor(f); $("grain").style.transform = `translate(${rnd(g, 7) * 40 - 20}px, ${rnd(g, 8) * 40 - 20}px)`; }
const LEN = 6;
function fill() { const rest = esc(tx("pageRest")), cut = rest.indexOf(". ", rest.length * 0.45) + 1 || rest.length; $("pg").innerHTML = `<p>${rest.slice(cut)}</p><p>${mark(tx("pageText")).replace(/<br><br>/g, " ")}</p><p>${rest.slice(0, cut)}</p><p>${rest.slice(cut)}</p>`; }
function draw(u) { const us = [...$("pg").querySelectorAll("u")], half = LEN * 0.5, a = us[0], b = us[1] || us[0]; if (!a) return;
  us.forEach((x, i) => { x.style.backgroundSize = `${pr(u, 1.0 + i * (half - 0.5), 0.6) * 100}% 62%`; });
  const k = io(pr(u, half - 0.35, 0.8)), mid = (e) => [e.offsetLeft + e.offsetWidth / 2, e.offsetTop + e.offsetHeight / 2], A = mid(a), B = mid(b), cx = lerp(A[0], B[0], k), cy = lerp(A[1], B[1], k), z = 1 + u * 0.012;
  $("scr").style.transform = `translate(${clamp(960 - cx * z, 1800 - 3000 * z, 120) - u * 6}px, ${520 - cy * z}px) scale(${z})`;   // never show the empty side of the page $("scr").style.filter = `brightness(${1 + 0.03 * Math.sin(u * 47)})`;
  $("cur").style.left = `${lerp(a.offsetLeft + a.offsetWidth * pr(u, 1.0, 0.6), b.offsetLeft + b.offsetWidth * pr(u, half + 0.5, 0.6), k) - 4}px`; $("cur").style.top = `${lerp(A[1], B[1], k) + 4}px`; }
window.DOC = { render: (f) => frame(f, "screen", fill, draw) };
