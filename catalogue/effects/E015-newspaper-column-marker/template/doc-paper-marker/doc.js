const KV = window.Kit.V, tx = (id) => KV[id];
const $ = (id) => document.getElementById(id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, p) => a + (b - a) * p;
const pr = (t, s, d) => clamp((t - s) / d), out = (p) => 1 - Math.pow(1 - clamp(p), 3), io = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const mark = (s) => esc(s).replace(/\[([^\]]+)\]/g, "<u>$1</u>").replace(/\|/g, "<br><br>");
let filled = null;
function frame(f, part, fill, draw) { const s = JSON.stringify(KV); if (s !== filled) { filled = s; const r = $("root"); r.style.setProperty("--mark", KV.glow); r.style.setProperty("--line", KV.edge); r.style.setProperty("--ink", KV.pale); fill(); document.querySelectorAll("[data-section]").forEach((e) => window.Kit.place(e, e.dataset.section)); }
  draw(window.DOC.at(part, f) / 30); const g = Math.floor(f); $("grain").style.transform = `translate(${rnd(g, 7) * 40 - 20}px, ${rnd(g, 8) * 40 - 20}px)`; }
function take(w, k, n) { const o = []; for (let i = 0; i < n && w.length; i++) o.push(w[(k + i) % w.length]); return esc(o.join(" ")); }
function fill() { const w = tx("paperFill").split(/\s+/).filter(Boolean), para = (k, n) => `<p>${take(w, k, n)}</p>`;
  $("pc").innerHTML = para(11, 26) + mark(tx("paperText")).split("<br><br>").map((x) => `<p>${x}</p>`).join("") + para(3, 40) + para(29, 40);
  $("pl").innerHTML = para(0, 34) + para(19, 40) + para(7, 44) + para(31, 40); $("pr").innerHTML = para(23, 30) + para(5, 44) + para(37, 40) + para(13, 40); }
function draw(u) { const us = [...$("pc").querySelectorAll("u")], m = us[0]; us.forEach((x, i) => { x.style.backgroundSize = `${out(pr(u, 0.6 + i * 0.9, 0.5)) * 100}% 80%`; });
  const y = m ? m.offsetTop + m.offsetHeight / 2 : 400, z = 1 + u * 0.012; $("pp").style.transform = `translate(${-u * 5}px, ${505 - y - u * 9}px) rotate(-0.5deg) scale(${z})`; $("pp").style.transformOrigin = `960px ${y}px`; }
window.DOC = { render: (f) => frame(f, "paper", fill, draw) };
