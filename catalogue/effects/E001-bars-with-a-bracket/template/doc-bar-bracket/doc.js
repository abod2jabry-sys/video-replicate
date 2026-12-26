const KV = window.Kit.V, tx = (id) => KV[id];
const $ = (id) => document.getElementById(id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, p) => a + (b - a) * p;
const pr = (t, s, d) => clamp((t - s) / d), out = (p) => 1 - Math.pow(1 - clamp(p), 3), io = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const mark = (s) => esc(s).replace(/\[([^\]]+)\]/g, "<u>$1</u>").replace(/\|/g, "<br><br>");
let filled = null;
function frame(f, part, fill, draw) { const s = JSON.stringify(KV); if (s !== filled) { filled = s; const r = $("root"); r.style.setProperty("--mark", KV.glow); r.style.setProperty("--line", KV.edge); r.style.setProperty("--ink", KV.pale); fill(); document.querySelectorAll("[data-section]").forEach((e) => window.Kit.place(e, e.dataset.section)); }
  draw(window.DOC.at(part, f) / 30); const g = Math.floor(f); $("grain").style.transform = `translate(${rnd(g, 7) * 40 - 20}px, ${rnd(g, 8) * 40 - 20}px)`; }
const X0 = 200, X1 = 1160, BASE = 900, TOP = 250; let D = [];
function fill() { D = tx("barData").split("|").map((x) => { const i = x.lastIndexOf(":"); return [x.slice(0, i).trim(), parseFloat(x.slice(i + 1)) || 0]; }).filter((d) => d[0]); const n = Math.max(1, D.length), slot = (X1 - X0) / n, w = Math.min(190, slot * 0.62), max = Math.max(1, ...D.map((d) => d[1]));
  D.forEach((d, i) => { d[2] = X0 + slot * i + (slot - w) / 2; d[3] = (d[1] / max) * (BASE - TOP); d[4] = w; });
  $("bars").innerHTML = `<text class="ax" id="br_t" x="${X0}" y="150">${esc(tx("barTitle"))}</text><line x1="${X0}" x2="${X1}" y1="${BASE}" y2="${BASE}" stroke="white" stroke-opacity="0.25" stroke-width="2"/>` + D.map((d, i) => `<rect class="bb${i === n - 1 ? " last" : ""}" x="${d[2]}" width="${d[4]}" y="${BASE}" height="0"/><text class="bv" text-anchor="middle" x="${d[2] + d[4] / 2}" y="${BASE - 24}"></text><text class="ax" text-anchor="middle" x="${d[2] + d[4] / 2}" y="${BASE + 56}">${esc(d[0])}</text>`).join("") + `<line id="br_d" stroke-width="2.5" stroke-dasharray="10 10"/><path id="br_k" stroke-width="4"/><text id="br_n" x="1300"></text>`; }
function draw(u) { const rs = [...$("bars").querySelectorAll(".bb")], vs = [...$("bars").querySelectorAll(".bv")], n = D.length; if (!n) return; const dec = D.some((d) => d[1] % 1) ? 1 : 0;
  D.forEach((d, i) => { const p = out(pr(u, 0.5 + i * 0.35, 0.7)), h = d[3] * p; rs[i].setAttribute("y", BASE - h); rs[i].setAttribute("height", h); vs[i].setAttribute("y", BASE - h - 24); vs[i].textContent = (d[1] * p).toFixed(dec); vs[i].style.opacity = pr(u, 0.5 + i * 0.35, 0.1); });
  const a = D[0], b = D[n - 1], ya = BASE - a[3], yb = BASE - b[3], t0 = 1.0 + n * 0.35 + 0.4, pd = io(pr(u, t0, 0.5)), pk = out(pr(u, t0 + 0.4, 0.45)), bx = 1250;
  $("br_d").setAttribute("x1", a[2] + a[4]); $("br_d").setAttribute("x2", lerp(a[2] + a[4], bx, pd)); $("br_d").setAttribute("y1", ya); $("br_d").setAttribute("y2", ya); $("br_d").style.opacity = pd > 0 ? 0.7 : 0;
  const ye = lerp(ya, yb, pk); $("br_k").setAttribute("d", `M${bx - 22} ${ya}H${bx}V${ye}H${bx - 22}`); $("br_k").style.opacity = pk > 0 ? 1 : 0;
  $("br_n").setAttribute("y", (ya + yb) / 2 + 20); $("br_n").textContent = tx("barNote"); $("br_n").style.opacity = pr(u, t0 + 0.75, 0.15); $("bars").style.transform = `scale(${1 + u * 0.006})`; }
window.DOC = { render: (f) => frame(f, "bars", fill, draw) };
