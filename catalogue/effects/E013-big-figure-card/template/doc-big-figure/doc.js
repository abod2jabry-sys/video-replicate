const KV = window.Kit.V, tx = (id) => KV[id];
const $ = (id) => document.getElementById(id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, p) => a + (b - a) * p;
const pr = (t, s, d) => clamp((t - s) / d), out = (p) => 1 - Math.pow(1 - clamp(p), 3), io = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const mark = (s) => esc(s).replace(/\[([^\]]+)\]/g, "<u>$1</u>").replace(/\|/g, "<br><br>");
let filled = null;
function frame(f, part, fill, draw) { const s = JSON.stringify(KV); if (s !== filled) { filled = s; const r = $("root"); r.style.setProperty("--mark", KV.glow); r.style.setProperty("--line", KV.edge); r.style.setProperty("--ink", KV.pale); fill(); document.querySelectorAll("[data-section]").forEach((e) => window.Kit.place(e, e.dataset.section)); }
  draw(window.DOC.at(part, f) / 30); const g = Math.floor(f); $("grain").style.transform = `translate(${rnd(g, 7) * 40 - 20}px, ${rnd(g, 8) * 40 - 20}px)`; }
let P = ["", 0, "", 0];
function fill() { const m = /^(.*?)(\d[\d,]*\.?\d*)(.*)$/.exec(tx("figText")) || ["", tx("figText"), "0", ""]; P = [m[1], parseFloat(m[2].replace(/,/g, "")) || 0, m[3], (m[2].split(".")[1] || "").length, m[2].includes(",")]; $("fg_t").textContent = tx("figLabel"); $("fg_s").textContent = tx("figSource"); }
function draw(u) { const p = out(pr(u, 0.2, 1.2)), v = (P[1] * p).toFixed(P[3]), n = $("fg_n"); n.textContent = P[0] + (P[4] ? Number(v).toLocaleString("en-US", { minimumFractionDigits: P[3] }) : v) + P[2];
  n.style.transform = `scale(${Math.min(1, 1620 / Math.max(1, n.scrollWidth)) * (u >= 1.4 ? 1 + 0.03 * (1 - out(pr(u, 1.4, 0.3))) : 1)})`;
  $("fg_l").style.transform = `scaleX(${io(pr(u, 1.5, 0.4))})`; $("fg_t").style.opacity = pr(u, 1.8, 0.2); $("fg_t").style.transform = `translateY(${(1 - out(pr(u, 1.8, 0.35))) * 16}px)`; $("fg_s").style.opacity = pr(u, 2.3, 0.3) * 0.62; $("fg").style.transform = `scale(${1 + u * 0.008})`; }
window.DOC = { render: (f) => frame(f, "figure", fill, draw) };
