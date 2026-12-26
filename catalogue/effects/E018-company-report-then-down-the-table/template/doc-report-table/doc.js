const KV = window.Kit.V, tx = (id) => KV[id];
const $ = (id) => document.getElementById(id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, p) => a + (b - a) * p;
const pr = (t, s, d) => clamp((t - s) / d), out = (p) => 1 - Math.pow(1 - clamp(p), 3), io = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const mark = (s) => esc(s).replace(/\[([^\]]+)\]/g, "<u>$1</u>").replace(/\|/g, "<br><br>");
let filled = null;
function frame(f, part, fill, draw) { const s = JSON.stringify(KV); if (s !== filled) { filled = s; const r = $("root"); r.style.setProperty("--mark", KV.glow); r.style.setProperty("--line", KV.edge); r.style.setProperty("--ink", KV.pale); fill(); document.querySelectorAll("[data-section]").forEach((e) => window.Kit.place(e, e.dataset.section)); }
  draw(window.DOC.at(part, f) / 30); const g = Math.floor(f); $("grain").style.transform = `translate(${rnd(g, 7) * 40 - 20}px, ${rnd(g, 8) * 40 - 20}px)`; }
const CUT = 1.3;
function fill() { const r = $("rp"), q = (s) => r.querySelector(s); q(".src span").textContent = tx("repSource"); q(".nm").innerHTML = `${esc(tx("repName"))}<small>${esc(tx("repTicker"))}</small>`; q(".pr").innerHTML = `${esc(tx("repPrice"))}<small>USD</small>`; q("h2").textContent = tx("repTable"); const on = parseInt(tx("repMark"), 10) || 0;
  $("rrows").innerHTML = tx("repRows").split("|").map((x, i) => { const k = x.lastIndexOf(":"); return `<div class="rw${i + 1 === on ? " on" : ""}"><span>${esc(x.slice(0, k))}</span><span>${esc(x.slice(k + 1))}</span></div>`; }).join(""); }
function draw(u) { const close = u >= CUT, v = u - CUT, glide = close ? io(pr(v, 0.1, 1.9)) : 0, z = close ? 1.9 + v * 0.02 : 1.38 + u * 0.03;
  $("rp").style.transform = `translateY(${close ? -360 - glide * 560 : -90}px) scale(${z})`; $("rp").style.filter = u > 4.1 ? `blur(${((u - 4.1) * 30).toFixed(1)}px)` : "none"; $("rp").style.opacity = 1 - pr(u, 4.25, 0.3) * 0.5;
  const on = $("rrows").querySelector(".on"); if (on) on.style.backgroundSize = `${out(pr(u, 2.5, 0.35)) * 100}% 100%`; }
window.DOC = { render: (f) => frame(f, "report", fill, draw) };
