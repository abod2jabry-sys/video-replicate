const KV = window.Kit.V, tx = (id) => KV[id];
const $ = (id) => document.getElementById(id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, p) => a + (b - a) * p;
const pr = (t, s, d) => clamp((t - s) / d), out = (p) => 1 - Math.pow(1 - clamp(p), 3), io = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const mark = (s) => esc(s).replace(/\[([^\]]+)\]/g, "<u>$1</u>").replace(/\|/g, "<br><br>");
let filled = null;
function frame(f, part, fill, draw) { const s = JSON.stringify(KV); if (s !== filled) { filled = s; const r = $("root"); r.style.setProperty("--mark", KV.glow); r.style.setProperty("--line", KV.edge); r.style.setProperty("--ink", KV.pale); fill(); document.querySelectorAll("[data-section]").forEach((e) => window.Kit.place(e, e.dataset.section)); }
  draw(window.DOC.at(part, f) / 30); const g = Math.floor(f); $("grain").style.transform = `translate(${rnd(g, 7) * 40 - 20}px, ${rnd(g, 8) * 40 - 20}px)`; }
const CUT = 1.2, plain = (s) => esc(String(s).replace(/[\[\]]/g, ""));
function fill() { const w = $("pw"), c = $("pc"), h = tx("pressHead"), words = h.split(/\s+/); w.querySelector(".org span").textContent = tx("pressOrg"); w.querySelector("h1").textContent = h; w.querySelector(".dt").textContent = tx("pressDate"); w.querySelector(".bd").innerHTML = `<p>${plain(tx("pressBody"))}</p><p>${esc(tx("pressMore"))}</p>`;
  const half = Math.ceil(words.length * 0.45); c.querySelector("h1").innerHTML = esc(words.slice(half - 2, words.length - 1).join(" ")) + "<br>" + esc(words.slice(-1).join(" ")); c.querySelector(".dt").textContent = tx("pressDate"); c.querySelector(".bd").innerHTML = `<p>${mark(tx("pressBody")).replace(/<br><br>/g, " ")}</p><p>${esc(tx("pressMore"))}</p>`; }
function draw(u) { const wide = u < CUT; $("pw").style.display = wide ? "" : "none"; $("pc").style.display = wide ? "none" : ""; if (wide) { $("pw").style.transform = `translateY(-150px) scale(${1.9 + u * 0.04})`; return; }
  const v = u - CUT, m = $("pc").querySelector("u"), bd = $("pc").querySelector(".bd"); if (m) bd.style.left = `${-330 + Math.min(0, 760 - (m.offsetLeft + m.offsetWidth / 2) + 330)}px`;   // the marked phrase sits just left of centre
  $("pc").querySelectorAll("u").forEach((x, i) => { x.style.backgroundSize = `${pr(v, 0.55 + i * 0.4, 1.5) * 100}% 78%`; }); $("pc").style.transform = `translate(${-v * 6}px, ${-v * 3}px) scale(${1 + v * 0.008})`; }
window.DOC = { render: (f) => frame(f, "press", fill, draw) };
