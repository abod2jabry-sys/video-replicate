const KV = window.Kit.V, tx = (id) => KV[id];
const $ = (id) => document.getElementById(id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, p) => a + (b - a) * p;
const pr = (t, s, d) => clamp((t - s) / d), out = (p) => 1 - Math.pow(1 - clamp(p), 3), io = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const mark = (s) => esc(s).replace(/\[([^\]]+)\]/g, "<u>$1</u>").replace(/\|/g, "<br><br>");
let filled = null;
function frame(f, part, fill, draw) { const s = JSON.stringify(KV); if (s !== filled) { filled = s; const r = $("root"); r.style.setProperty("--mark", KV.glow); r.style.setProperty("--line", KV.edge); r.style.setProperty("--ink", KV.pale); fill(); document.querySelectorAll("[data-section]").forEach((e) => window.Kit.place(e, e.dataset.section)); }
  draw(window.DOC.at(part, f) / 30); const g = Math.floor(f); $("grain").style.transform = `translate(${rnd(g, 7) * 40 - 20}px, ${rnd(g, 8) * 40 - 20}px)`; }
const CUT = 1.0, plain = (s) => esc(String(s).replace(/[\[\]]/g, ""));
function fill() { const q = (r, sel) => r.querySelector(sel), w = $("cw"), c = $("cc"); q(w, ".who").textContent = tx("chatWho"); q(w, ".say").textContent = tx("chatSay"); q(w, ".ask").textContent = tx("chatAsk"); q(w, ".app").textContent = tx("chatApp"); q(w, ".st").textContent = tx("chatStatus"); q(w, ".l1").innerHTML = plain(tx("chatLine")); q(w, ".l2").textContent = tx("chatLine2"); q(w, ".ft").textContent = tx("chatFoot");
  q(c, ".app i").textContent = (tx("chatApp") || " ")[0]; q(c, ".app span").textContent = tx("chatApp"); q(c, ".st").textContent = tx("chatStatus"); q(c, ".l1").innerHTML = mark(tx("chatLine")); q(c, ".l2").textContent = tx("chatLine2"); $("cf").textContent = tx("chatFoot"); }
function draw(u) { const wide = u < CUT; $("cw").style.display = wide ? "" : "none"; $("cx").style.display = wide ? "none" : ""; if (wide) { $("cw").style.transform = `translateY(-30px) scale(${1.5 + u * 0.04})`; return; }
  const v = u - CUT; $("cx").style.transform = `translate(${-170 - v * 7}px, ${-30 - v * 4}px) scale(${1.24 + v * 0.012})`; $("cc").querySelectorAll("u").forEach((m, i) => { m.style.backgroundSize = `${out(pr(v, 0.38 + i * 0.5, 0.28)) * 100}% 92%`; }); }
window.DOC = { render: (f) => frame(f, "chat", fill, draw) };
